import assert from 'node:assert/strict';
import { Audio } from '../public/js/core/audio.js';
import { TAKES } from '../public/js/core/takes.js';
import { Bag, loadArcade } from '../public/js/core/arcade.js';
globalThis.location = {hash:''}; globalThis.matchMedia = () => ({matches:false});
const { jump } = await import('../public/js/core/run.js');

for (const list of Object.values(TAKES)) {
  const bag = new Bag();
  let prev;
  for (let round=0; round<100; round++) {
    const batch = list.map(() => bag.next(list.length));
    assert.equal(new Set(batch).size, list.length);
    if (list.length > 1) assert.notEqual(prev, batch[0]);
    prev = batch.at(-1);
  }
}
const saved = global.fetch;
global.fetch = async () => ({ ok:false });
assert.equal(await loadArcade(), null);
global.fetch = saved;
const node = () => ({connect(out){return out},gain:{setTargetAtTime(){}},pan:{}, playbackRate:{},start(){},stop(){}});
const A = new Audio();
A.x = {currentTime:0,createGain:node,createBufferSource:node,createStereoPanner:node};
A.sfx = node();
A.arcade.attach(A.x,A.sfx);
let fallback = 0;
A.tone = A.noise = () => fallback++;
A.play('boing');
assert.ok(fallback);
A.x.currentTime = 1;
A.arcade.bank = {raw:{},zero:.1};
fallback = 0;
for (const n of ['boing','clang','gasp','laugh']) for (let i=1;i<=8;i++) A.play(n,1,i,{volume:i});
const live = A.arcade.active;
assert.equal(live.length,6);
assert.equal(live.filter(q=>q.channel==='boing').length,3);
assert.equal(live.filter(q=>q.channel==='clang').length,2);
assert.equal(live.filter(q=>q.channel==='crowd').length,1);
assert.ok(live.filter(q=>q.channel==='clang').every(q=>q.level>5));
assert.equal(fallback,0);
assert.equal(jump({held:true},{k:{}}),false);
console.log('Shuffle cycles, fallback, replacement, caps, stealing and held jump passed.');
