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
const node = () => ({connect(out){return out},gain:{setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){}},pan:{}, playbackRate:{},start(){},stop(){}});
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
const calls = [];
A.trace = (...args) => calls.push(args);
A.clearStage();
A.show = {game:{live:true},held:false};
A.scene = 'flinch';
A.timed(true);
for (const key of Object.keys(TAKES)) A.play(key);
assert.equal(calls.length,0);
A.timed(false);
A.scene = 'cereal';
A.play('slam');
assert.equal(calls.pop()[0], 'clang');
A.show.gore = false;
A.play('squish');
assert.equal(calls.pop()[0], 'thud');
A.play('tickets',1,0,{duration:1.45});
assert.equal(calls.pop()[2],2.45);
A.show.held = true;
A.play('boing');
assert.equal(calls.length,0);
A.show.held = false;
let scheduled;
A.show.after = (dt, f) => { assert.ok(dt>=.15 && dt<=.35); scheduled=f; };
const random = Math.random;
Math.random = () => .1;
A.play('cheer');
assert.equal(calls.length,0);
A.clearStage();
scheduled();
assert.equal(calls.length,0);
A.play('gasp');
scheduled();
assert.equal(calls.pop()[0],'gasp');
Math.random = random;
console.log('Timed silence, scene remap, dry fallback, ticket sync and delayed cancellation passed.');

// On a safe stage, only the first toy may keep laughing inside three minutes.
A.clearStage();
A.show = {game:null,held:false};
Math.random = () => .01;
for (const [t,full] of [[10,true],[14,false],[191,true]]) {
  A.at = t;
  A.play('laugh',1,0,{take:2,audience:true});
  assert.equal(calls.pop()[2]-t > 1, full);
}
Math.random = random;
A.clearStage();
A.at = 401;
A.show.game = {};
A.play('laugh',1,0,{take:2,audience:true});
assert.ok(calls.pop()[2]-401 < .8);
console.log('Rare tail cooldown and gameplay exclusion passed.');

// Exercise the real index and loader with a locally decoded MP3, including
// a decoder that preserves leading encoder padding. Optional without ffmpeg.
const {spawnSync} = await import('node:child_process');
const data = spawnSync('ffmpeg',['-v','error','-i','public/snd/arcade.mp3','-f','f32le','-'],{maxBuffer:16*1024*1024});
if (data.error?.code === 'ENOENT') console.log('Skipped MP3 check (ffmpeg unavailable)');
else {
  assert.equal(data.status,0);
  const pcm = new Float32Array(data.stdout.buffer,data.stdout.byteOffset,data.stdout.byteLength/4);
  const padded = new Float32Array(pcm.length+1152);
  padded.set(pcm,1152);
  global.fetch = async () => ({ok:true,arrayBuffer:async()=>padded.buffer});
  const bank = await loadArcade({decodeAudioData(bytes,ok) {
    ok({sampleRate:48000,duration:padded.length/48000,getChannelData:()=>new Float32Array(bytes)});
  }});
  global.fetch = saved;
  assert.ok(Math.abs(bank.zero-.124)<.001);
  const slices = Object.values(TAKES).flat();
  assert.equal(slices.length,58);
  for (const [start,duration] of slices) {
    const i = Math.round((bank.zero+start)*48000);
    const frames = padded.subarray(i,i+Math.round(duration*48000));
    assert.ok(frames.some(v=>Math.abs(v)>.04));
    assert.ok(frames.every(v=>Math.abs(v)<1));
  }
  console.log('All 58 decoded takes, alignment, signal and peak checks passed.');
}
