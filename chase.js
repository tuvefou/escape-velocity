function chevrons(x,y,color=ice,n=2,size=1,rot=0){
 at(x,y,size,rot);
 for(let i=0;i<n;i++){poly([-18,-20,-3,-20,13,0,-3,20,-18,20,-3,0],color);c.translate(20,0)}
 back()
}
function jet(x,y,t,r){
 at(x,y,1,r);
 let a=sin(t*41);
 poly([0,-14,100+23*a,0,0,14],'#fc3758');
 poly([0,-11,77+21*a,0,0,11],'#ffcd47');
 poly([0,-7,48+16*a,0,0,7],white);flash(8,0,44,'#ff834dce');back()
}
function plane(x,y,t){
 at(x,y+3*sin(t*14),1);
 for(let s of [-1,1]){
  at();c.scale(1,s);
  poly([-35,0,35,44,75,44,28,4],'#212546',ink,5);
  poly([14,21,31,39,58,39,40,21],'#f32a56');
  jet(64,26,t,0);poly([21,16,71,16,71,35,31,35,15,25],ink);
  box(56,19,7,12,'#95b3dd');back()
 }
 poly([-87,6,-45,-24,9,-29,63,-14,66,15,8,31,-45,26],'#636498',ink,6);
 poly([-84,4,-43,-18,26,-10,8,19,-49,20],ink);
 poly([-45,-20,8,-26,33,-15,-16,-13,-71,0],'#fce3ef');
 poly([-61,6,-31,1,-12,1,-28,11,-42,12],hot);
 oval(-36,6,8,4,white);flash(-37,4,36,'#ff194995');
 poly([7,16,52,0,28,21,-7,26],'#16162f');
 jet(71,0,t,0);box(51,-17,22,34,ink);box(57,-12,5,24,hot);back()
}
function spikes(x,wide){
 const n=wide?11:3,b=n*29;at(x,floorY);
 poly([-b-9,0,-b,-19,b,-19,b+10,0,b,14,-b,14],ink);
 for(let j=0;j<n;j++){
  let h=wide?129-(j%2)*14:j===1?125:97;
  at(58*j+29-b,0);
  poly([-32,-12,-24,-56,2,-h,29,-48,31,-9,16,2,-17,2],'#452954',ink,5);
  poly([-28,-16,1,-h+12,-4,-15],'#ff384f');
  poly([-18,-41,0,-h+9,-8,-55],'#fff0bf');
  poly([-2,-12,2,-h+21,23,-25,13,-16],'#240f38');
  poly([-25,-1,-16,-17,15,-17,25,-1],'#76729b',ink,4);box(-11,-12,17,5,'#ff8838');back()
 }
 back()
}
function shield(x,t,orb){
 let emerge=orb?smooth((1260-x)/335):1;
 let y=orb?lerp(427,floorY-103,emerge):floorY-164;
 if(orb&&x>1260)return;
 if(orb)x=lerp(1080,x,emerge);
 at(x,y);
 if(orb)c.scale(.35+.65*emerge,.35+.65*emerge);
 let r=orb?69:52;
 let a=sin(t*13);
 let accent=orb?'#ff2262':'#fe3135';
 if(!orb)box(-48,-y,96,835,grad(-48,0,48,0,'#ff29502c','#ff153eb4','#ff29502c'));
 if(!orb)for(let i of [-1,1]){
  box(i*47,-y,5,835,accent);box(i*46,-y,2,835,'#ffe8ef');
  for(let j=0;j<24;j++)box(i*51,-y+j*47+(t*235)%47,6,20,white)
 }
 if(orb){
  flash(0,0,163,'#ff166dd9');
  for(let j=0;j<3;j++)arc(0,0,94+j*8,t*7+j*2,t*7+j*2+1.89,j%2===0?'#ff5477':ice,6)
 }
 if(!orb){
  poly([-58,162,-48,-78,0,-109,49,-78,58,162],ink,'#ff5724',5);
  for(let i=0;i<6;i++)badge(-40,43+i*18,77,10,'#b42945');
  box(-70,156,140,13,ink)
 }
 flash(0,0,170,accent+'b0');
 at(0,0,1,t*2);
 for(let i=0;i<6;i++){
  c.rotate(PI/3);
  poly([-r*.53,-r,-r*.4,-r-12,r*.45,-r-12,r*.57,-r,r*.47,-r+10,-r*.47,-r+10],ink,accent);
  box(-r*.28,-r-7,r*.55,4,white)
 }
 back();
 oval(0,0,r-4,r-4,ink,white,3);oval(0,0,r-10,r-10,'#233364',ice,2);
 chevrons(-9,0,ice,2,1.23+.12*a);back()
}
function crystal(x,y,t,i){
 at(x,y+sin(t*8+i)*3);
 let w=16+4*sin(t*6+i);
 flash(0,0,44,'#ffbd2696');
 poly([0,-27,w,0,0,27,-w,0],'#ff9912','#8b411b',4);
 poly([0,-25,w-1,0,-w+1,0],sun);poly([-w+1,0,0,-25,-4,0,0,17],white);
 poly([-6,0,0,-11,7,0,0,12],'#fffad5');
 star(6,-14,8+sin(t*12+i)*7);
 back()
}
function boom(x,y,t,s=1,seed=0){
 if(t<0||t>1)return;
 at(x,y,s);
 for(let j=0;j<16;j++){
  let a=j*2.4+seed,d=35+102*t,dx=d*cos(a),dy=d*sin(a)-88*t*t;
  let r=(22+45*rnd(j+seed))*sin(pow(t,.63)*PI);
  oval(dx,dy,r,r,t<.45?'#ff541b':'#282444',t<.4?'#ffca39':'#d95034',5)
 }
 flash(0,0,246*(1-t),'#ff5300fd');star(0,0,200*(1-t),white,t);back()
}
function burst(x,y,t,seed=0,s=1,col=sun){
 if(t<0||t>1)return;at(x,y,s);fade(1-t*t);
 for(let i=0;i<22;i++){
  let v=rnd(seed+i)*310+60,a=3.8*i+seed;
  at(t*v*cos(a),t*v*sin(a)+190*t*t,1-t*.65,a+t*6);
  if(i%2===0)star(0,0,v*.06,white);
  else poly([0,0,-23,-9,-29,6,1,6],i%5===0?ink:col);
  back()
 }
 back()
}
function monster(f){
 let t=f.time;if(f.endless||t<64||t>95.92)return;
 let a=smooth((t-64)/1.62),x=lerp(2080,1080,a)+50*cos(t*2.9),y=447+sin(t*3.5)*53,s=.39+.7*a;
 let charge=0,jaw=0,hurt=0;
 let fire=null;
 for(let o of f.obstacles){
  if(o.t<65)continue;
  let dt=t-o.t;
  if(dt< -1.19||dt>.78)continue;
  if(o.k==='C'){
   charge=max(charge,clamp((dt+1.19)*4)*clamp(-dt*1.2));
   hurt=max(hurt,o.broken?clamp(1-abs(dt-.31)*4):0);continue
  }
  let amt=smooth((dt+1.18)*2.85)*smooth((.65-dt)*2.48);
  y=lerp(y,floorY-(o.k==='L'?49:149),amt);s-=.105*amt;
  x+=amt*74;
  jaw=amt;charge=clamp((dt+1.05)*1.35)*smooth((.32-dt)*5);
  if(dt> -1.05&&dt<.22)fire={o,dt}
 }
 let fin=smooth((t-94.25)*.82);
 x+=fin*445;y-=fin*1160;
 at(x,y,s,-fin*1.8+hurt*.06);
 drawBoss(c,t,charge,jaw,max(hurt,fin),1);back();
 if(fire){
  let {dt,o}=fire;
  if(dt< -o.zone/HZ){
   at();fade(.45+.23*sin(t*29));
   c.setLineDash([26,12]);poly([-10,y,x,y],null,'#ffe4be',6);c.setLineDash([]);
   box(0,y-2,x,4,'#ff1169');back();
   for(let i=0;i<20;i++){
    let k=(t*1.6+i*.127)%1;
    star(x+cos(i*2.6)*k*211,y+sin(i*2.6)*k*211,13*(1-k),'#ffdbf3')
   }
  }else{
   let r=clamp((.2-dt)*14)*(28+sin(t*95)*7);
   if(r>0){
    box(0,y-3*r,x,6*r,grad(0,y-3*r,0,y+3*r,'#ff215200','#ff165aec','#ff215200'));
    box(0,y-r,x,2*r,'#ff2160');box(0,y-r*.7,x,1.4*r,'#ff82cd');box(0,y-r*.48,x,.96*r,white);
    star(x,y,r*6,white,t*5)
   }
  }
 }
 if(t>94.12){
  for(let i=0;i<16;i++){
   let u=t-94.2-i*.054,bx=1040+rnd(i)*770,by=240+rnd(76+i)*388;
   boom(bx,by,u,1+rnd(47+i)*1.3,i);burst(bx,by,u,i,1.8)
  }
  if(t>94.28&&t<94.6){at();fade(.77*(94.6-t)/.32);box(0,0,1920,1080,'#fff9d2');back()}
 }
}
function effects(f){
 for(let e of f.fx){
  let u=f.time-e.t,x=e.x,y=e.y;
  if(e.name==='return'){
   let a=clamp(u/.62),tx=lerp(x,1440,a),ty=lerp(y,413,a)-sin(a*PI)*210;
   if(a<1){
    poly([tx,ty-24,tx,ty+22,tx-320,ty+65],ice);
    flash(tx,ty,121,'#23faff');star(tx,ty,76,white,u*5)
   }else {boom(1440,413,u-.62,1.65);burst(1440,413,u-.62,2,2)}
  }
  if(e.name==='smash'||e.name==='return'){burst(x,y,u,2,1.28,ice);boom(x,y,u*2,.62)}
  if(u>.72)continue;
  at();fade(1-u/.72);
  if(e.name.startsWith('gem')){
   star(x-u*320,y-u*70,37*(1-u*1.3),white,u*4);
   for(let i=0;i<4;i++)star(x-u*(110+i*150),y+sin(i*2)*u*164,12-u*15,sun,u*8)
  }
  if(['jump','jet','land','slide'].includes(e.name)){
   oval(x-540*u,y,17+u*135,6+u*24,null,e.name==='jet'?ice:white,7-u*8);
   if(e.name==='jet')burst(x-110*u,y,u*1.7,4,.6,ice)
  }
  if(e.name==='clear'){
   let f=e.info==='反击！'||e.info==='击破！';
   c.transform(1,0,-.17,1,.17*y,0);text(e.info,x,y-65*u,38,f?ice:sun,'900','center',ink,9)
  }
  back()
 }
}
function runner(f){
 let t=f.time,y=floorY-f.y,D=f.tuck,air=+(f.y>0);
 let pow=clamp(f.boost/14),lift=f.endless?0:smooth((t-94.54)/1.37),bx=px+lift*2020,by=y-lift*906;
 let pose={air:max(air,lift),fall:clamp(-f.v/1150),slide:D,power:pow,frozen:f.state==='lost'};
 oval(bx,floorY,82-46*air+D*25,11,'#12133b73');
 if(pow||lift){
  at(bx,by-77);fade(.79*max(pow,lift));
  poly([73,0,-650,-122,-570,0,-600,45],grad(-454,0,80,0,'#34efff00','#32e9ff9a','#efffff'));
  for(let j=0;j<4;j++){let i=(j*.25+t*4)%1;oval(20-i*527,0,24,101*(1-i),null,white,4)}
  back()
 }
 if(!air){
  for(let i=0;i<15;i++){
   let u=(t*2.7+i*.0634)%1;
   at(bx-53-u*346,floorY-8-sin(u*PI)*(9+rnd(i)*35),1-u);fade(1-u);
   if(D)poly([0,0,43,-6,52,-5],i%2?sun:white);
   else oval(0,0,14,8,'#fcf3c3');back()
  }
 }
 pilot(c,t,bx,by,1,pose);
 if(pow){at(bx,by-73);fade(pow);arc(-38,0,138,-1.29,1.29,ice,11);arc(-48,0,139,-1.05,1.05,white,7);back()}
}
function action(f){
 let t=f.time;monster(f);
 for(let o of f.obstacles){
  let x=px+(o.t-t)*o.vel;
  if(o.broken||x< -450||x>2460)continue;
  if(o.k==='D')plane(x,floorY-155,t);
  if(o.k==='J'||o.k==='W')spikes(x,o.k==='W');
  if(dashable(o.k)){
   if(o.k!=='C'||o.t-t<1.21)shield(x,t,o.k==='C')
  }
 }
 for(let i=0;i<f.stars.length;i++){
  let g=f.stars[i],x=px+(g.t-t)*g.vel;
  if(g.got||x< -37||x>1957)continue;
  crystal(x,floorY-g.h,t,i)
 }
 runner(f);effects(f)
}
