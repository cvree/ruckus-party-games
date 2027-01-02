// PROPERTY DAMAGE. Spleef with a sledgehammer: smash the floor out from under each other. Last one standing wins the floor.
import * as THREE from 'three';
import { mat, glow } from '../core/materials.js';
import { clamp } from '../core/sdf.js';
import { G, put, steel } from '../core/set.js';
import { merge, at } from '../core/geo.js';
import { runner, run, steer, apart, fence } from '../core/run.js';
import { C } from '../core/grunge.js';
import { pick, shuffle } from '../show.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), T = 1.46, TOP = .21, GAP = 10, OK = 0, CRACK = 1, GONE = 2;
const REACH = 3.1 * T, SWING = .15, FUSE = .34, REST = .5; // how far a hammer goes, and the seconds between press, crack, hole and next press
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), EU = new THREE.Euler(), P3 = V(), S3 = V(), CO = new THREE.Color(), RED = new THREE.Color('#ff3b20');
const B = (w, h, d, c, x = 0, y = 0, z = 0, a = 0) => [G.box(w, h, d, .06), c, at(x, y, z, a, 0, 0)], Y = (a, b, h, c, x = 0, y = 0, z = 0) => [G.cyl(a, b, h, 20), c, at(x, y, z)];
const FLOORS = [
  { n: 'THE BREAK ROOM', a: '#d9cdae', b: '#bdae88', wall: '#6d746f', trim: '#e3a81b' },
  { n: 'THE FOUNDRY', a: '#8f9890', b: '#757e77', wall: '#7a3d1c', trim: '#e3a81b' },
  { n: 'THE MEAT LOCKER', a: '#d3d8c8', b: '#a8b3a6', wall: '#56655f', trim: '#b3261a' },
];
const crackTex = () => { const n = 9, c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = '#14110d'; g.lineCap = 'round'; g.lineWidth = 7; for (let i = 0; i < n; i++) { let a = i / n * 6.283 + .4, x = 64, y = 64; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 4; j++) { a += (j % 2 ? .7 : -.6) * (1 + i % 3 * .2); x += Math.cos(a) * 17; y += Math.sin(a) * 17; g.lineTo(x, y); } g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
// factory roofs, far below
const roofTex = () => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.fillStyle = '#14110d'; g.fillRect(0, 0, 1024, 1024); const cs = ['#6d746f', '#7a3d1c', '#4b4a42', '#8a7a55', '#55605a', '#5e2f18', '#3c3b35']; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const q = (x * 7 + y * 13) % 11; if (q === 3) { g.fillStyle = '#2c2a24'; g.fillRect(x * 128 + 14, y * 128 + 14, 100, 100); g.fillStyle = '#8f3a1c'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x * 128 + 32 + i % 3 * 32, y * 128 + 32 + (i / 3 | 0) * 32, 11, 0, 7); g.fill(); } continue; } for (let i = 0; i < 4; i++) { const X = x * 128 + 14 + i % 2 * 52, Y = y * 128 + 14 + (i >> 1) * 52, k = cs[(q + i * 3) % 7]; g.fillStyle = '#0a0806'; g.fillRect(X + 9, Y + 9, 46, 46); g.fillStyle = k; g.fillRect(X, Y, 46, 46); g.fillStyle = '#00000033'; g.fillRect(X + 6, Y + 6, 34, 34); } } g.strokeStyle = '#e3a81b'; g.lineWidth = 2; g.setLineDash([12, 12]); for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, 1024); g.moveTo(0, i * 128); g.lineTo(1024, i * 128); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.anisotropy = 4; return t; };
const flat = (geo, c) => new THREE.Mesh(geo.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false }));

