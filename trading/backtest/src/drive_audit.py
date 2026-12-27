#!/usr/bin/env python3
"""BACKTEST Drive audit. Run inside Google Colab after Drive/API authorization."""
import os, io, re, json, zipfile, hashlib, tempfile
from pathlib import Path
from datetime import datetime, timezone
import pandas as pd
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseDownload

FOLDER_ID = os.environ.get("BACKTEST_DRIVE_FOLDER_ID", "162iSqDXUy1gKzY3CiZSA53SdR_BMQ6rC")
OUT = Path("/content/backtest_results")
CACHE = Path("/content/backtest_cache")
OUT.mkdir(exist_ok=True); CACHE.mkdir(exist_ok=True)
SUPPORTED = {".csv",".txt",".parquet",".pq",".xlsx",".xls",".zip"}
ALIASES = {
 "timestamp":["timestamp","datetime","date_time","time","date","gmt time","local time"],
 "open":["open","o"], "high":["high","h"], "low":["low","l"], "close":["close","c","last"],
 "volume":["volume","vol","tick_volume","tickvol"]
}
def norm(s): return re.sub(r"[^a-z0-9]+","",str(s).strip().lower())
def infer_symbol(name):
    stem=Path(name).stem.lower()
    # Remove common timeframe/date suffixes; preserve provider-specific symbols.
    tokens=re.findall(r"[a-z]{3,8}",stem)
    known = ["audcad","cadchf","eurczk","eurpln","gbpchf","nsxusd","udxusd","usdhuf","usdtry","xaugbp",
    "audchf","cadjpy","eurdkk","eursek","gbpjpy","nzdcad","ukxgbp","usdjpy","usdzar","xauusd",
    "audjpy","chfjpy","eurgbp","eurtry","gbpnzd","nzdchf","usdcad","usdmxn","wtiusd","zarjpy",
    "audnzd","etxeur","eurhuf","eurusd","gbpusd","nzdjpy","usdchf","usdnok","xagusd",
    "audusd","euraud","eurjpy","frxeur","grxeur","nzdusd","usdczk","usdpln","xauaud",
    "auxaud","eurcad","eurnok","gbpaud","hkxhkd","sgdjpy","usddkk","usdsek","xauchf",
    "bcousd","eurchf","eurnzd","gbpcad","jpxjpy","spxusd","usdhkd","usdsgd","xaueur","ndaq"]
    for t in tokens:
        if t in known: return t.upper()
    return ""
def infer_tf(name):
    s=Path(name).stem.lower()
    pats=[(r"(?<!\d)1m(?!\w)","1m"),(r"(?<!\d)5m(?!\w)","5m"),(r"(?<!\d)15m(?!\w)","15m"),
          (r"(?<!\d)30m(?!\w)","30m"),(r"(?<!\d)1h(?!\w)","1h"),(r"(?<!\d)4h(?!\w)","4h"),
          (r"(?<!\d)1d(?!\w)","1d")]
    for p,v in pats:
        if re.search(p,s): return v
    return ""
def find_cols(df):
    m={norm(c):c for c in df.columns}
    out={}
    for k, vals in ALIASES.items():
        for a in vals:
            if norm(a) in m: out[k]=m[norm(a)]; break
    return out
def parse_frame(data, name):
    ext=Path(name).suffix.lower()
    frames=[]
    try:
        if ext in (".csv",".txt"):
            # HistData often uses semicolon/comma and may have no header.
            try: df=pd.read_csv(io.BytesIO(data), sep=None, engine="python", on_bad_lines="skip")
            except Exception: df=pd.read_csv(io.BytesIO(data), header=None, on_bad_lines="skip")
            if len(find_cols(df))<4:
                raw=pd.read_csv(io.BytesIO(data),header=None,on_bad_lines="skip")
                if raw.shape[1]>=5:
                    raw.columns=["timestamp","open","high","low","close"]+["extra_"+str(i) for i in range(raw.shape[1]-5)]
                    df=raw
            frames=[df]
        elif ext in (".parquet",".pq"): frames=[pd.read_parquet(io.BytesIO(data))]
        elif ext in (".xlsx",".xls"): frames=[pd.read_excel(io.BytesIO(data))]
        elif ext==".zip":
            with zipfile.ZipFile(io.BytesIO(data)) as z:
                for n in z.namelist():
                    if Path(n).suffix.lower() in (".csv",".txt",".parquet",".pq"):
                        b=z.read(n)
                        if Path(n).suffix.lower()==".parquet": frames.append(pd.read_parquet(io.BytesIO(b)))
                        else:
                            try: d=pd.read_csv(io.BytesIO(b),sep=None,engine="python",on_bad_lines="skip")
                            except Exception: d=pd.read_csv(io.BytesIO(b),header=None,on_bad_lines="skip")
                            if len(find_cols(d))<4 and d.shape[1]>=5:
                                d.columns=["timestamp","open","high","low","close"]+["extra_"+str(i) for i in range(d.shape[1]-5)]
                            frames.append(d)
        return frames, ""
    except Exception as e: return [], str(e)[:400]
