// Two screens that sit over the game: the wall of games to pick from, and the short demo every game shows before it starts.
// Phones have the same two (s_games and s_brief in js/phone.js), so nobody has to touch the TV.
import { el, img } from './ui.js';
import { GAMES } from './show.js';
import { GUIDE, KINDS, ORDER, padPic } from './guide.js';
import { Tape, rules, does } from './tape.js';
const $ = id => document.getElementById(id), btn = (t, c, f, cls = '') => { const b = el('button', 'btn ' + cls, t); b.style.setProperty('--b', c); b.onclick = f; return b; };
export class Picker {
  constructor(S) { this.S = S; this.on = false; this.tape = new Tape(n => this.list?.mark(n)); this.at = ORDER[0]; }
  // ---------------------------------------------------------------- the wall
  open() {
    this.on = true; const p = this.p = $('picker'); this.key = ''; const top = el('div', 'ptop'), who = this.who = el('div', 'stand'), row = el('div', 'pbody'), big = this.big = el('div', 'now'), wall = this.wall = el('div', 'wall');
    this.out = btn('Back', '#d9cdae', () => this.S.done(), 'sq'); this.code = el('div', 'pcode'); top.append(el('h1', 'out', 'Pick a game'), who, this.code, this.out);
    for (const id of ORDER) { const G = GUIDE[id], b = el('button', 'tile'); b.dataset.g = id; b.style.setProperty('--k', KINDS[G.kind][1]); const i = el('img'); i.src = `img/g-${id}.webp`; i.alt = ''; b.append(i, el('b', '', G.name)); if (GAMES[id].info.fresh) b.append(el('i', '', 'New')); b.onclick = () => id === this.at && !this.S.touch ? this.S.choose_(id) : this.S.peek(id); wall.append(b); }
    const lucky = el('button', 'tile lucky'); lucky.append(el('b', '', 'Surprise me')); lucky.onclick = () => this.S.lucky(); wall.append(lucky); const key = el('div', 'kinds'); for (const [t, c] of Object.values(KINDS)) { const s = el('span', '', t); s.style.setProperty('--k', c); key.append(s); } wall.append(key);
    row.append(big, wall); p.replaceChildren(top, row); p.hidden = false; this.show(this.at); this.draw(); this.t = setInterval(() => this.draw(), 500);
  }
  close() { this.on = false; clearInterval(this.t); this.tape.stop(); this.list = null; if (this.p) { this.p.hidden = true; this.p.replaceChildren(); } }
  /** Put one game on the big television. */
  show(id, by) {
    if (!this.on) return; this.at = id; const G = GUIDE[id], n = el('div', 'nm'), c = el('div', 'ctl'); n.append(el('h2', '', G.name), this.by = el('span', 'by', by && by !== this.S.local ? `${by.name} is looking at this` : '')); this.list = rules(id); c.innerHTML = padPic(id); c.append(does(id)); this.why = el('p', 'why'); this.go = btn('Play this', '#e3a81b', () => this.S.choose_(this.at), 'go');
    const f = el('div', 'pfoot'); f.append(this.go, this.why); this.big.replaceChildren(this.tape.e, n, this.list, c, f); this.tape.play(id); this.list.mark(0); for (const t of this.wall.children) t.classList.toggle('on', t.dataset.g === id); this.key = ''; this.draw();
  }
  /** Picked: the lamps run round its frame, one for each relay in the sound. */
  lit(id) { const t = [...this.wall.children].find(t => t.dataset.g === id); this.big.classList.add('lit'); t?.classList.add('lit'); }
  /** Not this one. It says why underneath, and shakes its head. */
  no() { this.go.classList.remove('nope'); void this.go.offsetWidth; this.go.classList.add('nope'); }
  draw() {
    if (!this.on) return; const { S } = this, ps = S.seats.scored(), any = ps.some(p => p.score), key = JSON.stringify([S.kit, this.at, ps.map(p => [p.no, p.score, p.name, p.away]), S.net?.code]); if (key === this.key) return; this.key = key;
    for (const t of this.wall.children) if (t.dataset.g) { const w = S.why(t.dataset.g); t.classList.toggle('lock', !!w); } const w = S.why(this.at), k = S.kit; this.why.textContent = w || GAMES[this.at].info.with?.(k) || ''; this.go.setAttribute('aria-disabled', !!w); this.go.classList.toggle('no', !!w);
    const top = Math.max(1, ...ps.map(p => p.score)); this.who.replaceChildren(...ps.filter(p => !p.bot || p.score).sort((a, b) => b.score - a.score).map(p => { const d = el('div', 'st' + (p.score === top ? ' top' : '')); d.style.setProperty('--c', p.color); d.append(img(p.heroId), el('span', '', p.name), el('b', '', p.score)); return d; }));
    this.out.textContent = any ? 'Finish the night' : 'Back'; this.out.style.setProperty('--b', any ? '#c22a1a' : '#d9cdae'); this.out.style.setProperty('--f', any ? '#fff' : '#14110d'); this.code.replaceChildren(...(S.net?.code ? [el('span', '', 'Join with'), el('strong', '', S.net.code)] : []));
  }
  /** Arrow keys walk the wall. */
  key_(k) { if (!this.on) return false; const l = [...this.wall.querySelectorAll('.tile')], i = Math.max(0, l.findIndex(t => t.classList.contains('on'))), cols = getComputedStyle(this.wall).gridTemplateColumns.split(' ').length, d = { l: -1, r: 1, u: -cols, d: cols }[k]; if (k === 'b') { this.S.choose_(this.at); return true; } if (!d) return false; const n = Math.min(ORDER.length - 1, Math.max(0, i + d)); if (n !== i) this.S.peek(ORDER[n]); return true; }
  // ---------------------------------------------------------------- the demo before a game
  /** tag: a word above the name, such as "Shift 2 of 8". back: there is a list to go back to. */
  brief(id, { tag, back, again }) {
    const { S } = this, G = GUIDE[id], b = $('brief'), side = el('div', 'side'), c = el('div', 'ctl'), T = this.demo = new Tape(n => list.mark(n)), list = rules(id); c.innerHTML = padPic(id); c.append(does(id)); this.ticks = el('div', 'ticks'); this.bar = el('i'); const bar = el('div', 'fuse'); bar.append(this.bar); this.say = el('span', 'say');
    const acts = el('div', 'acts'); this.ok = btn(S.local ? 'I’m ready' : 'Start now', '#e3a81b', () => S.local ? S.ready(S.local) : S.verdict?.('go'), 'go'); acts.append(this.ok, btn(again ? 'Practice again' : 'Practice first', '#8fb3a6', () => S.verdict?.('practice'))); if (back) acts.append(btn('Other game', '#d9cdae', () => S.verdict?.('back'), 'sq'));
    const h = el('h1', 'out', G.name); h.style.color = KINDS[G.kind][1]; side.append(el('span', 'tag2', tag), h, list, c); const foot = el('div', 'bfoot'); foot.append(acts, this.ticks, this.say); const left = el('div', 'left'); left.append(T.e); b.replaceChildren(left, side, foot, bar); b.hidden = false; T.play(id); list.mark(0); this.tick('', -1);
  }
  /** Who is ready, and how much of the fuse is left (0 to 1). */
  tick(ready, k, sec) {
    if (!this.bar) return; const { S } = this, H = S.voters, key = H.map(p => [p.no, S.set_?.has(p)]).join(); this.bar.style.transform = `scaleX(${Math.max(0, k)})`; this.say.textContent = k < 0 ? '' : `Starts in ${Math.max(0, Math.ceil(sec))}`; if (key === this.tk) return; this.tk = key;
    this.ticks.replaceChildren(...(H.length > 1 ? H.map(p => { const d = el('div', S.set_?.has(p) ? 'yes' : ''); d.style.setProperty('--c', p.color); d.append(img(p.heroId, S.set_?.has(p) ? 'joy' : ''), el('span', '', p.name)); return d; }) : [])); if (S.local && S.set_?.has(S.local)) { this.ok.textContent = 'Ready!'; this.ok.classList.add('on'); }
  }
  unbrief() { this.demo?.stop(); this.demo = this.bar = null; this.tk = ''; const b = $('brief'); b.hidden = true; b.replaceChildren(); }
}
