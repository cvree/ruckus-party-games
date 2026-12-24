// Controls drawn over the game when the phone on the TV is also somebody's controller.
const el = (c, x) => { const e = document.createElement('div'); e.className = c; if (x) e.textContent = x; return e; };
export class Touch {
  constructor(S) {
    this.S = S; this.x = this.y = 0; this.on = false; this.id = null; const r = this.r = el('touch'); this.kn = el('tk'); this.rg = el('tr'); this.bt = el('tb'); r.append(this.rg, this.kn, this.bt); document.getElementById('hud').append(r); document.body.classList.add('hand'); this.bt.hidden = true;
    const R = () => Math.min(innerWidth, innerHeight) * .16; const free = e => !e.target.closest('button,input,a,summary');
    addEventListener('pointerdown', e => { if (!free(e) || !this.kind) return; if (e.target === this.bt) { S.act(S.local, 'btn'); this.bt.classList.add('on'); setTimeout(() => this.bt.classList.remove('on'), 120); return; } if (this.id !== null) return; this.id = e.pointerId; this.ox = e.clientX; this.oy = e.clientY; if (this.kind === 'throw') return; r.classList.add('go'); r.style.setProperty('--x', e.clientX + 'px'); r.style.setProperty('--y', e.clientY + 'px'); });
    addEventListener('pointermove', e => { if (e.pointerId !== this.id || this.kind === 'throw') return; let x = e.clientX - this.ox, y = e.clientY - this.oy; const l = Math.hypot(x, y), q = R(); if (l > q) { x *= q / l; y *= q / l; } this.kn.style.transform = `translate(${x}px,${y}px)`; this.x = x / q; this.y = -y / q; });
    const up = e => { if (e.pointerId !== this.id) return; if (this.kind === 'throw' && e.type === 'pointerup') S.act(S.local, 'btn'); this.drop(); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  drop() { this.id = null; this.x = this.y = 0; this.kn.style.transform = ''; this.r.classList.remove('go'); }
  frame() { const p = this.S.local, k = p && this.S.game ? { pad: 'pad', dodge: 'pad', slide: 'pad', stick: 'stick', throw: 'throw' }[p.screen.k] : null; if (k !== this.kind) { this.kind = k; this.drop(); this.bt.hidden = k !== 'stick'; if (k === 'stick') this.bt.textContent = p.screen.btn; } }
}