def main():
    import google.auth
    creds,_=google.auth.default(scopes=["https://www.googleapis.com/auth/drive.readonly"])
    svc=build("drive","v3",credentials=creds,cache_discovery=False)
    inventory=[]; validations=[]; seen=set()
    def walk(folder_id, prefix=""):
        page=None
        while True:
            res=svc.files().list(q=f"'{folder_id}' in parents and trashed=false",
              fields="nextPageToken,files(id,name,mimeType,size,modifiedTime)",pageToken=page,pageSize=1000).execute()
            for f in res.get("files",[]):
                rel=f"{prefix}/{f['name']}".strip("/")
                if f["mimeType"]=="application/vnd.google-apps.folder":
                    yield from walk(f["id"],rel)
                else: yield f,rel
            page=res.get("nextPageToken")
            if not page: break
    def download(fid):
        req=svc.files().get_media(fileId=fid)
        buf=io.BytesIO(); dl=MediaIoBaseDownload(buf,req)
        done=False
        while not done: _,done=dl.next_chunk()
        return buf.getvalue()
    for f,rel in walk(FOLDER_ID):
        ext=Path(f["name"]).suffix.lower()
        if ext not in SUPPORTED: continue
        rec={"drive_path":rel,"file_id":f["id"],"bytes":int(f.get("size",0) or 0),"modified":f.get("modifiedTime",""),
             "extension":ext,"symbol_guess":infer_symbol(rel),"timeframe_guess":infer_tf(rel)}
        try:
            blob=download(f["id"]); rec["downloaded_bytes"]=len(blob)
            frames,err=parse_frame(blob,f["name"])
            rec["parse_error"]=err; rec["tables_found"]=len(frames)
            inventory.append(rec)
            for ix,df in enumerate(frames):
                cols=find_cols(df)
                v={"drive_path":rel,"table":ix,"rows":len(df),"columns":" | ".join(map(str,df.columns)),
                   "symbol_guess":rec["symbol_guess"],"timeframe_guess":rec["timeframe_guess"],
                   "has_ohlc":all(k in cols for k in ["open","high","low","close"]),
                   "timestamp_column":str(cols.get("timestamp","")),"parse_error":err}
                if all(k in cols for k in ["open","high","low","close"]):
                    for k in ["open","high","low","close"]:
                        df[cols[k]]=pd.to_numeric(df[cols[k]],errors="coerce")
                    hi,lo,op,cl=[df[cols[k]] for k in ["high","low","open","close"]]
                    v["invalid_ohlc_rows"]=int(((hi<lo)|(hi<op)|(hi<cl)|(lo>op)|(lo>cl)).fillna(False).sum())
                    v["null_ohlc_rows"]=int(df[[cols[k] for k in ["open","high","low","close"]]].isna().any(axis=1).sum())
                if "timestamp" in cols:
                    ts=pd.to_datetime(df[cols["timestamp"]],errors="coerce",utc=True)
                    v["timestamp_valid_rows"]=int(ts.notna().sum())
                    v["first_timestamp_utc"]=str(ts.min()) if ts.notna().any() else ""
                    v["last_timestamp_utc"]=str(ts.max()) if ts.notna().any() else ""
                    v["duplicate_timestamps"]=int(ts.duplicated().sum())
                    dif=ts.dropna().sort_values().diff().dt.total_seconds()
                    v["median_interval_seconds"]=float(dif.median()) if len(dif.dropna()) else None
                else:
                    v["timestamp_valid_rows"]=0; v["first_timestamp_utc"]=""; v["last_timestamp_utc"]=""
                    v["duplicate_timestamps"]=None; v["median_interval_seconds"]=None
                validations.append(v)
        except Exception as e:
            rec["parse_error"]=str(e)[:400]; rec["tables_found"]=0; inventory.append(rec)
    inv=pd.DataFrame(inventory); val=pd.DataFrame(validations)
    inv.to_csv(OUT/"drive_inventory.csv",index=False); val.to_csv(OUT/"validation_report.csv",index=False)
    summary={"generated_utc":datetime.now(timezone.utc).isoformat(),"folder_id":FOLDER_ID,
      "files_scanned":len(inventory),"tables_parsed":len(validations),
      "symbols_detected":sorted(set(x for x in inv.get("symbol_guess",[]) if x)),
      "timeframes_detected":sorted(set(x for x in inv.get("timeframe_guess",[]) if x)),
      "rows_total":int(val["rows"].sum()) if len(val) else 0,
      "tables_with_ohlc":int(val["has_ohlc"].sum()) if len(val) else 0,
      "note":"Inventory/validation only. No strategy performance is computed until timestamp/schema/session and strategy rules are reviewed."}
    (OUT/"summary.json").write_text(json.dumps(summary,indent=2))
    print(json.dumps(summary,indent=2))
    print("\\nSaved reports:",*[str(p) for p in OUT.iterdir()],sep="\\n")
if __name__=="__main__": main()
