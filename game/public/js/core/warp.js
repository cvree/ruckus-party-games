// Stretching a face, and marking how well somebody copied one. No 3D in here, so the phones and the TV do exactly the same sums.
// A face has eight grab points. A pull is [dx, dy] for each of them, flat: 16 numbers, in the units the characters are modelled in.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const SPOTS = ['crown', 'left eyebrow', 'right eyebrow', 'left cheek', 'right cheek', 'left half of the smile', 'right half of the smile', 'chin'];
/** How far one point can be pulled. */
export const REACH = .46;
const SOFT = .31; // how wide a pull spreads
// eye height, eye size, eye gap, mouth height, mouth half width (the same numbers as in heroes.js), then the top of the head and half the width at the cheeks
const FACES = {
  lefty: [.98, .215, .235, .63, .33, 1.58, .56], keith: [1.06, .195, .21, .74, .28, 1.52, .58], queenie: [1.27, .185, .2, .98, .25, 1.66, .47], argyle: [1.12, .19, .2, .8, .25, 1.6, .42],
  bunn: [.92, .235, .255, .55, .27, 1.4, .64], doublea: [1.02, .2, .215, .69, .29, 1.46, .52], crisp: [.92, .205, .225, .58, .3, 1.42, .66], tuppence: [1.02, .21, .24, .64, .34, 1.52, .7],
};
const made = {};
/** Where the grab points of a character are, and everything that is worth working out only once. */
export function plan(id) {
  if (made[id]) return made[id];
  const [y, eye, gap, my, mw, top, wide] = FACES[id], brow = y + eye * 1.15, cheek = (y + my) / 2 - .04;
  const at = [[0, top], [-gap - .02, brow], [gap + .02, brow], [-wide, cheek], [wide, cheek], [-mw * .8, my + .03], [mw * .8, my + .03], [0, my - .33]];
  // what people look at: the eyes and the mouth most, then the outline, then the skin in between. [x, y, weight]
  const see = []; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, c = Math.cos(a), s = Math.sin(a); for (const k of [-1, 1]) see.push([k * gap + c * eye, y + s * eye * 1.12, 2]); see.push([c * mw * .85, my + s * .13, 2.4], [c * wide, (top + my - .33) / 2 + s * (top - my + .33) / 2, 1.5]); }
  for (let i = -2; i <= 2; i++) for (let j = 0; j < 5; j++) see.push([i * wide * .42, my - .25 + j * (top - my + .15) / 4, .7]);
  return made[id] = { id, at, see, inv: inverse(at.map(a => at.map(b => near(a[0] - b[0], a[1] - b[1])))), mid: (top + my - .33) / 2 };
}
const near = (x, y) => Math.exp(-(x * x + y * y) / (2 * SOFT * SOFT));
function inverse(m) { // Gauss and Jordan, eight by eight
  const n = m.length, a = m.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i; r < n; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r; [a[i], a[p]] = [a[p], a[i]]; const d = a[i][i]; for (let j = 0; j < 2 * n; j++) a[i][j] /= d; for (let r = 0; r < n; r++) if (r !== i) { const k = a[r][i]; if (k) for (let j = 0; j < 2 * n; j++) a[r][j] -= k * a[i][j]; } }
  return a.map(r => r.slice(n));
}
/** Turn a pull into something bend() can use. Afterwards every grab point lands exactly where it was dragged. */
export function solve(P, pull, out = new Float32Array(16)) { for (let i = 0; i < 8; i++) { let x = 0, y = 0; for (let j = 0; j < 8; j++) { x += P.inv[i][j] * pull[j * 2]; y += P.inv[i][j] * pull[j * 2 + 1]; } out[i * 2] = x; out[i * 2 + 1] = y; } return out; }
/** How far the skin at x, y has moved. */
export function bend(P, c, x, y, out = [0, 0]) { let u = 0, v = 0; for (let i = 0; i < 8; i++) { const k = near(x - P.at[i][0], y - P.at[i][1]); u += k * c[i * 2]; v += k * c[i * 2 + 1]; } out[0] = u; out[1] = v; return out; }

