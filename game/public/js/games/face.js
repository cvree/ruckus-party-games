// FACE VALUE. There is a photo of somebody after an accident. Pull a colleague into the same shape.
import * as THREE from 'three';
import { glow } from '../core/materials.js';
import { clamp, lerp } from '../core/sdf.js';
import { CAST } from '../core/heroes.js';
import { G, put, gold, steel, sign, text } from '../core/set.js';
import { C } from '../core/grunge.js';
import { FaceHead } from '../core/facehead.js';
import { SPOTS, accident, grade, mark, misses, unpack, hold } from '../core/warp.js';
import { el } from '../ui.js';
import { pick, shuffle } from '../show.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), RUST = { color: '#8c4a2a', roughness: .9, metalness: .3, rim: .3 }, IRON = { color: '#4c4a52', roughness: .6, metalness: .6, rim: .35 };
// each round: seconds to pull, and how many points of the face the accident moved
const ROUNDS = [{ sec: 25, n: 5 }, { sec: 25, n: 8 }], OPEN = 11.5, SHUT = 4.55, BIG = 2.45;
const STAGE = [0, 2.55, -.4]; // where the badge photo stands
const BLURB = { 'A+': 'Payroll cannot tell the difference', A: 'Their mother would let you in', B: 'Fine, if nobody looks twice', C: 'It will do. It will have to', D: 'That is a different person', F: 'Burn it' };

export class Face {
  static info = { need: k => k.phones ? '' : 'Connect one more phone to unlock.' };
  constructor(S) { this.S = S; this.P = S.players; this.g = new THREE.Group(); S.E.scene.add(this.g); this.t = 0; this.drop = this.dropG = OPEN; this.build(); }

