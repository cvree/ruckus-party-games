// JUDGE 9000. A very small picture-guesser that runs on the device showing the game. No key, no server; the drawing never leaves.
// Trained for RuckUs on Google's Quick, Draw! dataset (CC BY 4.0). It knows about 140 things and has opinions about all of them.
let net = null, loading = null;
export const ready = () => !!net;
/** data/judge.json says what is where; data/judge.bin holds the numbers, one signed byte each. */
export function load() {
  return loading ||= (async () => {
    const at = f => new URL('../../data/' + f, import.meta.url); const [h, b] = await Promise.all([fetch(at('judge.json')).then(r => r.json()), fetch(at('judge.bin')).then(r => r.arrayBuffer())]);
    const w = {}; for (const t of h.t) { const q = new Int8Array(b, t.at, t.n), f = new Float32Array(t.n), c = t.s.length; for (let i = 0; i < t.n; i++) f[i] = q[i] * t.s[i % c]; w[t.k] = f; } net = { w, cls: h.cls, sh: h.sh }; return net;
  })().catch(() => { loading = null; return null; });
}
// 3x3 convolution, ReLU, then halve. Pixels are stored row, column, channel
function conv(x, n, ci, k, b, co) {
  const m = n >> 1, y = new Float32Array(m * m * co).fill(-1e9), a = new Float32Array(co);
  for (let r = 0; r < m * 2; r++) for (let c = 0; c < m * 2; c++) {
    a.set(b); for (let i = -1; i < 2; i++) { const R = r + i; if (R < 0 || R >= n) continue; for (let j = -1; j < 2; j++) { const C = c + j; if (C < 0 || C >= n) continue; const X = (R * n + C) * ci, K = ((i + 1) * 3 + j + 1) * ci * co; for (let q = 0; q < ci; q++) { const v = x[X + q]; if (!v) continue; const o = K + q * co; for (let z = 0; z < co; z++) a[z] += v * k[o + z]; } } }
    const o = ((r >> 1) * m + (c >> 1)) * co; for (let z = 0; z < co; z++) { const v = a[z] > 0 ? a[z] : 0; if (v > y[o + z]) y[o + z] = v; }
  }
  return y;
}
const dense = (x, w, b) => { const m = b.length, y = Float32Array.from(b); for (let i = 0; i < x.length; i++) { const v = x[i]; if (v) for (let j = 0, o = i * m; j < m; j++) y[j] += v * w[o + j]; } return y; };
/** 28 x 28 values from 0 to 1 in, one probability per thing out. */
export function guess(px) {
  const { w, sh } = net; let x = px, n = 28, c = 1; for (let i = 0; i < 3; i++) { x = conv(x, n, c, w['c' + i], w['b' + i], sh[i]); c = sh[i]; n >>= 1; }
  x = dense(x, w.d0, w.e0).map(v => v > 0 ? v : 0); x = dense(x, w.d1, w.e1); const top = Math.max(...x); let s = 0; for (let i = 0; i < x.length; i++) s += x[i] = Math.exp(x[i] - top); return x.map(v => v / s);
}
let cv; // strokes are drawn the way the training pictures were: fitted to the page, one thin line
function shrink(l) {
  const ink = l.filter(s => s[0] !== 6), P = ink.flatMap(s => s[2]); if (P.length < 2) return null; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } const s = 255 / Math.max(x1 - x0, y1 - y0, 4);
  cv ||= Object.assign(document.createElement('canvas'), { width: 28, height: 28 }); const g = cv.getContext('2d', { willReadFrequently: true }), k = 28 / 304; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 28, 28); g.setTransform(k, 0, 0, k, 14, 14); g.lineCap = g.lineJoin = 'round'; const X = (x0 + x1) / 2, Y = (y0 + y1) / 2;
  for (const [c, w, p] of l) { g.globalCompositeOperation = c === 6 ? 'destination-out' : 'source-over'; g.lineWidth = c === 6 ? [2.3, 5, 10.3][w] * s : 16; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo']((x - X) * s, (y - Y) * s)); if (p.length === 1) g.lineTo((p[0][0] - X) * s + 1, (p[0][1] - Y) * s); g.stroke(); }
  const d = g.getImageData(0, 0, 28, 28).data, o = new Float32Array(784); for (let i = 0; i < 784; i++) o[i] = d[i * 4 + 3] / 255; return o;
}
/** How much does this look like `want`? People colour things in, so it also looks at the outlines alone and keeps the kindest reading. */
export function judge(l, want) {
  if (!net) return null; const w = net.cls.indexOf(want), sets = [l, l.filter(s => s[1] < 2 || s[0] === 6), l.filter(s => s[1] < 1 || s[0] === 6), l.filter(s => s[0] === 0 || s[0] === 6)], seen = new Set(); let best = null;
  for (const s of sets) { if (!s.length || seen.has(s.length)) continue; seen.add(s.length); const px = shrink(s); if (!px) continue; const p = guess(px); if (!best || p[w] > best.p) { let i = 0; p.forEach((v, j) => { if (v > p[i]) i = j; }); best = { p: p[w], sees: net.cls[i], sure: p[i] }; } }
  return best || { p: 0, sees: null, sure: 0 };
}
const ODD = { scissors: 'a pair of scissors', eyeglasses: 'a pair of glasses', drums: 'a drum kit', grapes: 'a bunch of grapes', broccoli: 'some broccoli', lightning: 'some lightning', bread: 'some bread', stairs: 'some stairs', sun: 'the sun', moon: 'the moon', bat: 'a bat' };
export const a_ = c => ODD[c] || (/^[aeiou]/.test(c) ? 'an ' : 'a ') + c;
