// Patch notes: the update sheets, in an old paint program. Escape or the button in the corner opens them, on the title screen only.
// A new update is one line here, newest first, and its sheet in img/notes/<id>.webp (lossless, 1800 wide).
import { el } from './ui.js';
const NOTES = [
  { id: '2026-12-27', day: 'Dec 27', w: 1800, h: 3580, alt: 'RuckUs update, December 27. 8 new games, 18 now: Fragile, Free Hugs, Off the Menu, Cereal Killer, Claw Enforcement, Sick Leave, Some Assembly Required, Loaded Question. Two ways to play: the full shift, or pick a game. A demo, three rules and optional practice before every game. The back button and score boxes are out of the way and dark games are brighter.' },
  { id: '2026-12-25', day: 'Dec 25', w: 1800, h: 3000, alt: 'RuckUs update, December 25. New game: Finders Keepers. Tilting only in easy games, thumbs in busy ones. Simpler Public Enemy, Property Damage, Trust Issues and Unqualified Champions. Main Character is gone. Faster starts, and you keep your points if your phone dies.' },
];
const INKS = ['#000', '#7f7f7f', '#880015', '#ed1c24', '#ff7f27', '#fff200', '#22b14c', '#00a2e8', '#3f48cc', '#a349a4', '#fff', '#c3c3c3', '#b97a57', '#ffaec9', '#ffc90e', '#efe4b0', '#b5e61d', '#99d9ea'];
const $ = id => document.getElementById(id);
export class Notes {
  constructor(S) {
    this.S = S; this.r = $('notepad'); $('news').onclick = () => { S.A.start(); this.open(); };
    addEventListener('keydown', e => {
      if (e.key === 'Escape') { if (e.repeat || !this.open_ && !S.go) return; e.preventDefault(); if (this.open_) this.close(); else this.open(); return; }
      if (!this.open_) return; const d = { ArrowDown: 1, s: 1, PageDown: 4, ' ': 4, ArrowUp: -1, w: -1, PageUp: -4 }[e.key], t = { ArrowRight: 1, d: 1, ArrowLeft: -1, a: -1 }[e.key];
      if (e.key === ' ' && e.target.tagName === 'BUTTON') return; if (d) { e.preventDefault(); this.page.scrollBy({ top: d * this.page.clientHeight * .2, behavior: e.repeat ? 'auto' : 'smooth' }); } else if (t && !e.repeat) this.show(this.i + t);
    });
  }
  // built the first time somebody looks, so nobody waits for pictures they did not ask for
  build() {
    const win = el('div', 'win'), bar = el('div', 'bar'), x = el('button', 'x', '×'), tabs = el('div', 'tabs'), inks = el('div', 'inks'), foot = el('div', 'foot'); this.name = el('b'); x.setAttribute('aria-label', 'Close'); x.onclick = () => this.close(); bar.append(this.name, x);
    this.tabs = NOTES.map((n, i) => { const b = el('button', '', n.day); b.onclick = () => this.show(i); tabs.append(b); return b; }); this.page = el('div', 'page'); this.page.tabIndex = -1; this.pic = el('img'); this.pic.draggable = false; this.page.append(this.pic);
    for (const c of INKS) { const i = el('i'); i.style.background = c; inks.append(i); } foot.append(inks, el('span', '', 'Scroll for more. Esc to close.')); win.append(bar, tabs, this.page, foot); this.r.append(win); this.r.onclick = e => { if (e.target === this.r) this.close(); };
  }
  show(i) { if (!NOTES[i]) return; if (i !== this.i) this.S.A.play('select'); this.i = i; const n = NOTES[i]; this.name.textContent = `patch notes ${n.day.toLowerCase()}.bmp`; this.pic.width = n.w; this.pic.height = n.h; this.pic.alt = n.alt; this.pic.src = `img/notes/${n.id}.webp`; this.tabs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); this.page.scrollTop = 0; }
  open() { if (this.open_ || !this.S.go) return; if (!this.page) this.build(); this.open_ = true; this.i = 0; this.r.hidden = false; $('title').inert = true; this.S.A.play('select'); this.show(0); this.page.focus(); }
  close() { if (!this.open_) return; this.open_ = false; this.r.hidden = true; $('title').inert = false; }
}
