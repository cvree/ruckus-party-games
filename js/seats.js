// Who is sitting where: dropping out, coming back, turning up late, and when the robots are allowed in.
// A seat belongs to a person, not to a connection. Losing the phone costs nothing: the name, the character and the points wait.
import { el, img } from './ui.js';
import { CAST, TWINS } from './core/meta.js';
import { MAX } from './core/room.js';
import { clamp } from './core/sdf.js';
import { savedNight, saveNight, carryText } from './core/night.js';
/** Easy and medium, and no two bots alike inside a level (owner, 2026-12-28). Every game reads p.skill, from 0 to 1. */
export const LEVELS = ['Easy', 'Medium'], skill = lv => .1 + lv * .4 + Math.random() * .2;
const $ = id => document.getElementById(id), names = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`;
export class Seats {
  constructor(S) {
    this.S = S; this.saved = savedNight(); const lv = []; while (lv.length < MAX) { const a = Math.random() < .5 ? 1 : 0; lv.push(a, 1 - a); } // one of each in every pair
    this.bots = { n: [2, 0], lv, order: [CAST, TWINS].flatMap(l => [...l].sort(() => Math.random() - .5)) }; const b = this.saved?.bots; if (Array.isArray(b?.n) && Array.isArray(b.lv)) { this.bots.n = [0, 1].map(i => clamp(b.n[i] | 0, 0, MAX - 1)); this.bots.lv = lv.map((v, i) => b.lv[i] ? 1 : 0); }
  }
  // ---------------------------------------------------------------- the bots
  /** How many bots play with this many people: 2 with one person, none with more, until somebody says otherwise. Alone there is always one. n[0] is alone, n[1] with friends. */
  range(people) { return [people < 2 ? 1 : 0, Math.max(0, MAX - people)]; }
  want(people) { const [a, b] = this.range(people); return clamp(this.bots.n[people > 1 ? 1 : 0], a, b); }
  /** Who they will be: [[character, level], ...]. */
  crew(people) { const t = new Set(this.people.map(p => p.heroId)); return this.bots.order.filter(h => !t.has(h)).slice(0, this.want(people)).map((h, i) => [h, this.bots.lv[i]]); }
  /** One more or one less, from the TV or any phone. False if that is not possible. */
  more(d) { const n = this.S.humans.length, was = this.want(n), [a, b] = this.range(n), now = clamp(was + Math.sign(d), a, b); if (now === was) return false; this.bots.n[n > 1 ? 1 : 0] = now; return true; }
  level(i) { if (!(i in this.crew(this.S.humans.length))) return false; this.bots.lv[i] ^= 1; return true; }
  get people() { return this.S.everyone.filter(p => !p.bot); }
  get here() { return this.people.filter(p => !p.away); }
  // ---------------------------------------------------------------- one person at a time
  lost(p, out) { // the connection went quiet, or they pressed "Step out"
    if (p.away) { p.out ||= !!out; return; } p.away = true; p.out = !!out; p.awayT = 0; p.told = p.left = false; p.axis.x = p.axis.y = p.to[0] = p.to[1] = 0; p.btn = false; p.ask = null; p.pu = null; this.S.dirty = true; if (out) this.tell(p);
  }
  tell(p) { p.told = true; p.hero.feel('asleep', 999); this.S.ui.note(p, p.out ? `${p.name} stepped out` : `${p.name} dropped out`, 'Seat and points saved'); this.S.A.play('glitch'); this.mark(p); }
  back(p) {
    const { S } = this, told = p.told; p.away = p.out = p.told = false; p.awayT = 0; S.dirty = true; p.hero.feel('joy', 1.5); this.mark(p); if (told) { S.ui.note(p, `${p.name} is back`, S.bench.includes(p) ? 'In from the next game' : 'Same seat, same points'); S.A.play('latch'); }
    if (S.phase === 'game' && (S.bench.includes(p) || p.left)) S.screen(p, { k: 'look', msg: 'Welcome back', sub: 'Your points are safe. You are in from the next game.' }); p.left = false; if (S.paused) { S.paused = false; this.card(0); }
  }
  /** Somebody we do not know, in the middle of a party. */
  late(d, name) {
    const { S } = this, gone = this.people.filter(p => p.away); let p = gone.find(p => p.heroId === d.claim) || gone.find(p => p.name.toLowerCase() === name.toLowerCase()); if (p) { p.tok = d.tok; return p; } // the same person on another phone, or a phone that forgot
    const b = S.players.find(q => q.bot && q.heroId === d.hero) || S.players.find(q => q.bot); if (b) { b.bot = false; b.tok = d.tok; b.name = name; b.hero.setName(name); if (S.ui.tags.has(b)) { S.ui.untag(b); S.ui.tag(b); } b.chip && (b.chip.children[1].textContent = name); S.val_(`${name} has taken over from a robot. The robot has been melted down.`); return b; }
    if (this.people.length >= MAX) { const old = gone.filter(p => p.awayT > 60 || S.bench.includes(p)).sort((a, b) => b.awayT - a.awayT)[0]; if (old && S.bench.includes(old)) S.drop(old); } p = S.add({ name, hero: d.hero, tok: d.tok, late: true }); if (!p) return null; S.screen(p, { k: 'look', msg: 'You’re in!', sub: 'From the next game. Watch how the others die.' }); S.ui.note(p, `${name} just turned up`, S.choosing ? 'Ready to play' : 'In from the next game'); S.arrive(); return p;
  }
  gone() { return this.people.filter(p => p.away && this.S.phase !== 'title').map(p => [p.heroId, p.name]); }
  mark(p) { p.chip?.classList.toggle('away', !!p.away); this.S.ui.tags.get(p)?.classList.toggle('away', !!p.away); }
  tick(raw) {
    const { S } = this; if (S.phase === 'title') return; if (S.choosing) S.offer(); let n = 0, asleep = 0; for (const p of this.people) { n++; if (!p.away) continue; asleep++; p.awayT += raw; if (!p.told && p.awayT > 2) this.tell(p); if (!p.left && p.awayT > 6 && S.players.includes(p)) { p.left = true; S.game?.gone?.(p); } if (p.told) this.mark(p); }
    if (n && asleep === n && !this.holding && this.people.every(p => p.awayT > 3)) { S.paused = true; this.card(2, 'Everybody walked out', 'The game has stopped. It carries on the moment one of you is back.', [['Start again', () => location.reload()]]); }
  }
  // ---------------------------------------------------------------- between games
  /** Empty seats go to the bench, everyone who is here gets a place. Then as many bots as the lobby asked for. */
  async settle() {
    const { S } = this, had = S.players.some(p => p.bot); let was = S.players.filter(p => !p.bot).length; for (const p of this.people.filter(p => p.away && !p.told)) this.tell(p);
    if (this.here.length < 2 && this.people.some(p => p.away && !p.out && !p.waited)) { const w = this.people.filter(p => p.away && !p.out); await this.wait(w); for (const p of w) p.waited = true; }
    while (!this.here.length && this.people.length) await this.wait(this.people); // nobody at all: the TV waits, however long it takes
    const here = this.here.sort((a, b) => a.no - b.no), fresh = here.filter(p => !p.sat), solo = here.length === 1, want = this.want(here.length); for (const p of S.players.filter(p => p.bot).slice(want)) S.drop(p);
    S.bench = this.people.filter(p => p.away); S.players = [...here, ...S.players.filter(p => p.bot)]; for (const p of S.bench) { p.hero.root.visible = false; S.ui.untag(p); } this.fill(want); for (const p of here) { p.sat = true; p.waited = false; p.hero.setName(p.name); } S.ui.clearChips(); S.dirty = true;
    if (!was || !here.length) return; if (had && !want) { S.ui.slam('BOTS OUT', `${here.length} real people. That is a staff`, { t: 1.8, size: 'hi', c: '#8fb3a6' }); S.A.play('whistle'); await S.line('Real people. The bots may go in the skip.'); } else if (!had && want && solo && S.played) await S.line(`Only ${here[0].name} left. Agency bots are filling in.`); else if (fresh.length && S.played) { S.A.play('cheer'); await S.line(`Welcome, ${names(fresh.map(p => p.name))}. We saved you a mop.`); }
  }
  fill(want) {
    const { S } = this, n = () => S.players.filter(p => p.bot).length, one = () => { const i = n(), p = S.add({ bot: true, hero: this.bots.order.find(h => !S.everyone.some(q => q.heroId === h)) }); if (p) p.skill = skill(this.bots.lv[i]); return p; };
    while (n() < want && one()); if (S.players.length < 2) { const b = S.bench; S.bench = []; one(); S.bench = b; } // every character belongs to somebody who dropped out: borrow one
  }
  /** One person left, somebody missing: give them a moment before the robots move in. */
  async wait(w) {
    const { S } = this, n = names(w.map(p => p.name)); let go = 0; this.holding = 1; const end = S.now + 20, enough = () => go || this.here.length > 1 || this.here.length && S.now >= end; const skip = () => { go = 1; }; this.card(2, `Waiting for ${n}`, 'Scan the code or open the link again. Your seat is saved.', this.here.length ? [['Play on without them', skip]] : []); for (const p of this.here) { p.ask = skip; S.screen(p, { k: 'choose', q: `Waiting for ${n}`, opts: [{ id: 'go', t: 'Play on without them', c: '#e3a81b' }] }); } await S.until(enough); for (const p of this.here) p.ask = null; this.holding = 0; this.card(0); S.look();
  }
  scored() { const { S } = this; return [...S.players, ...S.bench.filter(p => p.score > 0)]; }
  all() { const { S } = this; S.players = this.scored(); S.bench = S.bench.filter(p => !S.players.includes(p)); }
  home() { const { S } = this; S.players = this.people.filter(p => !p.away); for (const p of S.bench) if (p.away) { p.hero.root.visible = false; p.chip?.remove(); } S.bench = []; for (const p of S.players) p.sat = true; for (const k in S.heroes) if (k !== 'val' && !S.players.some(p => p.heroId === k)) S.heroes[k].root.visible = false; const b = $('carry'); b.hidden = !this.saved; if (this.saved) b.textContent = carryText(this.saved); }
  // ---------------------------------------------------------------- the phone on the TV can drop out too
  /** set 'pick': there is no list, only points. */
  save(set, i = 0) { saveNight(set && { ...(set === 'pick' ? { pick: 1, set: [] } : { set }), i, bots: { n: this.bots.n, lv: this.bots.lv }, ps: this.people.map(p => ({ name: p.name, hero: p.heroId, tok: p.tok, local: p.local, score: p.score, stats: p.stats })) }); }
  restore() {
    const { S } = this; for (const o of this.saved.ps) { let p = S.players.find(q => o.local ? q.local : q.tok && q.tok === o.tok); if (!p && o.local && S.local) p = S.local; if (!p) { if (!o.tok || !(p = S.add({ name: o.name, hero: o.hero, tok: o.tok, late: true }))) continue; Object.assign(p, { away: true, told: true, awayT: 9 }); } p.score = +o.score || 0; p.sat = true; for (const k in p.stats) p.stats[k] = +o.stats?.[k] || 0; }
  }
  /** The way back in, on the TV. 0 hides it, 1 sits beside the scores, 2 takes over the screen. */
  card(k, title = '', sub = '', acts = []) {
    const { S } = this; $('back')?.remove(); if (!k || k === 1 && !S.net) return; const d = el('div', 'k' + k), gone = this.people.filter(p => p.away); d.id = 'back'; const q = el('div', 'qr'); q.innerHTML = $('qr')?.innerHTML || ''; const m = el('div', 'tx'); if (k === 1) title = gone.length ? 'Dropped out?' : 'Late? Join now'; if (k === 2 && gone.length) { const f = el('div', 'fc'); f.append(...gone.map(p => img(p.heroId, 'sad'))); m.append(f); } m.append(el('h1', 'out', title)); if (k === 1) sub = gone.length ? `${names(gone.map(p => p.name))}: scan, and you are back in your seat` : ''; if (sub) m.append(el('p', '', sub)); if (S.net?.code) m.append(el('strong', '', S.net.code)); for (const [t, f] of acts) { const b = el('button', 'btn', t); b.onclick = f; m.append(b); } d.append(m); if (q.innerHTML) d.append(q); $('hud').append(d);
  }
}
