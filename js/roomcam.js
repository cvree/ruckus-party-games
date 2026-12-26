// ROOM CAM. Your body, inside the game. Video never leaves this page: each frame
// is reduced to a few joints, the joints move a character, and the frame is dropped.
import { clamp, lerp } from './core/sdf.js';
import { Tracker, unpack } from './core/tracker.js';
const $ = id => document.getElementById(id);
const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24]];

// One person's joints -> how far they lean and duck, measured against how they normally stand.
export class Body {
  constructor() { this.lean = this.duck = 0; this.n = 0; this.hands = null; this.x = .5; this.seen = 0; }
  read(L, now, dt, asp = .5625) { // L: 33 landmarks, already mirrored so left is left
    const mx = (L[11].x + L[12].x) / 2, my = (L[11].y + L[12].y) / 2, sw = Math.max(.03, Math.hypot(L[11].x - L[12].x, (L[11].y - L[12].y) * asp)); const hx = (L[0].x * 2 + mx) / 3, hy = (L[0].y * 2 + my) / 3;
    if (this.n < 12) { const k = 1 / ++this.n; this.x0 = lerp(this.x0 ?? hx, hx, k); this.y0 = lerp(this.y0 ?? hy, hy, k); this.w = lerp(this.w ?? sw, sw, k); }
    const l = (hx - this.x0) / (this.w * 1.15), d = (hy - this.y0) * asp / (this.w * .62); const still = Math.abs(l) < .3 && d < .22, k = 1 - Math.exp(-dt * (still ? .5 : .05)); this.x0 = lerp(this.x0, hx, k); this.y0 = lerp(this.y0, hy, d < -.1 ? 1 - Math.exp(-dt * 2) : k); this.w = lerp(this.w, sw, k);
    const e = 1 - Math.exp(-dt * 22), dead = v => Math.abs(v) < .1 ? 0 : v; this.lean = lerp(this.lean, clamp(dead(l), -1, 1), e); this.duck = lerp(this.duck, clamp((d - .18) * 1.25), e);
    this.hands = [15, 16].map((i, j) => { const v = (L[i].visibility ?? 1) > .45; const q = this.hands?.[j] || [j ? .6 : -.6, 0]; const t = v ? [clamp((L[i].x - mx) / this.w * .6, -1.25, 1.25), clamp((my - L[i].y) * asp / this.w * .62, -.9, 1.25)] : [j ? .6 : -.6, -.4]; return [lerp(q[0], t[0], e), lerp(q[1], t[1], e)]; });
    this.L = L; this.x = mx; this.seen = now;
  }
}
export class RoomCam {
  constructor(S) { this.S = S; this.bodies = []; this.on = false; }
  say(t) { $('cam').lastElementChild.textContent = t; }
  label(t) { $('camb').textContent = t; }
  /** The laptop's own webcam. */
  async toggle() {
    if (this.busy) return; if (this.on) { this.stop(); return; } this.busy = true; $('cam').hidden = false; $('title').classList.add('cam'); this.label('Starting…'); $('cam').classList.add('wait'); this.say('Room Cam lets one person play with their body instead of the keys: lean, duck, raise a hand. Say yes when the browser asks for the camera.');
    try { this.tr ||= new Tracker((all, k) => this.frame(all, k)); this.tr.ended = () => this.stop(); await this.tr.start('user', t => this.say(t)); this.open(null); }
    catch (e) { console.warn('Room Cam', e.name, e.message); this.stop(); $('cam').hidden = false; $('cam').classList.add('wait'); this.say({ NotAllowedError: 'The browser said no to the camera, so Room Cam stays off. To change your mind, click the icon left of the web address and allow the camera.', NotFoundError: 'I can’t find a camera on this computer. Plug in a webcam and try again, or join with a spare phone and tap “Use this phone as the Room Cam”.', NotReadableError: 'Something else is using the camera. Close it and try again.' }[e.name] || 'Room Cam could not start here. Everything else still works.'); const id = this.oops = {}; setTimeout(() => { if (!this.on && !this.busy && this.oops === id) $('cam').hidden = true; }, 9000); }
    this.busy = false; }
  /** A friend's phone under the TV. It sends joints and nothing else. */
  remote(p, d) { if (!this.on || this.owner !== p) { if (this.on) this.stop(); this.open(p); } if (d.n === this.rn) return; this.rn = d.n; this.frame(unpack(d.b), clamp(+d.k || .5625, .3, 2)); }
  open(owner) { this.on = true; this.owner = owner; this.rn = null; this.last = performance.now(); $('cam').hidden = false; $('cam').classList.remove('wait'); this.label('Room Cam is on. Stop it'); this.say('Stand where I can see your head and arms.'); this.S.onCam?.(); }
  frame(all, k) { const n = performance.now(), dt = Math.min(.25, (n - this.last) / 1000); this.last = n; this.k = k; this.see(all, n / 1000, dt); }
  stop() { this.tr?.stop(); this.on = false; this.owner = null; this.bodies = []; $('cam').hidden = true; $('title').classList.remove('cam'); this.label('Room Cam'); for (const p of this.S.players) { p.body = null; p.hero.a.hands = null; if (this.S.phase === 'title' && p.hero.pose === 'mirror') p.hero.act('idle', 'happy'); } this.S.onCam?.(); }
  /** Can this person be seen clearly right now? Never judge somebody the camera has lost. */
  sees(p) { return !!p.body && performance.now() / 1000 - p.body.seen < .35; }
  see(all, now, dt) { // match people to who they were a moment ago, by position
    const P = all.map(L => L.map(q => ({ x: 1 - q.x, y: q.y, visibility: q.visibility }))); this.bodies = this.bodies.filter(b => now - b.seen < 1.2); const free = [...this.bodies]; for (const L of P) { const x = (L[11].x + L[12].x) / 2; free.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)); let b = free[0] && Math.abs(free[0].x - x) < .25 ? free.shift() : null; if (!b) { if (this.bodies.length > 1) continue; b = new Body(); this.bodies.push(b); } b.read(L, now, dt, this.k); } this.draw(); this.count = P.length;
    this.say(!P.length ? 'I can’t see anyone. Step into view.' : P.length > 1 ? 'Two of you! Lean and duck.' : 'I can see you. Lean and duck.');
  }
  draw() { const c = $('cam').firstElementChild, g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = '#14120f'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; this.sorted().forEach((b, i) => { const L = b.L; if (!L) return; const col = b.p?.color || ['#e3a81b', '#8fb3a6'][i]; g.strokeStyle = col; g.lineWidth = 9; for (const [a, z] of BONES) { if ((L[a].visibility ?? 1) < .3 || (L[z].visibility ?? 1) < .3) continue; g.beginPath(); g.moveTo(L[a].x * W, L[a].y * H); g.lineTo(L[z].x * W, L[z].y * H); g.stroke(); } const r = Math.max(14, b.w * W * .42); const im = b.p && (this.im ||= {})[b.p.heroId]; if (b.p && !im) { (this.im[b.p.heroId] = new Image()).src = `img/${b.p.heroId}.webp`; } if (im?.complete && im.naturalWidth) { const h = r * 3.6, w = h * im.naturalWidth / im.naturalHeight; g.drawImage(im, L[0].x * W - w / 2, L[0].y * H - h * .55, w, h); } else { g.fillStyle = col; g.beginPath(); g.arc(L[0].x * W, L[0].y * H, r, 0, 7); g.fill(); } }); }
  sorted() { return [...this.bodies].sort((a, b) => a.x - b.x); }
  apply(S) { // called every game frame
    if (!this.on) return; const bs = this.sorted(); bs.forEach(b => { b.p = null; }); const give = (p, b) => { p.body = b; b.p = p; p.hero.a.hands = b.hands; };
    if (S.phase === 'title') { const ps = S.humans; bs.slice(0, ps.length).forEach((b, i) => { const p = ps[i], h = p.hero; if (h.pose !== 'mirror' && h.pose !== 'air') h.act('mirror', 'joy'); h.a.lean = b.lean; h.a.duck = b.duck; give(p, b); }); if (!bs.length) for (const p of ps) if (p.hero.pose === 'mirror') { p.body = null; p.hero.act('idle', 'happy'); } return; }
    this.solo(S, bs);
  }
  // In a game one person plays with their body: whoever gave up their phone, or whoever is at the laptop.
  // Lean, reach up, crouch. Raise a hand to press the button, lower it to let go.
  solo(S, bs) {
    const p = this.owner || S.local; if (!p || !S.game || p.bot) return; const keys = p.local && Object.values(S.keys).some(Boolean), put = (x, y) => { if (!p.local) { p.to[0] = x; p.to[1] = y; } else if (!keys) { p.axis.x = x; p.axis.y = y; } }; p.body = null; p.hero.a.hands = null; const b = bs.sort((a, c) => Math.abs(a.x - .5) - Math.abs(c.x - .5))[0]; if (!b) { if (!p.local) put(0, 0); if (p.hup) { p.hup = false; S.act(p, 'lost'); } return; } p.body = b; b.p = p; const m = p.screen.m, [l, r] = b.hands, up = Math.max(l[1], r[1]);
    if (m === 'point') { const h = l[1] > r[1] ? l : r; put(clamp(h[0] * 1.1, -1, 1), clamp(h[1] * 1.3 - .2, -1, 1)); } else put(clamp(b.lean * 1.4, -1, 1), b.duck > .3 ? -b.duck : clamp(Math.min(l[1], r[1]) * 1.2, 0, 1));
    const on = m === 'point' ? b.duck > .45 : p.hup ? up > .45 : up > .62; if (on !== !!p.hup) { p.hup = on; S.act(p, on ? 'btn' : 'up'); }
  }
}
