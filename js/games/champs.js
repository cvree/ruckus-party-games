// UNQUALIFIED CHAMPIONS. One person draws, everybody else types what it is. The faster you get it, the more it pays, and the artist earns from every right answer.
import * as THREE from 'three';
import { clamp, lerp } from '../core/sdf.js';
import { G, put, steel, sign, text } from '../core/set.js';
import { C as PAL } from '../core/grunge.js';
import { merge, at } from '../core/geo.js';
import { el } from '../ui.js';
import { pick, shuffle } from '../show.js';
import { INKS } from '../pads.js';
import { load, judge, a_, ready } from '../core/judge.js';
import { SAFE, RUDE, GORY, bare, check } from '../core/words.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), WOOD = { color: '#8a6238', roughness: .95, pat: 'wood', p: [3, 2, 0, 0], rim: .2 }, RUST = { color: '#8c4a2a', roughness: .9, metalness: .3, rim: .3 }, IRON = { color: '#4c4a52', roughness: .6, metalness: .6, rim: .35 }; let GEO;
// ---------------------------------------------------------------- doodles for robots, who only play when somebody is alone. A stroke is [ink, width, points]
const C = (x, y, r, q = r, k = 0, w = 1) => [k, w, Array.from({ length: 25 }, (_, i) => [x + Math.cos(i / 24 * 6.4) * r, y + Math.sin(i / 24 * 6.4) * q])], Ln = (k, w, ...p) => [k, w, p], R = (x, y, w, h, k = 0, f = 1) => [k, f, [[x, y], [x + w, y + 1], [x + w - 1, y + h], [x + 1, y + h], [x, y]]], F = (x, y, w, h, k) => { const p = []; for (let j = 0; j <= h; j += 7) p.push(j / 7 % 2 ? [x + w, y + j] : [x, y + j], j / 7 % 2 ? [x, y + j] : [x + w, y + j]); return [k, 2, p]; }, dot = (x, y, w = 1, k = 0) => [k, w, [[x, y]]], face = (x, y, d = 9, m = 6) => [dot(x - d, y), dot(x + d, y), Ln(0, 0, [x - d * .7, y + 9], [x, y + 9 + m], [x + d * .7, y + 9])], legs = (x, y, d, k = 0) => [Ln(k, 1, [x - d, y], [x - d, y + 15], [x - d - 6, y + 16]), Ln(k, 1, [x + d, y], [x + d, y + 15], [x + d + 6, y + 16])];
const ring = (x, y, r, n, f) => Array.from({ length: n }, (_, i) => f(x + Math.cos(i / n * 6.283) * r, y + Math.sin(i / n * 6.283) * r, i / n * 6.283)), arc = (x, y, r, q, a, b, k = 0, w = 0) => [k, w, Array.from({ length: 17 }, (_, i) => { const t = a + (b - a) * i / 16; return [x + Math.cos(t) * r, y + Math.sin(t) * q]; })];
export const DOODLES = {
  sun: () => [F(38, 36, 24, 26, 2), C(50, 50, 18, 18, 0, 0), ...ring(50, 50, 24, 9, (x, y, a) => Ln(2, 0, [x, y], [x + Math.cos(a) * 15, y + Math.sin(a) * 15])), ...face(50, 47, 7, 4)],
  house: () => [F(30, 48, 38, 34, 2), R(26, 44, 48, 42, 0, 0), Ln(1, 0, [18, 45], [50, 16], [82, 45], [18, 45]), R(44, 64, 13, 22, 0, 0), R(31, 52, 10, 10, 4, 0), R(60, 52, 10, 10, 4, 0)],
  fish: () => [F(30, 40, 34, 20, 4), C(46, 50, 27, 17, 0, 0), Ln(0, 0, [72, 50], [92, 34], [90, 66], [72, 50]), dot(30, 46, 0), Ln(0, 0, [20, 54], [29, 56]), arc(48, 50, 8, 10, -1.2, 1.2)],
  snowman: () => [C(50, 74, 20, 18, 0, 0), C(50, 44, 14, 13, 0, 0), C(50, 22, 10, 10, 0, 0), dot(46, 20, 0), dot(54, 20, 0), Ln(1, 0, [50, 23], [61, 26]), Ln(0, 0, [37, 42], [18, 30]), Ln(0, 0, [63, 42], [82, 30]), R(42, 2, 16, 11, 0, 0), Ln(0, 0, [36, 13], [64, 13])],
  'ice cream': () => [F(38, 22, 24, 20, 5), arc(50, 40, 20, 24, 3.1, 6.35), Ln(0, 0, [30, 42], [70, 42], [50, 92], [30, 42]), Ln(2, 0, [38, 44], [57, 74]), Ln(2, 0, [62, 44], [43, 74])],
  cat: () => [C(50, 54, 27, 24, 0, 0), Ln(0, 0, [27, 42], [27, 16], [43, 32]), Ln(0, 0, [57, 32], [73, 16], [73, 42]), dot(40, 48, 0), dot(60, 48, 0), Ln(5, 0, [47, 57], [53, 57], [50, 61], [47, 57]), arc(45, 62, 5, 5, 0, 3.1), arc(55, 62, 5, 5, 0, 3.1), ...[-1, 1].flatMap(s => [54, 60, 66].map(y => Ln(0, 0, [50 + s * 16, 58], [50 + s * 42, y])))],
  mushroom: () => [F(30, 28, 40, 16, 1), arc(50, 48, 34, 34, 3.14, 6.283), Ln(0, 0, [16, 48], [84, 48]), Ln(0, 0, [40, 48], [38, 84], [62, 84], [60, 48]), C(36, 34, 5, 5, 0, 0), C(58, 26, 6, 6, 0, 0), C(70, 40, 4, 4, 0, 0)],
  sailboat: () => [Ln(0, 0, [14, 66], [86, 66], [72, 84], [28, 84], [14, 66]), Ln(0, 0, [50, 66], [50, 10]), Ln(1, 0, [54, 14], [54, 58], [82, 58], [54, 14]), Ln(4, 0, [46, 22], [46, 58], [24, 58], [46, 22])],
  spider: () => [F(42, 44, 16, 14, 0), C(50, 50, 14, 13, 0, 0), C(50, 32, 7, 6, 0, 0), ...[-1, 1].flatMap(s => [-16, -5, 5, 16].map((d, i) => Ln(0, 0, [50 + s * 12, 50 + d * .4], [50 + s * 30, 40 + d * 1.1 - (i < 2 ? 8 : 0)], [50 + s * 40, 50 + d * 2.2])))],
  'hot air balloon': () => [F(34, 20, 32, 26, 1), C(50, 36, 28, 29, 0, 0), arc(50, 36, 12, 29, 0, 6.283), Ln(0, 0, [30, 56], [42, 78]), Ln(0, 0, [70, 56], [58, 78]), R(41, 78, 18, 14, 0, 0)],
  umbrella: () => [F(30, 26, 40, 14, 4), arc(50, 46, 38, 34, 3.14, 6.283), ...[-25, 0, 25].map(d => arc(50 + d, 46, 12.6, 7, 3.14, 6.283)), Ln(0, 0, [50, 46], [50, 82]), arc(43, 82, 7, 8, 0, 3.14)],
  octopus: () => [F(36, 22, 28, 24, 5), arc(50, 38, 21, 27, 2.6, 6.8), ...face(50, 34, 7, 5), ...[-4, -2.5, -1, 1, 2.5, 4].map(d => Ln(0, 0, [50 + d * 5, 50], [50 + d * 7, 62], [50 + d * 6, 72], [50 + d * 10, 84], [50 + d * 11, 80]))],
  'birthday cake': () => [F(24, 60, 50, 20, 5), R(20, 56, 60, 30, 0, 0), arc(30, 58, 10, 8, 0, 3.14), arc(50, 58, 10, 8, 0, 3.14), arc(70, 58, 10, 8, 0, 3.14), ...[32, 50, 68].flatMap(x => [R(x - 2, 36, 5, 20, 4, 0), C(x, 28, 3, 6, 2, 0)])],
  flower: () => [...ring(50, 32, 15, 6, (x, y) => C(x, y, 9, 9, 1, 0)), F(45, 26, 10, 12, 2), C(50, 32, 8, 8, 0, 0), Ln(3, 0, [50, 48], [50, 92]), Ln(3, 0, [50, 76], [66, 62], [70, 72], [50, 78]), Ln(3, 0, [50, 82], [34, 68], [30, 78], [50, 84])],
  snail: () => [[0, 0, Array.from({ length: 40 }, (_, i) => [54 + Math.cos(i * .36) * (3 + i * .58), 48 + Math.sin(i * .36) * (3 + i * .58)])], Ln(3, 0, [88, 74], [24, 76], [12, 68], [12, 50], [20, 46], [26, 54], [30, 68]), Ln(0, 0, [14, 48], [8, 34]), Ln(0, 0, [20, 46], [22, 32]), dot(8, 33, 0), dot(22, 31, 0)],
};
/** The same drawing by a shakier hand: everything drifts, nothing quite meets, and sometimes a part is forgotten. */
export const shaky = (l, k) => { const a = Math.random() * 9, b = Math.random() * 9; return l.filter((s, i) => i < 2 || Math.random() > k * .035).map(([c, w, p], i) => { const ox = (Math.random() - .5) * k * 1.5, oy = (Math.random() - .5) * k * 1.5; return [c, w, p.map(([x, y], j) => [clamp(x + ox + Math.sin(y * .11 + a + i) * k * .7 + Math.sin(j * 1.7 + b) * k * .18, 1, 99), clamp(y + oy + Math.sin(x * .1 + b + i) * k * .7 + Math.cos(j * 1.9 + a) * k * .18, 1, 99)])]; }); };
function unpack(s) { // somebody else's phone sent this, so believe nothing
  const [, a = ''] = String(s || '').split('|'), l = []; let n = 0; for (const q of a.split(',').slice(0, 140)) { const k = parseInt(q[0], 36), w = +q[1]; if (!(k >= 0 && k < INKS.length && w >= 0 && w <= 2)) continue; const p = []; for (let i = 2; i + 3 < q.length && n < 3500; i += 4) { const x = parseInt(q.slice(i, i + 2), 36) / 12, y = parseInt(q.slice(i + 2, i + 4), 36) / 12; if (x >= 0 && x <= 100 && y >= 0 && y <= 100) { p.push([x, y]); n++; } } if (p.length) l.push([k, w, p]); } return l;
}
function paint(g, l, k = 1, N = 400) { let left = Math.ceil(l.reduce((n, s) => n + s[2].length, 0) * k); g.clearRect(0, 0, N, N); g.lineCap = g.lineJoin = 'round'; for (const [c, w, p] of l) { if (left <= 0) break; const q = p.slice(0, left); left -= p.length; g.globalCompositeOperation = c === 6 ? 'destination-out' : 'source-over'; g.strokeStyle = INKS[c] || '#000'; g.lineWidth = [14, 30, 62][w] * N / 600; g.beginPath(); q.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * N / 100, y * N / 100)); if (q.length === 1) g.lineTo(q[0][0] * N / 100 + .1, q[0][1] * N / 100); g.stroke(); } g.globalCompositeOperation = 'source-over'; }
const cnv = n => { const c = document.createElement('canvas'); c.width = c.height = n; return c; }, tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const glove = () => GEO ||= merge([[G.ball(.42, 24), '#ffffff', at(0, 0, 0)], [G.ball(.2, 16), '#ffffff', at(.3, .06, .16)], [G.cyl(.27, .33, .34, 20), '#fff4dc', at(0, -.46, 0)], [G.torus(.3, .05), PAL.ink, at(0, -.36, 0, Math.PI / 2)]]);
/** A drawing, cut out of a cardboard box and given gloves. */
class Fighter {
  constructor(l, name, col) {
    this.l = l; this.name = name; const N = 100, c = cnv(N), g = c.getContext('2d', { willReadFrequently: true }), ink = cnv(400); paint(ink.getContext('2d'), l); for (let i = 0; i < 14; i++) g.drawImage(ink, Math.cos(i / 14 * 6.283) * 2.6, Math.sin(i / 14 * 6.283) * 2.6, N, N); const d = g.getImageData(0, 0, N, N), a = d.data, out = new Uint8Array(N * N), q = []; for (let i = 0; i < N; i++) q.push(i, i * N, i * N + N - 1, N * N - 1 - i); while (q.length) { const i = q.pop(); if (out[i] || a[i * 4 + 3] > 60) continue; out[i] = 1; const x = i % N; if (x) q.push(i - 1); if (x < N - 1) q.push(i + 1); if (i >= N) q.push(i - N); if (i < N * N - N) q.push(i + N); }
    let x0 = N, x1 = 0, y0 = N, y1 = 0; for (let i = 0; i < N * N; i++) { const s = !out[i]; a[i * 4] = a[i * 4 + 1] = a[i * 4 + 2] = 255; a[i * 4 + 3] = s ? 255 : 0; if (s) { const x = i % N, y = i / N | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } } g.putImageData(d, 0, 0); const sm = cnv(400), sg = sm.getContext('2d'); sg.globalCompositeOperation = 'lighter'; sg.globalAlpha = 1 / 16; for (let i = 0; i < 16; i++) { const r = i % 2 ? 7 : 3.5; sg.drawImage(c, Math.cos(i / 16 * 6.283) * r, Math.sin(i / 16 * 6.283) * r, 400, 400); } this.sil = sm; this.cv = cnv(400); this.ink = ink; this.tx = tex(this.cv); const st = tex(this.sil), w = (x1 - x0 + 1) / N, h = (y1 - y0 + 1) / N, s = Math.min(3.1 / h, 3.3 / w); this.w = w * s; this.h = h * s;
    const r = this.root = new THREE.Group(); r.userData.noBatch = 1; const b = this.body = new THREE.Group(); r.add(b); const pl = G.plane(1, 1), brown = new THREE.MeshStandardMaterial({ map: st, color: '#b57a3e', alphaTest: .5, roughness: 1, side: 2 }); for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(pl, i < 4 ? brown : new THREE.MeshStandardMaterial({ map: this.tx, alphaTest: .5, roughness: .8 })); m.scale.set(s, s, 1); m.position.set(-((x0 + x1 + 1) / 2 / N - .5) * s, h * s / 2 - (.5 - (y0 + y1 + 1) / 2 / N) * s, (i - 4) * .035); m.castShadow = !i; m.receiveShadow = i > 3; b.add(m); }
    this.gl = [-1, 1].map(q => { const m = put(b, glove(), new THREE.MeshStandardMaterial({ color: col, vertexColors: true, roughness: .35 }), q * (this.w / 2 + .35), this.h * .5, .3); m.scale.x = q; return m; }); this.t = Math.random() * 9; this.sq = 0; this.punch = 0; this.k = 1; this.trace(1);
  }
  trace(k) { const g = this.cv.getContext('2d'); if (k < 1) paint(this.ink.getContext('2d'), this.l, k); else if (this.k < 1) paint(this.ink.getContext('2d'), this.l); this.k = k; g.clearRect(0, 0, 400, 400); g.drawImage(this.sil, 0, 0, 400, 400); g.globalCompositeOperation = 'source-atop'; g.drawImage(this.ink, 0, 0); g.globalCompositeOperation = 'source-over'; this.tx.needsUpdate = true; }
  update(dt, mood = 1, body) { const t = this.t += dt, b = this.body; this.sq = lerp(this.sq, 0, 1 - Math.exp(-dt * 7)); this.punch = Math.max(0, this.punch - dt * 2.4); const hop = Math.abs(Math.sin(t * 4.2)) * mood, q = this.sq - (1 - hop) * .06 * mood; b.scale.set(1 - q * .6, 1 + q, 1); b.position.y = hop * .22; b.rotation.z = Math.sin(t * 2.1) * .07 * mood; b.rotation.y = Math.sin(t * 1.3) * .22; const P = Math.sin(this.punch * Math.PI); this.gl.forEach((m, i) => { const s = i ? 1 : -1, h = body?.hands[i]; m.position.set(s * (this.w / 2 + .3) + (h ? h[0] * .5 : Math.sin(t * 8.4 + i * 2) * .08), h ? this.h * .5 + h[1] * 1.1 : this.h * .48 + Math.cos(t * 8.4 + i * 2.4) * .14, .3); if (P && (i ? 1 : -1) === (this.side || 1)) m.position.x += (this.side || 1) * P * 2.4; }); }
  free() { this.tx.dispose(); this.root.removeFromParent(); }
}
const BOARD = { x: 0, y: 4.5, z: -2.4, s: 6.6 };
// Where people sit: two storage racks, two shelves each. The artist always gets the place by the board
const EASEL = [-5.35, 2.35], SHELF = [[5.35, 2.35], [7.9, 2.35], [-7.9, 2.35], [5.35, 5.75], [-5.35, 5.75], [7.9, 5.75], [-7.9, 5.75]];
// nine and up: three to a shelf, a size smaller
const EASEL3 = [-4.95, 2.35], SHELF3 = [2.35, 5.75].flatMap(y => [4.95, 6.6, 8.25, -6.6, -8.25, -4.95].map(x => [x, y])).filter(([x, y]) => x !== EASEL3[0] || y !== EASEL3[1]);
const FLOP = ['Nobody got it. Hang it in a prison.', 'Nobody. Not one of you. Art is dead.', 'No idea. Doctors would call that a cry for help.', 'I have seen crime scenes with better composition.'], GOOD = ['Everybody got it. Disgusting talent.', 'All of you knew that immediately. I have questions.', 'A clean sweep. Somebody buy that artist a drink.'];
export class Champs {
  static info = { need: k => k.phones < k.people ? 'Everybody needs a phone to type on. Stop the Room Cam first' : '' };
  constructor(S) { this.S = S; this.g = new THREE.Group(); S.E.scene.add(this.g); this.t = 0; this.no = S.champN = (S.champN || 0) + 1; this.pts = new Map(); this.best = new Map(); this.l = []; this.seen = 0; this.tick = 0; load(); this.build(); }
  // a basement workshop. Somebody has been told this is a gallery
  build() {
    const g = this.g, { x, y, z, s } = BOARD; put(g, G.box(60, 1, 40, .1), { color: '#4a443f', roughness: .8, rim: .1 }, 0, -.5, 4); put(g, G.box(60, 24, 1, .1), { color: '#3f4a45', roughness: 1, rim: 0 }, 0, 10, -6);
    sign(g, 44, 18, (c, w, h) => { // stained tiles, and nobody asks what with
      const n = 44, q = w / n; for (let i = 0; i < n; i++) for (let j = 0; j * q < h; j++) { const v = 92 + Math.random() * 26; c.fillStyle = `rgb(${v * .86 | 0},${v | 0},${v * .9 | 0})`; c.fillRect(i * q + 1, j * q + 1, q - 2, q - 2); } for (let i = 0; i < 34; i++) { const X = Math.random() * w, Y = Math.random() * h * .6, H = h * (.15 + Math.random() * .4), v = c.createLinearGradient(0, Y, 0, Y + H); v.addColorStop(0, '#7a3c1cbb'); v.addColorStop(1, '#7a3c1c00'); c.fillStyle = v; c.fillRect(X, Y, 3 + Math.random() * 12, H); } const v = c.createRadialGradient(w / 2, h * .5, h * .2, w / 2, h * .5, w * .5); v.addColorStop(0, '#00000000'); v.addColorStop(1, '#0d0b10cc'); c.fillStyle = v; c.fillRect(0, 0, w, h); }, 0, 7.6, -5.45, { px: 24 });
    for (const [X, r] of [[-11.2, .45], [11.4, .6], [-3.9, .16], [3.9, .16]]) put(g, G.cyl(r, r, 20, 20), RUST, X, 9, r < .2 ? -5 : -4.6); for (const Y of [1.1, 9.4]) put(g, G.cyl(.22, .22, 40, 16), IRON, 0, Y, -5, 0, 0, Math.PI / 2);
    for (const q of [-1, 1]) { for (const X of [4.05, 9.25]) for (const Z of [-2.6, -.6]) put(g, G.box(.2, 9.6, .2, .03), RUST, q * X, 4.8, Z); for (const Y of [2.35, 5.75, 9.4]) { put(g, G.box(5.5, .2, 2.3, .05), IRON, q * 6.65, Y - .1, -1.6); put(g, G.box(5.5, .3, .1, .03), '#c9a21c', q * 6.65, Y - .12, -.42); } for (const [X, h] of [[5, 1.1], [6.6, .8], [8.2, 1.3]]) put(g, G.box(1.3, h, 1.3, .05), WOOD, q * X, h / 2, -1.6, 0, X); }
    for (const q of [-1, 1]) { put(g, G.cyl(.05, .05, 6, 8), steel, q * 2.8, y + s / 2 + 3, z); put(g, G.torus(.16, .05), steel, q * 2.8, y + s / 2 + .5, z); }
    const b = this.b = new THREE.Group(); b.userData.noBatch = 1; b.position.set(x, y, z); g.add(b); put(b, G.box(s + .7, s + .7, .3, .06), RUST); for (const u of [-1, 1]) for (const v of [-1, 1]) put(b, G.ball(.13, 12), steel, u * (s / 2 + .17), v * (s / 2 + .17), .16);
    this.cv = cnv(640); this.ink = cnv(640); this.tx = tex(this.cv); const m = new THREE.Mesh(G.plane(s, s), new THREE.MeshBasicMaterial({ map: this.tx })); m.position.z = .17; b.add(m); this.blank();
    for (const q of [-1, 1]) { put(g, G.cone(.55, .5, 20), IRON, q * 2.2, 9.6, .4); put(g, G.ball(.2, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9b0').multiplyScalar(2) }), q * 2.2, 9.35, .4); }
    this.robot();
  }
  robot() { // one careful owner, no training in art
    const r = this.bot = new THREE.Group(), b = this.bb = new THREE.Group(); r.userData.noBatch = 1; r.add(b); this.g.add(r); r.visible = false; r.position.set(11, 4, 0); put(b, G.box(1.7, 1.35, 1.1, .22), { color: PAL.hazard, roughness: .3, clearcoat: 1, rim: .8 }); put(b, G.box(1.42, 1.05, .1, .12), PAL.ink, 0, 0, .54); this.face = sign(b, 1.3, .94, () => {}, 0, 0, .61); this.fc = this.face.material.map.image.getContext('2d');
    const W = { color: '#fffaf0', roughness: .9, rim: .6 }; for (let i = 0; i < 9; i++) { const a = i / 8 * Math.PI; put(b, G.ball(.27, 14), W, Math.cos(a) * .86, .5 + Math.sin(a) * .42, .12); } for (const s of [-1, 1]) for (let j = 0; j < 3; j++) put(b, G.ball(.23 - j * .02, 14), W, s * .98, .22 - j * .34, .12); for (let j = 0; j < 4; j++) put(b, G.ball(.22, 14), W, (j - 1.5) * .34, .82, .36);
    put(b, G.cone(.34, .5, 24), steel, 0, -.86, 0, Math.PI); this.arm = new THREE.Group(); this.arm.position.set(1.02, -.3, .3); b.add(this.arm); put(this.arm, G.cyl(.05, .05, .9, 10), WOOD, 0, .4, 0); put(this.arm, G.cyl(.2, .2, .6, 20), WOOD, 0, .85, 0, 0, 0, Math.PI / 2); this.mood('idle');
  }
  mood(m) { if (this.md === m) return; this.md = m; const c = this.fc; if (!c) return; const w = c.canvas.width, h = c.canvas.height; c.fillStyle = PAL.dark; c.fillRect(0, 0, w, h); c.fillStyle = c.strokeStyle = { love: PAL.hazard, no: '#d8402c' }[m] || '#c9cf9a'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; for (const s of [-1, 1]) { const x = w / 2 + s * 36, y = h * .42; c.beginPath(); if (m === 'love') { c.moveTo(x, y + 20); c.bezierCurveTo(x - 34, y - 6, x - 14, y - 28, x, y - 8); c.bezierCurveTo(x + 14, y - 28, x + 34, y - 6, x, y + 20); c.fill(); } else if (m === 'scan') { c.moveTo(x - 17, y); c.lineTo(x + 17, y); c.stroke(); } else if (m === 'no') { c.moveTo(x - s * 16, y + 8); c.lineTo(x + s * 14, y - 12); c.moveTo(x, y + 14); c.lineTo(x + .1, y + 14); c.stroke(); } else { c.ellipse(x, y, 11, 16, 0, 0, 7); c.fill(); } } c.beginPath(); if (m === 'no') c.arc(w / 2, h * .9, 22, 3.5, 5.9); else if (m === 'scan') { c.moveTo(w / 2 - 14, h * .76); c.lineTo(w / 2 + 14, h * .76); } else c.arc(w / 2, h * .62, 22, .4, 2.7); c.stroke(); this.face.material.map.needsUpdate = true; }
  // ---------------------------------------------------------------- the board
  blank(big = '', small = '') { const c = this.cv.getContext('2d'); this.l = []; this.seen = 0; c.fillStyle = PAL.paper; c.fillRect(0, 0, 640, 640); if (big) { text(c, small, 320, 220, 44, '#7a3c1c', { max: 560 }); text(c, big, 320, 320, 110, PAL.red, { max: 580 }); } this.tx.needsUpdate = true; }
  paint() { const c = this.cv.getContext('2d'), n = this.l.reduce((a, s) => a + s[2].length, 0); paint(this.ink.getContext('2d'), this.l, n ? this.seen / n : 0, 640); c.fillStyle = PAL.paper; c.fillRect(0, 0, 640, 640); c.drawImage(this.ink, 0, 0); this.tx.needsUpdate = true; }
  /** Somebody says something out loud. */
  say(p, t, cls = '', s = 2.2) { const k = 'say' + p.no, id = p.sayId = {}; this.S.ui.pin(k, () => { const h = p.hero.headWorld(V()); h.y += p.hero.root.position.y > 5 ? -1.3 : 1.15; return h; }, 'bub ' + cls, el('span', '', t)); this.S.after(s, () => { if (p.sayId === id) this.S.ui.unpin(k); }); }
  seat(d) { const { S } = this, lot = S.players.length > 8, easel = lot ? EASEL3 : EASEL, shelf = lot ? SHELF3 : SHELF; let i = 0; for (const p of S.players) { const [x, y] = p === d ? easel : shelf[i++ % shelf.length]; S.put(p, x, y, -1.2, -x * .03); if (lot) p.hero.root.scale.setScalar(.72); p.hero.act(p === d ? 'think' : 'idle', 'happy'); this.score(p); } }
  score(p) { this.S.ui.tag(p, p.name, this.pts.get(p) || 0); }
  // ---------------------------------------------------------------- one evening of art
  async play() {
    const { S } = this, H = S.players.filter(p => !p.bot && !p.away), alone = H.length < 2, bots = shuffle(S.players.filter(p => p.bot)).slice(0, 3); this.alone = alone; for (const p of S.players) this.pts.set(p, 0);
    await S.intro({ name: 'Unqualified Champions', how: 'One draws. Everyone else guesses. Fast guesses pay more.', song: 'sneak', mood: 'gold', c: PAL.red, set: () => { S.W.solo(true); this.seat(); S.E.shot([0, 5.1, 15], [0, 4.75, 0], 38, 1, true); S.E.shadowSize(13); } });
    const Q = shuffle(H), turns = alone ? [Q[0], bots[0], Q[0], bots[1]].filter(Boolean) : Q.length < 4 ? [...Q, ...Q] : Q; for (const [i, d] of turns.entries()) if (S.players.includes(d) && !d.away && !d.donor) await this.turn(d, i);
    await this.end();
  }
  fresh(list, n = 1) { const U = this.S.drawn ||= new Set(), l = shuffle(list); let a = l.filter(w => !U.has(w)); if (a.length < n) { for (const w of list) U.delete(w); a = l; } return a.slice(0, n); }
  /** One of each, or two safe ones when the blood is switched off. */
  offer() { const gore = this.S.gore !== false; return [...this.fresh(SAFE, gore ? 1 : 2).map(w => [w, PAL.paper]), ...this.fresh(RUDE).map(w => [w, PAL.hazard]), ...(gore ? this.fresh(GORY).map(w => [w, PAL.red, '#ffffff']) : [])]; }
  async word(d) { // the phone on the TV has no secrets, so its owner picks on a borrowed one
    const { S } = this; if (d.bot) { await S.wait(1.4); return this.fresh(Object.keys(DOODLES))[0]; } const o = this.offer(), shy = S.shy(d), v = (await S.ask([d], `${d.name} picks a word`, () => o.map(([w, c, f]) => ({ id: w, t: w, c, f })), { sec: 9, msg: 'Get ready to guess' })).get(d); return v || (shy ? null : o[0][0]);
  }
  async turn(d, i) {
    const { S } = this, n = S.players.length; S.ui.unpin(); this.bot.visible = false; this.d = null; this.seat(d); this.blank(d.name.toUpperCase(), 'Now drawing'); S.look(`${d.name} is up`, 'Get your thumbs ready', S.players.filter(p => p !== d)); S.A.play('drum'); const G1 = S.rank(S.players, p => this.pts.get(p) || 0)[0]; if (i && G1.length === 1 && G1[0] !== this.led) { this.led = G1[0]; S.val_(pick([`${this.led.name} is in front now. Unearned, but in front.`, `${this.led.name} takes the lead. Do not let it near a gallery.`])); }
    const w = await this.word(d); if (!w || d.away) { S.val_(`${d.name} never picked a word. Brave. Moving on.`); return S.wait(1.6); }
    (S.drawn ||= new Set()).add(w); this.d = d; this.w = w; this.id = `c${this.no}t${i}`; this.shown = new Set(); this.got = new Map(); this.heard = new Set(); this.close = new Map(); this.rush = this.lone = 0; this.sec = n > 4 ? 38 : 46; this.beg = S.now; this.stop = S.now + this.sec; this.next = S.now + 9; this.blank(); this.doodle = d.bot ? shaky(DOODLES[w](), 9 - d.skill * 5) : null; this.on = 1;
    S.screen(d, { k: 'draw', x: this.id, q: S.shy(d) ? 'Draw your word. Say nothing.' : `Draw: ${w}` }); for (const p of this.rest()) this.pad(p); d.hero.act('think', 'sly'); S.A.play('whistle'); if (!i) S.val_(d.bot ? 'Type what you see. Fast pays more.' : 'No letters, no numbers, no talking. Go.');
    const row = this.row = el('div', 'blanks'), ck = S.ui.clock(); this.blanks(); S.ui.panel(row, ck);
    await S.until(() => { ck.set(this.stop - S.now); this.hint(); this.push(); return S.now >= this.stop || d.left || this.rest().every(p => this.got.has(p)); }); await this.reveal(d);
  }
  /** The end of a turn gets louder: ten seconds to go, or everybody waiting for one person. */
  push() {
    const { S } = this, R = this.rest(), L = R.filter(p => !this.got.has(p)), left = this.stop - S.now; if (!L.length) return;
    if (!this.lone && R.length > 2 && L.length === 1 && left > 4) { this.lone = 1; L[0].hero.feel('scared', 3); S.val_(pick([`Everybody has it except ${L[0].name}. Nobody say anything. Just stare.`, `${L[0].name}, it is only you now. We can wait. We would rather not.`])); }
    if (!this.rush && left < 10) { this.rush = 1; S.A.speed(1.14); this.d.hero.feel('scared', 3); if (!this.lone) S.val_(pick(['Ten seconds. Type something. Type anything.', 'Ten seconds. Panic is also a strategy.'])); }
  }
  /** Everybody who can still guess. */
  rest() { return this.S.players.filter(p => p !== this.d && !p.left && !p.donor); }
  mask() { return [...this.w].map((c, i) => c === ' ' ? ' ' : this.shown.has(i) ? c : '_').join(''); }
  pad(p) { if (!p.bot && !this.got.has(p)) this.S.screen(p, { k: 'guess', x: this.id, m: this.mask(), c: this.close.get(p) || '', shy: this.S.shy(p) ? 1 : 0 }); }
  blanks() { this.row.replaceChildren(...this.mask().split(' ').map(q => { const s = el('span'); s.append(...[...q].map(c => el('b', c === '_' ? '' : 'on', c === '_' ? '' : c))); return s; })); }
  hint() { // letters turn up as the money runs out
    const n = bare(this.w).length, max = n < 5 ? 1 : n < 9 ? 2 : 3, k = (this.S.now - this.beg) / this.sec; if (this.shown.size >= max || k < .4 + this.shown.size * .18) return; const l = [...this.w].map((c, i) => i).filter(i => this.w[i] !== ' ' && !this.shown.has(i)); this.shown.add(pick(l)); this.S.A.play('lock'); this.blanks(); for (const p of this.rest()) this.pad(p);
  }
  /** 500 for an instant answer, 100 at the bell. */
  worth() { return Math.round((100 + 400 * clamp((this.stop - this.S.now) / this.sec, 0, 1)) / 10) * 10; }
  act(p, kind, v) {
    if (kind !== 'guess' || !this.on || p === this.d || this.got.has(p)) return; const g = bare(v); if (g.length < 2) return; const { S } = this, r = check(g, this.w, !p.bot && S.shy(p));
    if (r === 'yes') { const n = this.worth(); this.got.set(p, n); this.pts.set(p, (this.pts.get(p) || 0) + n); this.score(p); const first = this.got.size === 1, d = this.d; this.say(p, `${first ? 'FIRST' : 'GOT IT'} +${n}`, 'yes', 3); if (!p.bot) S.screen(p, { k: 'look', msg: `+${n}`, sub: this.got.size > 1 ? 'Got it. Keep a straight face.' : 'First! Keep a straight face.' }); S.reward(p, 'right', { k: Math.max(0, 5 - this.got.size) }); S.after(.4, () => { if (this.on && this.d === d) { S.reward(d, 'get', { k: this.got.size - 1 }); d.hero.squash(.75, 3); } }); for (const q of this.rest()) if (!this.got.has(q)) q.hero.feel(first ? 'shock' : 'betrayed', 1.2); p.hero.act('cheer', 'joy'); p.hero.squash(.6, 3); const h = p.hero.headWorld(V()); S.fx.stars(h.x, h.y, h.z + .5, 10, p.color, 4); return; }
    if (r === 'close') { this.close.set(p, g); this.pad(p); this.say(p, 'So close!', 'near', 1.8); S.A.play('creak', 1.2, p.hero.root.position); return; } // never out loud: a near miss would give it away
    this.say(p, g + '?'); this.heard.add(g); S.A.play('nope', .9 + Math.random() * .3, p.hero.root.position); p.hero.feel(pick(['shock', 'sly', 'sad']), 1);
  }
  async reveal(d) {
    const { S } = this, R = this.rest(), n = this.got.size, w = this.w; this.on = 0; S.A.speed(1); S.ui.panel(); S.A.play('bell'); S.look('Look up!', `It was: ${w}`); if (this.doodle) { this.l = this.doodle; this.seen = 1e9; this.paint(); }
    const pay = R.length ? Math.round([...this.got.values()].reduce((a, b) => a + b, 0) / Math.max(R.length, n) / 20) * 10 : 0; if (pay) { this.pts.set(d, (this.pts.get(d) || 0) + pay); this.score(d); this.say(d, `+${pay} for the art`, 'yes', 3); } else if (R.length) { d.stats.ink++; S.after(.9, () => S.splat?.(d)); } // half of what the room earned, on average
    if (this.l.length && pay >= (this.best.get(d)?.pay ?? -1)) this.best.set(d, { l: this.l, pay }); d.hero.act(n ? 'flex' : 'sulk', n ? 'smug' : 'betrayed'); for (const p of R) if (!this.got.has(p)) p.hero.act('shrug', 'betrayed'); const a = [...this.got.keys()][0];
    S.ui.slam(w.toUpperCase(), !n ? pick(FLOP) : n > 1 && n === R.length ? pick(GOOD) : `${a.name} got it first`, { t: 2.8, size: 'lo', c: n ? PAL.hazard : PAL.red }); if (!n) { S.breath(.9); S.A.D.later(.55, () => S.A.play('cough'), 'none'); S.room('aww', 1.1, { big: 1 }); } else if (n > 1 && n === R.length) S.room('cheer', .8); if (pay) S.after(.5, () => S.reward(d, 'bank')); await S.wait(n ? 3 : 3.4);
  }
  /** The winner's best drawing climbs down off the board to share the credit. */
  async end() {
    const { S } = this, G_ = S.rank(S.players, p => this.pts.get(p) || 0), w = G_[0][0], b = this.best.get(w); S.ui.unpin(); this.bot.visible = false; this.d = null; await S.ui.wipe(w.heroId, () => { this.blank(); if (b) { this.l = b.l; this.seen = 1e9; this.paint(); } S.put(w, b ? -1.5 : 0, 0, 5.2, b ? .15 : 0); this.score(w); S.E.shot([0, 4, 15.6], [0, 2.9, 2], 38, 1, true); });
    if (b) { const f = this.f = new Fighter(b.l, '', w.color), from = V(BOARD.x, BOARD.y - BOARD.s / 2, BOARD.z + .4), to = V(1.6, 0, 5); this.g.add(f.root); f.root.position.copy(from); this.blank('BACK SOON'); S.A.play('boing', .9, from); let k = 0; await new Promise(ok => S.fx.job(dt => { k = Math.min(1, k + dt * 1.5); f.root.position.lerpVectors(from, to, k); f.root.position.y += Math.sin(k * 3.14) * 2.4; f.root.scale.setScalar(lerp(2, .85, k)); f.root.rotation.y = k * 6.283; if (k < 1) return true; f.sq = -.5; S.A.play('slam', 1, to); S.room('laugh', .6); S.E.shake(.35); S.fx.puff(to.x, .2, to.z, 9, 4); ok(); return false; })); }
    S.E.shot([0, 3.2, 14.4], [0, .7, 3], 38, 2); await S.crown(G_, `${this.pts.get(w)} points of pure talent`, { shot: false });
  }
  // ---------------------------------------------------------------- robots, who only play when somebody is alone, and the judge, who heckles real people
  robots() {
    const { S } = this, B = this.rest().filter(p => p.bot && !this.got.has(p)), k = (S.now - this.beg) / this.sec; if (!B.length) return; const p = pick(B), wrong = t => { if (t && !this.heard.has(bare(t)) && check(t, this.w) === 'no') this.act(p, 'guess', t); };
    if (this.d.bot) { if (Math.random() < k * p.skill) this.act(p, 'guess', this.w); else if (Math.random() < .4) wrong(pick(SAFE)); return; }
    const n = this.l.reduce((a, s) => a + s[2].length, 0), r = n > 5 && ready() && judge(this.l, this.w); if (!r) return; const knows = SAFE.includes(this.w), q = knows ? r.p : Math.min(.5, n / 200) * k; if (Math.random() < q * (.3 + p.skill)) this.act(p, 'guess', this.w); else if (Math.random() < .6) wrong(r.sees); // what it was never taught, it can only get by luck
  }
  heckle() { const r = this.l.length > 1 && ready() && judge(this.l, this.w); if (!r?.sees || r.sure < .25 || check(r.sees, this.w) !== 'no' || this.heard.has(bare(r.sees))) return; this.heard.add(bare(r.sees)); const b = this.bot; b.visible = true; b.position.set(4.1, 11, .4); this.to = V(3.3, 8.2, .4); this.mood('scan'); this.S.A.play('zip'); this.S.ui.pin('bot', () => V(b.position.x, b.position.y + 1.2, .4), 'bub', el('span', '', `I see ${a_(r.sees)}`)); this.S.after(2.6, () => { this.S.ui.unpin('bot'); this.to = V(4.1, 13, .4); }); }
  /** The paper on the shared phone sits exactly over the board, whatever shape the screen is. */
  align() { const { S } = this; if (S.local?.screen.k !== 'draw') return; const { x, y, z, s } = BOARD, a = V(x - s / 2, y + s / 2, z + .17).project(S.E.cam), b = V(x + s / 2, y - s / 2, z + .17).project(S.E.cam), r = S.pad.r.style; r.setProperty('--px', `${(a.x * .5 + .5) * innerWidth}px`); r.setProperty('--py', `${(a.y * -.5 + .5) * innerHeight}px`); r.setProperty('--ps', `${(b.x - a.x) * .5 * innerWidth}px`); }
  update(dt) {
    const { S } = this, d = this.d, t = this.t += dt; this.align();
    if (this.on) {
      if (d.art && d.art !== this.raw && d.art.startsWith(this.id + '|')) { this.raw = d.art; const n = this.l.length; this.l = unpack(d.art); if (this.l.length < n) this.seen = 1e9; }
      const n = this.l.reduce((a, s) => a + s[2].length, 0); if ((this.tick -= dt) <= 0) { this.tick = .06; if (this.doodle) { this.l = this.doodle; const m = this.doodle.reduce((a, s) => a + s[2].length, 0); this.seen = Math.min(m, m * (S.now - this.beg) / (this.sec * .55)); this.paint(); } else if (this.raw !== this.drew || this.seen < n) { this.drew = this.raw; this.seen = Math.min(n, this.seen + Math.max(2, (n - this.seen) * .5)); this.paint(); } }
      if (S.now > this.next) { if (this.alone) { this.next = S.now + 1.1 + Math.random() * 1.2; this.robots(); } else { this.next = S.now + 9 + Math.random() * 4; this.heckle(); } }
    }
    const b = this.bot; if (b.visible && this.to) { b.position.lerp(this.to, 1 - Math.exp(-dt * 5)); this.bb.position.y = Math.sin(t * 3) * .12; this.bb.rotation.y = Math.sin(t * 1.4) * .2 - .2; } this.b.rotation.z = Math.sin(t * .7) * .004; this.f?.update(dt, 1);
  }
  gone() { /* rest() stops waiting for them, and a missing artist ends the turn */ }
  dispose() { this.S.A.speed(1); this.tx.dispose(); this.f?.free(); this.S.E.scene.remove(this.g); this.S.W.solo(false); for (const p of this.S.players) p.hero.lookAt = null; }
}
