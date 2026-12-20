(function(){
 if(sessionStorage.getItem('isLoggedIn')!=='true'){location.replace('whale/');return;}
 const out=document.getElementById('terminalOutput'),form=document.getElementById('terminalForm'),input=document.getElementById('commandInput');
 const commands={
 help:'Commands: help, about, projects, research, skills, pluto, contact, time, clear, logout.',
 about:'PRIMFLO // An independent learner exploring systems, markets, code and technology. Core loop: observe → analyze → experiment → build.',
 projects:'BUILD LAB: Python ORB backtesting | Visual observation studies | Linux workbench. Current status: ongoing experiments.',
 research:'RESEARCH: auction market theory, market structure, order flow, session behaviour and quantitative testing.',
 skills:'TOOLKIT: Python fundamentals, HTML, CSS, JavaScript, Linux / Ubuntu, terminal workflows and data analysis in progress.',
 pluto:'Opening the Pluto access portal…',
 contact:'CONTACT MODULE: Add a contact address or social link here when you want it public.',
 time:()=>new Date().toLocaleString()
 };
 function print(text,kind){const p=document.createElement('p');if(kind)p.className=kind;p.textContent=text;out.appendChild(p);out.scrollTop=out.scrollHeight;}
 function run(raw){const cmd=raw.trim().toLowerCase();if(!cmd)return;print('primflo@jarvis:~$ '+raw,'sys-line');if(cmd==='clear'){out.innerHTML='';return;}if(cmd==='logout'){sessionStorage.removeItem('isLoggedIn');sessionStorage.removeItem('isAdmin');location.href='whale/';return;}if(cmd==='pluto'){print(commands.pluto);location.href='pluto/';return;}const result=commands[cmd];if(result!==undefined)print(typeof result==='function'?result():result);else print('Command not found: '+cmd+'. Type help to see available commands.');}
 form.addEventListener('submit',e=>{e.preventDefault();run(input.value);input.value='';input.focus();});
 document.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.command;run(input.value);input.value='';}));
 document.getElementById('logoutBtn').addEventListener('click',()=>{sessionStorage.removeItem('isLoggedIn');sessionStorage.removeItem('isAdmin');location.href='whale/';});
 const clock=document.getElementById('clock');function tick(){clock.textContent=new Date().toLocaleTimeString();}tick();setInterval(tick,1000);
})();