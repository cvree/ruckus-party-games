// A tiny clay modeller. Shapes are described as distance functions, blended
// smoothly, then turned into meshes with surface nets. Every character, glove,
// shoe and cloud in RuckUs is sculpted with this at load time.
import * as THREE from 'three';
import { LITE } from './device.js';
import { COARSE } from './grunge.js';

export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const col = new THREE.Color();
const cache = {};
export const rgb = c => cache[c] || (cache[c] = (col.set(c), [col.r, col.g, col.b]));

export const S = {
  sphere: (x, y, z, r) => Math.sqrt(x * x + y * y + z * z) - r,
  ell: (x, y, z, a, b, c) => {
    const k0 = Math.sqrt((x / a) ** 2 + (y / b) ** 2 + (z / c) ** 2);
    const k1 = Math.sqrt((x / (a * a)) ** 2 + (y / (b * b)) ** 2 + (z / (c * c)) ** 2);
    return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1;
  },
  cap: (x, y, z, ax, ay, az, bx, by, bz, r, r2 = r) => {
    const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az;
    const h = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz || 1));
    return Math.hypot(px - dx * h, py - dy * h, pz - dz * h) - lerp(r, r2, h);
  },
  box: (x, y, z, a, b, c, r) => {
    const qx = Math.abs(x) - a + r, qy = Math.abs(y) - b + r, qz = Math.abs(z) - c + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r;
  },
  cyl: (x, y, z, R, h, r = 0.02) => { // axis y
    const dx = Math.hypot(x, z) - R + r, dy = Math.abs(y) - h + r;
    return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - r;
  },
  torus: (x, y, z, R, r) => Math.hypot(Math.hypot(x, y) - R, z) - r, // axis z
  torusY: (x, y, z, R, r) => Math.hypot(Math.hypot(x, z) - R, y) - r,
};

// Accumulates primitives with smooth blending of both distance and colour.
export class Clay {
  constructor() { this.c = [1, 1, 1]; this.d = 1e9; }
  start() { this.d = 1e9; return this; }
  add(d, k, color) {
    const c = rgb(color);
    if (this.d > 1e8) { this.d = d; this.c[0] = c[0]; this.c[1] = c[1]; this.c[2] = c[2]; return this; }
    const kk = Math.max(k, 1e-4);
    const h = clamp(0.5 + 0.5 * (this.d - d) / kk);
    this.d = lerp(this.d, d, h) - kk * h * (1 - h);
    const m = smooth(0.35, 0.65, h); // keep colour seams crisp
    for (let i = 0; i < 3; i++) this.c[i] = lerp(this.c[i], c[i], m);
    return this;
  }
  sub(d, k, color) {
    const h = clamp(0.5 - 0.5 * (this.d + d) / k);
    this.d = lerp(this.d, -d, h) + k * h * (1 - h);
    if (color) { const c = rgb(color), m = smooth(0.3, 0.7, h); for (let i = 0; i < 3; i++) this.c[i] = lerp(this.c[i], c[i], m); }
    return this;
  }
  paint(mask, color) { const c = rgb(color), m = clamp(mask); for (let i = 0; i < 3; i++) this.c[i] = lerp(this.c[i], c[i], m); return this; }
}

/** f(x,y,z,clay) builds clay and returns nothing; b = [minx,miny,minz,maxx,maxy,maxz].
 *  A phone models everything a little coarser, unless `exact` (faces and hands). */
