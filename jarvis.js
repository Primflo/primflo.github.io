(function(){
 if(sessionStorage.getItem('isLoggedIn')!=='true'){location.replace('whale/');return;}
 const transcript=document.getElementById('visionTranscript');
 const form=document.getElementById('visionCommandForm');
 const input=document.getElementById('visionCommandInput');
 const state=document.getElementById('visionState');
 const clock=document.getElementById('visionClock');
 const orbStatus=document.getElementById('visionOrbStatus');
 function reply(message,status){
  transcript.textContent=message;
  state.textContent=status||'STANDBY';
  if(orbStatus)orbStatus.textContent=status==='PROCESSING'?'ACTIVE':'READY';
  if(status==='PROCESSING')window.setTimeout(()=>{state.textContent='STANDBY';if(orbStatus)orbStatus.textContent='READY';},900);
 }
 const commands={
  help:'COMMANDS: about · projects · research · skills · pluto · time · clear · logout',
  about:'PRITAM // A personal space for building, research, technology and independent learning.',
  projects:'PROJECTS // Python experiments, ORB research, Linux workflows and web interfaces.',
  research:'RESEARCH // Market structure, auction theory, order flow and systematic testing.',
  skills:'TOOLKIT // Python, HTML, CSS, JavaScript, Linux and data analysis.',
  pluto:'Opening Pluto workspace…'
 };
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const cmd=input.value.trim().toLowerCase();
  if(!cmd)return;
  if(cmd==='clear')reply('Activity cleared. Workspace ready.','STANDBY');
  else if(cmd==='time')reply('LOCAL TIME: '+new Date().toLocaleString(),'STANDBY');
  else if(cmd==='logout'){sessionStorage.removeItem('isLoggedIn');sessionStorage.removeItem('isAdmin');location.href='whale/';}
  else if(cmd==='pluto'){reply(commands.pluto,'PROCESSING');location.href='pluto/';}
  else if(commands[cmd])reply(commands[cmd],'PROCESSING');
  else reply('Command not found. Type help to see available commands.','NOTICE');
  input.value='';
 });
 document.getElementById('logoutBtn').addEventListener('click',()=>{
  sessionStorage.removeItem('isLoggedIn');sessionStorage.removeItem('isAdmin');location.href='whale/';
 });
 function tick(){if(clock)clock.textContent=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'});}
 tick();window.setInterval(tick,1000);
})();