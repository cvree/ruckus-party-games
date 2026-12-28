// Run with Node 22.15+ from game/. Real games, robots, Show timers, Three geometry,
// FX jobs and cue selection. Stand-ins for pixels, transport and Web Audio output.
// Logs accepted cues, NOT proof of browser playback or final mix headroom.
import { registerHooks } from 'node:module';
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
const three = new URL('../public/vendor/three.module.js', import.meta.url).href;
registerHooks({ resolve(spec, context, next) {
  return spec === 'three' ? { url:three, shortCircuit:true } : next(spec, context);
}});
let seed = 20261227;
Math.random = () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296);
const noop = () => {};
function stub() {
  return new Proxy(function(){}, {
    get(o,k) {
      if (k === Symbol.toPrimitive) return () => 0;
      if (k in o) return o[k];
      if (k === 'then') return;
      if (k === Symbol.iterator) return function*(){};
      return o[k] = stub();
    },
    apply: stub, construct: stub
  });
}
Object.assign(globalThis, { location:{hash:'',href:'http://localhost/'}, window:globalThis,
  matchMedia:()=>({matches:false}), document:stub(), innerWidth:1280, innerHeight:720,
  devicePixelRatio:1, localStorage:{}, sessionStorage:{}, Image:stub(), addEventListener:noop });
const { Show,GAMES } = await import('../public/js/show.js');
const { Phone } = await import('../public/js/phone.js');
const THREE = await import('three');
const { Audio } = await import('../public/js/core/audio.js');
const { Hero } = await import('../public/js/core/hero.js');
const { FX } = await import('../public/js/core/fx.js');
const { CAST } = await import('../public/js/core/meta.js');
const { Seats } = await import('../public/js/seats.js');
const heroes = Object.fromEntries([...CAST,'val'].map(id => [id,new Hero(id)]));

// Both controls on the actual wait screen must send actions with hush enabled.
const buttons = [];
const make = document.createElement;
document.createElement = kind => {
  const el = stub();
  if (kind === 'button') buttons.push(el);
  return el;
};
const sent = [];
Phone.prototype.s_wait.call({act:(k,v,hush)=>sent.push([k,hush])},{h:'lefty'},stub());
for (const b of buttons) b.onpointerdown({preventDefault:noop});
assert.deepEqual(sent,[['btn',true],['btn2',true]]);
document.createElement = make;
const report = {};
for (const id of Object.keys(GAMES)) {
  const S = new Show(), counts = {}, plays = [];
  const E = Object.assign(stub(), { scene:new THREE.Scene(), cam:new THREE.PerspectiveCamera(), tick:dt=>dt, update:noop });
  const ui = Object.assign(stub(), { wipe:async(i,f)=>f(), tags:new Map(), clock:()=>stub() });
  const A = new Audio(), x = stub();
  x.createGain = x.createStereoPanner = x.createBufferSource = () => {
    const a = stub(); a.connect = o => o; return a;
  };
  const inc = n => counts[n] = (counts[n] || 0) + 1;
  Object.assign(A, {x, mf:stub(), sfx:stub(), tick:noop, tone:noop, noise:noop, pump:noop,
    babble:()=>1, vacuum:noop, show:S});
  A.arcade.attach(x,A.sfx);
  A.arcade.bank = {raw:{},zero:.1};
  A.trace = (name,take,end,active) => {
    assert.ok(!A.quiet());
    inc(name);
    if (!take) return;
    const q = active.at(-1);
    const play = {name,take,start:A.t,end,gain:q.gain.gain.value,speed:q.source.playbackRate.value};
    q.source.stop = t => play.end = Math.min(play.end,t);
    plays.push(play);
    for (const [c,limit] of [['boing',3],['clang',2],['crowd',1]]) {
      assert.ok(active.filter(a=>a.channel===c).length <= limit);
    }
  };
  Object.assign(S, { E,ui,A,heroes,fx:new FX(E.scene),W:stub(),seats:new Seats(S),
    pad:stub(),picker:stub(),val:heroes.val,phase:'game',publish:noop });
  S.seats.tick = S.W.update = noop;
  S.W.hype = .2;
  for (let i=0;i<6;i++) S.add({ hero:CAST[i],bot:true });
  S.hold();
  S.act(S.players[0],'btn');
  S.act(S.players[0],'btn2');
  assert.deepEqual(counts,{});
  S.unhold();
  let done = false, error;
  S.run(id).then(()=>done=true,e=>{error=e; done=true;});
  for (let f=0; f<9000 && !done; f++) {
    A.at = S.now;
    S.frame(1/30,false);
    await new Promise(r=>setImmediate(r));
  }
  if (error) throw error;
  assert.ok(done,id+' timed out');
  report[id] = {seconds:+S.now.toFixed(2),counts,plays};
  console.log(id,report[id].seconds,JSON.stringify(counts));
}
if (process.argv[2]) writeFileSync(process.argv[2],JSON.stringify(report));
