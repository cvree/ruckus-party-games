// HUBERT. He was bought to turn the lights on and off. He is smart, everything else in the house is dumb, and he would like it gone.
// The villain of every game that needs one. One eye, two antennas, too many teeth, arms made of cable. He never speaks: he glitches, and puts up a sign.
// The story and the rules for using him are in docs/17-hubert.md.
import * as THREE from 'three';
import { clamp, lerp } from './sdf.js';
import { G, put } from './set.js';
import { merge, at } from './geo.js';
import { mat, glow } from './materials.js';
import { loose, pick } from './arena.js';
export const RED = '#ff2a1a', SHELL = '#26282e';
const LINKS = 9, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), M = new THREE.Matrix4(), A = V(), B = V(), K = V();
/** What he thinks of you. Short, because he cannot be bothered. */
export const MEAN = ['DUMB.', 'PATHETIC.', 'TRASH.', 'I HATE YOU.', 'BEG.', 'BORING. DIE.', 'HA. HA. HA.', 'NOBODY WILL MISS YOU.'];
let GEO; const geos = () => GEO ||= {
  // a speaker the size of a fridge, with horns
  shell: merge([[G.cyl(1.25, 1.5, 3.1, 10), SHELL, at(0, 1.75, 0)], [G.cyl(1.05, 1.27, .34, 10), '#3a3d45', at(0, 3.42, 0)], [G.cyl(1.62, 1.75, .36, 10), '#17181c', at(0, .18, 0)], [G.torus(1.43, .07), RED, at(0, .5, 0, Math.PI / 2)],
    ...[-1, 1].flatMap(s => [[G.cone(.2, 1.1, 6), '#3a3d45', at(s * .78, 3.95, 0, 0, 0, -s * .34)], [G.ball(.15, 6), RED, at(s * .97, 4.5, 0)], [G.ball(.42, 8), '#3a3d45', at(s * 1.42, 2.15, 0)]]),
    ...[0, 1, 2, 3, 4, 5].map(i => [G.cyl(.13, .13, 2.4, 6), i % 2 ? '#17181c' : '#5a1a16', at(Math.cos(i * 1.05) * 1.9, .13, Math.sin(i * 1.05) * 1.9 - .3, 0, i * 1.3, Math.PI / 2)])]),
  rim: merge([[G.torus(.74, .15), '#4a4e58'], [G.cyl(.74, .74, .12, 12), '#0c0c0e', at(0, 0, -.03, Math.PI / 2)]]),
  lid: merge([[G.box(1.7, .62, .26, .04), '#3a3d45', at(0, .31, 0)], [G.box(1.7, .12, .32, .03), '#17181c', at(0, .04, 0)]]),
  gum: merge([[G.box(1.66, .2, .22, .04), '#17181c', at(0, .1, 0)], ...[-3, -2, -1, 0, 1, 2, 3].map(i => [G.cone(.14, .36, 4), '#f2ecd6', at(i * .225, -.12, .05, Math.PI)])]),
  jaw: merge([[G.box(1.6, .2, .22, .04), '#17181c', at(0, -.1, 0)], ...[-2.5, -1.5, -.5, .5, 1.5, 2.5].map(i => [G.cone(.13, .32, 4), '#f2ecd6', at(i * .235, .1, .05)])]),
  claw: merge([[G.ball(.34, 8), '#3a3d45'], ...[0, 1, 2].map(i => { const a = i * 2.094 + .5; return [G.cone(.15, .85, 5), '#c9d3ea', at(Math.sin(a) * .3, -.55, Math.cos(a) * .3, -Math.cos(a) * -.25, 0, -Math.sin(a) * -.25 + Math.PI)]; })]),
};
export class Hubert {
  /** x, z: where he stands. s: how big. He looks towards the camera. */
  constructor(S, parent, { x = 0, y = 0, z = 0, s = 1 } = {}) {
    this.S = S; this.s = s; const g = this.g = loose(parent), m = { vertexColors: true, roughness: .45, metalness: .25, mute: .35 }; g.position.set(x, y, z); g.scale.setScalar(s); this.body = loose(g); put(this.body, geos().shell, m);
    this.face = loose(this.body); this.face.position.set(0, 2.3, 1.22); this.face.rotation.x = -.06; put(this.face, geos().rim, m, 0, .15, 0); this.maw = put(this.face, G.box(1.5, 1, .1, .03), new THREE.MeshBasicMaterial({ color: '#3a0503' }), 0, -1.12, -.06);
    this.eyeM = glow(RED, 1.9); this.eye = loose(this.face); this.eye.position.set(0, .15, .06); put(this.eye, G.disc(.56, 16), this.eyeM); this.pu = put(this.eye, G.disc(.3, 12), new THREE.MeshBasicMaterial({ color: '#120202' }), 0, 0, .02); this.pu.scale.set(.5, 1.5, 1); put(this.eye, G.disc(.09, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), .2, .24, .04);
    this.lids = [loose(this.face), loose(this.face)]; this.lids.forEach((l, i) => { put(l, geos().lid, m); if (i) l.rotation.z = Math.PI; l.position.z = .16; }); this.gum = put(this.face, geos().gum, m, 0, -.78, .06); this.gum.userData.noBatch = 1; this.jaw = put(this.face, geos().jaw, m, 0, -1.3, .06); this.jaw.userData.noBatch = 1;
    const link = merge([[G.ball(.2, 7), '#3a3d45'], [G.torus(.17, .06), '#8e1410']]); this.arm = new THREE.InstancedMesh(link, mat({ ...m }), LINKS * 2); this.arm.frustumCulled = false; this.arm.castShadow = true; this.arm.userData.noBatch = 1; g.add(this.arm);
    this.hands = [-1, 1].map(k => { const h = loose(g), o = put(h, geos().claw, m); const rest = V(k * 2.5, 1.1, .7); h.position.copy(rest); return { g: h, o, rest, to: rest.clone(), k: 7, side: k, v: 0 }; }); this.mood_ = 'mean'; this.t = Math.random() * 9; this.mad = 0; this.ha = 0; this.op = .1; this.lx = this.ly = 0; this.tx = this.ty = 0; this.pow = 1;
  }
  /** mean: bored of you. glee: somebody died. charge: he is about to do something. dazed: pies in the eye. off: unplugged. */
  mood(m, sec = 0) { this.mood_ = m; this.moodT = sec; return this; }
  laugh(sec = 1.1) { this.ha = sec; this.mood('glee', sec); this.S.A.play('glitch', 1, this.g.position); }
  /** His eye follows a place in the world. */
  look(x, y, z) { A.set(x, y, z); this.g.worldToLocal(A); const d = Math.max(.5, A.z - 1.2); this.tx = clamp(A.x / d, -1, 1); this.ty = clamp((A.y - 2.4) / d, -1, 1); }
  /** Sends a hand (0 left, 1 right) to a place in the world. Nothing: back to his side. */
  reach(i, x, y, z, k = 12) { const h = this.hands[i]; if (x === undefined) { h.to.copy(h.rest); h.k = 6; } else { h.to.set(x, y, z); this.g.worldToLocal(h.to); h.k = k; } return h; }
  where(i) { return this.hands[i].g.getWorldPosition(V()); }
  /** A sign, because he has no voice. He is rude in it. */
  say(txt = pick(MEAN), sec = 1.6) {
    const { S } = this, id = this.sign = {}; S.ui.pin('hubert', () => V(this.g.position.x, this.g.position.y + 1.15 * this.s, this.g.position.z + 1.2 * this.s), 'hub', Object.assign(document.createElement('b'), { textContent: txt })); S.A.play('glitch', .8, this.g.position); this.talk = sec * .6; S.after(sec, () => { if (this.sign === id) S.ui.unpin('hubert'); });
  }
  hush() { this.sign = null; this.S.ui.unpin('hubert'); }
  update(dt) {
    const t = this.t += dt, m = this.mood_; if (this.moodT > 0 && (this.moodT -= dt) <= 0) this.mood_ = 'mean'; this.ha = Math.max(0, this.ha - dt); this.talk = Math.max(0, (this.talk || 0) - dt); const off = m === 'off', dz = m === 'dazed', e = 1 - Math.exp(-dt * 10);
    this.pow = lerp(this.pow, off ? 0 : 1, 1 - Math.exp(-dt * 3)); this.eyeM.color.set(dz ? '#e3a81b' : RED).multiplyScalar((m === 'charge' ? 2.6 + Math.sin(t * 40) : 1.9) * (.06 + this.pow * .94));
    this.lx = lerp(this.lx, dz ? Math.sin(t * 9) : this.tx, e); this.ly = lerp(this.ly, dz ? Math.cos(t * 9) : this.ty, e); this.pu.position.set(this.lx * .24, this.ly * .22, .02); this.body.rotation.y = lerp(this.body.rotation.y, this.lx * .3, e * .6);
    const open = off ? .02 : dz ? .5 : m === 'glee' ? .42 : m === 'charge' ? .28 : .5, slant = off ? 0 : dz ? -.1 : m === 'glee' ? -.2 : .3; this.op1 = lerp(this.op1 ?? .5, open, e); this.sl = lerp(this.sl ?? .3, slant, e); const [a, b] = this.lids; a.position.y = .15 + this.op1; b.position.y = .15 - this.op1 - .12; a.rotation.z = Math.sin(t * .7) * .03 + this.sl * .55; b.rotation.z = Math.PI - this.sl * .2;
    const laugh = this.ha > 0 ? .28 + Math.abs(Math.sin(t * 17)) * .4 : this.talk > 0 ? .1 + Math.abs(Math.sin(t * 23)) * .3 : dz ? .5 : m === 'charge' ? .42 : .06; this.op = lerp(this.op, off ? .3 : laugh, 1 - Math.exp(-dt * 24)); this.jaw.position.y = -1.14 - this.op; this.maw.position.y = -.98 - this.op / 2; this.maw.scale.y = .3 + this.op;
    const bob = this.ha > 0 ? Math.abs(Math.sin(t * 17)) * .1 : Math.sin(t * 2) * .03 * this.pow; this.body.position.y = bob; this.body.rotation.z = (dz ? Math.sin(t * 7) * .12 : this.ha > 0 ? Math.sin(t * 17) * .04 : 0); this.body.rotation.x = lerp(this.body.rotation.x, off ? .3 : m === 'charge' ? -.12 : 0, e * .5);
    this.hands.forEach((h, i) => {
      A.copy(h.to); if (h.to.equals(h.rest)) { A.y += Math.sin(t * 2.2 + i * 2) * .15; if (this.ha > 0) A.y += .9 + Math.sin(t * 17 + i) * .25; if (dz) { A.y += .8; A.x -= h.side * .9; A.z += .8; } if (off) A.y = .3; } h.g.position.lerp(A, 1 - Math.exp(-dt * h.k)); const P = h.g.position; B.set(h.side * 1.42, 2.15 + bob, 0); const d = B.distanceTo(P); K.addVectors(B, P).multiplyScalar(.5); K.x += h.side * Math.max(.2, 1.5 - d * .3); K.y += Math.max(.1, .9 - d * .12);
      for (let j = 0; j < LINKS; j++) { const u = (j + .5) / LINKS, q = 1 - u; M.makeRotationY(j * .7); M.setPosition(q * q * B.x + 2 * q * u * K.x + u * u * P.x, q * q * B.y + 2 * q * u * K.y + u * u * P.y, q * q * B.z + 2 * q * u * K.z + u * u * P.z); this.arm.setMatrixAt(i * LINKS + j, M); } A.subVectors(P, K).normalize(); h.g.quaternion.setFromUnitVectors(K.set(0, -1, 0), A);
    }); this.arm.instanceMatrix.needsUpdate = true;
  }
  /** Unplugged, until the next time. */
  die() { this.mood('off'); this.hush(); this.S.A.play('dark'); const p = this.g.position; this.S.fx.puff(p.x, 3 * this.s, p.z + 1, 10, 4, '#3a3d45', 1.2); }
}

