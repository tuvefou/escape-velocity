const canvas=document.getElementById('game'), ctx=canvas.getContext('2d',{alpha:false});
let c=ctx;
const ink='#0c1633', white='#fffdec', sun='#ffdd30',hot='#ff3e3e',ice='#61feff',
 {sin,cos,PI,min,max,abs,pow,floor}=Math, tau=2*PI, rnd=i=>{let s=sin(i*322.413+78)*44879.42;return s-floor(s)};
const skies=[0,1,2].map(i=>{let p=new Image;p.src='art/sky'+i+'.png';return p});
function at(x=0,y=0,s=1,r=0){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1)c.scale(s,s)}
function back(){c.restore()}
function fade(a){c.globalAlpha=clamp(a)}
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function path(f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.strokeStyle=s;c.lineWidth=w;c.stroke()}}
function poly(a,f,s,w=3){
 c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
 if(f)c.closePath();path(f,s,w)
}
function oval(x,y,r,h,f,s,w=3){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);path(f,s,w)}
function arc(x,y,r,a,b,f,w){c.beginPath();c.arc(x,y,r,a,b);path(null,f,w)}
function grad(x,y,xx,yy,...colors){let g=c.createLinearGradient(x,y,xx,yy);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function flash(x,y,r,f){
 let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,g)
}
function text(s,x,y,h,f=white,style='bold',align='left',ol=null,w=3){
 c.font=(style==='num'?h+'px Impact, fantasy':style==='small'?'900 '+h+'px Arial, sans-serif':style+' '+h+'px "Microsoft YaHei",sans-serif');
 c.textAlign=align;c.textBaseline='middle';
 if(ol){c.lineWidth=w;c.strokeStyle=ol;c.strokeText(s,x,y)}
 c.fillStyle=f;c.fillText(s,x,y)
}
function star(x,y,r,f=white,a=0){
 at(x,y,1,a);poly([-r,0,-.13*r,-.13*r,0,-r,.13*r,-.13*r,r,0,.13*r,.13*r,0,r,-.13*r,.13*r],f);back()
}
function badge(x,y,w,h,f,d=14){poly([x+d,y,x+w,y,x+w-d,y+h,x,y+h],f)}
function tile(w,h,draw){
 let a=document.createElement('canvas');a.width=w;a.height=h;
 let old=c;c=a.getContext('2d');c.lineJoin='round';draw();c=old;return a
}
function tileRow(a,y,off){for(let x=-Math.round(off%a.width);x<1950;x+=a.width)c.drawImage(a,x,y)}
function terrain(z){
 const a=z===2, lit=a?ice:'#ffbd33';
 if(!z){
  box(0,70,2160,280,grad(0,70,0,320,'#3c5680','#26305b','#171f47'));
  for(let j=0;j<4;j++)for(let i=0;i<32;i++){
   let n=i+j*35,x=(i*72-(j%2)*36),y=100+j*65;
   at(x,y);
   poly([1,0,67,-4,73,43,56,63,11,66,-5,37],['#433c63','#594561','#66465a','#545076'][floor(rnd(n)*4)]);
   poly([1,0,67,-4,55,7,10,12,-4,32],'#b67b6a77');
   poly([73,20,73,43,56,63,11,66,49,49],'#251f4955');
   back()
  }
  box(0,95,2160,215,grad(0,95,0,310,'#36285633','#13173ad9'));
  for(let i=0;i<76;i++){
   let x=i*29,l=30+130*rnd(i);for(let j=0;j<l;j+=18){
    let y=78+j;poly([x,y,x+17,y+12,x+12,y+37,x-6,y+18],j>60?'#176460':'#259250','#144351',2);
    if(rnd(i*3+j)>.4)poly([x,y,x-17,y+7,x-12,y+29,x,y+17],'#53b94c')
   }
  }
  box(0,67,2160,42,'#167858');
  for(let i=0;i<360;i++){
   let x=i*6,y=96+rnd(i)*20;
   poly([x-9,72,x+15,75,x+10,y+4,x-3,y],i%3?'#249843':'#34b939');
   poly([x-2,70,x+10,70,x+14,74+rnd(i+311)*23,x,83],i%2?'#83d727':'#60ce2a');
   poly([x,74,x-8,61-rnd(i+719)*13,x+12,72],i%4?'#affc47':'#6be62f');
   if(rnd(i)>.93){
     box(x,38,3,38,'#51ac34');
     for(let b=0;b<5;b++)oval(x+sin(b*1.26)*6,38+cos(b*1.26)*6,4,5,white);
     oval(x,38,4,4,sun)
   }
  }
  box(0,66,2160,8,'#ddff6e');box(0,72,2160,3,'#92ee38')
 }else{
  box(0,66,2160,280,grad(0,66,0,315,a?'#253870':'#7b4052','#181734',ink));
  for(let i=0;i<12;i++){
   at(i*180,68);
   poly([0,3,178,3,178,42,146,73,26,73,0,46],a?'#4e5184':'#9a5e5e',ink,5);
   poly([0,11,178,11,178,27,0,27],a?'#13265f':'#512a45');
   box(10,14,158,6,lit);box(5,38,12,8,ink);box(163,38,12,8,ink);
   for(let j=0;j<5;j++)badge(44+j*18,44,19,17,'#161932',8);
   poly([0,87,97,197,80,208,-15,98],a?'#363963':'#4e2e4a',ink);
   if(i%3===0){
    box(26,87,155,122,ink);
    for(let j=0;j<7;j++)box(42,108+j*13,120,6,a?'#312866':'#462037')
   }
   back()
  }
  box(0,67,2160,5,white);box(0,76,2160,5,lit);box(0,141,2160,3,a?'#9163fc':'#eb8060');box(0,219,2160,5,lit)
 }
}
const tracks=[];
function clouds(t){
 for(let i=0;i<9;i++){
  let u=2630-((t*99+i*389)%2910),v=678+sin(i*22)*92;
  at(u,v,.5+rnd(i));fade(.47);
  c.beginPath();c.moveTo(-240,0);c.quadraticCurveTo(-120,-48,-72,-35);c.bezierCurveTo(-52,-102,12,-113,63,-47);c.quadraticCurveTo(113,-54,140,-18);c.lineTo(328,0);path('#f7ffff');back()
 }
}
function scenery(z,t){
 if(z===0){
  if(t>9&&t<22){
   let x=2300-(t-9)*226,y=270+sin(t)*30;
   // A red dirigible peers over the clouds
   at(x,y,.76);
   for(let n=-1;n<2;n+=2)poly([135,n*17,206,n*76,222,n*54,212,0],hot,ink);
   poly([-36,75,-10,103,64,103,85,65],ink);
   oval(0,0,196,80,white,'#325178',4);oval(0,0,196,52,'#ff6559');
   oval(0,-10,193,27,white);oval(-143,0,51,59,hot);
   text('594',-150,1,34,white,'num','center');back()
  }
  clouds(t);
  for(let i=0;i<6;i++){
   let x=(4180-i*82-t*107)%3240,y=315+cos(i)*65+sin(t+i)*22;
   at(x,y,.62+rnd(i)*.58);
   let v=sin(i+t*5)*17;
   poly([-25,v,-8,-3,0,2,8,-4,26,v],null,'#225e95',4);back()
  }
 }else if(z===2){
  for(let i=0;i<32;i++){
   let x=(rnd(i)*2000+1900-t*33)%2000,y=rnd(i+30)*520;
   star(x,y,3+sin(i+t*4)*6,ice)
  }
  for(let i=0;i<5;i++){
   let u=(t*.55+i*1.65)%3;
   if(u<1){
    at(1950-1820*u-i*97,40+i*27+500*u);fade(sin(u*PI));
    poly([0,0,460,-125,9,3],'#91ecff');star(0,0,15);back()
   }
  }
 }
 // Middle-distance objects, softly veiled below the play field
 for(let i=0;i<6;i++){
  let x=2500-(t*(z?196:139)+i*641)%3846,h=rnd(i)*250+190;
  if(x<-430||x>2300)continue;
  if(!z){
   at(x,956-h, i%2?.6:1);
   fade(.74);poly([-7,0,7,0,21,550,-21,550],'#b3d9e6','#70b3d8',3);
   for(let j=0;j<3;j++){
    at(0,0,1,t*.84+j*tau/3+i);poly([0,0,21,-57,10,-195,0,-196,-4,-51],'#fffdf3','#98c7dd',2);
    poly([1,-146,13,-146,12,-172,1,-172],'#ff6344');back()
   }
   oval(0,0,15,15,'#4776a5');oval(0,0,10,10,white);back()
  }else if(z===1){
   at(x,880-h);fade(.68);const f='#602f52';
   box(-39,0,78,h,f);box(-59,29,119,17,f);
   for(let j=0;j<3;j++){box(16-j*16,0,8,-42-rnd(i+j)*66,f);box(-23,64+29*j,46,7,'#ff9d54')}
   c.beginPath();c.moveTo(0,6);c.quadraticCurveTo(300,440,641,h-190-rnd((i+5)%6)*250);path(null,f,6);
   back()
  }else{
   at(x,470+sin(i*17)*126);
   for(let j=0;j<11;j++){
    let dy=100+rnd(i*23+j)*140;
    box(j*60,dy,58,540,'#171943');box(j*60+8,dy-22,25,25,'#171943');
    box(j*60+19,dy-40,2,26,'#44295e');
    for(let n=0;n<11;n++)if(rnd(j+n)>.43)box(j*60+5,dy+10+n*13,35,3,n%3?'#7752aa':'#4269c5')
   }
   back()
  }
 }
 box(0,508,1920,340,grad(0,508,0,820,'#ffffff00',['#c0f9ffcc','#ffb06593','#9059fe62'][z]));
 if(z){
  for(let i=0;i<14;i++){
   let x=i*175-(t*430)%175;box(x,771,14,62,'#202044');box(x,766,14,7,z===2?ice:sun)
  }
  box(0,777,1920,9,'#25204b');box(0,800,1920,3,'#25204b')
 }
}
function world(t,z,menu=false,endless=false){
 let phase=menu?0:t%32,pan=menu?.87+.07*sin(t*.29):z===0?.04+phase*.028:z===1?.01+phase*.024:.08+phase*.007;
 let w=menu?2700:2350,h=w/2.5;
 let slide=(w-1920)*pan;
 c.drawImage(skies[z],-slide,0,w,h);
 if(!menu){
  scenery(z,phase);
  if(!tracks[z])tracks[z]=tile(2160,330,()=>terrain(z));
  tileRow(tracks[z],floorY-68,phase*(endless?850+min(530,t*6):[880,1060,1010][z]));
  box(0,871,1920,209,grad(0,871,0,1060,'#10122e00','#10122edb'));
 }
 for(let i=0;i<48;i++){
  let x=2080-(t*(300+i*17)+rnd(i)*2290)%2290,y=90+rnd(100+i)*853+sin(i+t*3)*27;
  at(x,y,.5+rnd(i),-.22+sin(i*77+t)*.44);fade(.62);
  if(z===0&&!menu)poly([-7,0,4,-5,11,-4,5,1,-4,3],i%2?'#dbff80':'#6cd22c');
  else if(!menu)oval(0,0,6,2,i%2?'#ffc582':white);
  else star(0,0,5+rnd(i)*10);
  back()
 }
}
function streak(t,p,z){
 at();fade(p);for(let i=0;i<46;i++){
  let a=(i%2?1:-1)*(240+rnd(i)*348),x=2400-(t*(4150+i*35)+rnd(i)*3500)%3340;
  poly([x,a+544,x+125+rnd(i)*480,a+544,x+115,a+545+rnd(i+28)*6],z?ice:white)
 }back()
}
