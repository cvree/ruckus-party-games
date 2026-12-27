// Controls drawn over the game when the phone on the TV is also somebody's controller.
import { Motion } from './core/motion.js';
const el = (c, x) => { const e = document.createElement('div'); e.className = c; if (x) e.textContent = x; return e; };
export class Touch {
  constructor(S) {
    this.S = S; this.keep = [0, 0]; this.mo = new Motion(); this.x = this.y = 0; this.on = false; this.id = null; const r = this.r = el('touch'); this.kn = el('tk'); this.rg = el('tr'); this.bt = el('tb'); this.b2 = el('tb t2'); r.append(this.rg, this.kn, this.bt, this.b2); this.b2.hidden = true; document.getElementById('hud').append(r); document.body.classList.add('hand'); this.bt.hidden = true;
    const R = () => Math.min(innerWidth, innerHeight) * .16; const free = e => !e.target.closest('button,input,a,summary,#ph,#picker,#brief,#notepad');
    addEventListener('pointerdown', e => { if (!free(e) || !this.kind) return; if (e.target === this.bt || e.target === this.b2) { const b = e.target; S.act(S.local, b === this.bt ? 'btn' : 'btn2'); b.classList.add('on'); if (b === this.bt) this.hid = e.pointerId; else setTimeout(() => b.classList.remove('on'), 120); return; } if (this.kind === 'hold') { if (this.id === null) { this.id = e.pointerId; S.act(S.local, 'btn'); } return; } if (this.id !== null) return; this.id = e.pointerId; if (this.lanes) { this.keep = [Math.floor(e.clientX / innerWidth * 3) - 1, 0]; return; } this.k0 = [...this.keep]; this.ox = e.clientX; this.oy = e.clientY; if (this.aim) return; r.classList.add('go'); r.style.setProperty('--x', e.clientX + 'px'); r.style.setProperty('--y', e.clientY + 'px'); });
    addEventListener('pointermove', e => { if (e.pointerId !== this.id || this.aim || this.lanes) return; let x = e.clientX - this.ox, y = e.clientY - this.oy; const l = Math.hypot(x, y), q = R(); if (l > q) { x *= q / l; y *= q / l; } this.kn.style.transform = `translate(${x}px,${y}px)`; this.x = x / q; this.y = -y / q; if (this.abs) { const c = v => Math.max(-1, Math.min(1, v)); this.keep = [c(this.k0[0] + (e.clientX - this.ox) / innerWidth * 2.4), c(this.k0[1] - (e.clientY - this.oy) / innerHeight * 2.4)]; } });
    const up = e => { if (e.pointerId === this.hid) { this.hid = null; this.bt.classList.remove('on'); S.act(S.local, 'up'); return; } if (this.kind === 'hold' && e.pointerId === this.id) { this.id = null; S.act(S.local, 'up'); return; } if (e.pointerId !== this.id) return; if (this.kind === 'throw' && e.type === 'pointerup') S.act(S.local, 'btn'); this.drop(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  drop() { this.id = null; this.x = this.y = 0; this.kn.style.transform = ''; this.r.classList.remove('go'); }
  // Tilting works on this phone too. Pointing doesn't (its own screen is the thing to look at), so you touch the target instead.
  frame() {
    const p = this.S.local, s = p && this.S.game && (p.screen.k === 'move' || p.screen.k === 'stick') ? p.screen : null, q = p && this.S.game && p.screen.k, k = q === 'flinch' ? 'hold' : !s ? null : s.m === 'point' ? (s.btn ? 'throw' : 'aim') : s.btn ? 'stick' : 'pad', key = s ? s.k + s.m + s.btn + s.btn2 + s.go : k; this.abs = s?.abs; this.lanes = s?.lanes;
    if (key !== this.key) { this.key = key; this.kind = k; this.aim = s?.m === 'point'; this.drop(); if (!s) this.keep = [0, 0]; this.bt.hidden = k !== 'stick'; if (k === 'stick') this.bt.textContent = s.btn; this.b2.hidden = k !== 'stick' || !s.btn2; if (s?.btn2) this.b2.textContent = s.btn2; if (s?.m) { this.mo.use(s.m); this.mo.centre(); } }
    if (s?.v !== undefined && !this.bt.hidden && this.bt.textContent !== s.v) this.bt.textContent = s.v; // the word on the button may change under a thumb
    if (s && (this.abs || this.lanes)) [this.x, this.y] = this.keep; else if (s && !this.aim && this.id === null) [this.x, this.y] = s.m && this.mo.ok ? this.mo.get() : [0, 0];
  }
}
