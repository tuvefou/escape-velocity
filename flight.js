// 120 ticks/second. Times on the chart are crossings at the player's centre.
// J = basalt, W = double, D = interceptor, B = lock, L/H = sweep, C = core.
const HZ=120, floorY=832, px=406, total=96*HZ;
const chart=[
 [4,'J'],[7,'D'],[9,'D'],[11,'J'],[13,'J'],[15,'D'],
 [18,'B'],[20,'J'],[21.5,'D'],[23,'J'],[25,'B'],[27,'D'],[28.5,'J'],[30,'B'],
 [35.5,'W'],[38,'D'],[39.5,'J'],[41,'B'],[42.5,'J'],[44,'D'],[46,'W'],
 [48,'B'],[49.5,'D'],[50.5,'D'],[52,'W'],[54,'B'],[55.5,'J'],[56.75,'D'],[58,'J'],[59.5,'D'],[61,'W'],[62.75,'B'],
 [68,'H'],[70,'L'],[72,'C'],[74,'L'],[75.5,'H'],[77.5,'C'],
 [80,'L'],[81.5,'H'],[83,'C'],[84.5,'L'],[86,'L'],[87.5,'H'],[89,'C'],[90.5,'H'],[92,'L'],[94,'C']
];
const laser=k=>k==='L'||k==='H', dashable=k=>k==='C'||k==='B';
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const lerp=(a,b,v)=>a+(b-a)*v, smooth=t=>(t=clamp(t),t*t*(3-2*t));
function eventAt(t,k,v){
 let vel=v||(t<32?880:t<64?1060:1010);
 if(k==='D')vel+=200;
 let reach=({J:90,W:345,D:96,B:80,L:110,H:110,C:82})[k];
 return {t,k,vel,tick:Math.round(t*HZ),zone:Math.ceil(reach*HZ/vel),passed:false};
}
function makeGems(o){
 let a=[];
 for(let [offset,h] of (o.k==='W'?[[-.56,212],[-.36,312],[-.16,292],[.04,407],[.23,476],[.42,436],[.61,291]]:
 o.k==='J' || o.k==='L'?[[-.32,169],[-.16,277],[0,314],[.16,277],[.32,169]]:
 o.k==='H'||o.k==='D'?[[-.29,44],[-.1,44],[.1,44],[.29,44]]:
 [[-.49,80],[-.34,80],[-.19,80]])){
   a.push({h,t:o.t+offset,vel:o.vel,got:false});
 }
 return a
}
class Flight {
 constructor({endless=false,checkpoint=null,seed=594,sound=()=>{}}={}){
  this.endless=endless;this.sound=sound;this.seed=seed;this.state='run';this.tick=0;
  this.y=this.v=this.jumps=this.cd=this.boost=this.tuck=this.points=this.chain=this.top=this.gems=this.cores=0;
  this.last=-100;this.down=false;this.buffer=-100;this.stage=0;this.fx=[];this.checkpoint=null;
  this.obstacles=[];this.stars=[];this.next=3;this.previous='';this.history=[];
  if(!endless)chart.forEach(([t,k])=>this.add(eventAt(t,k)));
  if(checkpoint){
    Object.assign(this,checkpoint);this.checkpoint=checkpoint;
    for(let o of this.obstacles)if(o.tick<this.tick)o.passed=true;
    for(let s of this.stars)if(s.t<this.time)s.got=true;
  }
 }
 get time(){return this.tick/HZ}
 get score(){return Math.floor(this.tick/10)+this.points}
 add(o){this.obstacles.push(o);this.stars.push(...makeGems(o))}
 endlessNext(){
  const rand=()=> (this.seed=(Math.imul(1664525,this.seed)+1013904223)>>>0)/4294967296;
  const t=this.next, types=t<12?'JDJ':t<25?'JDJBD':'JJDBDW';
  let k=types[Math.floor(rand()*types.length)];
  if(this.previous==='B'&&k==='B')k='J';
  this.add(eventAt(t,k,850+Math.min(530,t*6)));
  this.previous=k;this.next+=Math.ceil(4*(1.02+.7*rand()+Math.max(0,.54-t*.008)+(k==='W'?.75:0)))/4;
  this.stars=this.stars.filter(s=>s.t>this.time-2);this.obstacles=this.obstacles.filter(o=>o.t>this.time-2)
 }
 effect(name,x=px,y=floorY-this.y-60,info=''){
  this.fx.push({name,x,y,info,t:this.time});this.sound(name,this.tick)
 }
 step(jump,down,dash){
  if(this.state!=='run')return;
  this.tick++;
  let t=this.time;
  if(this.endless&&this.next<t+5)this.endlessNext();
  if(t===32||t===64||this.endless&&this.tick%(32*HZ)===0){
    this.stage=(this.stage+1)%3;
    if(!this.endless){
     let {tick,stage,points,gems,top}=this;this.checkpoint={tick,stage,points,gems,top}
    }
    this.sound('enter',this.tick)
  }
  if(!this.endless&&t===94.5)this.effect('blast',1310,530);
  if(this.fx.length&&this.fx[0].t<t-2)this.fx.shift();
  if(this.cd>0)this.cd--;if(this.boost>0)this.boost--;
  if(dash&&this.cd<=0){
    this.boost=66;this.cd=151;this.effect('dash')
  }
  if(jump)this.buffer=this.tick+12;
  if(this.buffer>=this.tick && this.jumps<2){
   this.v=this.jumps===0?1220:1130;this.jumps++;this.buffer=-1;
   this.effect(this.jumps===1?'jump':'jet',px,floorY-this.y);
  }else if(down&&!this.down&&this.y>0)this.v=-1800;
  this.down=down;
  this.v-=3000/HZ;this.y+=this.v/HZ;
  if(this.y<=0){
   if(this.jumps)this.effect('land',px,floorY);
   this.v=this.y=this.jumps=0
  }
  if(!this.y&&down&&this.tuck===0)this.effect('slide',px,floorY);
  this.tuck=clamp(this.tuck+(down&&!this.y?.18:-.18));
  // Collect on contact. The magnetic field expands around the jet for imperfect arcs.
  for(let g of this.stars){
   if(g.got||Math.abs(t-g.t)>.15)continue;
   let dx=(g.t-t)*g.vel,dy=this.y+(this.tuck?47:74)-g.h;
   if(Math.hypot(dx,dy*.72)<(this.boost?132:78)){
    g.got=true;this.gems++;this.points+=10;this.effect('gem'+((this.gems-1)%5),px+dx,floorY-g.h)
   }
  }
  for(let o of this.obstacles){
   if(o.passed)continue;
   let {k,zone}=o,dif=this.tick-o.tick;
   if(dif===-134&&(laser(k)||k==='C'))this.sound('warn',this.tick);
   if(dif===-zone&&laser(k))this.sound('beam',this.tick);
   if(dif < -zone)continue;
   let inZone=dif<=zone,low=k==='D'||k==='H',req=k==='W'?116:low?100:98;
   if(inZone){
    if(this.boost && dashable(k)){
     o.broken=true;this.effect(k==='C'?'return':'smash',px+Math.max(0,-dif*o.vel/HZ),floorY-(k==='D'?140:95));
     if(k==='C')this.cores++;
    }else{
     let hit=dashable(k)|| (low?(!down||this.y>1)&&this.y<201:this.y<req);
     if(hit){this.state='lost';this.cause=k;this.effect('crash');return}
     continue
    }
   }
   o.passed=true;this.chain++;this.top=Math.max(this.top,this.chain);this.last=this.tick;
   let gain=100+Math.min(10,this.chain)*10+(k==='C'?500:0);
   this.points+=gain;this.effect('clear',px+100,floorY-this.y-192,k==='C'?'反击！':o.broken?'击破！':k==='W'?'二段飞跃':low&&down?'贴地滑行':'漂亮！');
  }
  if(this.tick>=total&&!this.endless){this.state='won';this.effect('win')}
 }
}
// Replays only supply button edges. They use identical collisions and gravity.
function replayKeys(f){
 let a=false,d=false,s=false;
 for(const o of f.obstacles){
  let i=f.tick+1-o.tick;
  if(i < -125 || i>65)continue;
  if(o.k==='W')a ||= i===-72||i===-25;
  if(o.k==='J'||o.k==='L')a ||= i===-47;
  if(o.k==='H'||o.k==='D')d ||= i>=-39&&i<45;
  if(dashable(o.k))s ||= i===-39;
 }
 return [a,d,s]
}
if(typeof module!=='undefined')module.exports={Flight,replayKeys,chart,HZ,total};
