// PULL THE PLUG. The end of the night. Hubert is in front of the exit, and for once everybody is on the same side.
// Red kills you, yellow is a hammer, a hammer goes in his eye. When he is done for, all of you pull his plug out of the wall.
// Nobody is out: dead is two seconds. Everybody wins together or nobody does, and whoever threw the most comes first.
import * as THREE from 'three';
import { clamp, lerp } from '../core/sdf.js';
import { G, put, sign, text } from '../core/set.js';
import { merge, at } from '../core/geo.js';
import { C } from '../core/grunge.js';
import { V, pick, flat, loose } from '../core/arena.js';
import { Hubert, RED } from '../core/hubert.js';
import { steer } from '../core/run.js';
import { el } from '../ui.js';
import { HubertGame, geos } from './hubert.js';
const SEC = 65, BACK = 2.2, SUN = '#ffd23a', BEG = ['NO.', 'STOP THAT.', 'WE ARE FRIENDS.', 'PLEASE.', 'I CAN CHANGE.', 'NOT THE PLUG!'];
let GEO; const mine = () => GEO ||= {
  hammer: merge([[G.cyl(.09, .11, 1.25, 7), '#b5793a', at(0, .1, 0)], [G.box(.92, .42, .42, .06), SUN, at(0, .78, 0)], [G.box(.12, .5, .5, .04), '#fff4c0', at(.44, .78, 0)], [G.box(.12, .5, .5, .04), '#fff4c0', at(-.44, .78, 0)]]),
  plug: merge([[G.box(1, .95, .8, .12), '#26282e', at(.35, 0, 0)], [G.cyl(.2, .34, .6, 8), '#8e1410', at(1.05, 0, 0, 0, 0, -Math.PI / 2)], ...[-.24, .24].map(z => [G.box(.8, .16, .12, .01), '#d3dae6', at(-.5, 0, z)])]),
  socket: merge([[G.box(1.1, 3, 2, .1), '#6d746f', at(0, 1.5, 0)], [G.box(.16, 1.5, 1.5, .05), '#e8e2cc', at(.56, 1.5, 0)], [G.box(.1, .2, .16, .01), '#14110d', at(.62, 1.5, -.24)], [G.box(.1, .2, .16, .01), '#14110d', at(.62, 1.5, .24)], [G.box(1.14, .24, 2.04, .02), C.hazard, at(0, 2.75, 0)]]),
};
export class Plug extends HubertGame {
  static info = { fresh: 1 };
  constructor(S) { super(S); this.late = Infinity; this.hm = []; this.fly = []; this.max = this.hp = 4 + S.players.length * 5; this.stage_ = 0; this.sock = V(-this.HX + .2, 0, 1.2); }
  build() {
    super.build(); const { g, Z0, HX } = this; // the way out, and who is standing in it
    const d = loose(g); d.position.set(0, 0, Z0 - 6); put(d, G.box(7.4, 7.4, .2, .02), C.hazard, 0, 3.2, 0); this.door = put(d, G.plane(6.6, 7), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9a8') }), 0, 3.1, .14); this.door.castShadow = false;
    sign(d, 3.2, 1.1, (c, w, h) => { c.fillStyle = '#10140c'; c.fillRect(0, 0, w, h); text(c, 'EXIT', w / 2, h * .54, h * .82, '#b6dc5a'); }, -5.6, 5.4, .2, { k: 1.5 }); sign(d, 3.2, 1.1, (c, w, h) => { c.fillStyle = '#10140c'; c.fillRect(0, 0, w, h); text(c, 'EXIT', w / 2, h * .54, h * .82, '#b6dc5a'); }, 5.6, 5.4, .2, { k: 1.5 });
    this.wall_ = loose(g); this.wall_.visible = false; const s = put(this.wall_, mine().socket, { vertexColors: true, roughness: .6, mute: .2 }); s.position.set(-HX + .2, 0, 1.2); this.pl = put(this.wall_, mine().plug, { vertexColors: true, roughness: .5, metalness: .2, mute: .15 }); this.pl.userData.noBatch = 1;
    this.cord = new THREE.InstancedMesh(G.cyl(.13, .13, 1, 7), new THREE.MeshStandardMaterial({ color: '#c22a1a', roughness: .5 }), 30); this.cord.frustumCulled = false; this.cord.userData.noBatch = 1; this.wall_.add(this.cord);
  }
  bar() { const b = this.hud = el('div', 'boss'), f = el('i'), s = el('s'); b.append(s, f, el('b', '', 'HUBERT')); b.set = (k, pull) => { f.style.transform = `scaleX(${clamp(k)})`; s.style.transform = `scaleX(${clamp(k)})`; if (pull) { b.classList.add('pull'); b.lastChild.textContent = 'PULL!'; } }; b.set(1); document.getElementById('hud').append(b); }
  async play() {
    const { S, P, hub } = this, n = P.length; for (const p of P) { p.hits = 0; p.yank = 0; p.out = 0; p.back = 0; }
    await S.intro({ name: 'Pull the Plug', how: 'All of you against Hubert. Hammers go in his eye.', song: 'duel', mood: 'night', c: RED, set: () => { S.W.solo(true); P.forEach((p, i) => { this.spawn(p, (i - (n - 1) / 2) * Math.min(1.7, this.HX * 1.7 / n), this.Z1 - 1.6 - (n > 6 ? i % 2 * 1.3 : 0), Math.PI, .8); if (!p.bot) S.ui.tag(p); }); S.E.shot([0, 3, 9], [0, 2.9, this.Z0 - 3.6], 46, 1, true); S.E.shadowSize(12 * this.K); } });
    hub.say('NOBODY LEAVES.', 1.7); hub.laugh(1.3); S.E.shot([0, 2.2, 5.2], [0, 3.1, this.Z0 - 3.6], 40, 1.2); await S.wait(1.6); this.cam(2.4); this.pads(P, 'DASH', 0, 'Grab the yellow hammers'); this.live = 1; this.bar(); this.help('[W] [A] [S] [D] or [mouse] run  [space] dash', 'Yellow: grab it. Red: run');
    await S.countdown('GET HIM!'); this.on = 1; this.pads(P, 'DASH', 1, 'Grab the yellow hammers'); this.next = 1.4; this.plan = ['roll', 'drop', 'roll', 'drop', 'saw']; for (let i = 0; i < this.many_(); i++) this.hammer(); const ck = S.ui.clock(); S.ui.panel(ck);
    await S.until(() => { ck.set(SEC - this.t); return this.hp <= 0 || this.t > SEC || this.gone_; }); this.on = 0; this.sweep(); S.ui.panel(); const won = this.hp <= 0; if (won) await this.unplug(); else await this.lost();
    const g = S.rank(P, p => p.hits * 1000 + Math.min(999, p.yank)), a = this.most(p => p.hits, 2), b = this.most(p => p.yank, 12), c = this.most(p => p.stats.dodges, 2), z = this.most(p => p.died || 0, 2); this.title = won ? 'HUBERT IS OFF' : 'HUBERT WINS'; if (won) S.after(.1, () => { for (const p of P) p.hero.act('cheer', 'joy'); }); /* nobody sulks: everybody won */
    this.lineup = () => { S.ui.untag(); P.forEach(p => { if (!p.away) { const i = P.indexOf(p), two = n > 6 ? i % 2 : 0; S.put(p, (i - (n - 1) / 2) * Math.min(1.75, 12 / n), 0, this.mz + 1.4 - two * 1.5); } }); S.E.shot([0, 3.6, this.mz + 11 + n * .25], [0, 2.1, this.mz - 1], 38, 2.4); };
    await this.finish(g, won ? `${g[0].map(p => p.name).join(' and ')} hit him most. The door is open` : 'He is bored now. One of you may go', [a && [a, 'Hammer Time', ` hit him ${a.hits} times`], b && [b, 'Strong Thumbs', ` pulled ${b.yank} times`], z && [z, 'Brave, or Slow', ` died ${z.died} times`], c && [c, 'Hard to Kill', ' made him miss']]);
  }
  sweep() { for (const o of this.l) { this.S.fx.puff(o.x, .6, o.z, 4, 3); this.g.remove(o.g); o.mark && this.g.remove(o.mark); } this.l = []; this.beam.visible = false; for (const h of [...this.hm, ...this.fly]) { this.g.remove(h.g); h.m && this.g.remove(h.m); } this.hm = []; this.fly = []; }
  // ---------------------------------------------------------------- hammers
  many_() { return Math.max(2, Math.ceil(this.P.length * .7)); }
  hammer() {
    let x, z, n = 0; do { x = (Math.random() * 2 - 1) * (this.HX - 1); z = lerp(this.Z0 + .8, this.Z1 - .8, Math.random()); } while (++n < 14 && (this.hm.some(h => Math.hypot(h.x - x, h.z - z) < 2.4) || this.up.some(p => Math.hypot(p.k.x - x, p.k.z - z) < 2.2)));
    const g = loose(this.g), m = flat(new THREE.RingGeometry(.6, .8, 28), SUN, .8); put(g, mine().hammer, { vertexColors: true, roughness: .35, metalness: .25, mute: .05 }).rotation.z = .35; m.position.set(x, .06, z); this.g.add(m); this.hm.push({ g, m, x, z, t: 0, y: 7 });
  }
  grab(p, h) { const { S } = this; this.g.remove(h.m); this.hm.splice(this.hm.indexOf(h), 1); h.a = V(p.k.x, 1.5, p.k.z); h.t = 0; h.p = p; this.fly.push(h); p.hero.act('shove', 'angry'); p.hero.squash(1.25, 3); S.A.play('fling', 1, p.k); }
  eyeAt() { return V(this.hub.g.position.x, this.hub.g.position.y + 2.45 * 1.42, this.hub.g.position.z + 2); }
  ouch(p) {
    const { S, hub } = this, e = this.eyeAt(); S.fx.stars(e.x, e.y, e.z, 9, SUN); S.A.play('clang', .9 + Math.random() * .3, e); S.E.shake(.22); hub.body.rotation.z += (Math.random() - .5) * .5; hub.mood('dazed', .35); p.hits++; if (!p.bot) S.reward(p, 'get', { txt: 'HIT', k: p.hits - 1 }); if (this.hp <= 0) return;
    this.hp -= this.t > 45 ? 2 : 1; /* the last twenty seconds are kind */ this.hud.set(this.hp / this.max); this.hud.classList.remove('hit'); void this.hud.offsetWidth; this.hud.classList.add('hit'); if (this.hp <= 0) return; const k = this.hp / this.max;
    if (this.stage_ < 1 && k <= .66 || this.stage_ < 2 && k <= .33) { // he sits down for a moment, and gets up worse
      this.stage_++; S.fx.mop(); this.daze = 2.2; hub.mood('dazed', 2.2); this.l = this.l.filter(o => { S.fx.puff(o.x, .6, o.z, 4, 3); this.g.remove(o.g); o.mark && this.g.remove(o.mark); return false; }); this.beam.visible = false; S.ui.slam(this.stage_ < 2 ? 'HE FELT THAT' : 'NEARLY', this.stage_ < 2 ? 'Keep going' : 'Now he is angry', { t: 1.2, size: 'lo', c: SUN }); hub.say(this.stage_ < 2 ? 'OW. HOW DARE YOU.' : 'I WILL DELETE YOU.', 1.8); S.room('cheer', .2); S.E.shake(.5); S.A.speed(1 + this.stage_ * .1); this.plan = this.stage_ < 2 ? ['laser', 'wall', 'drop', 'drop'] : ['wall', 'saw', 'laser', 'roll', 'roll'];
    }
  }
  // ---------------------------------------------------------------- dead is two seconds
  throw_(k) { if (this.up.length) super.throw_(k); }
  kill(p) { const { S, hub } = this; if (!this.on || !p.up || p.k.inv > 0) return; p.up = false; p.back = BACK; p.died = (p.died || 0) + 1; p.stats.falls++; S.splat(p, { y: 0, k: .5, lens: false }); this.say(p.k.x, p.k.z, pick(['SPLAT', 'DUMB', 'OOPS', 'BYE']), RED); if (!(this.daze > 0) && hub.mood_ === 'mean') hub.laugh(.7); }
  revive(p) { const x = (Math.random() * 2 - 1) * this.HX * .6; this.spawn(p, x, this.Z1 - .7, Math.PI, .8); p.k.inv = 1.5; this.S.fx.puff(x, .5, this.Z1 - .7, 6, 3); }
  gone(p) { p.up = false; p.back = 0; p.hero.root.visible = false; this.S.ui.untag(p); }
  tap(p, n) { if (!this.pulling || p.away) return; n = Math.min(n, 4); p.yank += n; p.tug = 1; this.pw += n / this.need_; if (Math.random() < .14) this.S.A.play('creak', 1.1, p.hero.root.position); }
  act(p, kind) { if (this.pulling) { if (kind === 'btn' || kind === 'click') this.tap(p, 1); } else if (p.up) super.act(p, kind); }
  think(p) {
    super.think(p); const k = p.k, b = k.hb ||= { t: 0 }; if ((b.t -= .05) < 0 || !this.hm.includes(b.h)) { b.t = .5 + Math.random() * (1.6 - p.skill); b.h = [...this.hm].sort((a, c) => Math.hypot(a.x - k.x, a.z - k.z) - Math.hypot(c.x - k.x, c.z - k.z))[Math.random() < .3 ? 1 : 0] || this.hm[0]; } const h = b.h; if (!h) return; const dx = h.x - k.x, dz = h.z - k.z, l = Math.hypot(dx, dz) || 1; steer(p, k.ax * 1.15 + dx / l * .85, -k.ay * 1.15 + dz / l * .85);
  }
  update(dt) {
    const s = Math.min(dt, .05), { S } = this; super.update(dt);
    if (this.on) {
      for (const p of this.P) if (!p.up && !p.away && (p.back -= s) <= 0) this.revive(p);
      if (this.hm.length < this.many_() && (this.hmT = (this.hmT ?? .6) - s) < 0) { this.hmT = .55; this.hammer(); }
      for (const h of [...this.hm]) { h.t += s; h.y = Math.max(0, h.y - s * 16); h.g.position.set(h.x, .75 + h.y + Math.sin(h.t * 4) * .12, h.z); h.g.rotation.y += s * 3; h.g.scale.setScalar(1.35); h.m.material.opacity = .55 + .35 * Math.sin(h.t * 7); if (h.y < .5) { const p = this.up.find(p => Math.hypot(p.k.x - h.x, p.k.z - h.z) < 1.05); if (p) this.grab(p, h); } }
    }
    for (const h of [...this.fly]) { h.t += s / .42; const u = Math.min(1, h.t); h.g.position.lerpVectors(h.a, this.eyeAt(), u); h.g.position.y += Math.sin(u * Math.PI) * 2.2; h.g.rotation.x -= s * 19; h.g.scale.setScalar(1.35 + u * .4); if (u >= 1) { this.g.remove(h.g); this.fly.splice(this.fly.indexOf(h), 1); if (this.on) this.ouch(h.p); } }
    if (this.wall_.visible) this.tow(s);
  }
  // ---------------------------------------------------------------- the plug
  spot(i) { const n = this.P.length, two = n > 6; return [this.sock.x + 3.1 + (two ? i >> 1 : i) * (two ? 1.5 : 1.45), 1.2 + (two ? (i % 2 ? -.62 : .62) : 0)]; }
  async unplug() {
    const { S, P, hub } = this, n = P.length; hub.mood('dazed', 9); S.E.slowmo(.3, .7); S.ui.slam('HE IS DOWN', '', { t: 1.1, size: 'lo', c: SUN }); S.A.play('slam'); S.E.shake(.6); await S.wait(.9);
    await S.ui.wipe(pick(P).heroId, () => { S.fx.mop(); this.live = 0; this.wall_.visible = true; this.pw = 0; this.sl = 0; this.need_ = 1; P.forEach((p, i) => { const [x, z] = this.spot(i); this.spawn(p, x, z, -Math.PI / 2, .9); if (p.away) { p.hero.root.visible = false; return; } p.hero.act('pull', 'effort'); if (!p.bot) S.ui.tag(p); }); const w = n > 6 ? n / 2 : n, X = this.sock.x + 1.2 + w * .72; S.E.shot([X * .7, 4.6, 11.5 + w * .5], [X * .7, 2, -1.6], 42, 1, true); hub.mood('mean'); hub.reach(0); hub.reach(1); this.hud.set(0, 1); });
    S.ui.slam('PULL HIS PLUG', 'Everybody. Mash!', { t: 1.5, c: SUN }); S.A.speed(1.25); hub.say('WHAT ARE YOU DOING.', 1.5); this.help('[space] mash', 'Mash'); for (const p of P) S.screen(p, { k: 'mash', t: 'PULL', w: 'Everybody together!', c: p.color, f: '#14110d', go: 1 });
    this.need_ = Math.max(1, P.filter(p => !p.away).length) * 31; this.pulling = 1; this.pt = 0; let said = 0; await S.until(() => { const k = Math.min(BEG.length, 1 + (this.pw * BEG.length | 0)); if (k > said && this.pt > 1.4) { said = k; hub.say(BEG[k - 1], 1.5); hub.mood('charge', .8); } return this.pw >= 1 || this.gone_; }); this.pulling = 0; this.out_ = .001; S.look('YOU DID IT', 'Look up!');
    S.A.song(null); S.A.play('blast'); S.fx.stars(this.sock.x + 1, 1.5, 1.2, 26, '#7fd8ff'); S.fx.cannon?.(); S.E.flash(.5); S.E.shake(.9); hub.hush(); for (const p of P) { if (p.away) continue; p.hero.act('collapse', 'shock'); p.hero.squash(.5, -3); } await S.wait(.45); // and then, nothing
    hub.say('UPDA', .8); await S.wait(.8); hub.die(); S.E.dimG = .9; S.breath(1.6); await S.wait(1.7); S.E.dimG = 0; S.W.setMood('gold'); S.A.play('clang', .7); this.door.material.color.set('#fff6d8').multiplyScalar(1.5); S.room('cheer', .1, { big: 1 }); this.hud.remove(); for (const p of P) if (!p.away) p.hero.act('cheer', 'joy'); await S.wait(.7);
  }
  tow(s) {
    const { S, hub } = this; if (this.pulling) { this.pt += s; this.pw = Math.max(0, this.pw - s * .035 + (this.pt > 11 ? s * .12 : 0)); this.hud.set(this.pw, 1); for (const p of this.P) if (p.bot && Math.random() < (4 + p.skill * 3.5) * s) this.tap(p, 1); S.E.shake(.02 + this.pw * .07); hub.look(this.sock.x, 1, 2); if (Math.random() < this.pw * s * 14) S.fx.stars(this.sock.x + .9, 1.5, 1.2, 2, '#7fd8ff'); }
    if (this.out_) this.out_ = Math.min(1, this.out_ + s * 2.6); this.sl = lerp(this.sl, (this.pw || 0) * .62, 1 - Math.exp(-s * 9)); const o = this.out_ || 0, X = this.sock.x + 1.15 + this.sl + o * 2.4, Y = 1.5 - o * 1.1 + Math.sin(o * Math.PI) * 1.4, j = this.pulling ? (Math.random() - .5) * .05 * (1 + this.pw * 2) : 0; this.pl.position.set(X, Y + j, 1.2 + j); this.pl.rotation.z = j - o * 1.1;
    const last = this.spot(this.P.length - 1)[0] + 1, pts = [V(X + 1.2, Y, 1.2), V(last + this.sl, 1.02 - o * .9, 1.2), V(last + 1.6, .2, .2), V(hub.g.position.x + 1.2, .25, hub.g.position.z + 1.9)], cv = this.cv ||= new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .1); cv.points = pts; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), U = V(0, 1, 0); let a = cv.getPoint(0); for (let i = 0; i < 30; i++) { const b = cv.getPoint((i + 1) / 30), d = b.clone().sub(a), l = d.length(); M.compose(a.clone().add(b).multiplyScalar(.5), q.setFromUnitVectors(U, d.normalize()), V(1, l + .06, 1)); this.cord.setMatrixAt(i, M); a = b; } this.cord.instanceMatrix.needsUpdate = true;
    if (!this.out_ && !this.held_) this.P.forEach((p, i) => { if (p.away || !p.k) return; const h = p.hero; h.root.position.x = this.spot(i)[0] + this.sl + (Math.random() - .5) * .03; h.a.pull = lerp(h.a.pull || 0, .35 + this.pw * .6, .2); h.act('pull', 'effort'); if (p.tug) { p.tug = 0; h.squash(.86, -1); } });
  }
  async lost() { const { S, P, hub } = this; this.hud.remove(); S.ui.slam('TOO SLOW', '', { t: 1.2, c: RED }); hub.laugh(2.6); S.look('Oh dear', 'Look up!'); await S.wait(.9); hub.say('DUMB. ALL OF YOU.', 1.8); S.room('gasp', .1); for (const p of this.up) { S.splat(p, { y: 0, k: .7, lens: false }); p.up = false; S.ui.untag(p); await S.wait(.14); } await S.wait(1.6); for (const p of P) if (!p.away) p.hero.root.visible = true; }
  dispose() { this.hud?.remove(); S_CLEAN(this.P); super.dispose(); }
}
const S_CLEAN = P => { for (const p of P) { p.died = p.yank = 0; } };
/** Before it, when it is the end of a night: Val is letting somebody out, and something lands on Val. */
export async function ambush(S) {
  const { ui, E, A, W } = S, n = S.players.length, g = new THREE.Group(); let hub; await ui.wipe('val', () => { S.reset(); ui.chips(S.players, false); W.setMood('day'); S.lineup(S.players, -.6); S.players.forEach(p => p.hero.act(pick(['cheer', 'clap', 'dance', 'wave']), 'happy')); S.valAt(0, 4.4); E.shot([0, 2.7, n > 8 ? 17 : 13.4], [0, 1.9, 2], 32, 1.4, true); E.scene.add(g); }); A.song(null); S.look('Shift over', 'Well done. Look up!');
  try {
    S.val_('That was the last shift. Well done. The door is open, so whoever has the most points can'); await S.wait(3.3, true); const f = put(g, geos().fridge, { vertexColors: true, roughness: .4, metalness: .3, mute: .25 }, 0, 12, 4.4); f.userData.noBatch = 1; A.play('down'); let v = 8; await new Promise(r => S.fx.job(dt => { v += 40 * dt; f.position.y -= v * dt; if (f.position.y > 0) return true; f.position.y = 0; r(); return false; }));
    ui.val(''); A.play('slam'); S.splat(S.val, { y: 0 }); E.shake(.8); for (const p of S.players) p.hero.act('panic', 'shock'); S.room('gasp', .1); await S.wait(1.1); A.play('dark'); E.dimG = .8; W.setMood('storm'); await S.wait(.6); A.play('glitch', .7); f.visible = false; S.fx.mop(); hub = new Hubert(S, g, { z: -5.4, y: -.1, s: 1.7 }); S.fx.job(dt => { if (!hub) return false; hub.update(dt); return true; }); hub.look(0, 1, 9); for (const p of S.players) { p.hero.root.rotation.y = Math.PI; p.hero.act('idle', 'scared'); } E.shot([0, 2.6, 9], [0, 3.9, -5], 40, 1.5); E.dimG = .25; await S.wait(.7); hub.say('NO.', 1.3); hub.laugh(1.4); A.play('horn'); S.look('NOBODY LEAVES', 'Look up!'); await S.wait(1.7);
  } finally { hub?.hush(); hub = null; E.dimG = 0; S.after(.5, () => E.scene.remove(g), true); }
}
