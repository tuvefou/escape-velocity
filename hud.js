const stages=['浮空群岛','熔金船坞','星环终局'],english=['SKY ARCHIPELAGO','EMBER SHIPYARD','ORBITAL PURSUIT'];
const digits=(v,len=6)=>String(v).padStart(len,'0');
const cueNames={J:['SPACE','起跳'],D:['↓','下趴'],B:['SHIFT','冲破力场'],W:['× 2','二段跳'],H:['↓','下趴'],L:['SPACE','起跳'],C:['SHIFT','反击']};
function key(x,y,k,label,active=false){
 let w=k.length<=2?62:k.length*17+31;
 badge(x-2,y-24,w+4,54,active?ice:white,8);
 if(k==='↓')chevrons(x+w/2,y-7,ink,2,.84,PI/2);
 else text(k,x+w/2,y+3,k.length<=2?32:25,ink,'small','center');
 text(label,x+w+14,y+2,29,active?ice:white,'bold','left',ink,6)
}
function hbox(x,y,w,h,f=ink){
 badge(x+7,y+7,w,h,'#0815315c',h*.22);badge(x,y,w,h,f,h*.22)
}
function controls(low=false){
 let base=low?1016:1005;
 at(0,base);
 box(0,-61,1920,145,grad(0,-70,0,82,'#0c143700','#101737d9','#0b102a'));
 key(95,0,'SPACE','跳跃 / 二段跳',!!keys.jump);
 key(472,0,'↓','下趴 / 速降',!!keys.down);
 key(755,0,'SHIFT','冲刺',!!keys.dash);
 if(low){
  key(1500,0,'P','暂停');key(1685,0,'M',muted?'开声音':'静音')
 }else{
  key(1100,0,'A','观看演示');key(1410,0,'M',muted?'开声音':'静音');key(1670,0,'F','全屏')
 }
 back()
}
function button(x,y,t,s,wide=460){
 at(x,y);
 let n=sin(t*PI*2);
 hbox(-wide/2-8,-47,wide+16,101,ink);badge(-wide/2,-40,wide,85,sun,17);
 badge(-wide/2+21,-30,133,65,ink);text('ENTER',-wide/2+85,3,27,white,'small','center');
 text(s,42,1,41,ink,'900','center',ink,1.3);chevrons(wide/2-66+6*n,2,ink,2,.82);back()
}
function logo(t){
 let g=grad(0,-174,0,24,'#fffef8','#fffdf4','#c6eeff');
 at(129,421,1,-.08);
 c.transform(1,0,-.18,1,0,0);
 let q='逃逸速度';
 for(let [dy,w,v] of [[23,42,ink],[16,31,'#f24829'],[4,32,ink],[0,7,g]]){
  text(q,0,dy,205,v,'900','left',v,w)
 }
 badge(50,142,762,62,ink,20);
 text('D I N O    /    E S C A P E   V E L O C I T Y',429,172,26,white,'small','center');
 badge(14,144,24,58,hot);badge(38,144,24,58,sun);
 badge(60,-211,335,65,sun);text('普通小恐龙',228,-178,43,ink,'900','center',ink,1);
 chevrons(432,-178,white,3,1.2);
 star(819,-72,41+sin(4*t)*14);star(39,83,26);
 back()
}
function title(t){
 world(t,0,true);
 box(0,0,1920,1080,grad(0,0,1160,250,'#083e98c9','#1471a44a','#1094ff00'));
 let fly=smooth(t/1.25);
 let x=1422+sin(t*2)*15-(1-fly)*1550,y=598+sin(t*3)*32+(1-fly)*760;
 at(x,y,1,-.23+.04*sin(t*2));
 for(let j=0;j<7;j++){
  let r=(t*1.31+j/7)%1;at(-223-r*1460,30+r*136,1+r*.74);
  fade((1-r)*.58);oval(0,0,45,165,null,white,9);back()
 }
 poly([-240,0,-2150,194,-1640,471,-206,77],grad(-1520,0,-220,0,'#ffab1700','#ff771aab',sun));
 pilot(c,t,0,159,4.77,{pose:1,air:1,grin:true});back();
 streak(t,.22+.28*(1-fly),0);
 let show=smooth((t-.85)*2.35);
 if(show){at(-1200*(1-show),-4);logo(t);back()}
 if(t>1.4){
  at(0,50*(1-smooth((t-1.4)*3)));fade((t-1.4)*3.2);
  hbox(133,652,854,82,'#0f2042eb');
  chevrons(178,691,sun,2,.8);text('偷来的喷气背包，能带你逃多远？',232,691,37,white);
  button(365,831,t,endless?'无尽挑战':'开始逃亡');
  hbox(630,792,353,82);text('TAB  /  '+(endless?'剧情模式':'无尽模式'),807,834,32,white,'bold','center');
  back();
  controls()
 }
 const best=bestScore(endless),legacy=!endless&&!best;
 hbox(1370,50,490,76);text(legacy?'原版末局':'个人最佳',1420,88,29,sun);
 text(digits(legacy?594:best),1808,90,44,white,'num','right');
 if(t<.16){at();fade(1-t/.16);box(0,0,1920,1080,white);back()}
}
function hud(f){
 const z=f.stage,t=f.time,u=t%32;
 hbox(54,45,362,87);
 text(f.endless?'∞':'0'+(z+1),117,90,54,sun,'num','center');
 text(stages[z],188,89,36);
 badge(67,146,309,43,ink,9);text('JET',91,169,24,white,'small');
 let charge=1-f.cd/151;
 for(let i=0;i<10;i++)badge(156+20*i,154,21,26,i<charge*10?ice:'#445166',6);
 if(f.chain){
  at(80,244,1+.18*clamp(1-(f.tick-f.last)/27),-.056);c.transform(1,0,-.18,1,0,0);
  text(digits(f.chain,2),0,0,69,sun,'num','left',ink,12);text('连击',f.chain>99?118:86,8,31,white,'bold','left',ink,8);back()
 }
 hbox(1446,45,418,87);text('SCORE',1484,90,24,ice,'small');
 text(digits(f.score),1820,90,57,white,'num','right');
 hbox(1610,145,229,55);text('◆',1643,173,32,sun);
 text(digits(f.gems,3),1800,174,36,white,'num','right');
 if(!f.endless){
  hbox(580,62,760,53);
  for(let i=0;i<3;i++){
   let r=clamp(t/32-i);
   badge(624+i*226,81,218,14,'#505878',5);
   if(r>.03)badge(624+i*226,81,r*218,14,i===2?hot:sun,5)
  }
  let xx=624+(z*226)+u/32*218;
  star(xx,88,18,white);
  if(z===2&&t<94.38){
   hbox(686,133,548,67,'#1b1538f3');text('追猎者   /   04',729,167,30,white);
   for(let i=0;i<5;i++)badge(950+i*48,152,47,29,i<5-f.cores?hot:'#513555',7)
  }
 }
 if(u<2.58&&(f.endless||z!==2)){
  let a=smooth(u*3.3)*smooth((2.55-u)*2);
  at(-1100*(1-a),f.chain?311:268);fade(a);
  hbox(0,0,706,129,z===2?'#be1741':ink);badge(678,0,61,129,sun,28);badge(718,0,45,129,white,28);
  text('0'+(z+1),88,66,85,sun,'num');text(stages[z],227,46,49);text(english[z],230,98,25,ice,'small');back()
 }
 // Prompt aligned to the incoming threat, never painted on the character.
 let o=f.obstacles.find(o=>!o.passed&&o.t>t-.12);
 if(o&&o.t-t<1.46){
  let x=clamp(px+(o.t-t)*o.vel,706,1638),[button,action]=cueNames[o.k],special=dashable(o.k);
  if(o.k==='W')button='SPACE ×2';
  let wide=button.length>6?344:special?301:265;
  let yy=o.k==='J'||o.k==='L'?383:o.k==='W'?228:470;
  let accent=special?ice:o.k==='D'||o.k==='H'?'#ff859c':sun;
  const target=o.k==='W'?.60:special?.325:o.k==='D'||o.k==='H'?.33:.392;
  let delta=o.t-t-target,hit=delta<.12, fg=hit?ink:accent;
  at(x,yy,1+clamp(1-abs(delta)*6)*.08);
  hbox(-wide/2,-35,wide,70,hit?accent:ink);
  if(button==='↓')chevrons(-wide/2+65,-11,fg,2,.97,PI/2);
  else text(button,-wide/2+26,1,29,fg,'small');
  text(action,wide/2-29,0,30,hit?ink:white,'bold','right');
  if(!hit)badge(-wide/2+4,30,max(4,(wide-14)*clamp((1.46-o.t+t)/(1.34-target))),5,accent,1);
  poly([-15,35,15,35,0,51],hit?accent:ink);back()
 }
 controls(true)
}
function results(f,t,pause=false){
 let win=f.state==='won',lose=f.state==='lost';
 if(win){
  world(t,0,true);streak(t,.16,0);
  at(1418+52*sin(t),506+44*sin(2.5*t),1,-.17);pilot(c,t,0,170,4.25,{air:1,pose:1,grin:true});back();
  for(let i=0;i<95;i++){
   at((i*151-t*120+22000)%2010,(rnd(i)*1200+t*(110+rnd(i+23)*120))%1170,1,t*4+i);
   box(-5,-9,11,19,[white,sun,hot,ice][i%4]);back()
  }
 }else box(0,0,1920,1080,'#07112cbb');
 let cx=win?614:960;
 at(cx,520+210*(1-smooth(t*3.4)));
 hbox(-498,-343,996,664,'#0b1736f5');
 at(0,-252,1,-.057);c.transform(1,0,-.15,1,0,0);
 let label=pause?'暂停':win?'逃逸成功！':'再来一次';
 text(label,0,11,119,win?sun:white,'900','center',ink,19);
 text(label,0,0,119,win?sun:white,'900','center',ink,6);back();
 let message=win?(f.chain===chart.length?'全连击！你带着背包逃出了星环。':'你甩掉了追猎者，背包归你了。'):pause?'按 P 或 Esc 继续':({J:'空格跳过尖刺',D:'按住 ↓，从飞机下方滑过',W:'先跳，再在空中按一次空格',C:'核心靠近时按 Shift 反击',H:'按住 ↓ 躲过高位光束',L:'跳过低位光束',B:'力场靠近时按 Shift 冲破'})[f.cause];
 text(message,0,-112,36,ice,'bold','center');
 for(let [i,[a,b]] of [['得分',digits(f.score)],['晶石',f.gems],['最高连击',f.top]].entries()){
  text(a,(i-1)*267,-10,30,white,'bold','center');text(b,(i-1)*267,52,59,sun,'num','center')
 }
 button(0,174,t,win?'再跑一局':pause?'继续逃亡':f.checkpoint?'本幕重试':'重新开始');
 text('R   从头开始         /         H   返回标题',0,277,25,white,'bold','center');
 back()
 if(win&&t<.56){at();fade(1-t/.56);box(0,0,1920,1080,white);back()}
}
function paint(f,elapsed=0,pause=false){
 c.lineJoin=c.lineCap='round';
 if(!f){title(elapsed);return}
 if(f.state==='won'){results(f,elapsed);return}
 let t=f.time;
 let kick=max(...f.fx.map(e=>['smash','return','blast'].includes(e.name)?clamp(1-(t-e.t)*3):0),0);
 camera(f,kick);
 world(t,f.stage,false,f.endless);streak(t,.075+.53*clamp(f.boost/36),f.stage);
 action(f);back();hud(f);panelfx(f);
 let tr=min(t%32,32-t%32);
 if(tr<.36){at();fade(pow(1-tr/.36,2));box(0,0,1920,1080,white);back()}
 if(f.state==='lost'||pause)results(f,elapsed,pause)
}