  // ---------------------------------------------------------------- the room
  build() {
    const g = this.g; put(g, G.box(46, 1, 26, .1), { color: '#4a4438', roughness: .95, pat: 'scuff', p: [0, 0, 0, 0], rim: .2 }, 0, -.5, 0); put(g, G.box(46, 22, 1, .1), { color: '#3d4a42', roughness: .9, pat: 'scuff', rim: .2 }, 0, 9, -5.4); for (let i = -5; i <= 5; i++) put(g, G.box(.18, 20, .3, .04), IRON, i * 4, 9, -4.8); put(g, G.box(46, .5, .5, .1), { color: C.hazard, roughness: .8 }, 0, 1.6, -4.7);
    // the badge: a photo booth with a steel shutter
    put(g, G.box(6.3, 8.3, .5, .15), { color: C.paper, roughness: .8, mute: .5 }, 0, 4.7, -2.4); put(g, G.box(5.3, 5.7, .2, .05), { color: '#7f9a94', roughness: .9, mute: .5 }, 0, 4.75, -2.1); for (const s of [-1, 1]) put(g, G.box(.5, 9.6, 3.4, .1), IRON, s * 3.2, 4.7, -.4); put(g, G.box(6.9, 1.1, 3.6, .12), IRON, 0, 9.2, -.4); put(g, G.box(6.9, 1.7, 3.7, .12), RUST, 0, .85, -.4); put(g, G.cyl(1.7, 1.9, .5, 14), steel, 0, 1.9, -.4);
    for (const s of [-1, 1]) { const b = put(g, G.box(.22, 4.6, .16, .05), glow('#fff2c4', 1.5), s * 2.8, 4.9, 1.24); b.castShadow = false; b.userData.noBatch = 1; }
    this.badge = sign(g, 6.1, 1.1, (c, w, h) => { c.fillStyle = C.ink; c.fillRect(0, 0, w, h); text(c, 'STAFF PHOTO', w * .5, h * .54, 92, C.hazard, { max: w * .84 }); }, 0, .95, 1.5, { k: 1.1 });
    const s = this.shutter = new THREE.Group(); s.userData.noBatch = 1; g.add(s); s.position.set(0, OPEN, 1.05); for (let i = 0; i < 9; i++) put(s, G.box(5.9, .64, .2, .07), { color: i % 2 ? '#59584f' : '#66655a', roughness: .6, metalness: .5, rim: .4 }, 0, -2.6 + i * .66, 0).userData.noBatch = 1; for (const y of [-2.98, 2.98]) put(s, G.box(6, .24, .34, .05), { color: C.hazard, roughness: .7 }, 0, y, .04).userData.noBatch = 1;
    sign(s, 4.6, 2, (c, w, h) => { text(c, 'PHOTO', w / 2, h * .28, 118, C.paper, { max: w * .9 }); text(c, 'PENDING', w / 2, h * .74, 104, C.red, { max: w * .96 }); }, 0, .1, .13, { clear: true });
    // the benches: half the people on each side, three rows when there are more than eight
    const n = this.P.length, per = Math.ceil(n / 2), wide = per > 2 ? 2 : 1, rows = Math.ceil(per / wide); this.k = n < 3 ? 2 : n < 5 ? 1.62 : rows > 2 ? 1 : 1.5;
    this.spots = this.P.map((p, i) => { const side = i % 2 ? 1 : -1, j = i >> 1, row = rows - 1 - Math.floor(j / wide), x = side * (wide > 1 ? j % 2 ? 9.05 : 5.35 : 7), y = rows > 2 ? .2 + row * 3.05 : rows > 1 ? .5 + row * 4.5 : 2.2, z = .3, w = wide > 1 ? 3.45 : 5;
      put(g, G.box(w, .35, 3, .08), RUST, x, y - .18, z); put(g, G.box(w, .14, .12, .04), { color: p.color, roughness: .6, rim: .5 }, x, y - .12, z + 1.52); for (const q of [-1, 1]) put(g, G.box(.18, y + .4, .3, .04), IRON, x + q * (w / 2 - .15), y / 2 - .3, z - 1.2); put(g, G.cyl(.62 * this.k, .7 * this.k, .3, 10), steel, x + .3, y + .12, z - .2);
      return { p, x: x + .3, y: y + .26, z: z - .2, hx: x - w * .36, hy: y, hz: z + 1.05, head: null, v: 0 }; });
  }
  /** Put a fresh copy of the same poor soul on every bench, and the damaged one in the booth. */
  model(id) {
    const { S } = this, H = S.heroes[id]; this.clear(); this.id = id; this.want = null; for (const s of this.spots) { const h = s.head = new FaceHead(id, H); h.root.position.set(s.x, s.y, s.z); h.root.scale.setScalar(this.k); h.root.rotation.y = -s.x * .02; this.g.add(h.root); s.gone = 0; } const h = this.photo = new FaceHead(id, H, { bouncy: 0 }); h.root.position.set(...STAGE); h.root.position.y += (1 - h.P.mid) * BIG; h.root.scale.setScalar(BIG); this.g.add(h.root);
  }
  clear() { for (const s of this.spots) { s.head?.dispose(); s.head = null; } this.photo?.dispose(); this.photo = null; }

