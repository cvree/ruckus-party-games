// Who gets to be heard. Every sound on the TV asks here first: core/audio.js makes them, this decides which, how loud, from where and whether.
// It never changes the game: it has its own random numbers, its own list of plans, and nothing waits for it.
import { MIX, FAMILY, VOICE, TALK, BITS, MADE, URGENT, OUTCOME, OWN, DETAIL } from './cues.js';
import { PACK } from './pack.js';
import { VOICES } from './voices.js';
const db = v => 10 ** (v / 20), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const LEVEL = -15; // every take is evened out to this before its family's loudness
const lift = take => Math.min(2.4, db(LEVEL - PACK[take][2])); // the quietest takes are not dragged all the way up, their hiss would come too

export class Director {
  constructor(A) { this.A = A; this.seed(1 + Math.random() * 1e9 | 0); this.clear(); this.calm = false; this.said = -1e9; this.log = null; this.where = () => 0; this.react = () => {}; }
  /** Start again with nothing playing, nothing planned and nothing remembered. */
  clear() { this.voices = []; this.plans = []; this.last = {}; this.bags = {}; this.crowdEnd = this.crowdNext = -9; this.won = -99; this.talk = -9; this.held = -9; this.pumped = { to: 1, end: -9 }; this.down = 0; this.next = null; this.stats = { played: 0, merged: 0, full: 0, stolen: 0, rested: 0, late: 0, most: 0, plans: 0 }; }
  seed(n) { let a = n >>> 0; this.rnd = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  range([a, b]) { return a + this.rnd() * (b - a); }
  note(what, n, why = '') { this.stats[what]++; if (this.log) { this.log.push([+this.A.t.toFixed(3), what, n, why]); if (this.log.length > 4000) this.log.splice(0, 1000); } }

  // ---------------------------------------------------------------- plans
  /** Something that should be heard in s seconds of real time, unless its moment has passed by then. tag: so it can be called off. */
  later(s, f, tag = '') { if (this.plans.length > 40) return; this.plans.push({ at: this.A.t + s, f, tag }); this.stats.plans = Math.max(this.stats.plans, this.plans.length); }
  cancel(tag) { this.plans = this.plans.filter(q => q.tag !== tag); }
  /** The scene is over: nothing planned for it is heard in the next one. */
  cut() { this.plans.length = 0; this.held = -9; }
  /** Every frame. */
  tick() {
    const t = this.A.t; if (this.plans.length) { const due = this.plans.filter(q => q.at <= t); if (due.length) { this.plans = this.plans.filter(q => q.at > t); for (const q of due.sort((a, b) => a.at - b.at)) if (t - q.at > MIX.late) this.note('late', q.tag || 'plan'); else q.f(); } }
    if (this.voices.length) this.voices = this.voices.filter(v => { if (v.off > t) return true; if (this.A.at === undefined) v.g.disconnect(); return false; }); // a recording to a file is only played after everything is connected
  }

  // ---------------------------------------------------------------- places in line
  front(t = this.A.t) { return this.voices.filter(v => !v.gone && v.end > t); }
  drop(v) { const t = this.A.t; v.gone = true; v.g.gain.cancelScheduledValues(t); v.g.gain.setValueAtTime(v.v, t); v.g.gain.linearRampToValueAtTime(0, t + MIX.steal); v.off = Math.min(v.off, t + MIX.steal + .05); }
  /** A channel of its own for one sound, or null when there is no room for it. n: name, p: how urgent, len: seconds in front, tail: seconds until it is silent. */
  voice(n, p, len, tail, { at, v = 1, out } = {}) {
    const A = this.A; if (!A.x) return null; const t = A.t, F = this.front(t), room = p >= URGENT ? MIX.voices : MIX.voices - MIX.keep;
    if (F.length >= room) { // somebody has to go: the least urgent, and of those the oldest
      const w = F.sort((a, b) => a.p - b.p || a.t - b.t)[0]; if (w.p > p || w.p === p && t - w.t < .2 && p < URGENT) { this.note('full', n); return null; } this.drop(w); this.note('stolen', w.n, n); }
    const x = A.x, g = x.createGain(); g.gain.value = v; let o = g; const pan = at === undefined ? 0 : clamp(typeof at === 'number' ? at : this.where(at), -1, 1) * .38; if (Math.abs(pan) > .02 && x.createStereoPanner) { o = x.createStereoPanner(); o.pan.value = pan; g.connect(o); }
    o.connect(out || (p <= DETAIL ? A.fine : A.sfx)); const q = { n, p, t, g, v, end: t + len, off: t + tail + .3 }; this.voices.push(q); this.stats.most = Math.max(this.stats.most, this.front(t).length); if (p >= OUTCOME && p < URGENT) A.hush(.55, len); return q;
  }
  rested(n, gap) { const t = this.A.t, l = this.last[n] ?? -99; if (t >= l && t - l < gap) { this.note('merged', n); return false; } this.last[n] = t; return true; }

  // ---------------------------------------------------------------- which take
  /** A shuffled bag: every ordinary take comes round before any repeats, the odd ones only in every other bag, and never the same one twice running. */
  take(n, F = FAMILY[n]) {
    const b = this.bags[n] ||= { l: [], k: 0, was: 0 }; if (!b.l.length) { const l = []; for (let i = 1; i <= F.n; i++) if (!F.odd?.includes(i) || b.k % 2) l.push(i); b.k++; for (let i = l.length - 1; i > 0; i--) { const j = this.rnd() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } if (l[0] === b.was && l.length > 1) l.push(l.shift()); b.l = l; } return b.was = b.l.shift();
  }
  has(n) { return !!(FAMILY[n] && this.A.pk); }
  /** One recorded take. k: speed, take: exactly this one, from and d: only this piece of it, in seconds, v: dB more or less, at: where in the room it happens. */
  cue(n, { k = 1, take, from = 0, d = 0, v = 0, at, p } = {}) {
    const F = FAMILY[n], A = this.A; if (!this.has(n) || !this.rested(n, F.gap || .1)) return false; const i = take || this.take(n), name = `${F.of || n}_0${i}`, [s, len] = PACK[name], r = clamp(k, .6, 1.6) * (1 + (this.rnd() * 2 - 1) * (F.j || 0)), L = Math.min(d || 9, len - from) / r;
    const V = db(F.v + (F.take?.[i] || 0) + v) * lift(name) * (this.calm && F.p <= DETAIL ? MIX.calm.detail : 1), q = this.voice(n, p ?? F.p, Math.min(L, F.crowd ? 1.4 : .9), L, { at, v: V, out: F.crowd ? A.crowd : undefined }); if (!q) { this.last[n] = -99; return false; }
    A.clip(A.pk, s + from, L * r, r, q.g, d && d < len ? .12 : .008); this.note('played', name); return L;
  }
  /** A short piece of a take: a switch, a relay, a bolt. */
  bit(n, { k = 1, at, v = 0, p = DETAIL } = {}) {
    const A = this.A, B = BITS[n]; if (!B || !A.pk || !this.rested(n, .065)) return false; const [take, a, d, w] = B[this.rnd() * B.length | 0], r = clamp(k, .5, 2) * (1 + (this.rnd() - .5) * .06), q = this.voice(n, p, .05, d / r, { at, v: db(w + v) * Math.min(4, db(LEVEL - PACK[take][2])) }); if (!q) return false; A.clip(A.pk, PACK[take][0] + a, d, r, q.g, .006); this.note('played', n); return d / r;
  }
  /** A character's own voice, for the ones who have one. Almost always says no (TALK in cues.js), so whoever calls it needs another sound to fall back on. */
  say(who, what, o = {}) {
    const V = VOICE[who]?.[what], A = this.A; if (!V || !A.x || !(V.own ? A.vk : A.pk) || !TALK.only.includes(what) || A.t >= this.said && A.t - this.said < TALK.gap || this.rnd() >= TALK.odds || !this.rested(who + what, V.gap)) return false; const name = `${V.of}_0${V.n ? this.take(V.of, V) : 1}`, [s, len, loud] = (V.own ? VOICES : PACK)[name], q = this.voice(name, o.p ?? V.p ?? OUTCOME, len * .8, len, { at: o.at, v: db(V.v) * Math.min(2.4, db(LEVEL - loud)) });
    if (!q) return false; this.said = A.t; A.clip(V.own ? A.vk : A.pk, s, len, 1, q.g, .01); this.note('played', name); return len;
  }

  // ---------------------------------------------------------------- the shelves
  /** The little things on the shelves react. One reaction at a time, with rests between them; only a win may talk over another. big: the whole take. */
  crowd(n, { win, big = win, take, d, at, wait = 0 } = {}) {
    if (wait) { this.later(wait, () => this.crowd(n, { win, big, take, d, at }), 'crowd'); return true; } const t = this.A.t, k = this.calm ? MIX.calm.every : 1; if (!this.has(n)) return false;
    if (win) { if (t - this.won < 2.5) { this.note('merged', n, 'one win'); return false; } this.won = t; this.cancel('crowd'); for (const v of this.voices) if (v.crowd && !v.gone) this.drop(v); }
    else if (t < this.crowdEnd || t < this.crowdNext || this.calm && !big || t < this.talk && !big) { this.note('rested', n); return false; }
    const L = this.cue(n, { take, d: d || (big ? 0 : n === 'cheer' ? 1 : 0), v: big ? 0 : -3, at, p: win ? OUTCOME : OWN }); if (!L) return false; this.voices.at(-1).crowd = 1; this.crowdEnd = t + L; this.crowdNext = t + L * .5 + this.range(MIX.every[big ? 'big' : 'small']) * k; this.react(n, L); return L;
  }
  /** The room holds its breath: the murmur stops and the music goes behind a door. */
  breath(s = .5) { this.held = Math.max(this.held, this.A.t + s); this.react('hold', s); }

  // ---------------------------------------------------------------- accidents nobody asked for
  /** Counts quiet seconds. True when it is time for something to fall over. quiet: nothing is being explained, counted or decided. */
  bored(dt, quiet) { if (!quiet || this.calm || !this.A.pk) return false; this.down += dt; this.next ??= (MIX.joke[0] + Math.random() * (MIX.joke[1] - MIX.joke[0])) * .5; if (this.down < this.next || this.front().length) return false; this.down = 0; this.next = MIX.joke[0] + Math.random() * (MIX.joke[1] - MIX.joke[0]); return true; }
}
