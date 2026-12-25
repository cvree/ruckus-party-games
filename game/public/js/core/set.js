// Quick scenery: one line per object, so every game can afford a place of its own.
import * as THREE from 'three';
import { mat, canvasTex } from './materials.js';
import { roundBox } from './lite.js';
import { sides } from './grunge.js';
const memo = new Map(), geo = (k, f) => memo.get(k) || (memo.set(k, f()), memo.get(k));
export const G = {
  box: (w, h, d, r = .08) => geo(`b${w},${h},${d},${r}`, () => roundBox(w / 2, h / 2, d / 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01))),
  cyl: (a, b, h, n = 32) => geo(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, sides(n))),
  ball: (r, n = 24) => geo(`s${r},${n}`, () => new THREE.SphereGeometry(r, sides(n, 9), sides(n * .7 | 0, 6))),
  torus: (R, r, a = 6.2832) => geo(`t${R},${r},${a}`, () => new THREE.TorusGeometry(R, r, 5, 14, a)),
  cone: (r, h, n = 24) => geo(`k${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, sides(n, 8))),
  plane: (w, h) => geo(`p${w},${h}`, () => new THREE.PlaneGeometry(w, h)),
  disc: (r, n = 48) => geo(`d${r},${n}`, () => new THREE.CircleGeometry(r, sides(n, 16))),
  lathe: (k, pts, n = 32) => geo('l' + k, () => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(...p)), sides(n))),
};
/** put(parent, geometry, colour or material options, x, y, z, rx, ry, rz) */
export function put(g, geometry, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) {
  const o = new THREE.Mesh(geometry, m?.isMaterial ? m : mat(typeof m === 'string' ? { color: m, roughness: .55, rim: .5 } : m)); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); o.castShadow = o.receiveShadow = true; g.add(o); return o;
}
export const gold = { color: '#ffc21f', metalness: .75, roughness: .24, rim: .7 }, steel = { color: '#c9d3ea', metalness: .85, roughness: .25, rim: .6 };
/** A flat sign: draw(ctx, w, h). Lit from inside, so words stay readable. */
export function sign(g, w, h, draw, x, y, z, { px = 128, k = 1, clear = false } = {}) { const t = canvasTex(Math.round(w * px), Math.round(h * px), c => draw(c, w * px, h * px)), m = new THREE.Mesh(G.plane(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: clear, color: new THREE.Color(k, k, k) })); m.position.set(x, y, z); g.add(m); m.userData.noBatch = 1; return m; }
/** A curtain with real folds. open 0..1 gathers it to one side. */
export function curtain(g, w, h, color, x, y, z, side = 1) {
  const n = 30, q = new THREE.PlaneGeometry(w, h, n, 4), p = q.attributes.position, base = Float32Array.from(p.array), m = new THREE.Mesh(q, mat({ color, roughness: .8, rim: .25, side: 2 })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; m.userData.noBatch = 1; g.add(m); let last = -1;
  m.userData.open = (k, t = 0) => { const key = k + t * .001; if (key === last) return; last = key; for (let i = 0; i < p.count; i++) { const u = base[i * 3] / w + .5, v = base[i * 3 + 1] / h + .5, W = side > 0 ? 1 - k * .82 * (.75 + .25 * v) : 1 - k * .82 * (.75 + .25 * v), X = side > 0 ? w * (1 - (1 - u) * W) - w / 2 : w * u * W - w / 2; p.setXYZ(i, X, base[i * 3 + 1], Math.sin(u * 44 + Math.sin(v * 3 + t) * .4) * (.16 + k * .16) + Math.sin(u * 13 + t * .8) * .1); } p.needsUpdate = true; q.computeVertexNormals(); }; m.userData.open(0); return m;
}
export const text = (c, t, x, y, size, fill, { stroke, w = .16, font = 'Bowl', align = 'center', max } = {}) => { c.font = `400 ${size}px ${font}`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (max) { const k = c.measureText(t).width; if (k > max) c.font = `400 ${size * max / k}px ${font}`; } if (stroke) { c.strokeStyle = stroke; c.lineWidth = size * w; c.strokeText(t, x, y); } c.fillStyle = fill; c.fillText(t, x, y); };
