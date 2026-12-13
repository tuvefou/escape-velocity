const capture=new URLSearchParams(location.search).has('capture');
let muted=false,endless=false,game=null,paused=false,demo=false,clock=0,prev=0,carry=0,playMusic=null;
const keys={},pressed={},songs={},samples={};
const storeKey=e=>'dino594.'+(e?'endless':'story');
function bestScore(e){try{return Number(localStorage.getItem(storeKey(e)))||0}catch{return 0}}
function saveScore(){
 if(demo||capture)return;
 try{if(game.score>bestScore(endless))localStorage.setItem(storeKey(endless),game.score)}catch{}
}
function song(name,seek=0){
 if(capture)return;
 playMusic?.pause();playMusic=songs[name];
 if(!playMusic)return;
 playMusic.volume=.56;playMusic.muted=muted;playMusic.loop=name==='menu'||name==='run'&&endless;
 playMusic.currentTime=seek;playMusic.play().catch(()=>{})
}
function sfx(name){
 if(capture||muted||!samples[name])return;
 let a=samples[name];a.currentTime=0;a.play().catch(()=>{})
}
function cleanKeys(){for(let k of Object.keys(keys)){keys[k]=false;pressed[k]=false}}
function reset(cp=null){
 game=new Flight({endless,checkpoint:cp,sound:sfx,seed:Math.floor(Math.random()*1e9)});
 clock=carry=0;paused=false;cleanKeys();song('run',game.time);sfx('start')
}
function home(){
 if(game)saveScore();
 game=null;paused=demo=false;clock=1.6;cleanKeys();song('menu')
}
function togglePause(){
 if(game?.state!=='run')return;
 paused=!paused;clock=0;cleanKeys();
 if(paused)playMusic?.pause();else song('run',game.time%96)
}
function enter(){
 if(!game||game.state!=='run'){
  if(demo){home();return}
  reset(game?.state==='lost'?game.checkpoint:null)
 }else if(paused)togglePause()
}
function actionKey(k,on){
 if(!on){keys[k]=false;return}
 if(keys[k])return;
 keys[k]=pressed[k]=true;
 if(k==='enter')enter();
 if(k==='pause')togglePause();
 if(k==='home')home();
 if(k==='again'){demo=false;reset()}
 if(k==='mute'){
  muted=!muted;if(playMusic)playMusic.muted=muted;
  else if(!game)song('menu')
 }
 if(k==='full'){
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  else document.documentElement.requestFullscreen?.().catch(()=>{})
 }
 if(k==='mode'&&!game){endless=!endless;clock=max(clock,1.7);if(!playMusic)song('menu');sfx('select')}
 if(k==='auto'&&!game){endless=false;demo=true;reset()}
}
const bind={Space:'jump',ArrowUp:'jump',KeyW:'jump',ArrowDown:'down',KeyS:'down',ShiftLeft:'dash',ShiftRight:'dash',KeyX:'dash',KeyP:'pause',Escape:'pause',Enter:'enter',NumpadEnter:'enter',KeyM:'mute',KeyF:'full',KeyH:'home',KeyR:'again',Tab:'mode',KeyA:'auto'};
function listen(){
 for(let b of document.querySelectorAll('button')){
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);actionKey(b.dataset.k,true)};
  b.onlostpointercapture=()=>actionKey(b.dataset.k,false)
 }
 document.addEventListener('keydown',e=>{
  let k=bind[e.code];if(!k||e.ctrlKey||e.altKey||e.metaKey)return;
  e.preventDefault();if(!e.repeat)actionKey(k,true)
 });
 document.addEventListener('keyup',e=>{if(bind[e.code])actionKey(bind[e.code],false)});
 canvas.onpointerdown=e=>{
  let r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*1920/r.width,y=(e.clientY-r.top)*1080/r.height;
  let k='enter';
  if(!game){
   if(y>940&&x>1640)k='full';
   else if(y>940&&x>1380)k='mute';
   else if(y>940&&x>1040)k='auto';
   else if(y>750&&y<920&&x>606&&x<1010)k='mode';
   else if(y<737){if(!playMusic)song('menu');clock=max(clock,1.7);return}
  }else if(!paused&&game.state==='run'){
   if(y>945&&x>1650)k='mute';
   else if(y>945&&x>1450)k='pause';
   else k='jump'
  }else if(y>756)k=x>(game.state==='won'?614:960)?'home':'again';
  actionKey(k,true);actionKey(k,false)
 };
 window.addEventListener('blur',()=>{cleanKeys();if(game?.state==='run'&&!paused&&!demo)togglePause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&game?.state==='run'&&!paused)togglePause()})
}
function update(ts){
 let dt=min(.1,(ts-(prev||ts))/1000);prev=ts;clock+=dt;
 if(game&&game.state==='run'&&!paused){
  carry+=dt*HZ;
  while(carry>=1&&game.state==='run'){
   if(demo)game.step(...replayKeys(game));else game.step(pressed.jump,keys.down,pressed.dash);
   pressed.jump=pressed.dash=false;carry--;
  }
  if(game.state!=='run'){
   saveScore();clock=0;
   if(game.state==='lost')playMusic?.pause();else song('win')
  }else if(playMusic?.readyState>=3&&abs(playMusic.currentTime-game.time%96)>.16)playMusic.currentTime=game.time%96;
 }
 document.body.classList.toggle('live',game?.state==='run'&&!paused&&!demo);
 paint(game,clock,paused);
 if(demo){badge(60,336,276,51,ink);text('演示   /   H 退出',198,361,27,white,'bold','center')}
 requestAnimationFrame(update)
}
// Offline recording: advancing the same flight one pair of ticks per frame.
function renderFrame(frame){
 if(frame<480){game=null;paint(null,frame/60);return}
 let tick=(frame-480)*2;
 if(!game||tick<game.tick)game=new Flight();
 while(game.tick<tick&&game.state==='run')game.step(...replayKeys(game));
 if(game.state==='lost')throw Error('Replay diverged at '+game.time);
 keys.jump=game.fx.some(e=>(e.name==='jump'||e.name==='jet')&&game.time-e.t<.22);
 keys.down=game.down;keys.dash=game.boost>24;
 paint(game,max(0,tick-total)/HZ)
}
window.ready=Promise.all(skies.map(s=>s.decode())).then(()=>{
 document.getElementById('status').hidden=true;
 drawBoss.prewarm?.();
 if(!capture){
  for(let a of ['run','win','menu'])songs[a]=new Audio('music/'+a+'.mp3');
  for(let k of ['gem0','gem1','gem2','gem3','gem4','jump','jet','slide','land','dash','smash','return','blast','beam','warn','enter','crash','select','start'])samples[k]=new Audio('sfx/'+k+'.wav');
  listen();requestAnimationFrame(update)
 }
}).catch(e=>{document.getElementById('status').textContent='资源加载失败，请解压完整文件夹后重试。';throw e})
