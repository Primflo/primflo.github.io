# BACKTEST — ORB Research

Research workspace under `Primflo/primflo.github.io/trading/backtest/`.

## Objective
Evaluate a single Opening Range Breakout (ORB) research model using all supported historical data actually present in the user's Google Drive. This repository stores the research specification and code; Google Colab is the execution environment and Google Drive is the source-data location.

## Confirmed baseline
- Session timezone: `America/New_York`.
- Opening range: 09:30–10:00 New York time.
- Source bars: 1-minute OHLC.
- Long breakout: a 1-minute candle closes above the opening-range high.
- Short breakout: a 1-minute candle closes below the opening-range low.
- A wick crossing without a close beyond the boundary is not a breakout.
- After breakout, wait for a relevant fair value gap (FVG), then a retest.
- After the FVG is touched, require a 1-minute candle to close in the breakout direction.
- Baseline entry reference: confirmation candle close.

## Causality requirements
An FVG is usable only after its third candle has closed and the gap is identifiable. An FVG formed after the breakout can be considered only if it exists before the retest and entry. No future candle may influence FVG selection, entry, stop, or exit.

## Intended instrument universe
Use the user's supplied symbol list and retain provider-specific symbols exactly as found. Include NDAQ only if its own historical data exists. Do not substitute other Nasdaq-listed stocks or infer futures mappings from CFD index symbols. Do not silently discard unfamiliar symbols; report them for review.

## Data handling
- Inventory files recursively from the authorized Drive folder.
- Record source path, inferred symbol, timeframe, date coverage, row count and parsing status.
- Validate timestamps, duplicate bars, missing intervals and OHLC consistency.
- Preserve raw source files; write normalized outputs to a separate staging/output folder.
- Establish each file's timezone and timestamp convention before session conversion.
- Handle daylight-saving changes explicitly.
- Do not combine instruments or timeframes until symbol and schema mapping is verified.

## Research safeguards
- Separate instruments by session suitability; do not assume the New York opening range is meaningful for every market.
- Document spread, commission and slippage assumptions where data supports them.
- Resolve same-bar stop/target ambiguity conservatively.
- Prevent lookahead and survivorship bias; account for corporate actions or futures rolls if applicable.
- Keep development and out-of-sample periods separate.
- Report sample size and data exclusions alongside every result.

## Not yet specified
The simulator must not guess these: exact three-candle FVG definition and bounds, how to rank/select the nearest FVG, stop placement, target/exit logic, maximum trades per session, and treatment of overlapping setups. These need to be defined before performance results are meaningful.

## Current integration status
- GitHub repository access: verified for this repository.
- Google Drive folder access from this ChatGPT session: not verified. Colab must be authorized by the user to inspect Drive.
- Data inventory and validation: pending a Colab run.
- ORB/FVG simulator: not implemented yet.

## Folder map
- `index.html`: project dashboard.
- `data/README.md`: expected data inventory and validation outputs.
- `notebooks/README.md`: Colab workflow notes.