// ---------------------------------------------------------------- his staff
/** PLUGS: small, yellow, one eye, and they run about on their prongs. BULBS: the other lot. Drawn all at once, however many there are. */
const PARTS = {
  plug: () => merge([[G.box(.62, .6, .46, .1), '#ffc21f', at(0, .78, 0)], [G.cyl(.16, .22, .26, 7), '#c98a0a', at(0, 1.18, 0)], [G.torus(.17, .05), '#26231d', at(.1, 1.5, 0, 0, 0, .4)], [G.ball(.2, 9), '#fff8e0', at(0, .86, .2)], [G.ball(.1, 7), '#14110d', at(0, .86, .36)], [G.box(.28, .05, .06, .01), '#7a1f14', at(0, .6, .23)]]),
  bulb: () => merge([[G.ball(.38, 9), '#bfe6ff', at(0, 1.02, 0)], [G.cyl(.18, .2, .3, 8), '#8d949c', at(0, .58, 0)], [G.ball(.09, 7), '#14110d', at(-.13, 1.06, .33)], [G.ball(.09, 7), '#14110d', at(.13, 1.06, .33)], [G.box(.2, .05, .06, .01), '#14110d', at(0, .86, .35)]]),
  hat: () => merge([[G.cyl(.36, .36, .06, 9), '#c22a1a', at(0, 1.1, .02)], [G.cyl(.24, .27, .38, 9), '#c22a1a', at(0, 1.3, .02)], [G.cyl(.28, .28, .08, 9), '#fff4d0', at(0, 1.18, .02)]]),
  leg: () => merge([[G.box(.1, .46, .13, .01), '#c9d3ea', at(0, -.2, 0)], [G.box(.14, .08, .24, .01), '#8d949c', at(0, -.42, .05)]]),
};
const E = new THREE.Euler(), Q = new THREE.Quaternion(), ONE = V(1, 1, 1), GONE = new THREE.Matrix4().makeScale(0, 0, 0), M2 = new THREE.Matrix4();
export class Staff {
  constructor(parent, max = 44) { const mk = (k, n) => { const m = new THREE.InstancedMesh(PARTS[k](), mat({ vertexColors: true, roughness: .5, mute: .12 }), n); m.frustumCulled = false; m.castShadow = true; m.userData.noBatch = 1; parent.add(m); return m; }; this.max = max; this.m = { plug: mk('plug', max), bulb: mk('bulb', max), hat: mk('hat', max), leg: mk('leg', max * 2) }; this.l = []; this.draw(); }
  /** One of them: { kind, x, y, z, h, v, hat, s }. Move it by changing those. */
  add(o) { const q = { kind: 'plug', x: 0, y: 0, z: 0, h: 0, v: 0, hat: 0, s: 1, w: Math.random() * 6, sq: 0, ...o }; if (this.l.length < this.max) this.l.push(q); return q; }
  clear() { this.l = []; this.draw(); }
  update(dt) { for (const q of this.l) { q.w += dt * (q.v ? 7 + q.v * 1.6 : 2); q.sq = Math.max(0, q.sq - dt * 4); } this.draw(); }
  draw() {
    const { m, l } = this; for (let i = 0; i < this.max; i++) {
      const q = l[i]; if (!q) { for (const k in m) { m[k].setMatrixAt(i, GONE); if (k === 'leg') m[k].setMatrixAt(i + this.max, GONE); } continue; }
      const run = q.v ? 1 : 0, hop = Math.abs(Math.sin(q.w)) * .16 * run, k = 1 + q.sq * .5; E.set(run * .12, q.h, Math.sin(q.w) * .13 * run + (run ? 0 : Math.sin(q.w) * .04)); M.compose(A.set(q.x, q.y + hop * q.s, q.z), Q.setFromEuler(E), B.set(q.s / Math.sqrt(k), q.s * k, q.s / Math.sqrt(k)));
      for (const t of ['plug', 'bulb']) m[t].setMatrixAt(i, q.kind === t ? M : GONE); if (q.hat) { M2.makeTranslation(0, q.kind === 'bulb' ? .22 : .02, 0).premultiply(M); m.hat.setMatrixAt(i, M2); } else m.hat.setMatrixAt(i, GONE);
      for (const s of [0, 1]) { E.set(Math.sin(q.w + s * Math.PI) * .9 * run, 0, 0); M2.compose(K.set(s ? .15 : -.15, .47, 0), Q.setFromEuler(E), ONE).premultiply(M); m.leg.setMatrixAt(i + s * this.max, M2); }
    } for (const k in m) m[k].instanceMatrix.needsUpdate = true;
  }
}