export class Damage {
  static info = {};
  constructor(S) {
    this.S = S; this.g = new THREE.Group(); S.E.scene.add(this.g); this.t = 0; this.y = 0; this.crack = crackTex(); this.kit = new Map(); this.ghosts = new Map();
    const n = S.players.length; [this.W, this.D, this.zoom] = n < 3 ? [6, 5, .7] : n < 4 ? [7, 5, .74] : n < 6 ? [9, 6, .88] : n < 9 ? [11, 7, 1] : n < 11 ? [12, 8, 1.1] : [13, 9, 1.2]; this.N = this.W * this.D; this.HW = this.W * T / 2; this.HD = this.D * T / 2; // a small room for a small party
    const m = new THREE.Mesh(new THREE.PlaneGeometry(190, 190).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: roofTex(), color: '#8a867c', fog: false })); m.position.set(6, -66, -10); m.rotation.y = .3; m.userData.noBatch = 1; this.g.add(m); // a long way down
    this.slab = G.box(T * .965, .42, T * .965, .09); this.piano = merge([B(2, .35, 1.5, '#14110d', 0, .95), B(2, .2, .5, '#14110d', 0, .78, .85), B(1.7, .08, .3, '#d9cdae', 0, .92, .9), B(1.9, .08, 1.4, '#2b1a10', 0, 1.6, -.4, .6), Y(.09, .07, .8, '#ffc21f', -.8, .4, .6), Y(.09, .07, .8, '#ffc21f', .8, .4, .6), Y(.09, .07, .8, '#ffc21f', 0, .4, -.5)]);
  }
  // ---------------------------------------------------------------- the floor
  tx(j) { return (j % this.W - (this.W - 1) / 2) * T; }
  tz(j) { return ((j / this.W | 0) - (this.D - 1) / 2) * T; }
  tile(x, z) { const c = Math.round(x / T + (this.W - 1) / 2), r = Math.round(z / T + (this.D - 1) / 2); return c < 0 || r < 0 || c >= this.W || r >= this.D ? -1 : r * this.W + c; }
  near(j) { const c = j % this.W, r = j / this.W | 0, o = []; for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) if ((x || y) && c + x >= 0 && c + x < this.W && r + y >= 0 && r + y < this.D) o.push((r + y) * this.W + c + x); return o; }
  solid(x, z) { const j = this.tile(x, z); return j >= 0 && this.f.st[j].s !== GONE; }
  floor(i) {
    const F = FLOORS[i], { HW, HD, N } = this, g = new THREE.Group(), y = -i * GAP, wall = { color: F.wall, roughness: .8, rim: .3 }, trim = { color: F.trim, roughness: .5 }; g.position.y = y; g.userData.noBatch = 1; this.g.add(g);
    put(g, G.box(HW * 2 + 1.4, 4.2, .6, .1), wall, 0, 1.7, -HD - .4); put(g, G.box(HW * 2 + 1.6, .35, .8, .1), trim, 0, 3.8, -HD - .4); put(g, G.box(HW * 2 + 1.4, .4, .2, .05), trim, 0, .05, -HD - .02); put(g, G.box(HW * 2 + 1.6, .9, .5, .12), trim, 0, -.36, HD + .3);
    for (const s of [-1, 1]) { put(g, G.box(.6, 2, HD * 2 + 1.2, .1), wall, s * (HW + .4), .6, -.1); put(g, G.box(.8, .3, HD * 2 + 1.4, .1), trim, s * (HW + .4), 1.65, -.1); }
    const w = Math.floor(HW * 2 / 3.7); for (let j = 0; j < w; j++) { const x = (j - (w - 1) / 2) * 3.7; if (i === 2) { put(g, G.torus(.8, .12), F.trim, x, 2, -HD - .06); put(g, G.disc(.72), glow(j % 2 ? '#e3a81b' : '#d8e6c0', 1.1), x, 2, -HD - .08).castShadow = false; } else if (i === 1) put(g, G.box(2.4, .25, .1, .03), j % 2 ? '#14110d' : '#e3a81b', x, 1.4 + j % 2 * .4, -HD - .08); else { put(g, G.box(1.9, 1.8, .12, .05), '#4b4a42', x, 2, -HD - .1); put(g, G.box(1.6, 1.5, .1, .03), '#c9cf9a', x, 2, -HD - .06); put(g, G.box(.1, 1.5, .12, .02), '#4b4a42', x, 2, -HD - .04); } }
    const low = put(g, G.box(HW * 2 + 1, .4, HD * 2 + 1, .1), { color: CO.set(i < 2 ? FLOORS[i + 1].a : '#3a0f0a').clone().multiplyScalar(.035), roughness: 1, rim: 0 }, 0, -5.2, 0); low.castShadow = false; low.userData.noBatch = 1; // what you can see through the holes
    const im = new THREE.InstancedMesh(this.slab, mat({ color: '#ffffff', roughness: .55, rim: .35 }), N); im.castShadow = im.receiveShadow = true; const ck = new THREE.InstancedMesh(new THREE.PlaneGeometry(T * .94, T * .94).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.crack, transparent: true, depthWrite: false }), N); im.frustumCulled = ck.frustumCulled = false; g.add(im, ck);
    for (let j = 0; j < N; j++) im.setColorAt(j, CO.set('#fff')); const f = { F, g, im, ck, low, st: Array.from({ length: N }, (_, j) => ({ j, s: OK, f: 0, y: 0, v: 0, r: 0, by: null, warn: 0 })) }; this.paint(f, 0); return f;
  }
  paint(f, dt) {
    for (const c of f.st) {
      if (c.s === GONE && c.y > -30) { c.v += 26 * dt; c.y -= c.v * dt; c.r += dt * (2 + c.j % 3); } const w = c.s === CRACK ? .07 : 0, x = this.tx(c.j), z = this.tz(c.j), k = (c.j % this.W + (c.j / this.W | 0)) % 2;
      EU.set(Math.sin(this.t * 38 + c.j * 2) * w + c.r, 0, Math.cos(this.t * 31 + c.j) * w + c.r * .6); M4.compose(P3.set(x, c.y - (c.s === CRACK ? .07 : 0), z), Q.setFromEuler(EU), S3.setScalar(c.y < -28 ? 0 : 1)); f.im.setMatrixAt(c.j, M4);
      CO.set(k ? f.F.b : f.F.a); if (c.s !== OK) CO.lerp(RED, .62); else if (c.warn > this.t) CO.lerp(RED, .3 + .3 * Math.sin(this.t * 16)); f.im.setColorAt(c.j, CO);
      M4.compose(P3.set(x, c.y + .225, z), Q, S3.setScalar(c.s === CRACK ? 1 : 0)); f.ck.setMatrixAt(c.j, M4);
    }
    f.im.instanceMatrix.needsUpdate = f.im.instanceColor.needsUpdate = f.ck.instanceMatrix.needsUpdate = true;
  }
  arm(j, by, t = FUSE) { const c = this.f.st[j]; if (c.s === GONE) return; if (c.s === OK) { c.s = CRACK; c.f = t; } c.f = Math.min(c.f, t); if (by) c.by = by; }
  open(c, by) { const { S, f } = this; if (by) c.by = by; c.s = GONE; c.v = c.y = 0; if (c.by) { c.by.tiles++; for (const q of this.up) if (!q.bot && q !== c.by && q.k.was === c.j && this.t - q.k.left < .35 && this.t > (q.k.dg || 0)) { q.k.dg = this.t + 2.6; S.reward(q, 'dodge', { txt: 'CLOSE' }); } } S.A.play('thud', 1.3, { x: this.tx(c.j), y: this.y, z: this.tz(c.j) }); S.fx.chips(this.tx(c.j), this.y + .1, this.tz(c.j), 5, [f.F.a, f.F.b], 3); }
  shrink(r) { // nobody can hide for ever
    const { S, f, W, D } = this; S.ui.slam('THE EDGE IS GOING', '', { t: 1.2, size: 'hi', c: C.red }); S.A.play('bell'); for (const c of f.st) { const x = c.j % W, y = c.j / W | 0; if (Math.min(x, W - 1 - x, y, D - 1 - y) !== r || c.s === GONE) continue; c.warn = this.t + 2.6; S.after(1.3 + Math.random() * 1.2, () => { if (this.f === f && this.on) this.arm(c.j, null, .6); }); }
  }
  // ---------------------------------------------------------------- the hammer
  get up() { return this.S.players.filter(p => p.up); }
  /** Whoever is in front of you, or the next piece of floor if nobody is. */
  aim(p) {
    const k = p.k, sx = Math.sin(k.h), sz = Math.cos(k.h), own = this.tile(k.x, k.z); let best = -1, v = .82;
    for (const q of this.up) { if (q === p || q.falling) continue; const l = SWING + FUSE * .6, x = q.k.x + q.k.vx * l, z = q.k.z + q.k.vz * l, d = Math.hypot(x - k.x, z - k.z), a = d ? ((x - k.x) * sx + (z - k.z) * sz) / d : 0, j = this.tile(x, z); if (d < REACH && a > v && j >= 0 && j !== own && this.f.st[j].s === OK) { v = a; best = j; } }
    if (best >= 0) return best; for (let d = .3; d < REACH; d += .15) { const j = this.tile(k.x + sx * d, k.z + sz * d); if (j >= 0 && j !== own && this.f.st[j].s === OK) return j; } return -1;
  }
  smash(p) {
    const { S } = this, k = p.k; if (!this.on || !p.up || p.falling || k.cd > 0) return; const j = this.aim(p); if (j < 0) return; k.cd = p.bot ? REST + .5 + (1 - p.skill) * 1.1 : REST; k.hit = .28; const f = this.f, h = this.kit.get(p).ham, x = this.tx(j), z = this.tz(j); k.h = Math.atan2(x - k.x, z - k.z); S.A.play('whoosh', 1.2, { x, y: this.y, z }); let t = 0, hit = 0;
    const id = h.userData.id = {}; S.fx.job(dt => { if (h.userData.id !== id) return false; if (this.f !== f || !p.up) { h.visible = false; return false; } t += dt; const e = Math.min(1, t / SWING), L = Math.hypot(x - k.x, z - k.z); h.visible = true; h.position.set(k.x, this.y + .75, k.z); h.rotation.set(-1.9 + 1.98 * e * e + (hit ? -Math.max(0, t - .24) * 3 : 0), Math.atan2(x - k.x, z - k.z), 0, 'YXZ'); h.children[0].scale.z = L; h.children[1].position.z = L; if (!hit && e >= 1) { hit = 1; this.arm(j, p); S.A.play('bonk', p.hero.H.voice || 1, { x, y: this.y, z }); if (this.up.some(q => q !== p && !q.falling && this.tile(q.k.x, q.k.z) === j) && S.A.D.rested('floor', 2.2)) S.A.play('creak', 1, { x, y: this.y, z }); S.fx.puff(x, this.y + .35, z, 5, 2.6, '#fff4dc', .6); S.E.shake(.14); } if (t < .36) return true; h.visible = false; return false; });
  }
  gear(p) { // a hammer, and a frame round the piece of floor it will hit
    const h = new THREE.Group(); put(h, G.box(.13, .13, 1, .03), '#8a5a30', 0, 0, .5).position.set(0, 0, 0); h.children[0].geometry = this.shaft ||= G.box(.13, .13, 1, .03).clone().translate(0, 0, .5); put(h, G.box(.62, 1, .62, .1), { color: p.color, roughness: .4, rim: .8 }, 0, 0, 1); put(h.children[1], G.box(.7, .18, .7, .05), steel, 0, .42, 0); put(h.children[1], G.box(.7, .18, .7, .05), steel, 0, -.42, 0); h.visible = false; const m = flat(new THREE.RingGeometry(T * .56, T * .67, 4, 1, Math.PI / 4), p.color); m.visible = false; for (const o of [h, m]) { o.userData.noBatch = 1; this.g.add(o); } this.kit.set(p, { ham: h, mark: m });
  }
  // ---------------------------------------------------------------- three floors
  tag(p) { if (!p.bot || p.won) this.S.ui.tag(p, p.bot ? '' : p.name, '★'.repeat(p.won)); }
  cam(k = 2.4) { const y = this.y, z = this.zoom; this.S.E.shot([0, y + 14.2 * z, 12.6 * z], [0, y - .2, .55 * z], 40, k); }
  spots(n) { const a = shuffle([...Array(this.N).keys()]), o = []; for (let d = 6; o.length < n; d -= .4) for (const j of a) if (o.length < n && !o.includes(j) && o.every(k => Math.hypot(this.tx(k) - this.tx(j), this.tz(k) - this.tz(j)) > d)) o.push(j); return o; }
  stand(p, j) { runner(p, this.tx(j), this.tz(j), Math.atan2(-this.tx(j), -this.tz(j))); p.up = !p.away; p.falling = null; p.out = 0; p.goal = undefined; }
  async play() {
    const { S } = this, P = S.players, n = P.length, go = g => { for (const p of P) S.screen(p, { k: 'stick', btn: 'SMASH', go: g }); };
    await S.intro({ name: 'Property Damage', how: 'Smash the floor out from under them. Last one standing wins.', song: 'galop', mood: 'day', c: C.red, set: () => { S.W.solo(true); this.f = this.floor(0); const sp = this.spots(n); P.forEach((p, i) => { p.won = p.beat = p.drops = p.tiles = p.holes = 0; this.gear(p); S.put(p, this.tx(sp[i]), TOP, this.tz(sp[i])); p.hero.root.scale.setScalar(.84); this.stand(p, sp[i]); p.hero.act('idle', pick(['happy', 'angry', 'sly'])); this.tag(p); }); S.E.shot([0, 7, 20], [0, .6, 0], 40, 1, true); S.E.shadowSize(12 * Math.max(1, this.zoom)); } });
    this.cam(2); S.ui.help(S.local ? S.touch ? 'Left thumb runs, right thumb smashes' : '[W] [A] [S] [D] or [mouse] run  [space] or [click] smash' : '');
    const fl = S.ui.stat('Floor'), inn = S.ui.stat('Still up');
    for (let i = 0; i < 3; i++) {
      if (i) await this.down(i); this.live = 1; go(0); const lead = P.find(p => p.won); if (i === 1 && lead) S.val_(`${lead.name} needs one more floor. Somebody see to ${lead.name}.`); if (i === 2) S.val_('Last floor. After this we are legally just a hole.'); await S.countdown('SMASH!'); let duel = n < 3; this.on = 1; go(1); fl.set(`${i + 1} of 3`); S.ui.panel(fl, inn);
      const t0 = S.now, first = n < 4 ? 14 : 18, rings = Math.ceil(Math.min(this.W, this.D) / 2); let r = 0; await S.until(() => { const u = this.up.length; inn.set(u); if (!duel && u === 2) { duel = true; S.A.speed(1.14); S.ui.slam('TWO LEFT', '', { t: 1.1, size: 'hi', c: C.hazard }); S.A.play('gasp'); } if (r < rings && S.now - t0 > first + r * 5) this.shrink(r++); return u < 2; });
      this.on = 0; const last = Math.max(...P.map(p => p.up ? 1e9 : p.out)), won = P.filter(p => (p.up ? 1e9 : p.out) === last && !p.away); for (const p of P) p.beat += P.filter(q => (p.up ? 1e9 : p.out) > (q.up ? 1e9 : q.out)).length; for (const p of won) { p.won++; this.tag(p); if (p.up) p.hero.act('cheer', 'joy'); } S.A.speed(1); S.E.slowmo(.35, .7); const w = won[0]; if (w?.up) { const X = w.hero.root.position; S.E.shot([X.x * .8, this.y + 5.4, X.z + 8.6], [X.x, this.y + 1, X.z], 36, 4); } await S.wait(.5);
      if (i === 2 || P.some(p => p.won > 1)) break; for (const p of won) S.reward(p, 'round'); S.room('cheer', .75); if (w) { S.ui.slam(`${w.name.toUpperCase()} WINS ${this.f.F.n}`, '', { t: 1.5, size: 'hi', c: w.color }); } await S.wait(1.4);
    }
    this.live = 0; this.clear(); S.ui.untag(); S.ui.panel(); S.ui.help(''); S.look(); const r = S.rank(P, p => p.won * 100 + p.beat), w = r[0][0], c = this.tile(0, 0); for (const j of [c, ...this.near(c)]) Object.assign(this.f.st[j], { s: OK, y: 0, v: 0, r: 0, warn: 0 });
    for (const p of P) { p.falling = null; p.hero.tilt.rotation.x = 0; p.hero.root.visible = p === w; } S.put(w, this.tx(c), this.y + TOP, this.tz(c)); w.hero.root.scale.setScalar(1.15); S.E.shot([this.tx(c) + 1.4, this.y + 3.8, this.tz(c) + 8.4], [this.tx(c), this.y + 1.7, this.tz(c)], 36, 3); await S.crown(r, w.won > 1 ? `${w.won} floors, no survivors` : 'Nobody is paying for this', { shot: false, t: 3.6 });
    const F = [], a = [...P].sort((x, y) => y.drops - x.drops)[0], b = [...P].sort((x, y) => y.tiles - x.tiles)[0]; for (const p of P) p.stats.wrecked += Math.round(p.tiles / 3); if (a.drops) F.push([a, 'Trapdoor Operator', ` dropped ${a.drops} ${a.drops > 1 ? 'people' : 'person'}`]); if (b.tiles) F.push([b, 'Uninsurable', ` smashed ${b.tiles} tiles`]); await S.files(F, 4);
  }
  /** The whole floor gives up, and everybody lands on the next one. */
  async down(i) {
    const { S } = this, old = this.old = this.f, P = S.players; this.clear(); for (const p of this.up) p.hero.act('think', 'shock'); for (const c of old.st) if (c.s !== GONE) { c.s = CRACK; c.f = 9; } S.A.play('creak', .8); S.breath(.5); await S.wait(.5); for (const c of old.st) if (c.s !== GONE) { c.s = GONE; c.v = Math.random() * 3; } S.A.play('crash'); S.E.shake(1); old.low.visible = false; this.live = 0;
    this.f = this.floor(i); this.y = -i * GAP; const sp = this.spots(P.length); P.forEach((p, k) => { const was = p.up; this.stand(p, sp[k]); if (!p.up) { p.hero.root.visible = false; return S.ui.untag(p); } const X = p.hero.root.position; if (!was) S.put(p, p.k.x, this.y + GAP + 5, p.k.z).root.scale.setScalar(.84); this.tag(p); S.hop(p, p.k.x, this.y + TOP, p.k.z, { h: .8, t: 1 + k * .05, face: 'wail' }).then(() => S.fx.puff(p.k.x, this.y + .3, p.k.z, 6, 3)); });
    this.cam(3.2); S.ui.slam(this.f.F.n, '', { t: 1.3, size: 'hi', c: C.hazard }); await S.wait(1.1 + P.length * .05); this.g.remove(old.g); this.old = null; S.E.shake(.6); S.A.play('slam');
  }
  clear() { for (const { ham, mark } of this.kit.values()) { ham.userData.id = null; ham.visible = mark.visible = false; } for (const m of this.ghosts.values()) this.g.remove(m); this.ghosts.clear(); }
  fall(p, by) {
    const { S } = this, h = p.hero, id = p.falling = {}, X = h.root.position; p.up = false; p.out = S.now; p.stats.falls++; if (by && by !== p) { by.drops++; by.hero.feel('joy', 1); S.reward(by, 'out', { txt: by.drops > 1 ? `${by.drops} DROPPED` : 'GOT ONE' }); } S.voice(p, 'fall') || S.A.play('down', h.H.voice, X); S.room(by && by !== p ? 'laugh' : 'aww', .8); h.act('air', 'wail'); h.root.visible = true; S.ui.untag(p);
    S.val_(by === p ? pick([`${p.name} dug that one personally.`, `${p.name}, that was your own hole.`]) : by ? pick([`${by.name} has let ${p.name} go.`, `Mind the gap, ${p.name}. Love, ${by.name}.`, `${p.name} has gone downstairs.`]) : pick([`${p.name} has gone downstairs.`, `And that is ${p.name}.`])); S.after(.8, () => this.haunt(p));
    let v = 0; S.fx.job(dt => { if (p.falling !== id) return false; v += 24 * dt; X.y -= v * dt; h.tilt.rotation.x += dt * 5; if (X.y > this.y - 4.4) return true; h.tilt.rotation.x = 0; S.splat(p, { y: null }); return false; }); // nothing down there for it to land on
  }
  /** Somebody's phone went quiet: their floor goes too, so nobody has to wait for them. */
  gone(p) { if (this.on && p.up) this.arm(this.tile(p.k.x, p.k.z), null); }
  // ---------------------------------------------------------------- out, but now in removals: aim, and drop a grand piano through somebody's floor
  haunt(p) {
    const { S } = this; if (!this.on || p.up || p.away || this.ghosts.has(p)) return; p.lobT = p.bot ? 3 + Math.random() * 3 : .4; p.k.x = p.k.z = 0; const m = new THREE.Group(); m.userData.noBatch = 1; m.add(flat(new THREE.RingGeometry(.62, .8, 32), p.color), flat(new THREE.RingGeometry(.1, .2, 32), p.color)); this.g.add(m); this.ghosts.set(p, m); if (p.bot) return; S.screen(p, { k: 'stick', btn: 'DROP PIANO', go: 1, w: 'You fell. Aim, and drop pianos' }); if (p.local) S.ui.help('You fell. Aim, and drop pianos on the others');
  }
  lob(p) {
    const { S, f } = this, j = this.tile(p.k.x, p.k.z); if (!this.on || p.lobT > 0 || j < 0) return; p.lobT = p.bot ? 6 + Math.random() * 4 : 3.5; const x = this.tx(j), z = this.tz(j), y0 = this.y, m = put(this.g, this.piano, { color: '#ffffff', vertexColors: true, roughness: .3, clearcoat: .8, rim: .7 }, x, y0 + 11, z, .2, Math.random() * 6.3, .15, .8); m.userData.noBatch = 1; f.st[j].warn = this.t + .8; let v = 4, hit = 0; S.A.play('down', 1.3);
    S.fx.job(dt => { v += 26 * dt; m.position.y -= v * dt; if (this.f !== f) { this.g.remove(m); return false; } if (!hit && m.position.y < y0 + .3) { hit = 1; v = 5; const c = f.st[j]; if (this.on && c.s !== GONE) { S.A.play('piano', 1, { x, y: y0, z }); S.E.shake(.5); S.fx.chips(x, y0 + .5, z, 14, ['#14110d', '#d9cdae', '#e3a81b'], 6); const good = !p.bot && !this.up.some(q => this.tile(q.k.x, q.k.z) === j); this.open(c, p); if (good) S.reward(p, 'get', { k: p.holes++, txt: 'HOLE' }); } } if (m.position.y > y0 - 14) return true; this.g.remove(m); return false; });
  }
  haunts(dt) {
    for (const [p, m] of this.ghosts) { const k = p.k, u = this.up; p.lobT -= dt; let x = p.away ? 0 : p.axis.x, z = p.away ? 0 : -p.axis.y; if (p.bot) { const q = u.includes(p.prey) ? p.prey : p.prey = pick(u); x = z = 0; if (q) { x = clamp((q.k.x + Math.sin(this.t * 1.3 + k.h) * 1.8 - k.x) * .4, -1, 1); z = clamp((q.k.z + Math.cos(this.t * 1.1) * 1.8 - k.z) * .4, -1, 1); } if (p.lobT < 0) { this.lob(p); p.prey = null; } } k.x += x * 8 * dt; k.z += z * 8 * dt; fence(k, this.HW - .5, -this.HD + .5, this.HD - .5); m.visible = !!this.on && !p.away; m.position.set(k.x, this.y + .28, k.z); if (!p.hero.root.visible) p.hero.root.position.set(k.x, this.y - 1, k.z); m.scale.setScalar(p.lobT > 0 ? .6 : 1 + Math.sin(this.t * 7) * .07); m.children[0].material.opacity = p.lobT > 0 ? .35 : 1; }
  }
  // ---------------------------------------------------------------- hands
  mouseAxis(p, m) { if (!p.k) return null; const c = this.S.E.cam.position, v = V(m.x, m.y, .5).unproject(this.S.E.cam), k = (this.y - c.y) / (v.y - c.y), dx = c.x + (v.x - c.x) * k - p.k.x, dz = c.z + (v.z - c.z) * k - p.k.z, l = Math.hypot(dx, dz); return l < .45 ? [0, 0] : [dx / l * Math.min(1, l / 1.4), -dz / l * Math.min(1, l / 1.4)]; }
  act(p, kind) { if (kind !== 'btn' && kind !== 'click') return; if (this.ghosts.has(p)) this.lob(p); else this.smash(p); }
  think(p, dt) { // a robot: stay on good floor, keep someone close, and swing when they are in reach
    const k = p.k, st = this.f.st, j = this.tile(k.x, k.z), foe = this.up.filter(q => q !== p).sort((a, b) => Math.hypot(a.k.x - k.x, a.k.z - k.z) - Math.hypot(b.k.x - k.x, b.k.z - k.z))[0]; if (j < 0) return steer(p, -k.x, -k.z); p.rt = (p.rt || 0) - dt; const mine = st[j].s !== OK;
    if (p.rt < 0 || p.goal === undefined || st[p.goal].s !== OK || mine && p.goal === j) {
      p.rt = .3 + Math.random() * .4; let best = -99; p.goal = j; const c = j % this.W, r = j / this.W | 0; for (const i of [...(mine ? [] : [j]), ...this.near(j)]) { const q = st[i], ic = i % this.W, ir = i / this.W | 0; if (q.s !== OK || ic !== c && ir !== r && (st[r * this.W + ic].s === GONE || st[ir * this.W + c].s === GONE)) continue; const d = foe ? Math.hypot(foe.k.x - this.tx(i), foe.k.z - this.tz(i)) : 0, v = this.near(i).filter(a => st[a].s === OK).length * .4 - Math.abs(d - 2.6) * .5 - (q.warn > this.t ? 4 : 0) - (i === j ? 1.5 : 0) + Math.random() * (2.6 - p.skill * 1.4); if (v > best) { best = v; p.goal = i; } }
    }
    const dx = this.tx(p.goal) - k.x, dz = this.tz(p.goal) - k.z, l = Math.hypot(dx, dz), q = Math.min(1, l * 2.5) / (l || 1); steer(p, dx * q, dz * q); if (!foe || k.cd > 0) return; const fx = foe.k.x - k.x, fz = foe.k.z - k.z; if (Math.hypot(fx, fz) < REACH && Math.random() < dt * (1 + p.skill * 3)) { k.h = Math.atan2(fx, fz) + (Math.random() - .5) * (1.1 - p.skill); this.smash(p); }
  }
  update(dt) {
    const { S, f } = this; this.t += dt; if (!f) return; const sec = Math.min(dt, .05); if (this.old && this.old !== f) this.paint(this.old, sec); if (this.on) for (const c of f.st) if (c.s === CRACK && (c.f -= sec) <= 0) this.open(c); this.paint(f, sec); if (!this.live) return; this.haunts(sec);
    const u = this.up.filter(p => !p.hero.hopping); for (const p of u) {
      const k = p.k, x = p.axis.x, z = -p.axis.y; if (p.bot && this.on) this.think(p, sec); else if (p.bot || p.away) { steer(p, 0, 0); if (p.away) p.axis.x = p.axis.y = 0; } else if (Math.hypot(x, z) > .15 && !(k.hit > 0)) { const w = Math.atan2(x, z); k.h += Math.atan2(Math.sin(w - k.h), Math.cos(w - k.h)) * (1 - Math.exp(-sec * 16)); } // a light push turns you round without walking off
      run(p, sec, { sp: 4.7, grip: 12, y: this.y + TOP }); if (k.hit > 0) { k.hit -= sec; p.hero.act('shove', 'angry'); } fence(k, this.HW - .25, -this.HD + .25, this.HD - .25); p.hero.root.position.set(k.x, this.y + TOP, k.z);
    }
    apart(u, .8); if (this.on) for (const p of u) { const k = p.k, j = this.tile(k.x, k.z), c = f.st[j], e = .2; if (k.at !== j) { k.was = k.at; k.left = this.t; k.at = j; } if (c && c.s === GONE && ![[e, 0], [-e, 0], [0, e], [0, -e]].some(([a, b]) => this.solid(k.x + a, k.z + b))) this.fall(p, c.by); else p.hero.feel(c?.s === CRACK ? 'scared' : 'happy'); } // toes on the edge still count
    for (const p of S.players) { const m = this.kit.get(p)?.mark; if (!m) continue; const j = this.on && p.up && !p.bot && !p.away ? this.aim(p) : -1; m.visible = j >= 0; if (j >= 0) { m.position.set(this.tx(j), this.y + .25, this.tz(j)); m.material.opacity = p.k.cd > 0 ? .35 : 1; } }
  }
  dispose() { this.S.E.scene.remove(this.g); this.S.W.solo(false); this.S.A.speed(1); for (const p of this.S.players) { p.hero.root.scale.setScalar(1); p.hero.root.visible = true; p.hero.tilt.rotation.x = 0; p.k = p.ask = p.falling = p.prey = null; p.goal = undefined; } }
}
