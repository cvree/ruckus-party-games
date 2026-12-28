// Somebody's whole head as one piece of rubber. Eyes, mouth, hat and all go into the same skin, so everything stretches together.
import * as THREE from 'three';
import { HEROES } from './heroes.js';
import { frontZ } from './sdf.js';
import { mat } from './materials.js';
import { merge, at } from './geo.js';
import { plan, solve, bend } from './warp.js';

const LID = { tuppence: '#e59a18', queenie: '#e9d3a6', doublea: '#d96f10' }, INK = '#14110d', cache = {};
/** The dirt and the wool stay on the skin when it stretches, instead of sliding over it. */
const rubber = m => { const was = m.onBeforeCompile, key = m.customProgramCacheKey; m.onBeforeCompile = (s, r) => { was.call(m, s, r); s.vertexShader = s.vertexShader.replace('#include <common>', 'attribute vec3 aRest;\n#include <common>').replace('vP=position;', 'vP=aRest;'); }; m.customProgramCacheKey = () => key.call(m) + 'rubber'; m.side = THREE.DoubleSide; return m; };

/** A band of quads laid on the skin. row(t) gives [x, low, high] for t from -1 to 1. */
function patch(skin, row, lift, cols = 12, rows = 3) {
  const p = [], ix = []; for (let i = 0; i <= cols; i++) { const [x, a, b] = row(i / cols * 2 - 1); for (let j = 0; j <= rows; j++) { const y = a + (b - a) * j / rows; p.push(x, y, skin(x, y) + lift); if (i < cols && j < rows) { const q = i * (rows + 1) + j; ix.push(q, q + rows + 1, q + 1, q + 1, q + rows + 1, q + rows + 2); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
/** Everything on somebody that is not their body, in one shape: eyes, brows, a worried grin, and whatever they are wearing. */
function features(id, sdf) {
  const H = HEROES[id], f = H.face, skin = (x, y) => (frontZ(sdf, x, y) ?? frontZ(sdf, x * .8, y) ?? .2) + (H.fur ? .03 : 0), l = [], lid = LID[id] || f.lids || H.color, dark = f.brow ? new THREE.Color(f.brow) : new THREE.Color(lid).multiplyScalar(.3), lip = f.lip || INK;
  const ball = new THREE.SphereGeometry(1, 14, 10), pupil = new THREE.SphereGeometry(1.03, 12, 4, 0, 6.2832, 0, .56).rotateX(Math.PI / 2), glint = new THREE.SphereGeometry(1.06, 6, 3, 0, 6.2832, 0, .17).rotateX(Math.PI / 2).rotateX(-.3).rotateY(.26), top = new THREE.SphereGeometry(1.1, 14, 6, 0, 6.2832, 0, 1.5708), low = new THREE.SphereGeometry(1.08, 14, 6, 0, 6.2832, 1.5708, 1.5708), brow = new THREE.CapsuleGeometry(.05, .3, 3, 7).rotateZ(Math.PI / 2);
  for (const s of [-1, 1]) {
    const x = s * f.gap, z = skin(x, f.y) - f.eye * .12, e = (rx = 0) => at(x, f.y, z, 0, s * .1, 0, f.eye, f.eye * 1.12, f.eye * .62).multiply(at(0, 0, 0, rx)); l.push([ball, '#fffbe9', e()], [pupil, '#0a0705', e()], [glint, '#ffffff', e()], [top, lid, e(-.42)], [low, lid, e(.62)]);
    const by = f.y + f.eye * 1.5; l.push([brow, dark, at(x, by, Math.max(skin(x, by), z) + .06, 0, 0, s * -.16, f.eye / .21)]);
  }
  const w = f.mw * .86, y = f.my + .02, u = t => y + .1 * t * t, h = t => .2 * Math.sqrt(Math.max(0, 1 - t * t));
  l.push([patch(skin, t => [t * (w + .045), u(t) - h(t) - .045, u(t) + .045], .012), lip], [patch(skin, t => [t * w, u(t) - h(t), u(t)], .022), '#4a0d0c'], [patch(skin, t => [t * w * .5, y - .19, y - .12 - .05 * t * t], .03, 6, 2), '#b5483c']);
  for (let i = -2; i <= 2; i++) l.push([patch(skin, t => { const q = (i + t * .44) / 2.75; return [q * w, u(q) - Math.min(.07, h(q)), u(q)]; }, .034, 2, 1), f.lip ? '#f2ecda' : '#d9cdae']);
  const g = new THREE.Group(); H.gear(g); g.updateMatrixWorld(true); g.traverse(o => { if (o.isMesh && !o.userData.cape) l.push([o.geometry, o.material.color, o.matrixWorld]); });
  const m = merge(l), c = m.attributes.color.array; for (let i = 0; i < c.length; i++) c[i] = Math.min(1, c[i]); return m;
}
/** The numbers plan() needs, read off the model itself, so a character can be changed without telling this game. */
export function measure(hero) {
  const f = hero.H.face, D = hero.geo.userData.sdf, cheek = (f.y + f.my) / 2 - .04, reach = (x, y) => { let d = 0; while (d < 1.4 && D(d * x, (x ? cheek : f.y) + d * y, 0) < 0) d += .01; return d; }, r = v => Math.round(v * 100) / 100;
  return [f.y, f.eye, f.gap, f.my, f.mw, r(Math.min(2, Math.max(f.y + f.eye * 1.15 + .16, f.y + reach(0, 1) - .08))), r(Math.min(.7, Math.max(f.gap + .14, Math.min(reach(1, 0), reach(-1, 0)) - .02)))];
}
const parts = (id, hero) => cache[id] ||= [hero.geo, features(id, hero.geo.userData.sdf)];

export class FaceHead {
  constructor(id, hero, { bouncy = 1 } = {}) {
    this.id = id; this.P = plan(cache['n' + id] ||= measure(hero)); this.root = new THREE.Group(); this.root.userData.noBatch = 1; this.goal = new Float32Array(16); this.u = new Float32Array(16); this.v = new Float32Array(16); this.c = new Float32Array(16); this.bouncy = bouncy; this.held = 0;
    this.meshes = parts(id, hero).map((g, i) => { // the numbers that change belong to this head, the rest is shared by all of them
      const q = new THREE.BufferGeometry(), pos = g.attributes.position.array; for (const k of ['normal', 'color']) q.setAttribute(k, g.attributes[k]); q.setAttribute('aRest', g.attributes.position); q.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(pos), 3).setUsage(THREE.DynamicDrawUsage)); q.setIndex(g.index);
      const m = new THREE.Mesh(q, rubber(i ? mat({ vertexColors: true, roughness: .6, rim: .5, mute: .15, tx: 13 }) : HEROES[id].mat())); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.userData.noBatch = 1; this.root.add(m); return m;
    }); this.shape();
  }
  /** Where the skin should be going. now: get there at once. */
  pull(u, now) { this.goal.set(u); if (now) { this.u.set(u); this.v.fill(0); this.shape(); } }
  get busy() { for (let i = 0; i < 16; i++) if (Math.abs(this.goal[i] - this.u[i]) > .0008 || Math.abs(this.v[i]) > .008) return true; return false; }
  /** Rubber: it overshoots a little and settles. Twelve shapes a second, like everybody else here. */
  update(dt) {
    if (!this.busy) return; const n = Math.max(1, Math.ceil(dt / .016)), d = dt / n; for (let k = 0; k < n; k++) for (let i = 0; i < 16; i++) { this.v[i] += ((this.goal[i] - this.u[i]) * 260 - this.v[i] * (this.bouncy ? 15 : 32)) * d; this.u[i] += this.v[i] * d; }
    if (!this.busy) { this.u.set(this.goal); this.v.fill(0); this.held = 1; } if ((this.held += dt) < 1 / 15) return; this.held = 0; this.shape();
  }
  shape() {
    solve(this.P, this.u, this.c); const d = [0, 0]; for (const m of this.meshes) { const a = m.geometry.attributes.aRest.array, p = m.geometry.attributes.position; for (let i = 0; i < a.length; i += 3) { bend(this.P, this.c, a[i], a[i + 1], d); p.array[i] = a[i] + d[0]; p.array[i + 1] = a[i + 1] + d[1]; p.array[i + 2] = a[i + 2] + (a[i + 2] > 0 ? Math.hypot(d[0], d[1]) * .3 : 0); } p.needsUpdate = true; }
  }
  dispose() { this.root.removeFromParent(); for (const m of this.meshes) { m.geometry.dispose(); m.material.dispose(); } }
}
