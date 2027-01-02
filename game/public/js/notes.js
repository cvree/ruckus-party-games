// Patch notes: the update sheets, in an old paint program. Escape or the button in the corner opens them, on the title screen only.
// It opens on the newest sheet. "Older updates" is a list of the rest and "Every patch" is every push, so nothing gets crowded however many there are.
// A new update is one line here with a short name, newest first, and its sheet in img/notes/<id>.webp (lossless, 1800 wide).
// Who pushed it and when comes from data/pushes.json, which tools/pushes.mjs gets from GitHub every time the site is published. Times are in the time zone of whoever is looking.
import { el } from './ui.js';
const NOTES = [
  { id: '2027-01-01-playtest', name: 'Your playtest notes, fixed', day: 'Jan 1', w: 1800, h: 2760, alt: 'RuckUs update. Your playtest notes, fixed. Sick Leave is hot potato: touch a friend and they have the virus, whoever holds it when it pops is dead, last one alive wins. Cereal Killer has no finish line, furthest wins, best of two runs. Steering turns the phone sideways in Sole Survivors, then back to a remote, also with rotation lock on. The sniper game fits the crowd. Free Hugs bots stay calm when the robot flips over. Rounds are about 15% shorter in most games.' },
  { id: '2026-12-28-arms', name: 'New profile pictures', day: 'Dec 28', w: 1800, h: 1520, alt: 'RuckUs update. New profile pictures. No more arms growing out of heads, hands fit inside the square, and everybody waves or stands nicely.' },
  { id: '2026-12-28-newest-first', name: 'Patch notes, newest first', day: 'Dec 28', w: 1800, h: 2000, alt: 'RuckUs update. Patch notes, newest first. Before: a long row of tabs that all said Dec 27. Now the newest update opens by itself, Older updates is a list with pictures and names, newest on top, and Every patch says who pushed what and when. Works with a thumb, a mouse or the arrow keys.' },
  { id: '2026-12-28-bots', name: 'You pick the bots', day: 'Dec 28', w: 1800, h: 2500, alt: 'RuckUs update. You pick the bots. Alone you now get 2 bots instead of 7, and with friends none, but plus and minus on the TV or any phone change that, up to eight players in all. Bots are a mix of easy and medium. Tap one to switch it. Easy bots are slower, and no bot is better than medium. A friend who joins late takes a bot’s seat.' },
  { id: '2026-12-28-household', name: 'Everybody is a household item', day: 'Dec 28', w: 1800, h: 2840, alt: 'RuckUs update. Everybody is a household item now. Ella is a spray bottle, still in prison. New: Crumbs, a toaster whose toast pops up when he is happy, and Bob, a rubber duck who has seen you naked. Still here: Lefty the oven mitt, Queenie the pawn, Argyle the sock, Double-A the battery and Tuppence the coin. Bye: Crisp, Keith and Bunn. Eight characters for eight players, nobody is faster or stronger, new menu pictures and demos.' },
  { id: '2026-12-28-three-voices', name: 'Only 3 can talk', day: 'Dec 28', w: 1800, h: 1600, alt: 'RuckUs update. Only 3 can talk: the battery, the sock and Lefty. Ella’s 21 noises are gone and nobody else says anything. Still super rare: only when they win, one win out of four, then nobody for ten minutes.' },
  { id: '2026-12-28-shhh', name: 'Shhhhh', day: 'Dec 28', w: 1800, h: 1720, alt: 'RuckUs update. Shhhhh. Voice lines are extremely rare now: only a winner can talk, one win out of four, and then nobody for ten minutes. Getting hit and falling keep their normal sounds. Lefty and Ella both, in all 18 games. Better voices are being planned.' },
  { id: '2026-12-28-ella', name: 'New character: Ella', day: 'Dec 28', w: 1800, h: 2720, alt: 'RuckUs update. New character: Ella. In prison for breaking, entering and vacuuming, 212 houses. Cinnamon bun hair with a wooden spoon and a nail file, pearls made of soap, the guards’ keys as earrings, dish gloves and a ball and chain for a handbag. She could leave any time but likes the kitchen. She talks, sort of: 21 noises and no real words. Her own walk and wave, no advantage, works in all 18 games, and the old eight are still here.' },
  { id: '2026-12-28-turn-it-up', name: 'Turn the sound up', day: 'Dec 28', w: 1800, h: 2880, alt: 'RuckUs update. Turn the sound up. 58 new sounds: springs, clangs, steam, sneezes, tickets, a rusty horn and a crowd on the shelves, in all 18 games. When everybody presses at once the important sound gets the room, and never more than 8 play together. A win comes one after the other: silence, fanfare, you, then the crowd. Lefty has a voice, and only Lefty. Phones click when you press. The Mix button has music, effects, crowd and a quieter mix. Nobody has listened to it yet, so your turn: too loud? Say so.' },
  { id: '2026-12-28-locked-in', name: 'Nobody moves until GO', day: 'Dec 28', w: 1800, h: 2500, alt: 'RuckUs update. Nobody moves until GO. While the map loads and the numbers count, everybody is locked in place. Two big buttons on your phone, jump and emote, show you which one you are, and they make no sound until the game starts. All 18 games do it, and again for every new round with a new map. On a computer: space and E. The countdown is a tiny bit slower so you can find yourself.' },
  { id: '2026-12-28-every-phone', name: 'Fits every phone now', day: 'Dec 28', w: 1800, h: 3000, alt: 'RuckUs update. Fits every phone now. The page can no longer get stuck zoomed in. Joining works sideways too. Dropping pies is one thumb to aim and one button. The ready screen only shows what your thumbs do and one big button. Tested on 19 shapes of pretend phone, all 18 games played to the end. Your turn: try a real one.' },
  { id: '2026-12-28-main-screen', name: 'New main screen', day: 'Dec 28', w: 1800, h: 2260, alt: 'RuckUs update. New main screen: smooth and clear instead of big fuzzy blocks. Everybody stands next to the menu with their name on top. Bigger words on the buttons, a quiet dark background, sharp game pictures, and the patch notes button moved up. The games look exactly the same.' },
  { id: '2026-12-27', name: '8 new games, pick a game', day: 'Dec 27', w: 1800, h: 3580, alt: 'RuckUs update. 8 new games, 18 now: Fragile, Free Hugs, Off the Menu, Cereal Killer, Claw Enforcement, Sick Leave, Some Assembly Required, Loaded Question. Two ways to play: the full shift, or pick a game. A demo, three rules and optional practice before every game. The back button and score boxes are out of the way and dark games are brighter.' },
  { id: '2026-12-25', name: 'Finders Keepers, easier controls', day: 'Dec 25', w: 1800, h: 3000, alt: 'RuckUs update. New game: Finders Keepers. Tilting only in easy games, thumbs in busy ones. Simpler Public Enemy, Property Damage, Trust Issues and Unqualified Champions. Main Character is gone. Faster starts, and you keep your points if your phone dies.' },
];
const INKS = ['#000', '#7f7f7f', '#880015', '#ed1c24', '#ff7f27', '#fff200', '#22b14c', '#00a2e8', '#3f48cc', '#a349a4', '#fff', '#c3c3c3', '#b97a57', '#ffaec9', '#ffc90e', '#efe4b0', '#b5e61d', '#99d9ea'];
const when = (t, o) => new Intl.DateTimeFormat('en-US', o).format(new Date(t)), DAY = { month: 'short', day: 'numeric' }, EXACT = { weekday: 'short', ...DAY, hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short' };
const row = p => { const d = el('div', 'push'); d.append(el('b', '', p.what), el('span', '', `from ${p.who}`), el('time', '', when(p.at, EXACT))); d.lastChild.dateTime = p.at; return d; };
const NEW = 'Newest', OLD = 'Older updates', ALL = 'Every patch', SHEET = 'sheet', TABS = [NEW, OLD, ALL];
const $ = id => document.getElementById(id);
export class Notes {
  constructor(S) {
    this.S = S; this.r = $('notepad'); $('news').onclick = () => { S.A.start(); this.open(); };
    addEventListener('keydown', e => {
      if (e.key === 'Escape') { if (e.repeat || !this.open_ && !S.go) return; e.preventDefault(); if (this.open_) this.close(); else this.open(); return; }
      if (!this.open_) return; const d = { ArrowDown: 1, s: 1, PageDown: 4, ' ': 4, ArrowUp: -1, w: -1, PageUp: -4 }[e.key], t = { ArrowRight: 1, d: 1, ArrowLeft: -1, a: -1 }[e.key];
      if (e.key === ' ' && e.target.tagName === 'BUTTON') return;
      if (d && this.at === OLD && Math.abs(d) === 1) { e.preventDefault(); const c = [...this.old.querySelectorAll('button')], k = c.indexOf(document.activeElement); c[Math.min(c.length - 1, Math.max(0, k + d))]?.focus(); }
      else if (d) { e.preventDefault(); this.page.scrollBy({ top: d * this.page.clientHeight * .2, behavior: e.repeat ? 'auto' : 'smooth' }); }
      else if (t && !e.repeat) { const k = TABS.indexOf(this.at === SHEET ? OLD : this.at) + t; if (TABS[k]) this.go(TABS[k]); }
    });
  }
  // built the first time somebody looks, so nobody waits for pictures they did not ask for
  async build() {
    const win = el('div', 'win'), bar = el('div', 'bar'), x = el('button', 'x', '×'), tabs = el('div', 'tabs'), inks = el('div', 'inks'), foot = el('div', 'foot'); this.name = el('b'); x.setAttribute('aria-label', 'Close'); x.onclick = () => this.close(); bar.append(this.name, x);
    this.tabs = TABS.map(k => { const b = el('button', '', k); b.onclick = () => this.go(k); tabs.append(b); return b; }); this.page = el('div', 'page'); this.page.tabIndex = -1; this.pic = el('img', 'sheet'); this.pic.draggable = false; this.from = el('div', 'from'); this.old = el('div', 'old'); this.log = el('div', 'log', 'Could not load the list. Try again later.'); this.page.append(this.pic, this.old, this.log);
    for (const c of INKS) { const i = el('i'); i.style.background = c; inks.append(i); } foot.append(inks, el('span', '', 'Scroll for more. Esc to close.')); win.append(bar, tabs, this.from, this.page, foot); this.r.append(win); this.r.onclick = e => { if (e.target === this.r) this.close(); }; this.list();
    try { const r = await fetch('data/pushes.json', { cache: 'no-cache' }); if (!r.ok) return; const { pushes, sheets } = await r.json(); this.of = NOTES.map(n => (sheets[n.id] || []).map(id => pushes.find(p => p.id === id)).filter(Boolean)); this.log.replaceChildren(el('h2', '', 'Every push to main'), ...pushes.map(row)); this.list(); if (this.at === NEW || this.at === SHEET) this.sheet(this.i); } catch { /* the sheets are still there without the names */ }
  }
  /** Every sheet but the newest: a picture, its name, who it is from and when. */
  list() {
    this.old.replaceChildren(...NOTES.slice(1).map((n, k) => {
      const i = k + 1, p = this.of?.[i].at(-1), b = el('button', 'card'), th = el('span', 'th'), im = el('img'), m = el('span', 'm'); im.loading = 'lazy'; im.alt = ''; im.width = n.w; im.height = n.h; im.src = `img/notes/${n.id}.webp`; th.append(im);
      m.append(el('b', '', n.name), el('span', '', p ? `from ${p.who}, ${when(p.at, { weekday: 'short', ...DAY, hour: 'numeric', minute: '2-digit' })}` : n.day)); b.append(th, m); b.onclick = () => this.go(SHEET, i); return b;
    }));
  }
  sheet(i) { const n = NOTES[i]; this.i = i; this.from.replaceChildren(...(this.of?.[i] || []).map(row)); this.name.textContent = `${n.name.toLowerCase()}.bmp`; this.pic.width = n.w; this.pic.height = n.h; this.pic.alt = n.alt; this.pic.src = `img/notes/${n.id}.webp`; }
  /** at: the newest sheet, the list of older ones, one of those (its tab stays down, and pressing it goes back to the list), or every push. */
  go(at, i = 0) {
    const back = at === OLD && this.at === SHEET; if (this.at && at !== this.at) this.S.A.play('select'); if (this.at === OLD) this.kept = this.page.scrollTop; this.at = at; const pic = at === NEW || at === SHEET;
    this.pic.hidden = !pic; this.old.hidden = at !== OLD; this.log.hidden = at !== ALL; if (pic) this.sheet(i); else { this.from.replaceChildren(); this.name.textContent = at === OLD ? 'older updates' : 'every patch.txt'; }
    this.tabs.forEach((b, k) => { const on = TABS[k] === (at === SHEET ? OLD : at); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); if (TABS[k] === OLD) b.textContent = at === SHEET ? '‹ Older updates' : OLD; });
    this.page.scrollTop = back ? this.kept || 0 : 0; if (back) this.old.children[this.i - 1]?.focus({ preventScroll: true }); else this.page.focus({ preventScroll: true });
  }
  open() { if (this.open_ || !this.S.go) return; if (!this.page) this.build(); this.open_ = true; this.at = ''; this.r.hidden = false; $('title').inert = true; this.S.A.play('select'); this.go(NEW); }
  close() { if (!this.open_) return; this.open_ = false; this.r.hidden = true; $('title').inert = false; }
}
