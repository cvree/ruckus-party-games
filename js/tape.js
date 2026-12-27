// The training tape: an old television that plays the demo of a game, and says which of its three lines you are looking at.
import { GUIDE } from './guide.js';
const el = (t, c = '', x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
/** Seconds each line of the rules is on. The same as LEN in tools/demos.mjs. */
export const BEAT = 2.6;
const have = new Map(); // the last few demos, so going back to one is instant and every showing starts at its beginning
const fetchDemo = id => { if (!have.has(id)) { have.set(id, fetch(`img/d-${id}.webp`).then(r => { if (!r.ok) throw Error(r.status); return r.blob(); }).catch(() => { have.delete(id); return null; })); if (have.size > 8) have.delete(have.keys().next().value); } return have.get(id); };
export class Tape {
  /** on(i) is called with 0, 1 or 2 each time the picture moves on to the next line. */
  constructor(on = () => {}) { this.on = on; this.e = el('div', 'crt'); const s = el('div', 'tube'); this.i = el('img'); this.i.alt = ''; this.i.draggable = false; this.cap = el('p', 'cap'); s.append(this.i, this.cap, el('b', 'demo-on', 'Demo')); this.e.append(s, el('div', 'knobs')); }
  async play(id) {
    if (this.id === id) return; this.stop(); this.id = id; const me = this.me = {}, G = GUIDE[id]; this.i.src = `img/g-${id}.webp`; this.i.alt = G.name; this.beat(0); const b = await fetchDemo(id); if (this.me !== me) return; let t0 = performance.now();
    if (b) { this.u = URL.createObjectURL(b); this.i.onload = () => { t0 = performance.now(); this.i.onload = null; }; this.i.src = this.u; }
    this.e.classList.remove('zap'); void this.e.offsetWidth; this.e.classList.add('zap'); let was = 0; this.t = setInterval(() => { const n = Math.floor((performance.now() - t0) / 1000 / BEAT) % 3; if (n !== was) this.beat(was = n); }, 80);
  }
  beat(n) { this.cap.dataset.n = n + 1; this.cap.textContent = GUIDE[this.id].how[n]; this.on(n); }
  stop() { clearInterval(this.t); this.me = this.id = null; this.i.onload = null; if (this.u) { URL.revokeObjectURL(this.u); this.u = null; } }
}
/** The three lines, numbered. mark(n) lights one up. */
export const rules = id => { const o = el('ol', 'rules'); o.append(...GUIDE[id].how.map(t => el('li', '', t))); o.mark = n => [...o.children].forEach((l, i) => l.classList.toggle('on', i === n)); return o; };
export const does = id => { const d = el('dl', 'does'); for (const [a, b] of GUIDE[id].does) { const r = el('div'); r.append(el('dt', '', a), el('dd', '', b)); d.append(r); } return d; };