export function sculpt(f, b, cell = 0.05, exact = false) {
  cell *= cell < .035 ? 1.35 : COARSE; b = b.map((v, i) => i < 3 ? v - cell : v + cell); // chunky on purpose
  if (LITE) { if (!exact) cell *= 1.1; b = b.map((v, i) => i < 3 ? v - cell : v + cell); } // the extra rim keeps a coarser grid from clipping the shape
  const clay = new Clay();
  const D = (x, y, z) => { clay.start(); f(x, y, z, clay); return clay.d; };
  const nx = Math.ceil((b[3] - b[0]) / cell) + 1, ny = Math.ceil((b[4] - b[1]) / cell) + 1, nz = Math.ceil((b[5] - b[2]) / cell) + 1;
  const g = new Float32Array(nx * ny * nz);
  let i = 0;
  if (LITE) { // feel out blocks of 4x4x4 first; only work closely where there is a surface
    for (let z = 0; z < nz; z += 4) for (let y = 0; y < ny; y += 4) for (let x = 0; x < nx; x += 4) {
      const d = D(b[0] + (x + 1.5) * cell, b[1] + (y + 1.5) * cell, b[2] + (z + 1.5) * cell), far = Math.abs(d) > cell * 6, X = Math.min(nx, x + 4), Y = Math.min(ny, y + 4), Z = Math.min(nz, z + 4);
      for (let k = z; k < Z; k++) for (let j = y; j < Y; j++) for (let h = x; h < X; h++) g[h + nx * (j + ny * k)] = far ? d : D(b[0] + h * cell, b[1] + j * cell, b[2] + k * cell);
    }
  } else for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) g[i++] = D(b[0] + x * cell, b[1] + y * cell, b[2] + z * cell);
  const id = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const at = (x, y, z) => x + nx * (y + ny * z);
  const v = [0, 0, 0, 0, 0, 0, 0, 0];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    let sx = 0, sy = 0, sz = 0, n = 0, neg = 0;
    for (let c = 0; c < 8; c++) if ((v[c] = g[at(x + (c & 1), y + (c >> 1 & 1), z + (c >> 2))]) < 0) neg++;
    if (neg === 0 || neg === 8) continue;
    for (let c = 0; c < 8; c++) for (const bit of [1, 2, 4]) {
      if (c & bit) continue; const e = c | bit;
      if ((v[c] < 0) === (v[e] < 0)) continue;
      const t = v[c] / (v[c] - v[e]);
      sx += (c & 1) + (bit === 1 ? t : 0); sy += (c >> 1 & 1) + (bit === 2 ? t : 0); sz += (c >> 2) + (bit === 4 ? t : 0); n++;
    }
    id[at(x, y, z)] = pos.length / 3;
    pos.push(b[0] + (x + sx / n) * cell, b[1] + (y + sy / n) * cell, b[2] + (z + sz / n) * cell);
  }
  const quad = (a, b2, c, d, flip) => { if (a < 0 || b2 < 0 || c < 0 || d < 0) return; flip ? idx.push(a, c, b2, a, d, c) : idx.push(a, b2, c, a, c, d); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
    const s = g[at(x, y, z)] < 0;
    if (s !== g[at(x + 1, y, z)] < 0) quad(id[at(x, y - 1, z - 1)], id[at(x, y, z - 1)], id[at(x, y, z)], id[at(x, y - 1, z)], !s);
    if (s !== g[at(x, y + 1, z)] < 0) quad(id[at(x - 1, y, z - 1)], id[at(x - 1, y, z)], id[at(x, y, z)], id[at(x, y, z - 1)], !s);
    if (s !== g[at(x, y, z + 1)] < 0) quad(id[at(x - 1, y - 1, z)], id[at(x, y - 1, z)], id[at(x, y, z)], id[at(x - 1, y, z)], !s);
  }
  const nrm = new Float32Array(pos.length), colr = new Float32Array(pos.length), e = cell * 0.35;
  for (let p = 0; p < pos.length; p += 3) {
    let x = pos[p], y = pos[p + 1], z = pos[p + 2], a, b1, c, l;
    for (let k = LITE && !exact ? 1 : 0; k < 2; k++) {
      const d = D(x, y, z);
      if (LITE) { const q = D(x + e, y - e, z - e), r = D(x - e, y - e, z + e), s = D(x - e, y + e, z - e), t = D(x + e, y + e, z + e); a = q - r - s + t; b1 = s + t - q - r; c = r + t - q - s; } // four feelers instead of six
      else { a = D(x + e, y, z) - D(x - e, y, z); b1 = D(x, y + e, z) - D(x, y - e, z); c = D(x, y, z + e) - D(x, y, z - e); }
      l = Math.hypot(a, b1, c) || 1; a /= l; b1 /= l; c /= l;
      const m = clamp(d, -cell * 0.5, cell * 0.5); x -= a * m; y -= b1 * m; z -= c * m;
    }
    pos[p] = x; pos[p + 1] = y; pos[p + 2] = z; nrm[p] = a; nrm[p + 1] = b1; nrm[p + 2] = c;
    D(x, y, z); colr[p] = clay.c[0]; colr[p + 1] = clay.c[1]; colr[p + 2] = clay.c[2];
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colr, 3));
  geo.setIndex(idx);
  geo.computeBoundingSphere();
  geo.userData.sdf = D;
  return geo;
}

/** Where does a ray travelling towards -z first touch the clay? */
export function frontZ(D, x, y, from = 1.2) {
  let z = from;
  for (let i = 0; i < 60; i++) { const d = D(x, y, z); if (d < 0.002) return z; z -= d * 0.8; if (z < -1) break; }
  return null;
}
