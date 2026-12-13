// AERIAL INTERCEPTOR 04 • Argent
// All geometry is in local joints, with the world origin at the beam aperture.
// The still plates are inked once. Only joints, power, and exhaust animate.
var drawBoss = (() => {
  'use strict';
  const ink = '#100e25', void_ = '#1c1940', steel = '#393968', edge = '#747cbc',
    ash = '#a1aad8', alloy = '#e3e5f7', white = '#fffaf0', ice = '#87e5ff',
    ruby = '#ad1648', red = '#f7334c', flare = '#ff7743', gold = '#ffe573', hot = '#ff145a';
  const {sin, cos, PI} = Math;
  let c;
  const plates = [];
  function cast(x,y,w,h,paint,castsShadow=false) {
    let art,shade;
    function prime() {
      if (art) return;
      const s = 1.75;
      art = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(1,1) : document.createElement('canvas');
      art.width = Math.ceil(w*s); art.height = Math.ceil(h*s);
      const prev=c; c=art.getContext('2d');
      c.scale(art.width/w,art.height/h); c.translate(-x,-y);
      c.lineJoin='round'; c.lineCap='round';
      paint();
      if(castsShadow) {
        shade=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(1,1):document.createElement('canvas');
        shade.width=art.width;shade.height=art.height;
        const sctx=shade.getContext('2d');
        sctx.drawImage(art,0,0);
        sctx.globalCompositeOperation='source-atop';
        const g=sctx.createLinearGradient(0,0,0,shade.height);
        g.addColorStop(0,'#302a6450');g.addColorStop(1,'#15113295');
        sctx.fillStyle=g;sctx.fillRect(0,0,shade.width,shade.height);
      }
      c=prev;
    }
    plates.push(prime);
    return (far=false) => { prime(); c.drawImage(far&&shade||art,x,y,w,h); };
  }
  const path = (d,f,w=0,s=ink) => {
    const p = new Path2D(d);
    if (f) {c.fillStyle=f;c.fill(p);}
    if (w) {c.lineWidth=w;c.strokeStyle=s;c.stroke(p);}
  };
  const line = (d,s=ink,w=2) => path(d,null,w,s);
  const dot = (x,y,r,f,w=0,s=ink) => {
    c.beginPath();c.arc(x,y,r,0,PI*2);
    c.fillStyle=f;c.fill();
    if (w) {c.lineWidth=w;c.strokeStyle=s;c.stroke();}
  };
  function glow(x,y,r,color,a=1) {
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,color+'00');
    c.save(); c.globalCompositeOperation='lighter'; c.globalAlpha*=a;
    c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r); c.restore();
  }
  const pivot=(x,y,r)=>{c.save();c.translate(x,y);c.rotate(r);};
  const back=()=>c.restore();
  function bolt(x,y,r=3) {
    dot(x,y,r,ink);
    line('M'+(x-r*.35)+' '+(y-r*.34)+'l'+r*.76+' 0',ash,r*.48);
  }
  function rotor(x,y,r) {
    pivot(x,y,0); c.scale(r/25,r/25);
    dot(0,0,25,steel,4); dot(0,0,19,ink);
    for(let i=0;i<6;i++){
      c.rotate(PI/3);
      path('M-3 -14L-2 -18H4L8 -14Z',i%3===0?red:edge);
    }
    dot(0,0,12,edge,2);dot(0,0,9,void_);
    line('M-5 1L1 -5M-1 5L5 -1',ash,3);
    back();
  }

  // Humerus and hydraulic folding strut
  const spar=cast(-110,-177,149,213,()=>{
    path('M-71 -160L-5 -159L23 -119L27 -43L9 -4L-21 14L-78 -85Z',void_,5);
    path('M-26 -147L-14 -147L16 -115L22 -49L10 -48L4 -113Z',steel,3);
    line('M-6 -128L10 -109L15 -58',hot,4);
    path('M-52 -156L-20 -104L-18 -65L2 -37L-25 -22L-71 -75L-97 -155Z',ash,5);
    path('M-89 -150L-72 -146L-51 -88L-37 -67L-35 -53L-66 -82Z',white);
    path('M-51 -131L-34 -104L-31 -80L-48 -102Z',steel,2);
    path('M-92 -134L-71 -98L-64 -65L-49 -47L-79 -68Z',steel,3);
    line('M-87 -131L-70 -78L-57 -66',ice,2.5);
    line('M-66 -84L-44 -79L-30 -59',ink);
  },true);

  // Wing fingers separate into three swept knife-edged feathers.
  const fan=cast(-79,-239,485,363,()=>{
    // Trailing fin with a row of plasma vents
    path('M21 -19L122 -66L247 4L330 68L217 45L169 55L189 90L112 60L40 49Z',void_,6);
    path('M60 10L154 -21L244 25L277 51L216 39L161 49L97 34Z',steel,3);
    path('M183 35L217 27L276 46L235 31L224 21L304 57L215 40Z',red);
    path('M95 41L157 52L174 77L104 54Z',ash,3);
    path('M88 18L154 18L206 35L145 30L101 40Z',ink);
    line('M114 23H148L175 29',flare,3);
    path('M64 -55L222 -114L238 -72L378 -27L269 -22L211 -13L162 18L90 12L34 36Z',ink,5);
    path('M113 -37L246 -60L350 -30L220 -30L195 -16L116 -4L85 12L72 5Z',edge);
    path('M157 -40L246 -60L318 -40L226 -43L203 -34Z',ash);
    path('M165 -14L211 -27L162 10L126 6L109 16L87 13Z',steel);
    path('M222 -25L312 -26L236 -13L206 0L150 5Z',red,2);
    line('M225 -21L267 -23',gold,2);
    path('M52 6L123 -62L215 -63L183 -41L145 -37L122 -20L73 3Z',void_,3);
    for (let j=0;j<4;j++){
      pivot(117+j*16,-32-j*4,0);
      path('M0 0L13 -14L25 -16L10 -3Z',j<3?red:flare);
      back();
    }

    // Long primaries
    path('M-24 -17L16 -55L129 -127L241 -160L331 -153L396 -138L296 -102L229 -76L173 -55L142 -56L48 19L-10 31Z',void_,5);
    path('M171 -77L215 -108L305 -133L388 -137L263 -104L215 -85L187 -80Z',ash);
    path('M213 -87L258 -110L338 -127L282 -108L249 -90L214 -75L173 -67Z',edge,2);
    path('M212 -120L276 -139L378 -138L287 -131L226 -106Z',white);
    path('M143 -70L205 -100L227 -106L195 -85L170 -72L159 -73L135 -54L110 -47Z',ink);
    path('M60 -27L134 -71L177 -86L136 -61L120 -46L106 -45L58 -8Z',red,2);
    line('M76 -28L131 -63L149 -70',gold,3);
    path('M-33 1L17 -73L120 -140L203 -159L235 -181L326 -202L391 -226L335 -179L285 -147L186 -112L140 -82L83 -69L17 8Z',alloy,6);
    path('M-20 -7L36 -61L90 -95L161 -118L209 -142L289 -164L364 -207L330 -178L282 -148L186 -112L140 -82L83 -69L17 8Z',ash);
    path('M12 -57L120 -140L203 -159L235 -181L326 -202L378 -221L326 -193L238 -173L205 -150L120 -127Z',white);
    path('M284 -148L196 -118L238 -138L250 -150L295 -164L327 -181Z',steel);
    line('M27 -80L67 -89L111 -116L183 -132L202 -155M116 -78L161 -106L184 -112L204 -139L219 -141L236 -159L282 -169',ink,2.25);
    line('M133 -142L204 -161L236 -182L321 -202L386 -225',ice,2.3);
    path('M96 -78L153 -112L187 -122L178 -110L148 -99L139 -87Z',void_,2);
    path('M127 -93L157 -110L181 -118L150 -104Z',red);
    path('M243 -182L282 -191L266 -182L235 -175Z',red);
    bolt(122,-125); bolt(215,-150);
    // Swept crimson unit stripes
    path('M21 -73L66 -101L94 -78L72 -56L51 -35Z',ruby,2.5);
    path('M25 -73L66 -101L84 -84L38 -55Z',red);
    path('M73 -105L82 -110L105 -86L97 -80Z',red);
    line('M22 -74L66 -101',flare,3);

    // Leading hook, closer to camera
    path('M-70 35L-61 -10L-27 -42L3 -55L24 -81L17 -42L68 -39L26 7L14 36L-15 30L-27 7L-44 7Z',ash,5);
    path('M-68 32L-59 -9L-27 -41L4 -53L19 -72L11 -43L-17 -31L-34 -12L-47 -9Z',white);
    path('M-39 3L-27 -15L-17 4L-10 21L7 31L-13 28L-28 4Z',steel);
    path('M12 14L54 -35L65 -38L25 7L15 31Z',edge);
    line('M-56 -9L-29 -32L-14 -34M13 -30L44 -31',ink);
    rotor(0,0,24);
    dot(0,0,7,red);dot(0,0,4,gold);
  },true);

  function wing(t,f,far,charge) {
    const cycle=t*4.2+(far?0.33:0), u=sin(cycle), v=cos(cycle);
    const down=.5-.5*f*u;
    pivot(far?378:411,far?-104:-89,0);
    if(far) c.transform(.71,0,.68,.92,0,0);
    c.transform(1,0,.025-.19*down,1-.47*down,0,0);
    spar(far);
    pivot(-60,-145,-.04+.28*down-.105*f*v);
    fan(far);
    if(!far) {
      if(charge>.01) {
        glow(0,0,44,hot,.74*charge);
        glow(129,-57,68,hot,.47*charge);
      }
      // Periodic travelling glint follows the blade.
      const phase=(t*.64)%1;
      if(phase<.26){
        const q=phase/.26;
        pivot(235+156*q,-182-35*q-9*q*q,-.26);
        const k=.51*sin(PI*q);
        c.scale(k,.68*k);star();back();
      }
    }
    back();back();
  }

  // Counterweight rudder. The forks trail behind the pelvis in a traveling wave.
  const link=cast(-32,-42,108,83,()=>{
    path('M-17 20L-15 -28L31 -23L72 -7L70 15L23 33Z',void_,5);
    path('M0 10L46 1L61 8L22 16Z',red);
    path('M-12 -23L17 -38L65 -17L47 -14L66 2L17 -8L-9 2Z',ash,4);
    path('M-9 -22L16 -35L56 -19L21 -23L0 -16Z',white);
    path('M-6 3L27 -8L8 12L24 31L-15 25L-27 7L-20 -13Z',steel,3);
    rotor(0,0,16);
  });
  const rudder=cast(-33,-76,171,131,()=>{
    path('M-24 6L11 -32L136 -70L58 -16L30 -3L69 8L94 26L16 20L19 44L-9 33Z',steel,5);
    path('M-20 3L12 -30L129 -66L42 -32L24 -11L7 1L-9 27Z',white);
    path('M7 5L48 -30L112 -56L54 -16L23 -5L70 14L14 10Z',red,2);
    path('M20 -3L50 -26L77 -37L51 -21Z',gold);
    rotor(0,0,14);
  });
  function tail(t) {
    pivot(490,-63,.19+.21*sin(t*3));
    for(let i=0;i<4;i++){
      c.rotate(-.085+.135*cos(3*t-.88*i));
      link();c.translate(57,0);c.scale(.962,.89);
    }
    c.rotate(.27*cos(3*t-3.3));rudder();back();
  }

  const leg=cast(-75,-35,134,161,()=>{
    path('M-22 -9L25 -12L43 43L30 76L-35 104L-58 96L-56 73L2 43L-22 29Z',void_,5);
    path('M-53 75L-37 61L18 36L13 56L-47 86Z',edge,3);
    line('M-40 77L3 55',ice,3);
    path('M-73 98L-56 77L-11 68L15 56L7 80L-25 106L-57 110Z',ash,4);
    path('M-66 96L-54 79L-11 72L-35 85Z',white);
    path('M3 72L-17 83L-27 98L-60 105L-28 104Z',steel);
    line('M-10 73L-15 80L-42 91L-49 103',ink,2);
    path('M-33 -7L5 -30L41 -6L52 30L38 69L15 54L-8 43L-10 29L-34 23Z',ash,5);
    path('M-27 -7L26 -14L40 8L33 37L13 39L-4 29L-15 9Z',steel);
    path('M-23 -9L4 -24L37 -6L40 21L28 1Z',alloy);
    path('M-8 5L27 14L22 30L7 28Z',ink);
    line('M4 13L20 18',red,4);
    rotor(19,52,21);bolt(-43,86);
  },true);
  const claws=cast(-90,-28,144,99,()=>{
    path('M-30 -12L15 -5L0 29L-28 29L-56 64L-55 30L-44 14L-62 19L-84 43L-78 12L-60 -4Z',ash,4);
    path('M-49 17L-25 9L-33 23L-52 48L-44 19L-58 19L-78 34L-64 11Z',steel);
    path('M-79 25L-76 12L-54 -2L-30 -3L-54 4Z',white);
    path('M4 -14L38 0L49 30L27 14L0 17L-32 38L-15 7Z',edge,4);
    path('M-32 32L-18 4L-4 -4L5 10L-10 25Z',alloy,3);
    rotor(0,0,19);
  },true);
  function foot(t,far) {
    pivot(far?396:481,far?-14:-25,far?.28:0);
    if(far)c.scale(.86,.87);
    const a=sin(4.2*t+(far?1:0));
    c.rotate(a*.12);
    leg(far);
    pivot(-53,98,.08-a*.19);
    claws(far);back();back();
  }

  const torso=cast(204,-186,398,246,()=>{
    // Dorsal vane and rocket saddle
    path('M347 -128L446 -162L523 -149L584 -122L536 -120L496 -95L460 -53L322 -66Z',steel,6);
    path('M391 -131L448 -158L510 -150L566 -126L508 -128L454 -111Z',alloy,3);
    path('M460 -148L511 -144L540 -133L496 -138Z',ruby);
    line('M410 -137L451 -159L512 -149',ice,2);
    path('M236 -82L293 -139L360 -155L422 -117L494 -111L548 -69L508 -12L448 22L366 47L316 44L253 5Z',void_,6);
    path('M378 -15L436 -39L514 -23L477 12L442 27L411 27L364 44Z',steel,4);
    path('M429 13L475 0L494 -14L519 -23L478 14L442 29L413 30Z',edge,3);
    line('M402 23L448 14L482 -3',red,3);
    path('M339 -70L403 -138L481 -123L526 -99L556 -58L490 -55L459 -18L408 -9L318 -31Z',steel,4);
    path('M380 -55L449 -104L488 -102L507 -83L437 -21L381 3Z',ink,3);
    for(let k=0;k<4;k++){
      pivot(427+12*k,-68+3*k,0);
      path('M0 0L12 -1L-2 23L-12 25Z',k<3?red:flare);
      back();
    }
    path('M409 -109L439 -135L488 -143L541 -120L548 -110L574 -91L512 -92L478 -80L442 -86Z',alloy,5);
    path('M455 -114L499 -125L539 -117L546 -108L568 -93L509 -94L481 -84L447 -87Z',ash);
    path('M451 -113L479 -119L506 -110L486 -94L432 -86Z',steel);
    line('M438 -133L488 -141L538 -121',white,3);
    line('M473 -138L492 -123L534 -116L546 -106',ink,2);
    bolt(524,-104);
    path('M462 -22L500 -70L533 -91L551 -73L521 -56L509 -29L457 -4Z',ash,4);
    path('M471 -27L503 -68L537 -86L507 -57L497 -39Z',white);
    line('M507 -49L502 -37L468 -13',ink,2);
    path('M493 -46L499 -57L524 -65L514 -51Z',red);

    // Front bib
    path('M224 -33L240 -94L272 -104L333 -155L382 -153L361 -105L319 -68L319 0L353 39L320 51L301 40L291 41L256 16Z',ash,5);
    path('M228 -32L250 -79L289 -107L341 -152L375 -150L343 -128L293 -96L270 -23L303 28L335 46L311 45L289 29L256 14Z',alloy);
    path('M231 -26L255 -28L272 0L298 18L274 17L307 42L290 38L254 14Z',edge);
    line('M259 12L280 10L293 20L283 22L310 44',ink);
    path('M266 -76L325 -133L367 -151L337 -112L315 -105L296 -76L299 -28L288 -9L270 -27Z',steel,3);
    line('M269 -80L324 -136L358 -150',ice,3);
    path('M270 -60L298 -98L281 -34Z',red);
    bolt(280,4);
  });
  const turbine=cast(-75,-73,149,146,()=>{
    dot(0,0,61,ink,5);
    for(let i=0;i<8;i++){
      pivot(0,0,PI*i/4+PI/8);
      path('M-25 -55L-12 -64L21 -57L15 -47L-21 -45Z',i<3?edge:(i<5?steel:alloy),3);
      bolt(0,-55,2.8);
      back();
    }
    dot(0,0,47,steel);dot(0,0,42,ink);
    for(let i=0;i<10;i++){
      pivot(0,0,PI*i/5);
      path('M-6 -42L7 -42L2 -33L-10 -33Z',i%2?red:flare);
      back();
    }
    dot(0,0,29,ruby); dot(0,0,26,red); dot(0,0,21,flare);
    dot(0,0,16,gold);dot(0,0,10,white);
  });

  const neck=cast(84,-131,220,196,()=>{
    path('M93 -65L153 -74L211 -78L249 -104L273 -102L289 -24L241 27L185 40L115 17Z',void_,6);
    path('M169 -23L229 -42L255 -38L246 -3L193 27L156 19Z',ink);
    path('M150 17L186 23L245 -8L267 -5L230 29L183 42Z',edge,4);
    line('M162 4L193 7L243 -22L270 -25',red,7);
    line('M162 5L193 8L235 -16',gold,2.5);
    for(let i=0;i<3;i++) {
      pivot(233-i*28,-53+i*13,-.44+i*.12);
      path('M-10 -24L27 -24L22 -3L10 19L11 60L-9 63L-16 22Z',steel,3);
      path('M-9 -22L12 -22L-3 -15L-7 25L-2 56L-9 55L-12 16Z',edge);
      path('M0 24L6 17L6 49L2 43Z',ink);
      line('M8 53L10 59L-8 62',flare,2.5);
      path('M-26 -11L-12 -44L20 -45L49 -52L21 -26L12 0L-9 13Z',ash,4);
      path('M-20 -16L-11 -42L19 -42L41 -48L21 -35L2 -31Z',white);
      path('M-14 -6L13 -26L4 3L-7 9Z',steel);
      bolt(5,-25);
      back();
    }
  });
  const mandible=cast(-51,-58,236,113,()=>{
    path('M-40 -7L-10 3L35 -6L35 -20L50 -13L64 -28L70 -17L83 -24L97 -37L147 -50L166 -18L151 16L110 27L101 35L20 39L-21 24Z',steel,5);
    path('M2 10L24 -10L24 5L35 3L51 -13L52 -1L75 -11L86 -27L103 -17L100 5L28 18Z',alloy,3);
    path('M22 3L6 10L-19 10L-38 -4L-43 -21L-14 2Z',white,3);
    path('M15 13L86 -9L102 -4L118 -21L150 -26L163 5L151 20L116 35L94 49L97 32L38 37L-8 29L-29 12L-41 -12L-15 8Z',ash,4);
    path('M-30 9L-6 19L38 18L76 7L85 13L39 30L-8 27Z',white);
    path('M26 16L89 -5L104 -1L107 7L47 21Z',steel);
    path('M66 28L99 10L132 -8L147 10L101 41L108 23Z',void_);
    path('M104 33L116 12L143 2L135 17Z',red,2);
    line('M45 35L57 27L66 27L100 11M-9 12L-2 19L16 18',ink);
    bolt(25,24,2.4);
  });
  const gun=cast(-21,-62,180,98,()=>{
    path('M-10 -13L46 -29L75 -48L138 -51L150 -15L114 5L65 9L47 15L-6 12Z',ink,4);
    path('M-5 -12L52 -22L41 -10L7 -4L1 6L-5 7Z',edge,2);
    path('M-4 -1L45 -10L60 -26L90 -32L64 -5L42 3L-5 9Z',red,2);
    line('M-2 4L43 -4L61 -18',gold,3);
    dot(0,0,17,void_,4);dot(0,0,12,red);dot(0,0,8,gold);dot(0,0,5,white);
  });

  const skull=cast(-61,-196,329,249,()=>{
    // Dorsal red crest
    path('M20 -41L41 -91L103 -139L136 -138L202 -167L164 -116L114 -100L79 -64Z',ruby,5);
    path('M27 -44L43 -90L102 -136L139 -134L194 -161L155 -132L110 -125L76 -88Z',red);
    line('M49 -91L102 -134L132 -134',flare,3);
    path('M29 -37L65 -90L100 -115L168 -136L202 -155L255 -188L222 -130L197 -108L101 -70Z',alloy,6);
    path('M117 -114L166 -131L198 -149L248 -180L213 -141L163 -118L123 -107Z',white);
    path('M88 -86L162 -116L195 -128L238 -164L224 -131L193 -106L129 -83Z',ash);
    path('M133 -105L187 -121L207 -138L192 -116L138 -96Z',steel,2);
    line('M225 -145L215 -130L203 -124M108 -105L177 -130L193 -142',ink,2);
    line('M166 -137L199 -153L251 -186',ice,2.2);
    // Skull frame and upper fangs
    path('M-45 0L-24 -32L22 -56L78 -95L144 -107L190 -104L174 -48L191 -30L161 -8L132 23L93 9L76 -14L20 1Z',void_,6);
    path('M-22 -4L0 17L4 -7L27 8L31 -10L58 -3L58 -19L80 -6L80 -32L-16 -12Z',alloy,4);
    path('M-4 -3L-1 11L3 -5L26 5L29 -11Z',edge);
    path('M34 -45L71 -72L120 -97L154 -101L138 -46L78 -9L49 -14L21 -18Z',ink);
    // Luminous visor with a single slit pupil
    path('M26 -42L69 -55L124 -92L113 -65L85 -44L63 -28L39 -29Z',ruby,3);
    path('M29 -40L71 -56L119 -88L102 -61L62 -32L42 -32Z',hot);
    path('M34 -40L70 -54L96 -68L76 -46L56 -36L43 -34Z',gold);
    path('M38 -40L67 -50L76 -52L58 -40L45 -36Z',white);
    path('M51 -44L63 -50L58 -35L54 -35Z',ruby);
    dot(54,-43,2,white);
    line('M75 -31L92 -46L107 -53',edge,2.5);
    // Overhanging brow and hooked beak
    path('M-53 28Q-56 -2 -31 -25L3 -44L20 -49L30 -68L78 -100L140 -116L174 -114L121 -89L78 -65L72 -55L30 -42L38 -30L64 -26L47 -12L7 -8L-17 2L-38 4Z',alloy,5);
    path('M-51 15L-46 -2L-30 -19L3 -40L23 -46L34 -66L80 -98L141 -114L97 -95L78 -92L44 -65L35 -52L-12 -30Z',white);
    path('M-47 13L-33 -7L-2 -24L11 -36L22 -32L39 -19L60 -24L46 -13L8 -9L-15 0L-39 3Z',ash);
    path('M-2 -20L15 -37L19 -27L11 -22Z',ink);
    path('M32 -46L77 -87L130 -107L122 -95L76 -68L70 -56Z',ash);
    path('M31 -45L88 -81L74 -65L68 -57Z',steel);
    line('M-19 -30L3 -37L12 -32M24 -45L41 -59L58 -61M82 -96L106 -96L117 -103',ink);
    line('M-43 -7L-29 -23L5 -42L20 -48L32 -66L66 -91',ice,2.6);
    bolt(45,-68,2.5);bolt(27,-18,2.6);
    // Temporal fin stacks
    path('M91 -36L122 -85L169 -108L242 -133L211 -93L190 -73L170 -43L125 -34Z',ash,5);
    path('M107 -50L124 -82L164 -101L233 -126L167 -91L137 -84Z',white);
    path('M137 -67L168 -89L217 -111L197 -90L153 -70Z',ruby,2.5);
    path('M153 -76L168 -89L209 -106L191 -94Z',flare);
    path('M105 -32L175 -68L220 -75L189 -46L151 -25L129 14L115 35L105 9L83 -4Z',steel,5);
    path('M138 3L155 -33L184 -46L211 -70L167 -59L129 -32Z',edge);
    path('M94 -32L110 -49L137 -63L184 -64L169 -51L161 -17L136 13L114 18L91 1L80 -22L55 -22L73 -27Z',alloy,4);
    path('M88 -24L105 -42L133 -60L174 -61L139 -48L116 1L102 -2Z',white);
    path('M116 13L128 -17L167 -43L159 -18L134 11Z',ash);
    path('M85 -17L94 -20L104 7L98 0Z',red);
    rotor(132,-28,23);
    path('M125 -27L133 -36L139 -35L131 -25L141 -26L123 -14L129 -25Z',red);
    bolt(109,-4,2.7);
  });

  const hub=cast(-47,-48,96,95,()=>{
    rotor(0,0,40);
    path('M-37 -11L-15 -37L12 -39L33 -19L26 8L11 32L-14 34L-37 9Z',alloy,4);
    path('M-35 -11L-12 -34L9 -36L29 -18L10 -18L-26 16Z',white);
    path('M-28 12L11 -24L31 -17L25 6L6 24L-13 30Z',ash);
    path('M-28 -3L-12 -23H14L23 -12L13 14L-12 22Z',red,3);
    c.fillStyle=white;
    c.font='italic 900 23px Arial, sans-serif';
    c.fillText('04',-15,7);
    bolt(20,-22);bolt(-17,22);
  });
  const star=cast(-85,-84,170,168,()=>{
    glow(0,0,82,hot,.95);glow(0,0,46,flare,.85);
    dot(0,0,21,red);dot(0,0,18,gold);dot(0,0,14,white);
    path('M-82 0L-7 -5L0 -58L6 -4L82 0L6 4L0 58L-6 4Z',white);
  });

  function render(ctx,t,charge=0,open=0,hurt=0,flap=1) {
    c=ctx; c.save();
    const flicker=sin(43*t)*.07, a=sin(t*4.2);
    const hit=hurt*sin(t*70), g=charge;
    c.translate(hit*4,hit*2);
    wing(t,flap,true,g);
    foot(t,true);
    tail(t);foot(t,false);torso();neck();
    wing(t,flap,false,g);
    pivot(411,-89,-.16*a*flap);hub();back();
    pivot(350,-30,.56*t+g*3);turbine();back();
    glow(350,-30,72+flicker*110+g*55,hot,.3+g*.55);

    // All jaw motion hinges behind the cheek guard, never at the muzzle.
    gun();
    pivot(132,-28,.018*a*(1-open)-.34*open);
    c.translate(-132,28);mandible();back();
    pivot(132,-28,.025*a*(1-open)+.198*open);
    c.translate(-132,28); skull();
    glow(57,-42,33+g*12,hot,.42+g*.27);
    if(g>.15) {
      c.globalAlpha*=(g-.15)/.85; pivot(57,-42,-.07);
      c.scale(1.14,.13);star();back();
    }
    back();
    if(g>0) {
      const s=g*(1.1+flicker)+.07;
      pivot(0,0,t*2.7); c.scale(s,s);star();back();
      glow(0,0,116*g,hot,.7*g);
    }
    if(hurt>0) {
      glow(350,-30,202,'#ffdce9',hurt);
      glow(110,-42,151,'#ffdce9',hurt*.9);
    }
    back(); c=null;
  }
  render.prewarm=()=>plates.forEach(p=>p());
  return render;
})();
