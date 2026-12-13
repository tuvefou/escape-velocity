// Panels are also seen during normal play. They occupy the two gaps in the chart.
let dots;
function halftone(){
 if(!dots)dots=tile(1960,1110,()=>{
  for(let row=0;row<73;row++)for(let j=0;j<111;j++)
   oval(j*18+row%2*9,row*16,2+row*.054,2+row*.054,'#10092a4a')
 });
 c.drawImage(dots,0,0)
}
function rays(x,y,t,color){
 at(x,y);
 for(let j=0;j<110;j++){
  c.rotate(tau/110);
  let k=530+rnd(j)*940-(t*600+j*101)%300;
  poly([k,0,k+1100,-3-j%6,k+760,7],color)
 }
 back()
}
function panelfx(f){
 let t=f.time;
 if(f.endless)return;
 if(t>=64&&t<66.14){
  let u=t-64,v=smooth(u*4)*smooth((2.14-u)*3);
  at((1-v)*2240,0);
  box(-3,0,1926,1080,grad(0,0,1920,1080,'#180d33','#fe183b','#490e44'));halftone();
  for(let j=-2;j<16;j++)badge(-960+j*173-(t*1040)%173,0,782,1080,'#170f3b1e',732);
  rays(1034,529,t,'#fff7b9bb');
  at(371+184*(1-smooth(u)),715,1.89+u*.28,-.09);
  drawBoss(c,t,.6+.23*sin(u*6),.58+.25*sin(u*8),0,.74);back();
  poly([0,0,721,0,0,470],ink);poly([0,480,740,0,769,0,0,494],hot);
  at(46,156,1,-.078);
  text('WARNING',0,0,146,sun,'num');text('追  击  信  号    /    0 4',12,119,31);
  back();
  at(1120+(1-smooth((u-.25)*3))*1300,834,1,-.092);
  c.transform(1,0,-.19,1,0,0);
  badge(-93,-94,1074,287,ink,50);
  text('追猎者',0,-10,160,white,'900','left',white,4);text('04',543,-8,162,hot,'num');
  badge(-58,116,828,64,sun,16);text('P T E R O    /    I N T E R C E P T O R',25,148,29,ink,'small');back();
  back();
 }
 if(t>=93.92&&t<94.52&&f.cores===5){
  let u=t-93.92,v=smooth(u*11)*smooth((.6-u)*9);
  at(-2090*(1-v),0);
  c.beginPath();c.moveTo(0,352);c.lineTo(1920,33);c.lineTo(1920,456);c.lineTo(0,793);c.clip();
  box(0,0,1920,810,grad(0,0,1650,260,ink,'#1b6faa',ice));halftone();streak(t,.7,1);
  at(670+u*300,851,1,-.186);pilot(c,t,0,0,5.35,{air:1,power:1});back();
  at(1456,323,1,-.17);c.transform(1,0,-.18,1,0,0);
  text('反击！',0,6,161,white,'900','center',ink,20);text('反击！',0,0,161,sun,'900','center',ink,8);back();
  back();
  at();fade(v);
  poly([0,352,1920,33],null,white,13);poly([0,793,1920,456],null,ice,14);back()
 }
}
function camera(f,kick){
 let t=f.time,p=t%32;
 let intro=(1-smooth(p/2.32))*(f.stage===2?.19:.66);
 if(f.endless&&t>30)intro=0;
 let charge=f.cd>0?smooth((152-f.cd)/13)*smooth((f.cd-73)/54):0;
 let z=intro+.057*charge+.026*clamp(f.y/365)+.009*kick;
 let y=clamp(f.y/410);
 at(-6*kick*(1+sin(t*91))-z*(456+charge*260),-6*kick*(1+cos(t*129))-z*(667-290*y),1+z)
}
