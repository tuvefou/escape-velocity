// Headless regression suite. Run with "node tools/test.cjs".
// Simulation uses actual game buttons and 120 Hz collision logic, no renderer.
'use strict';
const assert = require('node:assert/strict');
const {Flight, replayKeys, HZ, total, chart} = require('../flight.js');
const buttons = ['jump', 'down', 'dash'];
const asMs = ticks => Math.round(ticks * 1000 / HZ);
const rng = seed => () => (seed = (Math.imul(1664525, seed)+1013904223)>>>0) / 2**32;

function run(f, until=total, keys=replayKeys) {
  while(f.tick < until && f.state === 'run') f.step(...keys(f));
  return f;
}
function summary(f) {
  return [f.state,f.tick,f.stage,f.score,f.chain,f.top,f.gems,f.cores,f.seed];
}
function expectLoss(f, kind) {
  assert.equal(f.state,'lost', 'Expected collision with '+kind);
  assert.equal(f.cause,kind);
  const snap=summary(f);
  for(let i=0; i<10; i++)f.step(true,true,true);
  assert.deepEqual(summary(f),snap,'Post-loss input should be ignored');
}

// Record the real automatic inputs as spans. Reuse them below to test individual
// omissions, timing uncertainty, and steps in adjacent frames.
const baseline=new Flight(), checkpoints=[], spans=[], active=[];
while(baseline.tick < total && baseline.state==='run') {
  const input=replayKeys(baseline);
  input.forEach((held,b)=>{
    if(held && !active[b]) {
      active[b]={b,start:baseline.tick+1};
      spans.push(active[b]);
    }
    if(held)active[b].end=baseline.tick+1;
    else active[b]=null;
  });
  baseline.step(...input);
  if(baseline.tick===baseline.checkpoint?.tick) checkpoints.push({...baseline.checkpoint});
}
assert.equal(baseline.state,'won', 'Full replay should finish');
assert.equal(baseline.tick,total);
assert.equal(baseline.chain,chart.length);
assert.equal(baseline.top,chart.length);
assert.equal(baseline.gems,baseline.stars.length);
assert.equal(baseline.cores,chart.filter(e=>e[1]==='C').length);
assert.ok(baseline.obstacles.every(o=>o.passed));
assert.deepEqual(summary(baseline),summary(run(new Flight())));
assert.deepEqual(checkpoints.map(cp=>cp.tick/HZ),[32,64]);
console.log('Story: %ds, %d clears, %d gems, %d cores, %d points.',
            baseline.time,baseline.chain,baseline.gems,baseline.cores,baseline.score);
for(const checkpoint of checkpoints) {
  const f=new Flight({checkpoint}), snap=JSON.stringify(checkpoint);
  assert.equal(f.tick,checkpoint.tick);
  assert.equal(f.stage,checkpoint.stage);
  assert.ok(f.obstacles.every(o=>o.passed===(o.tick < f.tick)));
  assert.ok(f.stars.every(g=>g.got===(g.t < f.time)));
  run(f);
  assert.equal(f.state,'won');
  assert.equal(f.gems,baseline.gems);
  assert.equal(f.cores,baseline.cores);
  assert.equal(snap,JSON.stringify(checkpoint));
  assert.deepEqual(summary(f),summary(run(new Flight({checkpoint}))));
  console.log('Checkpoint %ds -> %s, top %d, score %d (%d versus no restart).',
               checkpoint.tick/HZ,f.state,f.top,f.score,f.score-baseline.score);
}
for(let b=0;b<3;b++) {
  const f=run(new Flight(),total,f=>replayKeys(f).map((x,j)=>j!==b && x));
  expectLoss(f,['J','D','B'][b]);
  console.log('No %s -> %s collision at %ss.',buttons[b],f.cause,f.time.toFixed(3));
}

// Preserve actual positions, speeds and collision windows; isolate one encounter.
// The same isolated scenario can be evaluated for arbitrary button spans.
const cases=baseline.obstacles.map(o=>{
  const actions=spans.filter(s=>s.start>=o.tick-HZ && s.start<=o.tick+o.zone);
  assert.equal(actions.length,o.k==='W'?2:1, 'Input count for '+o.k+' @'+o.t);
  const f=new Flight(), obstacle={...o,passed:false,broken:false};
  f.obstacles=[obstacle]; f.stars=[]; f.sound=()=>{};
  function simulate(inputs) {
    f.tick=o.tick-2*HZ;
    f.state='run'; f.cause=null; f.buffer=-100; f.fx=[]; f.down=false;
    f.boost=f.cd=f.jumps=f.tuck=f.v=f.y=0;
    obstacle.passed=obstacle.broken=false;
    while(f.tick < o.tick+o.zone+1 && f.state==='run') {
      const now=f.tick+1;
      let a=false,d=false,b=false;
      for(const s of inputs)if(s.start<=now && s.end>=now) {
        if(s.b===0)a=true; else if(s.b===1)d=true; else b=true;
      }
      f.step(a,d,b);
    }
    return f;
  }
  assert.ok(simulate(actions).obstacles[0].passed);
  for(const s of actions)expectLoss(simulate(actions.filter(p=>p!==s)),o.k);
  // The pack only discharges into a lock or a core.
  const collide=o.tick-o.zone;
  const boosted=simulate([{b:2,start:collide,end:collide}]);
  if(!'BC'.includes(o.k))expectLoss(boosted,o.k);
  else assert.ok(boosted.obstacles[0].broken);
  if('HD'.includes(o.k)) {
    expectLoss(simulate([{b:1,start:collide,end:o.tick+o.zone-1}]),o.k);
    assert.ok(simulate([{b:1,start:collide,end:o.tick+o.zone}]).obstacles[0].passed);
  }
  return {o,actions,simulate};
});
console.log('All %d required inputs tested separately for omissions. Dash and slide edges passed.',spans.length);

