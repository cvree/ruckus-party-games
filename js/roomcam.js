// ROOM CAM. Your body, inside the game. Video never leaves this page: each frame
// is reduced to a few joints, the joints move a character, and the frame is dropped.
import { clamp, lerp } from './core/sdf.js';
const BASE = new URL('../vendor/pose/', import.meta.url).href, $ = id => document.getElementById(id);
const BONES = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24]];

// One person's joints -> how far they lean and duck, measured against how they normally stand.
export class Body {
  constructor() { this.lean = this.duck = 0; this.n = 0; this.hands = null; this.x = .5; this.seen = 0; }
  read(L, now, dt) { // L: 33 landmarks, already mirrored so left is left
    const mx = (L[11].x + L[12].x) / 2, my = (L[11].y + L[12].y) / 2, sw = Math.max(.03, Math.hypot(L[11].x - L[12].x, (L[11].y - L[12].y) * .5625)); const hx = (L[0].x * 2 + mx) / 3, hy = (L[0].y * 2 + my) / 3;
    if (this.n < 12) { const k = 1 / ++this.n; this.x0 = lerp(this.x0 ?? hx, hx, k); this.y0 = lerp(this.y0 ?? hy, hy, k); this.w = lerp(this.w ?? sw, sw, k); }
    const l = (hx - this.x0) / (this.w * 1.15), d = (hy - this.y0) * .5625 / (this.w * .62); const still = Math.abs(l) < .3 && d < .22, k = 1 - Math.exp(-dt * (still ? .5 : .05)); this.x0 = lerp(this.x0, hx, k); this.y0 = lerp(this.y0, hy, d < -.1 ? 1 - Math.exp(-dt * 2) : k); this.w = lerp(this.w, sw, k);
    const e = 1 - Math.exp(-dt * 22), dead = v => Math.abs(v) < .1 ? 0 : v; this.lean = lerp(this.lean, clamp(dead(l), -1, 1), e); this.duck = lerp(this.duck, clamp((d - .18) * 1.25), e);
    this.hands = [15, 16].map((i, j) => { const v = (L[i].visibility ?? 1) > .45; const q = this.hands?.[j] || [j ? .6 : -.6, 0]; const t = v ? [clamp((L[i].x - mx) / this.w * .6, -1.25, 1.25), clamp((my - L[i].y) * .5625 / this.w * .62, -.9, 1.25)] : [j ? .6 : -.6, -.4]; return [lerp(q[0], t[0], e), lerp(q[1], t[1], e)]; });
    this.L = L; this.x = mx; this.seen = now;
  }
}
export class RoomCam {
  constructor(S) { this.S = S; this.bodies = []; this.on = false; }
  say(t) { $('cam').lastElementChild.textContent = t; }
  label(t) { $('camb').textContent = t; }
  async toggle() { if (this.busy) return; if (this.on) { this.stop(); return; } this.busy = true; $('cam').hidden = false; $('title').classList.add('cam'); this.label('Starting…'); this.say('Your browser will ask to use the camera.');
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw Object.assign(new Error(), { name: 'Unavailable' });
      this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 640 }, height: { ideal: 360 }, facingMode: 'user' }, audio: false }); this.say('Learning what a person looks like…');
      const v = this.v = document.createElement('video'); v.muted = true; v.playsInline = true; v.srcObject = this.stream; await v.play();
      if (!this.pose) { const { PoseLandmarker } = await import('../vendor/pose/vision_bundle.mjs'); const files = { wasmLoaderPath: BASE + 'vision_wasm_internal.js', wasmBinaryPath: BASE + 'vision_wasm_internal.wasm' }; const mk = d => PoseLandmarker.createFromOptions(files, { baseOptions: { modelAssetPath: BASE + 'pose.bin', delegate: d }, runningMode: 'VIDEO', numPoses: 2 }); this.pose = await mk('GPU').catch(() => mk('CPU')); }
      this.on = true; this.last = performance.now(); this.label('Room Cam is on'); this.say('Stand where I can see your head and arms.'); this.loop();
    } catch (e) { console.warn('Room Cam', e.name, e.message); this.stop(); $('cam').hidden = false; this.say(e.name === 'NotAllowedError' ? 'No camera permission, so Room Cam stays off. Everything else still works.' : e.name === 'NotFoundError' ? 'I can’t find a camera on this device.' : 'Room Cam could not start here. Everything else still works.'); setTimeout(() => { if (!this.on) $('cam').hidden = true; }, 6000); }
    this.busy = false; }
  stop() { this.on = false; this.stream?.getTracks().forEach(t => t.stop()); this.stream = null; this.bodies = []; $('cam').hidden = true; $('title').classList.remove('cam'); this.label('Room Cam'); for (const p of this.S.players) { p.body = null; if (this.S.phase === 'title' && p.hero.pose === 'mirror') p.hero.act('idle', 'happy'); } }
  loop() { if (!this.on) return; const next = () => this.v.requestVideoFrameCallback ? this.v.requestVideoFrameCallback(() => this.loop()) : setTimeout(() => this.loop(), 33); const n = performance.now(); if (this.v.readyState >= 2 && n - this.last > 28) { const dt = Math.min(.2, (n - this.last) / 1000); this.last = n; try { this.see(this.pose.detectForVideo(this.v, n).landmarks, n / 1000, dt); } catch (e) { console.warn(e); } } next(); }
  see(all, now, dt) { // match people to who they were a moment ago, by position
    const P = all.map(L => L.map(q => ({ x: 1 - q.x, y: q.y, visibility: q.visibility }))); this.bodies = this.bodies.filter(b => now - b.seen < 1.2); const free = [...this.bodies]; for (const L of P) { const x = (L[11].x + L[12].x) / 2; free.sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x)); let b = free[0] && Math.abs(free[0].x - x) < .25 ? free.shift() : null; if (!b) { if (this.bodies.length > 1) continue; b = new Body(); this.bodies.push(b); } b.read(L, now, dt); } this.draw(); this.count = P.length;
    this.say(!P.length ? 'I can’t see anyone. Step into view.' : P.length > 1 ? 'Two of you! Lean and duck.' : 'I can see you. Lean and duck.');
  }
  draw() { const c = $('cam').firstElementChild, g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = '#160838'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; this.sorted().forEach((b, i) => { const L = b.L; if (!L) return; const col = b.p?.color || ['#ffc21f', '#7fe7ff'][i]; g.strokeStyle = col; g.lineWidth = 9; for (const [a, z] of BONES) { if ((L[a].visibility ?? 1) < .3 || (L[z].visibility ?? 1) < .3) continue; g.beginPath(); g.moveTo(L[a].x * W, L[a].y * H); g.lineTo(L[z].x * W, L[z].y * H); g.stroke(); } const r = Math.max(14, b.w * W * .42); const im = b.p && (this.im ||= {})[b.p.heroId]; if (b.p && !im) { (this.im[b.p.heroId] = new Image()).src = `img/${b.p.heroId}.webp`; } if (im?.complete && im.naturalWidth) { const h = r * 3.6, w = h * im.naturalWidth / im.naturalHeight; g.drawImage(im, L[0].x * W - w / 2, L[0].y * H - h * .55, w, h); } else { g.fillStyle = col; g.beginPath(); g.arc(L[0].x * W, L[0].y * H, r, 0, 7); g.fill(); } }); }
  sorted() { return [...this.bodies].sort((a, b) => a.x - b.x); }
  apply(S) { // called every game frame
    if (!this.on) return; const bs = this.sorted(); bs.forEach(b => { b.p = null; }); const give = (p, b) => { p.body = b; b.p = p; p.hero.a.hands = b.hands; };
    if (S.phase === 'title') { const ps = S.humans; bs.slice(0, ps.length).forEach((b, i) => { const p = ps[i], h = p.hero; if (h.pose !== 'mirror' && h.pose !== 'air') h.act('mirror', 'joy'); h.a.lean = b.lean; h.a.duck = b.duck; give(p, b); }); if (!bs.length) for (const p of ps) if (p.hero.pose === 'mirror') { p.body = null; p.hero.act('idle', 'happy'); } return; }
    const pr = S.game?.pair; if (!pr) return; const [l, r] = [...pr].sort((a, b) => a.bx - b.bx); for (const p of pr) { p.body = null; p.hero.a.hands = null; } if (bs.length > 1) { give(l, bs[0]); give(r, bs[1]); } else if (bs.length) { const p = [l, r].find(p => p.local) || [l, r].find(p => !p.bot) || l; give(p, bs[0]); }
  }
}