  // ---------------------------------------------------------------- the game
  async play() {
    const { S, P } = this; for (const p of P) { p.fv = 0; p.fvs = []; } let id = this.next(1);
    await S.intro({ name: 'Face Value', how: 'Stretch your face until it matches the photo.', song: 'sneak', mood: 'gold', c: C.hazard, set: () => { S.W.solo(true); this.model(id); this.seat(); S.E.shot([0, 6, 22], [0, 4.7, 0], 38, 1.2, true); S.E.shadowSize(13); } });
    for (const [i, r] of ROUNDS.entries()) { if (i) id = this.next(); await this.round(r, id, i); }
    await this.end();
  }
  /** Any of the cast, except whoever it was last time, even if that was in an earlier game or before a reload.
   *  first: the opening face is also never one that a person here is playing, so nobody starts on themselves. */
  next(first) { let last = ''; try { last = localStorage.ruckusFace || ''; } catch { /* private mode */ } const l = CAST.filter(h => h !== (Face.last || last)), other = first ? l.filter(h => !this.P.some(p => !p.bot && p.heroId === h)) : l, id = pick(other.length ? other : l); Face.last = id; try { localStorage.ruckusFace = id; } catch { /* private mode */ } return id; }
  seat() { const { S } = this; for (const s of this.spots) { S.put(s.p, s.hx, s.hy, s.hz, .5); s.p.hero.root.scale.setScalar(.62); s.p.hero.act('idle', 'happy'); s.p.low = 1; S.ui.tag(s.p, s.p.name, s.p.fv ? Math.round(s.p.fv) : ''); } }
  /** Somebody at this computer has the pad on the right of the screen, so the photo moves to the left of it, at the same size. */
  desk(k = 3) { const x = 3.35, d = 13.2; this.S.E.shot([x, 5.1, d], [x, 4.85, 0], 38, k); this.turn = Math.atan2(x, d); }
  wide(k = 2.4) { this.turn = 0; this.S.E.shot([0, 5.3, this.P.length > 8 ? 21 : 19.4], [0, 4.75, 0], 38, k); }
  async round(r, id, i) {
    const { S, P } = this, name = S.heroes[id].H.name; this.x = `f${i}${Math.random().toString(36).slice(2, 6)}`; this.on = 0; if (i) await S.ui.wipe(id, () => { S.ui.unpin(); this.drop = this.dropG = OPEN; this.model(id); this.seat(); }); this.want = accident(this.photo.P, r.n); for (const p of P) { p.pulled = null; p.done = 0; p.art = ''; p.hero.act('think', 'confused'); }
    const mine = S.local && !S.local.donor ? S.local : null, rnd = () => S.ui.stat('Face', `${i + 1}/${ROUNDS.length}`); this.drop = this.dropG = SHUT; this.photo.pull(this.want, true); this.photo.bouncy = 1;
    // here it is, and here it stays
    S.look('Look up!', 'Somebody had an accident'); S.E.shot([0, 5.4, 13.2], [0, 5.15, 0], 38, 4); S.ui.panel(rnd()); await S.wait(.7); this.dropG = OPEN; S.A.play('grind', .9); S.breath(.45); await S.wait(.45); S.A.play('squish'); S.A.play('photo'); S.E.flash(.35); this.photo.v.forEach((_, j) => { this.photo.v[j] = (Math.random() - .5) * 5; });
    S.val_(i ? pick([`This is ${name}. ${name} fell in something.`, `${name}, after the audit.`]) : pick([`Staff photo. ${name}, after the incident.`, `${name} sneezed near the big press. Copy that.`])); await S.wait(1.9);
    if (mine) this.desk(); else this.wide(3); S.ui.slam('MATCH IT', '', { t: 1, c: C.red }); S.A.play('whistle'); this.on = 1; this.rush = null; for (const p of P) { p.hero.act('mirror', 'effort'); if (p.bot || p.donor) this.robot(p, r); else S.screen(p, { k: 'face', x: this.x, who: id, f: this.photo.P.n }); } S.ui.help('');
    const done = S.ui.stat('Done', `0/${P.length}`), c2 = S.ui.clock(); S.ui.panel(rnd(), done, c2); let end = S.now + r.sec; await S.until(() => { const n = P.filter(p => p.done || p.away).length; done.set(`${n}/${P.length}`); c2.set(end - S.now); if (P.every(p => p.done || p.away || p.bot || p.donor) && end - S.now > 2) { end = S.now + 2; this.rush?.(); } return S.now >= end; });
    await S.wait(.25); this.on = 0; S.ui.panel(); S.ui.help(''); S.A.play('horn'); S.look('Tools down', 'Look up!'); for (const p of P) p.hero.act('hold', 'scared'); await S.wait(.7); await this.reveal(i);
  }
  /** Everybody's work next to the photo, worst first. */
  async reveal(i) {
    const { S } = this; this.wide(3); await S.wait(.5); const P = this.photo.P; for (const s of this.spots) { s.miss = misses(this.want, s.head.goal); s.v = grade(P, this.want, s.head.goal); s.p.fv += s.v; s.p.fvs.push({ v: s.v, miss: s.miss, moved: SPOTS.map((_, j) => Math.hypot(this.want[j * 2], this.want[j * 2 + 1]) > .05) }); }
    const o = [...this.spots].sort((a, b) => a.v - b.v); S.A.play('drum'); await S.wait(.6);
    for (const [k, s] of o.entries()) {
      const last = k >= o.length - 2, [, letter] = mark(s.v), p = s.p; if (last) { S.E.shot([s.x * .72, s.y + 2, 10.4], [s.x * .82, s.y + 1.3, 0], 38, 4.5); await S.wait(.75); }
      s.head.v.forEach((_, j) => { s.head.v[j] += (Math.random() - .5) * 2.4; }); S.A.play(last ? 'press' : 'lock', 1, s); S.ui.pin('f' + p.heroId, () => V(s.x + 1.05 * this.k * .8, s.y + 1.5 * this.k, s.z + 1), 'price', el('b', '', letter), `${s.v.toFixed(1)}%`); S.ui.tag(p, p.name, Math.round(p.fv));
      if (letter === 'F') { p.hero.act('sulk', 'betrayed'); this.pop(s); S.room('laugh', .55); } else { p.hero.act(s.v >= 75 ? 'cheer' : 'shrug', s.v >= 75 ? 'joy' : 'confused'); if (s.v >= 60) S.reward(p, s.v >= 95 ? 'gold' : s.v >= 75 ? 'right' : 'get'); } await S.wait(last ? 1.05 : .42);
    }
    const w = o[o.length - 1]; this.wide(3); if (w.v > 0) { S.ui.slam(`${w.p.name.toUpperCase()}: ${w.v.toFixed(1)}%`, BLURB[mark(w.v)[1]], { t: 2.2, size: 'lo', c: w.p.color }); w.p.hero.act('dance', 'joy'); if (i < ROUNDS.length - 1) { S.reward(w.p, 'round'); S.room(w.v >= 75 ? 'cheer' : 'aww', .9); } } else S.ui.slam('NOBODY', 'Not one of you touched it', { t: 2.2, size: 'lo', c: C.red }), S.A.D.later(.4, () => S.A.play('cough'), 'none'); await S.wait(2.4);
  }
  /** Rejected. Heads do that. */
  pop(s) { const { S } = this, y = s.y + this.k; S.A.play('gib', 1, s); S.fx.gore(s.x, y, s.z + .4, 26, 6, s.hy); S.fx.gibs(s.x, y, s.z + .4, S.heroes[this.id].color, 9, 6, s.hy); S.E.shake(.35); s.head.root.visible = false; s.gone = 1; }
  async end() {
    const { S, P } = this, rk = S.rank(P, p => Math.round(p.fv * 10)), w = rk[0][0], s = this.spots.find(s => s.p === w); S.ui.unpin(); s.head.root.visible = true; w.stats.faces += 2; S.E.shot([s.x * .8, s.y + 2.1, 10.8], [s.x * .86, s.y + 1.25, 0], 36, 3);
    await S.crown(rk, `${(w.fv / ROUNDS.length).toFixed(1)}% on average. Personnel will be in touch`, { shot: false, t: 3 }); this.wide(); await S.files(this.facts(), 3.8);
  }
  facts() { // only things that really happened
    const out = [], got = new Set(), add = (p, t, w) => { if (p && !got.has(p) && out.length < 3) { got.add(p); out.push([p, t, w]); } }, cap = t => t[0].toUpperCase() + t.slice(1); let best = null, worst = null;
    for (const p of this.P) for (const f of p.fvs) if (f.v > 0) f.miss.forEach((m, j) => { if (f.moved[j] && (!best || m < best.m)) best = { p, m, j }; if (!worst || m > worst.m) worst = { p, m, j }; });
    if (best && best.m < .1) add(best.p, `Specialist: ${SPOTS[best.j]}`, ` got the ${SPOTS[best.j]} almost perfect`); if (worst && worst.m > .3) add(worst.p, `${cap(SPOTS[worst.j])} Crimes`, ` left the ${SPOTS[worst.j]} somewhere else`); const up = [...this.P].sort((a, b) => (b.fvs[1].v - b.fvs[0].v) - (a.fvs[1].v - a.fvs[0].v))[0]; if (up.fvs[1].v - up.fvs[0].v > 15) add(up, 'Quick Learner', ` improved by ${Math.round(up.fvs[1].v - up.fvs[0].v)} percent`); add(this.P.find(p => p.fvs.every(f => !f.v)), 'Left It As It Was', ' respects the original'); return out;
  }