// ---------------------------------------------------------------- marking
/** 0 to 100, to one decimal: how much of the damage was copied.
 *  Two opinions. 60% is what it looks like: the distance between the two faces at every place people look, eyes and mouth counting most.
 *  40% is the work: how far each grab point is from where it should be. Both are measured against doing nothing at all, so an
 *  untouched face is exactly 0, a perfect one is 100, and making it worse than it was is 0 as well. Nobody's finger is perfect, so the last hair's breadth is free. */
export function grade(P, want, got) {
  const a = solve(P, want), b = solve(P, got), p = [0, 0], q = [0, 0]; let e = 0, all = 0; for (const [x, y, w] of P.see) { bend(P, a, x, y, p); bend(P, b, x, y, q); e += w * ((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2); all += w * (p[0] ** 2 + p[1] ** 2); }
  let f = 0, far = 0; for (let i = 0; i < 16; i += 2) { f += Math.hypot(want[i] - got[i], want[i + 1] - got[i + 1]); far += Math.hypot(want[i], want[i + 1]); }
  if (!far) return 0; const left = .6 * Math.sqrt(e / all) + .4 * f / far; return Math.round(1000 * Math.pow(clamp(1 - (left - .03) / .97, 0, 1), .85)) / 10;
}
export const MARKS = [[95, 'A+', 'Identical'], [87, 'A', 'Nearly them'], [75, 'B', 'A close cousin'], [60, 'C', 'In poor light, yes'], [42, 'D', 'Somebody else'], [0, 'F', 'What is that']], mark = v => MARKS.find(m => v >= m[0]);
/** How far off each grab point is, 0 is perfect. */
export const misses = (want, got) => SPOTS.map((_, i) => Math.hypot(want[i * 2] - got[i * 2], want[i * 2 + 1] - got[i * 2 + 1]));

// ---------------------------------------------------------------- accidents
/** A face somebody could really copy: n points pulled well out of place, and no skin folded over itself. */
export function accident(P, n, rnd = Math.random) {
  let best = null; for (let t = 0; t < 400; t++) {
    const u = new Float32Array(16), o = [...P.at.keys()].sort(() => rnd() - .5).slice(0, n); for (const i of o) { const a = rnd() * 6.283, r = .2 + rnd() * .24; u[i * 2] = Math.cos(a) * r; u[i * 2 + 1] = Math.sin(a) * r * (i ? 1 : .8); }
    const f = fold(P, u); if (f > .28) return u; if (!best || f > best.f) best = { f, u };
  } return best.u;
}
/** The tightest squeeze anywhere on the face: 1 is untouched, 0 or less is folded over. */
export function fold(P, u) { const c = solve(P, u), h = .02, a = [0, 0], b = [0, 0], d = [0, 0]; let m = 9; for (const [x, y] of P.see) { bend(P, c, x, y, a); bend(P, c, x + h, y, b); bend(P, c, x, y + h, d); m = Math.min(m, (1 + (b[0] - a[0]) / h) * (1 + (d[1] - a[1]) / h) - (b[1] - a[1]) / h * (d[0] - a[0]) / h); } return m; }

// ---------------------------------------------------------------- posting it from a phone
export const pack = u => [...u].map(v => Math.round((clamp(v, -.5, .5) + .5) * 1200).toString(36).padStart(2, '0')).join('');
export function unpack(s) { if (typeof s !== 'string' || !/^[0-9a-z]{32}$/.test(s)) return null; const u = new Float32Array(16); for (let i = 0; i < 16; i++) u[i] = parseInt(s.slice(i * 2, i * 2 + 2), 36) / 1200 - .5; for (let i = 0; i < 16; i += 2) hold(u, i / 2, u[i], u[i + 1]); return u; }
/** Pull one point, as far as it goes. */
export function hold(u, i, x, y) { const l = Math.hypot(x, y), k = l > REACH ? REACH / l : 1; u[i * 2] = x * k; u[i * 2 + 1] = y * k; }
