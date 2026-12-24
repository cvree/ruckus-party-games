// Controls drawn over the game when the phone on the TV is also somebody's controller.
import { Motion } from './core/motion.js';
const el = (c, x) => { const e = document.createElement('div'); e.className = c; if (x) e.textContent = x; return e; };
export class Touch {
  constructor(S) {
    this.S = S; this.mo = new Motion(); this.x = this.y = 0; this.on = false; this.id = null; this.own = [null, null]; this.pu = [-.55, -.35, .55, -.35]; const r = this.r = el('touch'); this.kn = el('tk'); this.rg = el('tr'); this.bt = el('tb'); this.b2 = el('tb t2'); r.append(this.rg, this.kn, this.bt, this.b2); this.b2.hidden = true; document.getElementById('hud').append(r); document.body.classList.add('hand'); this.bt.hidden = true;
    const R = () => Math.min(innerWidth, innerHeight) * .16; const free = e => !e.target.closest('button,input,a,summary,#ph,#picker');
    addEventListener('pointerdown', e => { if (!free(e) || !this.kind) return; if (e.target === this.bt || e.target === this.b2) { const b = e.target; S.act(S.local, b === this.bt ? 'btn' : 'btn2'); b.classList.add('on'); if (b === this.bt) this.hid = e.pointerId; else setTimeout(() => b.classList.remove('on'), 120); return; } if (this.kind === 'hold') { if (this.id === null) { this.id = e.pointerId; S.act(S.local, 'btn'); } return; } if (this.kind === 'puppet') { const k = e.clientX < innerWidth / 2 ? 0 : 1; if (this.own[k] == null) { this.own[k] = e.pointerId; this.hand(k, e); } return; } if (this.id !== null) return; this.id = e.pointerId; this.ox = e.clientX; this.oy = e.clientY; if (this.aim) return; r.classList.add('go'); r.style.setProperty('--x', e.clientX + 'px'); r.style.setProperty('--y', e.clientY + 'px'); });
    addEventListener('pointermove', e => { const k = this.own.indexOf(e.pointerId); if (k >= 0) return this.hand(k, e); if (e.pointerId !== this.id || this.aim) return; let x = e.clientX - this.ox, y = e.clientY - this.oy; const l = Math.hypot(x, y), q = R(); if (l > q) { x *= q / l; y *= q / l; } this.kn.style.transform = `translate(${x}px,${y}px)`; this.x = x / q; this.y = -y / q; });
    const up = e => { if (e.pointerId === this.hid) { this.hid = null; this.bt.classList.remove('on'); S.act(S.local, 'up'); return; } const k = this.own.indexOf(e.pointerId); if (k >= 0) { this.own[k] = null; return; } if (this.kind === 'hold' && e.pointerId === this.id) { this.id = null; S.act(S.local, 'up'); return; } if (e.pointerId !== this.id) return; if (this.kind === 'throw' && e.type === 'pointerup') S.act(S.local, 'btn'); this.drop(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  hand(k, e) { const w = innerWidth / 2, m = Math.min(w, innerHeight) * .42, x = (e.clientX - w * (k + .5)) / m, y = -(e.clientY - innerHeight * .55) / m; this.pu[k * 2] = Math.max(-1.2, Math.min(1.2, x + (k ? .55 : -.55))); this.pu[k * 2 + 1] = Math.max(-1, Math.min(1.2, y)); }
  drop() { this.id = null; this.x = this.y = 0; this.kn.style.transform = ''; this.r.classList.remove('go'); }
  // Tilting works on this phone too. Pointing doesn't (its own screen is the thing to look at), so you touch the target instead.
  frame() {
    const p = this.S.local, s = p && this.S.game && p.screen.k === 'move' ? p.screen : null, q = p && this.S.game && p.screen.k, k = q === 'flinch' ? 'hold' : q === 'puppet' ? 'puppet' : !s ? null : s.m === 'point' ? (s.btn ? 'throw' : 'aim') : s.btn ? 'stick' : 'pad', key = s ? s.m + s.btn + s.btn2 + s.go : k;
    if (key !== this.key) { this.key = key; this.kind = k; this.aim = s?.m === 'point'; this.drop(); this.bt.hidden = k !== 'stick'; if (k === 'stick') this.bt.textContent = s.btn; this.b2.hidden = k !== 'stick' || !s.btn2; if (s?.btn2) this.b2.textContent = s.btn2; if (k === 'puppet') { this.own = [null, null]; this.pu = [-.55, -.35, .55, -.35]; this.mo.use('tilt'); this.mo.centre(); } if (s) { this.mo.use(s.m); this.mo.centre(); } }
    if (k === 'puppet') { p.pu = this.pu; [this.x, this.y] = this.mo.ok ? this.mo.get() : [(this.pu[0] + this.pu[2]) * .6, 0]; }
    if (s && !this.aim && this.id === null) [this.x, this.y] = this.mo.ok ? this.mo.get() : [0, 0];
  }
}
