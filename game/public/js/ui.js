import { HEROES } from './core/heroes.js';
export const el = (tag, cls = '', txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };
export const face = (hero, mood = '') => `img/${hero}${mood && '-' + mood}.webp`;
export const img = (hero, mood) => { const i = el('img'); i.src = face(hero, mood); i.alt = ''; i.draggable = false; return i; };
const $ = id => document.getElementById(id);
export class UI {
  constructor(S) { this.S = S; this.tags = new Map(); this.slamN = null; addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; const b = this.keys?.[e.key.toLowerCase()]; if (b && !e.repeat) b(); }); }
  chips(ps, on = true) {
    const c = $('chips'); if (!on) { c.classList.add('off'); return; } c.classList.remove('off');
    for (const p of ps) { if (!p.chip?.isConnected) { const d = p.chip = el('div', 'chip' + (p.local ? ' me' : '')); d.style.setProperty('--c', p.color); d.append(img(p.heroId), el('i', '', p.name), el('b', '', p.score)); c.append(d); } p.chip.children[1].textContent = p.name; const b = p.chip.children[2]; if (+b.textContent !== p.score) { b.textContent = p.score; p.chip.classList.remove('up'); void p.chip.offsetWidth; p.chip.classList.add('up'); } }
  }
  clearChips() { $('chips').replaceChildren(); this.S.players.forEach(p => { p.chip = null; }); }
  tag(p, txt = p.name, extra = '') { let t = this.tags.get(p); if (!t) { t = el('div', 'tag' + (p.local ? ' me' : '')); const s = el('span'); s.style.setProperty('--c', p.color); s.append(document.createTextNode(''), el('em')); t.append(s); $('tags').append(t); this.tags.set(p, t); } const s = t.firstChild; if (s.firstChild.data !== txt) s.firstChild.data = txt; if (s.lastChild.textContent !== String(extra)) s.lastChild.textContent = extra; s.lastChild.hidden = extra === ''; return t; }
  untag(p) { if (p) { this.tags.get(p)?.remove(); this.tags.delete(p); } else { for (const t of this.tags.values()) t.remove(); this.tags.clear(); } }
  slam(txt, sub = '', { c = '#ffc21f', size = '', t = 1.6 } = {}) {
    this.unslam(); const s = $('slam'), v = el('div', 'verb out ' + (size || (txt.length > 24 ? 'sm' : txt.length > 11 ? 'md' : '')), txt); v.style.setProperty('--v', c); s.append(v); if (sub) { const u = el('div', 'sub'); if (typeof sub === 'string') u.textContent = sub; else u.append(...sub); s.append(u); } const k = this.slamN = {}; if (t) this.S.after(t, () => { if (this.slamN === k) this.unslam(); });
  }
  unslam() { this.slamN = null; for (const e of [...$('slam').children]) { if (e.dataset.g) { e.remove(); continue; } e.dataset.g = 1; e.classList.add('gone'); setTimeout(() => e.remove(), 200); } }
  val(t) { const v = $('val'); if (!t) { v.classList.add('off'); return; } v.lastElementChild.textContent = t; v.classList.remove('off'); }
  panel(...nodes) { const p = $('panel'); if (!nodes.length) { p.classList.add('off'); return; } p.replaceChildren(...nodes); p.classList.remove('off'); }
  pill(label, n, on = 0, color = '#ffc21f') { const d = el('div', 'pill'); d.append(document.createTextNode(label)); for (let i = 0; i < n; i++) { const o = el('span', 'dot' + (i < on ? ' on' : '')); o.style.setProperty('--d', color); d.append(o); } d.set = k => [...d.querySelectorAll('.dot')].forEach((o, i) => o.classList.toggle('on', i < k)); return d; }
  stat(label, v = '') { const d = el('div', 'pill'); const b = el('b', 'n', v); d.append(document.createTextNode(label), b); d.set = x => { if (b.textContent !== String(x)) b.textContent = x; }; return d; }
  clock() { const c = el('div', '', ''); c.id = 'clock'; c.set = s => { const n = Math.max(0, Math.ceil(s)); if (c.textContent !== String(n)) { c.textContent = n; c.classList.toggle('hot', n <= 5); if (n <= 5 && n > 0) this.S.A.play('tick'); } }; return c; }
  help(html) { const h = $('help'); if (!html) { h.classList.add('off'); return; } h.replaceChildren(); for (const part of html.split(/(\[[^\]]+\])/)) part[0] === '[' ? h.append(el('kbd', '', part.slice(1, -1))) : part.trim() && h.append(el('span', '', part.trim())); h.classList.remove('off'); }
  // A choice for the person at the laptop. opts: {id,t,hero,c,f}
  ask(q, opts, cb, { live = false } = {}) {
    const a = $('ask'); a.replaceChildren(); this.keys = {}; if (q) a.append(el('h2', '', q)); const row = el('div', 'opts'); a.append(row); $('hud').classList.add('raise');
    opts.forEach((o, i) => { const b = el('button', 'btn' + (o.hero ? ' face' : '')); if (o.c) b.style.setProperty('--b', o.c); if (o.f) b.style.setProperty('--f', o.f); if (o.hero) b.append(img(o.hero)); b.append(el('span', '', o.t)); const k = String(o.key || i + 1).toLowerCase(); b.append(el('kbd', '', k === ' ' ? 'space' : k.toUpperCase())); b.disabled = !!o.off; const go = () => { if (b.disabled) return; this.S.A.play('lock'); if (!live) { [...row.children].forEach(x => { x.disabled = x !== b; }); b.classList.add('on'); this.keys = {}; setTimeout(() => this.unask(), 260); } cb(o.id); }; b.onclick = go; this.keys[k] = go; row.append(b); });
    a.classList.remove('off');
  }
  unask() { $('ask').classList.add('off'); this.keys = {}; $('hud').classList.remove('raise'); }
  board(ps, gained) { const b = $('board'); b.replaceChildren(el('h1', 'out', 'Ruckus so far')); const max = Math.max(8, ...ps.map(p => p.score)); [...ps].sort((a, c) => c.score - a.score).forEach((p, i) => { const r = el('div', 'rowb'); r.style.animationDelay = i * .06 + 's'; r.style.setProperty('--c', p.color); const bar = el('div', 'bar'); const g = gained.get(p) || 0; bar.style.width = (p.score - g) / max * 100 + '%'; const w = el('div'); w.append(bar); const n = el('b', '', p.score - g); r.append(el('div', 'num', i + 1), img(p.heroId, g ? 'joy' : i > 4 ? 'sad' : ''), el('i', '', p.name), w, n); b.append(r); setTimeout(() => { bar.style.width = p.score / max * 100 + '%'; n.textContent = p.score; if (g) n.append(el('s', '', '+' + g)); }, 700); }); b.classList.remove('off'); }
  unboard() { $('board').classList.add('off'); }
  lens(n = 3) { for (let i = 0; i < n; i++) { const d = el('div', 'lens'), w = 9 + Math.random() * 17; d.style.cssText = `width:${w}vw;height:${w * .82}vw;left:${Math.random() * 85}vw;top:${Math.random() * 60}vh;animation-delay:${i * .04}s`; $('hud').append(d); setTimeout(() => d.remove(), 3600); } }
  async wipe(hero, mid) { const w = $('wipe'), d = w.firstElementChild; d.replaceChildren(img(hero, 'joy')); w.className = ''; void w.offsetWidth; w.className = 'in'; this.S.A.play('whoosh'); await this.S.wait(.42, true); mid?.(); await this.S.wait(.18, true); w.className = 'outt'; }
  awards(list) { const a = $('awards'); a.replaceChildren(); list.forEach(([p, title, why], i) => { const d = el('div', 'aw'); d.style.setProperty('--c', p.color); d.style.animationDelay = i * .3 + 's'; d.append(img(p.heroId, i % 2 ? '' : 'joy'), el('b', '', title), el('span', '', p.name + why)); a.append(d); }); a.hidden = false; }
  place() { const { E } = this.S, w = innerWidth, h = innerHeight; for (const [p, t] of this.tags) { const v = p.hero.headWorld(this._v || (this._v = E.pos.clone())); v.y += .5; v.project(E.cam); const off = v.z > 1 || !p.hero.root.visible; t.style.display = off ? 'none' : ''; if (!off) { const y = Math.max((v.y * -.5 + .5) * h, h * .15); t.style.transform = `translate(${((v.x * .5 + .5) * w).toFixed(1)}px,${y.toFixed(1)}px)`; } } }
}
