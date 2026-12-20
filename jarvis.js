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

 // Vision HUD mode and command bridge
 const visionToggle=document.getElementById('visionToggle'),classicMode=document.getElementById('classicMode');
 const visionForm=document.getElementById('visionCommandForm'),visionInput=document.getElementById('visionCommandInput');
 const transcript=document.getElementById('visionTranscript'),visionState=document.getElementById('visionState');
 const visionClock=document.getElementById('visionClock'),visionOrb=document.querySelector('.vision-core img');
 function setVisionMode(on){document.body.classList.toggle('vision-mode',on);if(visionToggle)visionToggle.textContent=on?'CLASSIC HUD ↗':'VISION MODE ↗';}
 if(visionToggle)visionToggle.addEventListener('click',()=>setVisionMode(!document.body.classList.contains('vision-mode')));
 if(classicMode)classicMode.addEventListener('click',()=>setVisionMode(false));
 function visionReply(message,mode){if(transcript)transcript.textContent=message;if(visionState)visionState.textContent=mode||'PROCESSING';if(visionOrb){visionOrb.src=base+(states[mode==='PROCESSING'?'thinking':'idle']);}if(mode==='PROCESSING')window.setTimeout(()=>{if(visionState)visionState.textContent='STANDBY';if(visionOrb)visionOrb.src=base+states.idle;},900);}
 if(visionForm)visionForm.addEventListener('submit',e=>{
  e.preventDefault();const cmd=(visionInput.value||'').trim().toLowerCase();if(!cmd)return;
  if(cmd==='clear'){visionReply('Transcript cleared. System ready.','STANDBY');}
  else if(cmd==='help'){visionReply('COMMANDS: about · projects · research · skills · pluto · time · logout · help','STANDBY');}
  else if(cmd==='about'){visionReply('PRIMFLO // Independent workspace for systems thinking, research, code and technology.','PROCESSING');}
  else if(cmd==='projects'){visionReply('BUILD LAB: Python research, ORB backtesting, Linux workflows and web experiments.','PROCESSING');}
  else if(cmd==='research'){visionReply('RESEARCH: Auction market theory, market structure, order flow and session-based analysis.','PROCESSING');}
  else if(cmd==='skills'){visionReply('TOOLKIT: Python fundamentals, HTML, CSS, JavaScript, Linux and data analysis in progress.','PROCESSING');}
  else if(cmd==='time'){visionReply('LOCAL SYSTEM TIME: '+new Date().toLocaleString(),'STANDBY');}
  else if(cmd==='pluto'){visionReply('Opening Pluto workspace…','PROCESSING');location.href='pluto/';}
  else if(cmd==='logout'){sessionStorage.removeItem('isLoggedIn');sessionStorage.removeItem('isAdmin');location.href='whale/';}
  else{visionReply('Unknown command. Type help to view available commands.','ERROR');}
  visionInput.value='';
 });
 const pulse=document.getElementById('visionPulse');if(pulse)pulse.addEventListener('click',()=>visionReply('Vision processor active. Neural core is scanning the interface.','PROCESSING'));
 function visionTick(){if(visionClock)visionClock.textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});}
 visionTick();window.setInterval(visionTick,1000);

})();