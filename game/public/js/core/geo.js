// Several shapes in one mesh, each with its own colour: fewer things to draw.
import * as THREE from 'three';
const C = new THREE.Color();
/** list: [geometry, colour, matrix?]. Colours multiply any the shape already has. */
export function merge(list) {
  const p = [], n = [], c = [], ix = []; for (const [g0, col, m] of list) { const g = m ? g0.clone().applyMatrix4(m) : g0, b = p.length / 3, P = g.attributes.position, N = g.attributes.normal, K = g.attributes.color; C.set(col || '#ffffff'); for (let i = 0; i < P.count; i++) { p.push(P.getX(i), P.getY(i), P.getZ(i)); n.push(N.getX(i), N.getY(i), N.getZ(i)); c.push(C.r * (K ? K.getX(i) : 1), C.g * (K ? K.getY(i) : 1), C.b * (K ? K.getZ(i) : 1)); } if (g.index) for (const i of g.index.array) ix.push(i + b); else for (let i = 0; i < P.count; i++) ix.push(i + b); }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); o.setIndex(ix); return o;
}
export const at = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
