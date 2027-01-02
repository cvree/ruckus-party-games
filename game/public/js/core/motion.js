// The phone as a thing you move. Turns the motion sensor into one x,y pair, four ways:
//   tilt   lay it flat like a tray and tip it        lean   the same, for balancing and dodging
//   wheel  hold it up like a steering wheel          point  aim it at the TV like a remote
// Nothing here is stored or sent except that pair of numbers.
const { sin, cos, asin, atan2, hypot, abs, min, max, round, PI } = Math, R = PI / 180;
const clamp = (v, a = -1, b = 1) => min(b, max(a, v)), wrap = a => atan2(sin(a), cos(a));
const page = () => ((screen.orientation?.angle ?? window.orientation ?? 0) + 360) % 360;
export class Motion {
  constructor() {
    this.at = 0; this.side = 0; this.u = null; this.zero = null; this.mode = '';
    this.f = e => { if (e.beta === null || e.gamma === null) return; this.at = performance.now(); this.read(e.alpha || 0, e.beta, e.gamma); };
    addEventListener('deviceorientation', this.f);
  }
  /** Must be called from a tap: iPhones ask the person first. */
  static ask() { const out = []; for (const E of [window.DeviceOrientationEvent]) try { const q = E?.requestPermission?.(); if (q) out.push(q.catch(() => 'denied')); } catch { /* not a tap, or not needed */ } return Promise.all(out); }
  get ok() { return performance.now() - this.at < 1200; }
  read(al, be, ga) {
    const a = al * R, b = be * R, g = ga * R, A = page();
    // which way is up, as the phone feels it; then the same, turned the way the page is turned
    const x = -cos(b) * sin(g), y = sin(b), z = cos(b) * cos(g); const [sx, sy] = A === 90 ? [-y, x] : A === 270 ? [y, -x] : A === 180 ? [-x, -y] : [x, y];
    // where the top edge points in the room, or the back of the phone when it is held upright
    const X = [cos(a) * cos(g) - sin(a) * sin(b) * sin(g), sin(a) * cos(g) + cos(a) * sin(b) * sin(g), -cos(b) * sin(g)], Y = [-sin(a) * cos(b), cos(a) * cos(b), sin(b)], Z = [cos(a) * sin(g) + sin(a) * sin(b) * cos(g), sin(a) * sin(g) - cos(a) * sin(b) * cos(g), cos(b) * cos(g)];
    this.u = { x, y, z, sx, sy }; this.top = A === 90 ? X : A === 270 ? X.map(v => -v) : A === 180 ? Y.map(v => -v) : Y; this.back = Z.map(v => -v);
  }
  /** Whatever way the phone is held right now becomes the middle. */
  centre() { this.zero = this.co = null; }
  use(mode) { if (mode !== this.mode) { this.mode = mode; this.zero = this.co = null; } }
  get() { const u = this.u; if (!u) return [0, 0]; return this[this.mode === 'lean' ? 'tilt' : this.mode]?.(u) || [0, 0]; }
  tilt(u) {
    const r = asin(clamp(-u.sx)), p = atan2(u.sy, u.z), z = this.zero ||= { r, p: clamp(p, -.2, 1.35) }, K = 30 * R; let x = (r - z.r) / K, y = -wrap(p - z.p) / K;
    // tipped miles past the end? the middle follows, so nobody gets stuck
    if (abs(x) > 1.7) z.r = r - Math.sign(x) * 1.7 * K; if (abs(y) > 1.9) z.p = p + Math.sign(y) * 1.9 * K; return this.calm(x, y);
  }
  /** A shaky hand is not an instruction: ignore the first degree or two, start gently, and smooth out the rest. */
  calm(x, y) { const f = v => { const a = min(1, max(0, abs(v) - .05) / .95); return Math.sign(v) * a ** 1.3; }, t = performance.now(), k = 1 - Math.exp(-min(100, t - (this.ct || 0)) / 55), o = this.co ||= [0, 0]; this.ct = t; o[0] += (f(x) - o[0]) * k; o[1] += (f(y) - o[1]) * k; return [clamp(o[0]), clamp(o[1])]; }
  /** Which way round it is held sideways: 1 with its top to the left, -1 to the right, 0 when it is not. For pages that turn themselves (core/side.js). */
  get roll() { const u = this.ok && this.u; return !u || abs(u.x) < .4 || abs(u.x) < abs(u.y) ? 0 : Math.sign(u.x); }
  wheel(u) {
    const sx = this.side ? -this.side * u.y : u.sx; // the picture is turned and the page is not
    const flat = hypot(u.x, u.y), th = atan2(-u.x, u.y), z = this.zero ||= { b: round(th / (PI / 2)) * PI / 2, r: asin(clamp(-sx)), t: 0 }; let s = wrap(th - z.b) / (42 * R);
    if (flat > .5 && abs(s) > 1.9) { if (!z.t) z.t = performance.now(); else if (performance.now() - z.t > 700) this.zero = null; } else z.t = 0; // turned the phone round mid-race
    const k = clamp((flat - .3) / .25, 0, 1), f = (asin(clamp(-sx)) - z.r) / (34 * R); s = s * k + f * (1 - k); return [this.calm(s, 0)[0], 0];
  }
  point() {
    if (!this.zero) this.zero = { up: this.top[2] > .82 }; const z = this.zero, v = z.up ? this.back : this.top, h = atan2(v[0], v[1]), p = asin(clamp(v[2])); z.h ??= h; z.p ??= p; const H = 19 * R, P = 12 * R; let x = wrap(h - z.h) / H, y = (p - z.p) / P;
    if (abs(x) > 1.06) { x = Math.sign(x) * 1.06; z.h = h - x * H; } if (abs(y) > 1.06) { y = Math.sign(y) * 1.06; z.p = p - y * P; } return [clamp(x), clamp(y)]; // like a mouse at the edge of a desk
  }
}