// Find the uninterrupted tolerance around the suggested input, moving each
// action independently and holding the other button times fixed.
const margins={};
for(const {o,actions,simulate} of cases) {
  actions.forEach((s,index)=>{
    const key=o.k+(actions.length===2 ? (index+1) : '');
    function edge(direction){
      for(let delta=1;delta<=HZ;delta++){
        const shifted=actions.map(p=>p!==s?p:{...s,start:s.start+delta*direction,end:s.end+delta*direction});
        if(simulate(shifted).state==='lost')return delta-1;
      }
      return HZ;
    }
    const [early,late]=[edge(-1),edge(1)];
    assert.ok(early>=6 && late>=6,'<50ms margin at '+o.t+' for '+key);
    const prev=margins[key]||[HZ,HZ];
    margins[key]=[Math.min(prev[0],early),Math.min(prev[1],late)];
  });
}
console.log('Safe shift per button in ms (worst over chart):',
            Object.fromEntries(Object.entries(margins).map(([k,[a,b]])=>[k,[-asMs(a),asMs(b)]])));

function withJitter(seed,maxTicks,centered=false) {
  const random=rng(seed), frames=new Uint8Array(total+2);
  for(const {o,actions} of cases)for(const [index,s] of actions.entries()) {
    const shift=Math.round((2*random()-1)*maxTicks);
    // Centered strategy uses the same three controls with extra time between
    // a vulnerable landing and the hazard. Compare to the cinematic replay.
    const start=!centered ? s.start : o.k==='W' ? o.tick+[-72,-25][index] :
                 s.b===2 ? o.tick-39 : s.start;
    for(let i=start+shift;i<=start+shift+s.end-s.start;i++)frames[i]|=1<<s.b;
  }
  return f=>{const flags=frames[f.tick+1];return [!!(flags&1),!!(flags&2),!!(flags&4)]};
}
for(const centered of [false,true])for(const maxTicks of [6,12,18]) {
  const misses=[];
  for(let i=0;i<40;i++) {
    const f=run(new Flight(),total,withJitter(1024+i,maxTicks,centered));
    if(f.state!=='won')misses.push(f.cause+'@'+f.time.toFixed(2));
  }
  console.log('%s input jitter ±%d ms: %d/40 wins. %s',centered?'Centered':'Replay',asMs(maxTicks),40-misses.length,
              misses.length ? 'Sample losses: '+misses.slice(0,3).join(', ') : '');
  if(maxTicks<=(centered?12:6))assert.equal(misses.length,0,'Timing margin regression');
}

// Sample long runs well past the endless-mode speed cap and several stage loops.
// Also check that the generated data remains bounded as played events roll off.
function endurance(seed,seconds) {
  const f=new Flight({endless:true,seed});
  let maxObstacles=0,maxGems=0;
  while(f.tick < seconds*HZ && f.state==='run') {
    f.step(...replayKeys(f));
    maxObstacles=Math.max(f.obstacles.length,maxObstacles);
    maxGems=Math.max(f.stars.length,maxGems);
  }
  assert.equal(f.state,'run', 'Seed '+seed+' lost to '+f.cause+' at '+f.time+'s');
  assert.equal(f.stage,Math.floor(seconds/32)%3);
  assert.equal(f.checkpoint,null);
  assert.ok(maxObstacles<16 && maxGems<100);
  assert.ok(f.chain>seconds/3);
  return summary(f);
}
const seeds=[0,594,0xffffffff,...Array.from({length:29},(_,i)=>Math.imul(i+1,987654321)>>>0)];
let clears=0;
for(const seed of seeds)clears+=endurance(seed,240)[4];
assert.deepEqual(endurance(594,240),endurance(594,240));
console.log('Endless: %d seeds × 240s, %d clears. Repeat seed deterministic.',seeds.length,clears);
console.log('PASS');