  // ---------------------------------------------------------------- hands
  /** Robots get most of it. Which bits they skimp on, and how much their hands shake, depends on the robot. */
  robot(p, r) {
    const { S } = this, s = this.spots.find(s => s.p === p), k = p.bot ? p.skill : .55, u = new Float32Array(16), x = this.x, slip = () => (Math.random() + Math.random() - 1) * (.55 - k * .42);
    const todo = shuffle([...Array(8).keys()]), one = () => { const i = todo.pop(), kept = Math.random() < .3 - k * .3 ? .35 : 1; hold(u, i, this.want[i * 2] * kept + slip(), this.want[i * 2 + 1] * kept + slip()); s.head.pull(u); this.tug(s); if (!todo.length) p.done = 1; };
    for (let n = 0; n < 8; n++) S.after(1 + (n + Math.random() * .7) / 8 * (r.sec - 3), () => { if (this.on && this.x === x && todo.length) one(); });
    const was = this.rush; this.rush = () => { was?.(); for (let n = todo.length; n > 0; n--) S.after(n * .2, () => { if (this.on && this.x === x && todo.length) one(); }); }; // the people are done, so the robots hurry up
  }
  tug(s) { const n = this.S.now; if (n - (this.tugged || 0) < .3) return; this.tugged = n; this.S.A.play('squish', .8 + Math.random() * .5); }
  act(p, kind) { if (kind === 'done' && this.on && !p.done) { p.done = 1; this.S.A.play('lock'); p.hero.act('smug', 'smug'); this.S.screen(p, { k: 'look', msg: 'Done', sub: 'Do not look at it. It can tell.' }); if (p.local) this.wide(); } }
  update(dt) {
    this.t += dt; this.drop = this.dropG < this.drop ? Math.max(this.dropG, this.drop - dt * 26) : lerp(this.drop, this.dropG, 1 - Math.exp(-dt * 6)); this.shutter.position.y = this.drop; this.shutter.visible = this.drop < OPEN - .3; if (this.photo) { this.photo.update(dt); const r = this.photo.root.rotation; r.y = lerp(r.y, this.turn || 0, 1 - Math.exp(-dt * 5)); }
    for (const s of this.spots) { if (!s.head) continue; const { p } = s; if (this.on && !p.bot && p.art && p.art !== s.art) { s.art = p.art; const [x, d] = p.art.split('|'), u = x === this.x && unpack(d); if (u) { let far = 0; for (let i = 0; i < 16; i++) far = Math.max(far, Math.abs(u[i] - s.head.goal[i])); s.head.pull(u); if (far > .07) this.tug(s); } } s.head.update(dt); p.hero.a.lean = clamp(Math.sin(this.t * 5 + s.x) * .3, -1, 1); }
  }
  dispose() { this.clear(); this.S.E.scene.remove(this.g); this.S.W.solo(false); for (const p of this.S.players) { p.low = 0; p.art = ''; p.hero.root.scale.setScalar(1); } }
}
