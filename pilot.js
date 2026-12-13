/* The red-eared backpack thief. All coordinates are local to the hips.
   The pose has separate foot IK, folding spine, pack gimbal and scarf. */
const pilot=(()=>{
 const ink='#101733', cream='#fff7dd', red='#ff3b2e', shade='#ae1735',gold='#ffcc32', steel='#90adc5',navy='#253353',cyan='#65f7ff',cache=new Map();
 return function(c,t,x,y,scale=1,{air=0,fall=0,slide=0,power=0,pose=0,frozen=0,grin=false}={}){
 function p(d,f,s=ink,w=4){
  let a=cache.get(d);if(!a){a=new Path2D(d);cache.set(d,a)}
  if(f){c.fillStyle=f;c.fill(a)}if(s){c.lineWidth=w;c.strokeStyle=s;c.stroke(a)}
 }
 function e(x,y,w,h,f,s=ink,k=3){c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);if(f){c.fillStyle=f;c.fill()}if(s){c.lineWidth=k;c.strokeStyle=s;c.stroke()}}
 const {sin,cos,PI}=Math,phase=t*19.8,bob=(1-air)*(1-slide)*Math.abs(sin(phase))*6,cur=slide;
 c.save();c.translate(x,y-49-bob+slide*20);c.scale(scale,scale);c.lineCap=c.lineJoin='round';
 const at=(x,y,r)=>{c.save();c.translate(x,y);c.rotate(r)};
 function shoe(i){
  let back=i<0, q=phase+(back?PI:0);
  let a=(cos(q)*.91+.23)*(1-air)*(1-slide)+(back?1.11:-.77)*air+(back?1.69:-1.49)*slide;
  at(back?-8:6,9,a);
  c.translate(0, (1-slide)*(1-air)*(cos(q)**2*9-Math.max(0,sin(q))*10)+6*slide);
  p('M-12 -4 Q-19 17 -9 25 L8 25 Q15 4 11 -4',back?steel:cream);
  at(0,24,-a*.46);
  p('M-13 -6 L5 -7 Q24 -6 22 9 L19 12 L-13 12 Q-18 6 -13 -6Z',back?shade:red);
  p('M6 -5 Q21 -4 21 6 H3Z',back?steel:cream,null);
  p('M-15 6 H22 L22 12 L16 15 H-12 L-16 13Z',back?navy:'#405171',ink,2.6);
  p('M-10 0 L-2 0',null,gold,3);c.restore();c.restore()
 }
 shoe(-1);
 at(0,0,-.08*air+.14*fall+slide*.22+.06*power);
 // Tail arcs upward in flight
 at(-18,1,sin(t*9)*.07+slide*.2);
 p('M6 -27 Q-35 0 -78 -14 Q-56 26 -19 22 L1 18',steel);
 p('M-65 -8 Q-27 8 -5 -8 L0 13 Q-41 18 -65 -8',cream,null);
 p('M-70 -12 L-62 -21 L-52 -9 M-51 -9 L-41 -23 L-30 -11',red,ink,3);c.restore();
 // Far arm
 at(15,-26+cur*12,-.48+.18*cos(phase)*(1-air)+cur*.64);
 p('M-6 -7 Q10 -14 36 -10 L34 7 Q6 18 -5 11Z',steel);
 p('M27 -11 Q54 -16 48 -3 Q58 9 33 10 L27 9Z',cream);c.restore();
 at(0,-3,slide*.76);
 p('M-23 -48 Q-44 -7 -28 17 Q-16 35 10 27 Q43 20 34 -16 L24 -47Z',steel);
 p('M19 -34 Q-10 -22 -11 11 Q-8 32 14 24 Q44 9 29 -27Z',cream,null);
 p('M-32 -16 Q-16 -4 36 -11 L36 2 Q0 12 -33 -2Z',red,ink,3.5);
 p('M12 -7 L25 -8 L24 5 L11 6Z',gold,ink,2.5);
 // Jet thrust
 at(-37,-21,.39+slide*.25+power*.78+air*.27-.13*pose-.16*fall);
 let L=(frozen?.08:1)*(.86+.14*sin(t*80))*(1+air*.45+power*2+pose*.4);
 c.save();c.translate(0,22);c.scale(1+power*.55,L);
 c.globalCompositeOperation='source-over';
 p('M-10 0 Q-24 26 -9 49 L-9 34 L1 70 Q5 45 11 38 L11 45 Q24 15 9 0Z',power?'#356aff':'#ff5224',null);
 p('M-8 2 Q-14 18 -2 51 Q0 29 5 31 L7 34 Q14 17 9 1Z',power?cyan:gold,null);
 p('M-6 0 Q-9 16 0 29 L7 0Z','#ffffeb',null);c.restore();
 p('M-17 10 H17 L13 21 L17 29 H-17 L-13 20Z',navy);
 p('M-14 24 H14',null,cyan,3);
 p('M-17 14 L-17 -30 C-17 -54 16 -54 17 -30 L17 14Z',red);
 p('M-15 -32 Q-8 -18 15 -31 L15 10 H-15Z',shade,null);
 p('M-10 -35 Q-6 -41 1 -40',null,cream,3);
 p('M-19 0 H18 V11 H-19Z',gold,ink,3);
 e(0,-15,11,11,navy,ink,2);p('M-5 -14 L2 -23 L1 -17 L6 -17 L-2 -7 L-1 -14Z',cyan,null);
 c.restore();c.restore();
 // Scarf with two independently simulated hems
 const neckX=slide*36,neckY=-39+slide*38;
 at(neckX,neckY,-slide*.08);
 for(let k=0;k<2;k++){
  let a=[],b=[],n=k?18:13;
  for(let j=0;j<=n;j++){const u=j/n, xx=-14-j*7-5*k, yy=-7+u*((k? -14:10)+sin(t*15-u*7+k)*10+air*11+slide*8);
   a.push([xx,yy-u*4]);b.unshift([xx+(j===n?12:0),yy+10-u*5]);}
  c.beginPath();for(let [u,v] of a.concat(b))c.lineTo(u,v);c.closePath();c.fillStyle=k?red:shade;c.fill();c.lineWidth=2.7;c.strokeStyle=ink;c.stroke()
 }
 p('M-28 -9 Q-25 -17 19 -14 Q37 -9 31 1 Q2 12 -31 3Z',red);
 p('M-25 -3 L-4 2 L-20 0',null,'#ff9552',2.5);
 // Helmet and snout
 at(12,-28+Math.sin(t*7)*1.4, -.08+slide*-.13+fall*.21+power*.03);
 p('M-32 -9 Q-54 -25 -41 -39 Q-35 -44 -22 -31 M-9 -32 Q-14 -52 -4 -52 Q3 -53 11 -35',red);
 p('M-30 -30 Q-19 -48 6 -41 Q34 -38 35 -16 Q65 -16 61 6 Q56 28 15 28 Q-12 31 -29 15Z',cream);
 p('M-18 -19 Q-10 -12 -6 5 Q8 25 50 15 Q42 27 11 26 Q-15 26 -27 12Z','#dfb994',null);
 p('M-32 12 C-54 -10 -36 -43 -13 -45 Q19 -53 33 -25 Q14 -30 8 -15 L2 5 L-18 16Z',red);
 p('M-34 -18 Q-18 -38 21 -34 Q-9 -57 -34 -18Z','#ff8861',null);
 p('M-13 -42 Q-2 -39 2 -23 L-8 -12 Q-12 -34 -22 -39Z',cream,null);
 p('M-30 11 Q-18 15 -2 6 L-3 -4 L-26 -9Z',shade,null);
 e(-17,0,16,16,navy);e(-17,0,10.8,10.8,red,ink,2);e(-17,0,6,6,gold,null);e(-19,-2,2,2,cream,null);
 p('M-5 -15 Q4 -35 28 -31 L44 -28 L40 -21 Q11 -26 1 -11Z',navy,ink,3.5);
 p('M6 -23 Q17 -32 37 -26 L30 -25 L12 -24Z',cyan,null);
 let blink=(t+4)%4<.09&&!pose;
 if(frozen){p('M12 -17 L24 -3 M12 -3 L24 -17',null,ink,4)}
 else if(blink){p('M12 -9 L23 -7',null,ink,3)}
 else {e(18,-9,6.4,10,ink,null);e(20,-13,2.3,3,'white',null);p('M8 -22 L24 -17',null,ink,3.4)}
 e(49,-6,2.5,3.5,ink,null);e(57,-5,1.6,2.5,ink,null);
 e(8,6,6,3.2,'#ff9576',null);
 if(grin){p('M18 7 Q27 14 51 10 Q27 32 18 7Z','#a22134',ink,2.6);p('M24 10 L30 12 L26 16Z','white',null)}
 else {p('M23 7 Q34 16 57 10',null,ink,3);p('M27 10 L30 17 L36 12',cream,ink,2)}
 c.restore();c.restore();
 // Front glove
 at(-5+cur*6,-23+cur*18, .55+.85*cos(phase)*(1-air)+air*.53+slide*.67+power*.54);
 p('M-8 -7 Q-20 -8 -26 13 L-12 22 Q5 13 4 2',cream);
 p('M-26 5 L-10 17 L-15 23 L-32 13Z',red,ink,3);
 p('M-29 10 Q-43 10 -40 22 L-37 27 Q-28 39 -21 30 Q-11 29 -16 22Z',cream,ink,3.5);
 p('M-31 27 L-28 31',null,ink,2);
 c.restore();c.restore();shoe(1);c.restore();
 }
})();
