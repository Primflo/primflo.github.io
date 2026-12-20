(function(){
 if(sessionStorage.getItem('isLoggedIn')!=='true'){location.replace('whale/');return;}
 const out=document.getElementById('terminalOutput'),form=document.getElementById('terminalForm'),input=document.getElementById('commandInput'),orb=document.getElementById('neuralOrb'),state=document.getElementById('orbState');
 const base='https://raw.githubusercontent.com/codeWithNitish01/OpenUltron/main/src/ultron/widget_orb/';
 const states={idle:'idle.webp',thinking:'thinking.webp',hearing:'hearing.webp',speaking:'speaking.webp',error:'error.webp'};
 function setOrb(s){orb.src=base+(states[s]||states.idle);state.textContent='NEURAL CORE / '+s.toUpperCase();}
 const commands={
 help:'Available: help, about, projects, research, skills, pluto, time, clear, logout.',
 about:'PRIMFLO // Independent workspace for systems thinking, research, code and technology.',
 projects:'BUILD LAB: Python research, ORB backtesting, Linux workflows and web experiments.',
 research:'RESEARCH: Auction market theory, market structure, order flow and session-based analysis.',
 skills:'TOOLKIT: Python fundamentals, HTML, CSS, JavaScript, Linux and data analysis in progress.',
 pluto:'Opening Pluto workspace…',
 time:()=>new Date().toLocaleString()
 };
 function print(t,cls){const p=document.createElement('p');if(cls)p.className=cls;p.textContent=t;out.appendChild(p);out.scrollTop=out.scrollHeight;}
 function run(raw){const cmd=raw.trim().toLowerCase();if(!cmd)return;print('primflo@ultron:~$ '+raw,'muted');if(cmd==='clear'){out.innerHTML='';return;}if(cmd==='logout'){sessionStorage.removeItem('isLoggedIn');sessionStorage.removeItem('isAdmin');location.href='whale/';return;}if(cmd==='pluto'){print(commands.pluto);location.href='pluto/';return;}if(cmd==='help'||cmd==='about'||cmd==='projects'||cmd==='research'||cmd==='skills'||cmd==='time'){setOrb('thinking');const value=commands[cmd];print(typeof value==='function'?value():value);window.setTimeout(()=>setOrb('idle'),850);return;}print('Unknown command. Type help.');setOrb('error');window.setTimeout(()=>setOrb('idle'),1000);}
 form.addEventListener('submit',e=>{e.preventDefault();run(input.value);input.value='';input.focus();});
 document.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>{input.value=b.dataset.command;run(input.value);input.value='';}));
 document.getElementById('logoutBtn').addEventListener('click',()=>{sessionStorage.removeItem('isLoggedIn');sessionStorage.removeItem('isAdmin');location.href='whale/';});
 const clock=document.getElementById('clock');function tick(){clock.textContent=new Date().toLocaleTimeString();}tick();setInterval(tick,1000);
 orb.addEventListener('error',()=>{state.textContent='NEURAL CORE / ASSET UNAVAILABLE';});
})();