// Patch notes: the update sheets, in an old paint program. Escape or the button in the corner opens them, on the title screen only.
// A new update is one line here, newest first, and its sheet in img/notes/<id>.webp (lossless, 1800 wide).
// Who pushed it and when comes from data/pushes.json, which tools/pushes.mjs gets from GitHub every time the site is published. Times are in the time zone of whoever is looking.
import { el } from './ui.js';
const NOTES = [
  { id: '2026-12-28-locked-in', day: 'Dec 28', w: 1800, h: 2500, alt: 'RuckUs update. Nobody moves until GO. While the map loads and the numbers count, everybody is locked in place. Two big buttons on your phone, jump and emote, show you which one you are, and they make no sound until the game starts. All 18 games do it, and again for every new round with a new map. On a computer: space and E. The countdown is a tiny bit slower so you can find yourself.' },
  { id: '2026-12-28-every-phone', day: 'Dec 28', w: 1800, h: 3000, alt: 'RuckUs update. Fits every phone now. The page can no longer get stuck zoomed in. Joining works sideways too. Dropping pies is one thumb to aim and one button. The ready screen only shows what your thumbs do and one big button. Tested on 19 shapes of pretend phone, all 18 games played to the end. Your turn: try a real one.' },
  { id: '2026-12-28-main-screen', day: 'Dec 28', w: 1800, h: 2260, alt: 'RuckUs update. New main screen: smooth and clear instead of big fuzzy blocks. Everybody stands next to the menu with their name on top. Bigger words on the buttons, a quiet dark background, sharp game pictures, and the patch notes button moved up. The games look exactly the same.' },
  { id: '2026-12-27', day: 'Dec 27', w: 1800, h: 3580, alt: 'RuckUs update. 8 new games, 18 now: Fragile, Free Hugs, Off the Menu, Cereal Killer, Claw Enforcement, Sick Leave, Some Assembly Required, Loaded Question. Two ways to play: the full shift, or pick a game. A demo, three rules and optional practice before every game. The back button and score boxes are out of the way and dark games are brighter.' },
  { id: '2026-12-25', day: 'Dec 25', w: 1800, h: 3000, alt: 'RuckUs update. New game: Finders Keepers. Tilting only in easy games, thumbs in busy ones. Simpler Public Enemy, Property Damage, Trust Issues and Unqualified Champions. Main Character is gone. Faster starts, and you keep your points if your phone dies.' },
];
const INKS = ['#000', '#7f7f7f', '#880015', '#ed1c24', '#ff7f27', '#fff200', '#22b14c', '#00a2e8', '#3f48cc', '#a349a4', '#fff', '#c3c3c3', '#b97a57', '#ffaec9', '#ffc90e', '#efe4b0', '#b5e61d', '#99d9ea'];
const when = (t, o) => new Intl.DateTimeFormat('en-US', o).format(new Date(t)), DAY = { month: 'short', day: 'numeric' }, EXACT = { weekday: 'short', ...DAY, hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short' };
const row = p => { const d = el('div', 'push'); d.append(el('b', '', p.what), el('span', '', `from ${p.who}`), el('time', '', when(p.at, EXACT))); d.lastChild.dateTime = p.at; return d; };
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
  async build() {
    const win = el('div', 'win'), bar = el('div', 'bar'), x = el('button', 'x', '×'), tabs = el('div', 'tabs'), inks = el('div', 'inks'), foot = el('div', 'foot'); this.name = el('b'); x.setAttribute('aria-label', 'Close'); x.onclick = () => this.close(); bar.append(this.name, x);
    this.tabs = NOTES.map((n, i) => { const b = el('button', '', n.day); b.onclick = () => this.show(i); tabs.append(b); return b; }); this.page = el('div', 'page'); this.page.tabIndex = -1; this.pic = el('img'); this.pic.draggable = false; this.page.append(this.pic); this.from = el('div', 'from'); this.log = el('div', 'log'); this.log.hidden = true; this.page.append(this.log); const all = el('button', '', 'Every patch'); all.onclick = () => this.show(NOTES.length); all.hidden = true; tabs.append(all); this.tabs.push(all);
    for (const c of INKS) { const i = el('i'); i.style.background = c; inks.append(i); } foot.append(inks, el('span', '', 'Scroll for more. Esc to close.')); win.append(bar, tabs, this.from, this.page, foot); this.r.append(win); this.r.onclick = e => { if (e.target === this.r) this.close(); };
    try { const r = await fetch('data/pushes.json', { cache: 'no-cache' }); if (!r.ok) return; const { pushes, sheets } = await r.json(); this.of = NOTES.map(n => (sheets[n.id] || []).map(id => pushes.find(p => p.id === id)).filter(Boolean)); this.of.forEach((ps, i) => { if (ps.length) NOTES[i].day = this.tabs[i].textContent = when(ps.at(-1).at, DAY); }); this.log.append(el('h2', '', 'Every push to main'), ...pushes.map(row)); all.hidden = false; this.show(this.i); } catch { /* the sheets are still there without the names */ }
  }
  show(i) { if (!this.tabs[i] || this.tabs[i].hidden) return; if (i !== this.i) this.S.A.play('select'); const n = NOTES[i], same = i === this.i; this.i = i; this.log.hidden = !!n; this.pic.hidden = !n; this.from.replaceChildren(...(n && this.of?.[i] || []).map(row)); this.tabs.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', k === i); }); if (!same) this.page.scrollTop = 0; if (!n) { this.name.textContent = 'every patch.txt'; return; } this.name.textContent = `patch notes ${n.day.toLowerCase()}.bmp`; this.pic.width = n.w; this.pic.height = n.h; this.pic.alt = n.alt; this.pic.src = `img/notes/${n.id}.webp`; }
  open() { if (this.open_ || !this.S.go) return; if (!this.page) this.build(); this.open_ = true; this.i = 0; this.page.scrollTop = 0; this.r.hidden = false; $('title').inert = true; this.S.A.play('select'); this.show(0); this.page.focus(); }
  close() { if (!this.open_) return; this.open_ = false; this.r.hidden = true; $('title').inert = false; }
}
