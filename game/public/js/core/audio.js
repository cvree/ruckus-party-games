// The sound of RuckUs: a factory band, a night shift that shouts, Val, and cv's recorded sounds (snd/bank.mp3, cut by tools/sounds.py).
// Recorded sounds are layered over synthesised ones, so if the file has not arrived yet the game still sounds complete.
import { Arcade, crowd, loadArcade } from './arcade.js';
import { BANK } from './bank.js';
import { NOTES } from './meta.js';
import { PRIZES, ring, lasts, loadBank, keepAwake } from './prize.js';
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = m => 440 * 2 ** ((m - 69) / 12);
const note = s => { const m = /^([A-G])([#b]?)(\d)$/.exec(s); return 12 * (+m[3] + 1) + N[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); };
const rand = (a, b) => a + Math.random() * (b - a);
// The music is a factory: a kick like a drop forge, a snare that is mostly sheet metal, one distorted bass line and a tune
// nobody would whistle. 16 steps a bar. bass: semitones above the root, . is a rest. kick, clap, metal: x hits, o hits softly.
// roots: one per bar, repeating. mel is step:note:length, and only joins in when the game says so.
const SONGS = {
  lobby: { bpm: 92, sw: .05, roots: ['D1', 'D1', 'D1', 'A#0', 'D1', 'D1', 'F1', 'C#1'], bass: ['0..0..0...3.0...', '0..0..0...6.5.3.'], kick: 'x.....x.x.......', clap: '....x.......x...', metal: '..o...o...o..xo.', mel: ['', '', '0:D4:6 8:F4:6', '0:G#4:12', '', '0:D4:4 6:C#4:8', '0:C4:6 8:G#3:6', '0:G3:14'], drone: 1 },
  sneak: { bpm: 84, sw: 0, roots: ['C1', 'C1', 'C1', 'C#1', 'C1', 'C1', 'F#1', 'G1'], bass: ['0.......0.....1.', '0.......0..3....'], kick: 'x.........x.....', clap: '............o...', metal: '....o......o....', mel: ['', '0:D#5:2 8:D5:6', '', '0:C#5:10', '', '0:F#5:2 8:F5:6', '0:C5:4 8:B4:6', ''], drone: 1.5 },
  duel: { bpm: 118, sw: 0, roots: ['E1', 'E1', 'G1', 'F1', 'E1', 'E1', 'A#1', 'B1'], bass: ['0.00.00.0.00.03.', '0.00.00.0.06.51.'], kick: 'x...x...x...x...', clap: '....x.......x..o', metal: '..o..o..x..o..o.', mel: ['0:E4:3 6:F4:3 12:E4:3', '', '0:G4:3 6:A#4:3 12:G4:3', '0:F4:12', '0:E4:3 6:F4:3 12:B4:3', '', '0:A#4:6 8:E5:6', '0:D#5:12'], drone: .6 },
  galop: { bpm: 138, sw: 0, roots: ['D1', 'D1', 'D1', 'D#1', 'D1', 'D1', 'G#1', 'A1'], bass: ['0.000.000.000.30', '0.000.000.060.51'], kick: 'x...x...x...x.x.', clap: '....x.......x...', metal: 'o.x.o.o.o.x.o.oo', mel: ['0:D5:1 3:D5:1 6:F5:2 10:D5:1', '0:D5:1 3:D5:1 6:G#5:4', '0:D5:1 3:D5:1 6:F5:2 10:D5:1', '0:D#5:8', '0:D5:1 3:D5:1 6:A5:2 10:F5:1', '0:G#5:2 4:F5:2 8:D5:4', '0:G#4:1 3:G#4:1 6:B4:4', '0:A4:2 4:C#5:2 8:E5:6'], drone: .4 },
};
// ding, zing and flash are kept for people who did something good (prize.js): nothing in play() may use them.
// The same moment means something else in another game: Property Damage's bell is an alarm, Don't Flinch's drum is a heartbeat.
const SCENES = {
  finders: { roar: 'alarm', slam: 'press' }, damage: { roar: 'blast', bell: 'alarm', thud: 'tile' }, enemy: { bell: 'press', gasp: 'alarm' },
  trust: { drum: 'tension', bell: 'alarm', tick: 'charge', crash: 'blast' }, flinch: { drum: 'heart', fling: 'spray', hit: 'reveal' }, fetch: { lock: 'photo', drum: 'tension' }, champs: { drum: 'tension' },
  menu: { bell: 'reveal' }, sick: { alarm: 'near' }, hugs: { slam: 'press' }, loaded: { drum: 'heart' }, cereal: { slam: 'clang' },
};
// Evens out sounds that measured much quieter than the rest.
const LIFT = { pop: 2.6, click: 2.6, tick: 1.9, fuse: 1.7, clink: 1.7, boing: 1.9, laugh: 2.4, cough: 3, creak: 3, aww: 1.5, gasp: 1.4, cheer: 1.4 };
export class Audio {
  preload() {
    return this.loading ??= loadArcade(this.x).then(bank => this.arcade.bank = bank);
  }
  constructor() { this.arcade = new Arcade(); this.on = false; this.vol = .8; this.int = 1; this.seen = {}; this.scene = ''; }
  start() { if (this.x) { this.x.resume?.(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const x = this.x = new AC(); this.setup(x); this.on = true; this.load(); keepAwake(() => this.x); }
  async load() { if (this.raw) return; try { Object.assign(this, await loadBank(this.x)); } catch { this.raw = null; } }
  setup(x) {
    this.x = x; const cp = x.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 4; cp.attack.value = .004; cp.release.value = .16; const lm = x.createDynamicsCompressor(); lm.threshold.value = -4; lm.knee.value = 0; lm.ratio.value = 20; lm.attack.value = .001; lm.release.value = .08; this.master = x.createGain(); this.master.gain.value = this.vol; this.master.connect(cp).connect(lm).connect(x.destination);
    this.mus = x.createGain(); this.mus.gain.value = .6; this.mf = x.createBiquadFilter(); this.mf.type = 'lowpass'; this.mf.frequency.value = 18000; this.mg = x.createGain(); this.mus.connect(this.mf).connect(this.mg).connect(this.master); this.dr = x.createGain(); this.dr.connect(this.mus); this.tn = x.createGain(); this.tn.connect(this.mus); this.sfx = x.createGain(); this.sfx.gain.value = .75; this.sfx.connect(this.master); this.arcade.attach(x, this.sfx);
    // everything heavy in the band goes through this overdriven box
    const ws = x.createWaveShaper(), cu = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const q = i / 511.5 - 1; cu[i] = Math.tanh(q * 5) * .8 + Math.sin(q * 9) * .06; } ws.curve = cu; this.dirt = x.createGain(); const dl = x.createBiquadFilter(), dg = x.createGain(); dl.type = 'lowpass'; dl.frequency.value = 2600; dg.gain.value = .3; this.dirt.connect(ws).connect(dl).connect(dg).connect(this.tn);
    // the building: mains hum and an extractor fan nobody can find the switch for
    const hm = this.hum = x.createGain(); hm.gain.value = .02; hm.connect(this.master); for (const [f, v] of [[50, .8], [100, .5], [150.6, .18]]) { const o = x.createOscillator(), g = x.createGain(); o.type = 'sawtooth'; o.frequency.value = f; g.gain.value = v; const l = x.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 320; o.connect(l).connect(g).connect(hm); o.start(); }
    const len = x.sampleRate * 1.3, b = x.createBuffer(2, len, x.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2; } const cv = x.createConvolver(); cv.buffer = b; const rv = x.createGain(); rv.gain.value = .26; this.sfx.connect(cv); this.mus.connect(cv); cv.connect(rv).connect(this.master);
    const nl = x.sampleRate * 2, nb = this.nb = x.createBuffer(1, nl, x.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nl; i++) nd[i] = Math.random() * 2 - 1;
    // the crowd: two bands of murmur that swell with the room's excitement
    this.cr = x.createGain(); this.cr.gain.value = 0; this.cr.connect(this.master); for (const [f, q, v, w] of [[480, .9, .8, .23], [1250, .7, .5, .37]]) { const s = x.createBufferSource(), b = x.createBiquadFilter(), g = x.createGain(), lo = x.createOscillator(), lg = x.createGain(); s.buffer = nb; s.loop = true; s.playbackRate.value = .7 + w; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v; lo.frequency.value = w; lg.gain.value = v * .35; lo.connect(lg).connect(g.gain); s.connect(b).connect(g).connect(this.cr); s.start(); lo.start(); }
  }
  /** A recorded sound. v loudness, r speed and pitch, j how much each one differs, at a delay, d cut short. */
  rec(n, { v = 1, r = 1, j = .05, at = 0, from = 0, d = 0, lp = 0, hp = 0, out = this.sfx } = {}) {
    if (!this.raw || (n === 'spray' && this.show?.gore === false)) return false; const x = this.x, c = BANK[n], s = x.createBufferSource(), g = x.createGain(), t = this.t + .005 + at, k = r * (1 + rand(-j, j)), L = Math.min(d || 99, c[1] - from); s.buffer = this.raw; s.playbackRate.value = k; let q = s; for (const [type, f] of [['lowpass', lp], ['highpass', hp]]) if (f) { const b = x.createBiquadFilter(); b.type = type; b.frequency.value = f; q.connect(b); q = b; }
    g.gain.setValueAtTime(v, t); if (d) { g.gain.setValueAtTime(v, t + L / k * .7); g.gain.linearRampToValueAtTime(0, t + L / k); } q.connect(g).connect(out); s.start(t, this.zero + c[0] + from, L); return true;
  }
  /** One of the five body hits, never the same one twice running. */
  body(o) { let i; do i = 1 + Math.random() * 5 | 0; while (i === this.lb); this.lb = i; return this.rec('sw' + i, o); }
  /** The music steps back for a moment so a big sound has the room. */
  pump(to = .4, hold = .25) { const g = this.mg?.gain; if (!g) return; const t = this.t; g.cancelScheduledValues(t); g.setTargetAtTime(to, t, .012); g.setTargetAtTime(1, t + hold, .22); }
  /** Somebody's own little tune: on landing, and with the recorded ding on winning. */
  tune(i, win) { if (!this.x) return; const n = NOTES.length, a = NOTES[(i + n) % n], t = this.t + .01; (win ? [0, 7, 12, 16] : [0, 7, 12]).forEach((m, k) => { this.tone(hz(a + m), t + k * .085, .34, { type: 'triangle', v: .2 }); if (win) this.rec('ding', { r: 2 ** ((a + m - 72) / 12), j: 0, at: k * .085, v: .5 }); }); }
  /** A reward, in the key of whoever earned it (i is their place in CAST). See prize.js.
   *  When several people earn at once the small ones thin out and the big ones queue up a little, so each can still be made out. */
  prize(kind, i, k = 0) {
    const Z = PRIZES[kind]; if (!this.x || !Z || this.quiet()) return; const n = NOTES.length, a = NOTES[(i + n) % n], now = this.t, live = this.live = (this.live || []).filter(q => q.end > now); if (!Z.big && live.length > 5) return;
    const t = now + .008 + (Z.big ? Math.min(.24, .08 * live.filter(q => q.big && now - q.t < .2).length) : 0); live.push({ t: now, end: t + lasts(kind), big: Z.big });
    this.arcade.focus(3, now, Z.big ? .5 : .16);
    this.trace?.('reward_' + kind, 0);
    ring(this.x, this.arcade.buses[3], t, kind, a, k, { raw: this.raw, zero: this.zero, bank: BANK, v: 1 / Math.sqrt(1 + (live.length - 1) * .6), thin: live.length < 2 ? 0 : Z.big || live.length < 4 ? 1 : 2 }); if (Z.big) this.pump(.5, lasts(kind) * .6);
  }
  tone(f, t, d, { type = 'sine', v = .3, to = 0, a = .005, out = this.sfx, lp = 0, vib = 0, curve = 0 } = {}) { if (!this.x) return; const x = this.x, o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.setValueAtTime(Math.max(20, f), t); if (to) o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d * (curve || 1)); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); let n = o; if (lp) { const l = x.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = lp; l.Q.value = 2; n.connect(l); n = l; } n.connect(g).connect(out); if (vib) { const lo = x.createOscillator(), lg = x.createGain(); lo.frequency.value = 6.2; lg.gain.value = f * vib; lo.connect(lg).connect(o.frequency); lo.start(t); lo.stop(t + d); } o.start(t); o.stop(t + d + .02); }
  noise(t, d, { v = .3, f = 1000, to = 0, q = 1, type = 'bandpass', a = .003, out = this.sfx } = {}) { if (!this.x) return; const x = this.x, s = x.createBufferSource(); s.buffer = this.nb; s.loop = true; const b = x.createBiquadFilter(); b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); const g = x.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + d + .02); }
  get t() { return this.at ?? this.x?.currentTime ?? 0; } // at: a clock of its own, for recording the game to a file
  // Audience cues are requested at the public event, then reconsidered on the game clock.
  timed(on) {
    if (on) this.clearStage();
    // Silence even tails of legacy sources scheduled just before the reaction window.
    this.sfx?.gain.setValueAtTime(on ? 0 : .75, this.t);
  }
  quiet() { return this.scene === 'flinch' && this.show?.game?.live; }
  clearStage(keepSelection = false) {
    this.pending = null;
    for (const q of [...this.arcade.active]) if (!keepSelection || q.channel !== 'cabinet_start') this.arcade.cut(q, this.t);
  }
  reaction(name, k) {
    const S = this.show;
    if (S.held || this.quiet() || this.pending || this.t < this.restUntil) return;
    if (Math.random() > (name === 'cheer' ? .87 : .58)) return;
    const ticket = this.pending = { game:S.game };
    S.after(.15 + Math.random()*.2, () => {
      if (this.pending !== ticket) return;
      this.pending = null;
      if (S.game !== ticket.game || S.held || this.quiet()) return;
      this.play(name, Math.max(.86, Math.min(1.12, k)), 0, { audience:true });
      this.restUntil = this.t + (name === 'cheer' ? 3.4 : 2.35);
    }, true);
  }
  // pos is normalized screen x, left -1 through right +1.
  breath() {
    if (!this.x) return;
    this.pump(.32, .15); this.duck(true);
    this.mf.frequency.setTargetAtTime(18000, this.t+.15, .055);
    this.arcade.focus(4, this.t, .15);
  }
  play(n, k = 1, pos = 0, options = {}) {
    if (!this.x) return;
    n = SCENES[this.scene]?.[n] || n;
    if (this.quiet()) return;
    if (this.show && crowd.has(n) && !options.audience) return this.reaction(n,k);
    if (this.show?.held && (n === 'boing' || n === 'token')) return;
    if (this.show?.gore === false && ['gib','splat','squish','spray','slip'].includes(n)) n = 'thud';
    if (['whistle','fanfare','reveal','hit','blast'].includes(n)) this.arcade.focus(4, this.t, .22);
    if (this.show && this.arcade.bank) {
      // Closely spaced part fits should read as one group, without a queue of metal tails.
      if (this.scene === 'build' && n === 'clang' && this.t < (this.lastFit ?? -1) + .24) return;
      if (this.scene === 'build' && n === 'clang') this.lastFit = this.t;
      if (n === 'cough' && this.scene === 'sick' && this.t < (this.seen.cough ?? -2) + 1.35) return;
      const gap = { cough:.65, sneeze:.8, grind:.47, creak:.38, steam:.36 }[n];
      if (gap && this.t < (this.seen[n] ?? -1) + gap) return;
      if (gap) this.seen[n] = this.t;
    }
    const routed = this.arcade.play(this, n, k, pos, options);
    if (routed === false) return;
    if (routed === true) {
      if (n === 'horn' && this.scene !== 'hugs') { this.pump(.3, .9); this.arcade.focus(4, this.t, .25); }
      return true;
    }
    let out = routed || this.sfx;
    if (!routed && ['tile','thud','whoosh','clink','tick','bonk','pop'].includes(n)) {
      out = this.arcade.buses[0];
      if (pos && this.x.createStereoPanner) {
        const pan = this.x.createStereoPanner();
        pan.pan.value = .4 * Math.max(-1,Math.min(1,pos));
        pan.connect(out); out = pan;
      }
    }
    if (routed && (n === 'tickets' || n === 'band_wake' || /_(hurt|win|fall)$/.test(n))) return;
    const legacy = { token:'boing', cabinet_start:'select' };
    n = legacy[n] || n;
    const t = this.t + .005; const gap = t - (this.seen[n] ?? -1); if (!routed && gap < (n === 'tile' || n === 'clink' ? .09 : .03)) return; this.trace?.(n, 0); this.seen[n] = t; const G = (LIFT[n] || 1) * Math.min(1, .5 + gap * 1.4), // a sound that keeps repeating steps back
       up = (o = {}, v) => ({ out, ...o, v: (o.v ?? v) * G * (routed ? 1 : options.volume ?? 1) }), T = (f, a, d, o) => this.tone(f, a, d, up(o, .3)), Z = (a, d, o) => this.noise(a, d, up(o, .3)), R = (m, o) => this.rec(m, up(o, 1)), W = o => this.body(up(o, 1)), P = this.pump.bind(this),
       M = (f, d, v, a = 0) => { for (const [m, q] of [[1, 1], [1.47, .7], [2.09, .55], [2.93, .4], [4.17, .25]]) T(f * m, t + a, d * (1.2 - q * .3), { v: v * q, type: m < 2 ? 'square' : 'sine', lp: m < 2 ? 2400 : 0 }); Z(t + a, .03, { f: 3400, v: v * 1.6, q: .7 }); }; // struck metal
    (({
    pop: () => { R('soft', { r: 1.6 * k, v: .4, j: .06 }); M(rand(300, 380) * k, .09, .07); }, click: () => { R('tick', { r: .5 * k, v: .3 }); T(420 * k, t, .05, { type: 'square', v: .14, to: 160 }); }, tick: () => { R('tick', { r: .34 * k, v: .5, j: .02 }); T(1500 * k, t, .04, { type: 'square', v: .07 }); }, select: () => { R('soft', { r: 1.1, v: .9 }); W({ r: 1.25, v: .4 }); M(196, .3, .14); M(147, .5, .14, .09); }, lock: () => { R('tick', { r: .3, v: .7 }); R('soft', { v: .8 }); T(120, t, .16, { type: 'square', v: .3, to: 45 }); M(220, .22, .1, .03); Z(t + .1, .18, { f: 5200, to: 2600, v: .1, q: .8 }); },
    boing: () => { T(95 * k, t, .42, { to: 210 * k, v: .4, vib: .12, type: 'sawtooth', lp: 900 }); M(520 * k, .3, .04); }, whoosh: () => { W({ r: 1.5 * k, v: .42, hp: 160 }); Z(t, .34, { f: 500, to: 2600, v: .3, q: .8, a: .1 }); }, fling: () => { W({ r: 1.15, v: .85 }); R('spray', { r: 1.7, v: .2, d: .25 }); Z(t, .5, { f: 2400, to: 300, v: .34, q: .8 }); T(900, t, .5, { to: 180, v: .1 }); },
    splat: () => { R('hit', { r: 1.3, v: .6 }); R('spray', { r: 1.5, v: .35, d: .3 }); P(.6, .12); Z(t, .24, { f: 900, to: 160, v: .9, q: .7 }); T(170, t, .2, { to: 48, v: .6 }); Z(t + .05, .3, { f: 2600, to: 500, v: .25, q: 2 }); for (let i = 0; i < 4; i++) T(rand(300, 700), t + .1 + i * .06, .07, { to: 160, v: .12 }); },
    thud: () => { R('soft', { r: k * .85, v: .9 }); W({ r: 1.1 * k, v: .3 }); T(105 * k, t, .24, { to: 34, v: .75 }); Z(t, .1, { f: 400, v: .3 }); }, bonk: () => { W({ r: 1.05 * k, v: .9 }); P(.65, .1); T(210 * k, t, .18, { to: 70, v: .5, type: 'triangle' }); M(310 * k, .28, .16); }, slam: () => { R('hit', { v: 1 }); R('boom', { v: .7, r: 1.05 }); P(.3, .3); T(80, t, .6, { to: 28, v: .9 }); M(140, .7, .16); Z(t, .3, { f: 700, to: 120, v: .5, q: .5 }); Z(t + .3, .5, { f: 4200, to: 1800, v: .1, q: .7, a: .06 }); }, pling: () => { R('soft', { r: 1.7 * k, v: .35 }); M(440 * k, .35, .12); }, bell: () => { R('hit', { r: .8, v: .7 }); M(156 * k, 1.5, .2); M(157.5 * k, 1.1, .14, .22); T(78, t, .5, { to: 40, v: .5 }); P(.5, .3); },
    // the factory's own
    gib: () => { R('hit', { r: 1.15, v: .8 }); R('spray', { r: .85, v: .7, d: .5 }); P(.45, .2); T(130, t, .28, { to: 32, v: .8 }); Z(t, .3, { f: 700, to: 110, v: 1, q: .8 }); Z(t + .06, .4, { f: 1900, to: 300, v: .4, q: 3 }); for (let i = 0; i < 9; i++) { const a = t + .14 + Math.random() ** 1.4 * .9; T(rand(180, 420), a, .08, { to: rand(60, 120), v: .16 }); Z(a, .06, { f: rand(500, 1100), v: .22, q: 3 }); } },
    squish: () => { R('spray', { r: 1.3, v: .3, d: .25 }); Z(t, .2, { f: 1100, to: 200, v: .6, q: 2 }); T(240, t, .16, { to: 60, v: .4 }); },
    horn: () => { P(.3, .9); for (const f of [116, 117.4, 155]) T(f, t, 1.1, { type: 'sawtooth', lp: 1300, v: .17, a: .04 }); },
    steam: () => { Z(t, .9, { f: 5200, to: 2400, v: .3, q: .6, a: .03 }); Z(t, .7, { f: 900, v: .08, q: .6 }); },
    press: () => { Z(t, .3, { f: 3800, to: 1200, v: .14, q: .7 }); T(64, t + .28, .5, { to: 26, v: .95 }); M(120, .8, .2, .28); R('boom', { v: .6, at: .28 }); P(.35, .5); },
    grind: () => { for (let i = 0; i < 12; i++) Z(t + i * .05, .06, { f: rand(1800, 4200), v: .16, q: 5 }); T(88, t, .65, { type: 'sawtooth', lp: 1100, v: .2, vib: .2, to: 70 }); },
    clang: () => M(rand(180, 260) * k, 1, .22),
    title: () => { this.play('hit'); this.play('horn'); }, // a game's name, whatever the game
    // moments that only exist because cv's sounds do
    heart: () => { R(Math.random() < .5 ? 'heart' : 'heart2', { v: 1.1, j: .02 }); for (const d of [0, .27]) T(190, t + d, .09, { to: 90, v: .3, type: 'triangle' }); P(.55, .3); if (!this.raw) for (const d of [0, .26]) T(72, t + d, .16, { to: 40, v: .7 }); },
    count: () => { const m = 43 + (3 - k) * 2; R('hit', { r: 1 + (3 - k) * .1, j: 0, v: .7 }); R('soft', { v: .8 }); M(hz(m), .3, .15); T(110, t, .16, { to: 45, v: .6 }); P(.55, .2); },
    hurry: () => { R('heart', { r: 1.1, v: .8, d: .3 }); R('soft', { r: 1.5 * k, v: .5 }); M(165 * k, .12, .1); P(.7, .1); },
    fuse: () => { R('tick', { r: .4, v: .7 }); R('alarm', { r: 1.26, d: .1, v: .4, j: 0 }); T(1320, t, .05, { type: 'square', v: .06 }); },
    alarm: () => { if (!R('alarm', { v: .75, j: 0 })) for (const d of [0, .32, .64]) T(1050, t + d, .15, { type: 'square', lp: 2600, v: .12 }); P(.45, .8); },
    dark: () => { R('drop', { v: .9, from: .75 }); T(400, t, .7, { to: 40, v: .3 }); P(.15, .8); },
    charge: () => { R('riser', { r: 1.9, v: .7, d: 1.2 }); T(55, t, .6, { to: 220, v: .22, type: 'sawtooth', lp: 900, a: .2 }); M(140, .25, .12, .55); },
    photo: () => { R('tick', { r: .3, v: .7 }); R('soft', { r: 1.4, v: .6, at: .07 }); M(240, .12, .12); M(180, .16, .12, .08); Z(t + .1, .25, { f: 3000, to: 900, v: .1, q: .8 }); },
    tension: () => { R('riser', { v: .95, r: 1.05 }); for (let i = 0; i < 26; i++) Z(t + i * .043, .07, { f: 260, v: .06 + i * .009, q: 1.2 }); P(.35, 1.1); },
    reveal: () => { R('spray', { r: 1.35, v: .5, d: .3 }); R('hit', { v: .8, at: .05 }); for (const m of [57, 64, 69]) T(hz(m), t, .3, { type: 'sawtooth', lp: 1700, v: .08 }); P(.5, .2); },
    spray: () => { R('spray', { v: .9 }); Z(t, .5, { f: 2600, v: .12, q: .8 }); },
    near: () => { W({ r: 1.4, v: .7 }); R('riser', { r: 2, v: .4, d: 1.4 }); P(.4, .4); for (let i = 0; i < 6; i++) T(rand(300, 520), t + .05, .4, { type: 'sawtooth', lp: 900, v: .02, to: rand(520, 760), a: .2 }); },
    piano: () => { R('hit', { v: 1 }); R('tumble', { r: .9, v: .7, d: 2 }); for (const m of [36, 43, 48, 51, 54, 58, 61, 66]) { const f = hz(m) * rand(.985, 1.015); T(f, t + rand(0, .03), 1.9, { type: 'triangle', v: .16 }); T(f * 2.01, t, .7, { v: .06 }); } for (let i = 0; i < 9; i++) T(hz(rand(60, 90) | 0), t + .12 + i * rand(.05, .1), .4, { type: 'triangle', v: .08 }); P(.15, .7); },
    banana: () => { W({ r: 1.6, v: .5 }); T(420, t, .32, { to: 1050, v: .16, type: 'triangle', vib: .06 }); },
    slip: () => { R('spray', { r: 1.6, v: .4, d: .3 }); T(700, t, .34, { to: 140, v: .2, type: 'triangle', vib: .05 }); W({ r: 1, v: .8, at: .3 }); T(150, t + .32, .3, { to: 60, v: .5 }); P(.6, .3); },
    tile: () => { R('soft', { r: 1.7 * k * rand(.8, 1.25), v: .4 }); T(rand(240, 420), t, .12, { to: 130, v: .13, type: 'triangle' }); },
    glitch: () => { if (!R('radio', { v: .9, j: 0 })) T(300, t, .3, { type: 'square', lp: 900, v: .1, to: 120 }); },
    blast: () => { R('blast', { v: 1, d: 3.6 }); R('hit', { v: .8 }); T(95, t, .6, { to: 30, v: .8 }); Z(t, .7, { f: 1400, to: 120, v: .45, q: .5 }); P(.15, .9); },
    clink: () => { R('tick', { r: .4 * k, v: .5 }); T(rand(2100, 2900) * k, t, .18, { v: .16 }); T(rand(3300, 4200) * k, t, .12, { v: .09 }); }, crash: () => { R('tumble', { r: 1.25 * k, v: .8, d: 1.5 }); P(.45, .3); for (let i = 0; i < 26; i++) { const q = t + Math.random() ** 1.6 * .9; T(rand(1400, 5200), q, .16, { v: .1 }); Z(q, .06, { f: rand(2000, 6000), v: .18, q: 4 }); } T(110, t, .3, { to: 40, v: .5 }); }, sneeze: () => { Z(t, .4, { f: 900, to: 2200, v: .12, a: .3, q: 3 }); Z(t + .46, .3, { f: 2600, to: 500, v: .8, q: .6 }); T(420, t + .44, .25, { to: 150, v: .3, type: 'sawtooth', lp: 1500 }); },
    drum: () => { R('riser', { r: 1, v: .6 }); for (let i = 0; i < 18; i++) { const a = i * .083; Z(t + a, .06, { f: 900, v: .08 + i * .012, q: 2 }); T(70 + i * 2, t + a, .07, { to: 40, v: .2 + i * .015 }); } }, hit: () => { R('impact', { v: .9, d: 2.6 }); P(.2, .5); T(74, t, 1, { to: 26, v: .95 }); M(98, 1.4, .2); for (const m of [38, 44, 45]) T(hz(m), t, .9, { type: 'sawtooth', lp: 900, v: .16 }); Z(t, .5, { f: 2200, to: 300, v: .3, q: .5 }); }, sad: () => { [[50, .4], [49, .4], [46, 1.3]].forEach(([m, d], i) => T(hz(m), t + i * .42, d + .1, { type: 'sawtooth', lp: 700, v: .3, vib: i === 2 ? .03 : .006, a: .04 })); Z(t + 1.1, .9, { f: 2600, to: 700, v: .1, q: .7 }); }, fanfare: () => { R('impact', { v: .6, d: 2 }); P(.2, 1.5); [[50, 0, .16], [50, .2, .16], [51, .4, .16], [50, .6, .3], [57, .95, 1.1]].forEach(([m, s, d]) => { for (const o of [0, -12, -11.9, 7]) T(hz(m + o), t + s, d + .1, { type: 'sawtooth', lp: 1500, v: .13, a: .02 }); }); for (const a of [0, .4, .95]) M(196, .6, .14, a); }, win: () => { [38, 38, 45, 50].forEach((m, i) => T(hz(m), t + i * .13, .5, { type: 'sawtooth', lp: 1500, v: .22 })); M(294, .7, .12, .39); Z(t + .39, .9, { f: 5200, to: 2400, v: .16, q: .6 }); }, whistle: () => { R('hit', { v: .7 }); P(.4, .7); for (const f of [392, 466, 587]) T(f, t, 1.1, { type: 'square', lp: 1800, v: .07, a: .07, vib: .012 }); Z(t, 1.2, { f: 3400, v: .26, q: .6, a: .05 }); },
    cheer: () => { Z(t, 2.2 * k, { f: 1100, v: .34, q: .5, a: .16 }); Z(t, 1.8 * k, { f: 2300, v: .16, q: .8, a: .1 }); for (let i = 0; i < 14; i++) { const f = rand(420, 1000); T(f, t + rand(0, .6), rand(.4, 1.1), { type: 'sawtooth', lp: 1700, v: .022, to: f * rand(.8, 1.4), a: .1 }); } }, gasp: () => { R('riser', { r: 2.2, v: .3, d: 1.2 }); Z(t, .55, { f: 700, to: 1900, v: .42, q: 1.2, a: .3 }); for (let i = 0; i < 6; i++) T(rand(300, 520), t + .05, .4, { type: 'sawtooth', lp: 900, v: .02, to: rand(520, 760), a: .2 }); }, aww: () => { for (let i = 0; i < 12; i++) { const f = rand(280, 420); T(f, t + rand(0, .15), 1.3, { type: 'sawtooth', lp: 800, v: .035, to: f * .66, a: .2 }); } }, laugh: () => { for (let v = 0; v < 6; v++) { const f = rand(240, 520), s = rand(0, .25), g = rand(.11, .15); for (let i = 0; i < 7; i++) T(f * (1.15 - i * .035), t + s + i * g, .1, { type: 'sawtooth', lp: 1300, v: .05, to: f * .8 }); } }, cough: () => { for (const d of [0, .3]) Z(t + d, .13, { f: 520, v: .4, q: 1.5 }); }, zip: () => { W({ r: 1.7, v: .6 }); T(110, t, .3, { to: 900, v: .16, type: 'sawtooth', lp: 3000 }); }, down: () => { R('drop', { r: 1.6, from: .3, v: .5, d: .9 }); T(620, t, .9, { to: 60, v: .24, type: 'triangle' }); }, roar: () => { R('rumble', { r: k > 1.2 ? 1.2 : 1, v: .8 }); P(.4, .8); T(66, t, 1.8, { type: 'sawtooth', lp: 420, v: .6, vib: .05, a: .25, to: 48 }); Z(t, 1.8, { f: 360, to: 900, v: .5, q: .6, a: .5 }); }, creak: () => T(rand(150, 260), t, .3, { type: 'sawtooth', lp: 700, v: .08, vib: .12, to: rand(180, 330) }),
  })[n] || (() => {}))(); }
  vacuum(on) { if (!this.x) return; const now = this.t; if (on && !this.vac) { const x = this.x, o = x.createOscillator(), o2 = x.createOscillator(), s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(); o.type = o2.type = 'sawtooth'; o.frequency.value = 118; o2.frequency.value = 179; s.buffer = this.nb; s.loop = true; f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = .7; g.gain.value = 0; g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(.2, now + .7); const og = x.createGain(); og.gain.value = .25; o.connect(og); o2.connect(og); og.connect(f); s.connect(f); f.connect(g).connect(this.sfx); o.start(now); o2.start(now); s.start(now); this.vac = { g, stop: () => { const t = this.t; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .2); [o, o2, s].forEach(q => q.stop(t + 1.2)); } }; } else if (!on && this.vac) { this.vac.stop(); this.vac = null; } }
  // Val and friends speak fluent nonsense; the subtitle does the talking
  babble(text, pitch = 1, v = .7) { if (!this.x || this.quiet()) return 0; let t = this.t + .02; const st = t; const w = text.toLowerCase(); let n = 0; for (const ch of w) { if (/[aeiouy]/.test(ch) && n < 26) { const f0 = (98 + rand(-7, 10) + (w.endsWith('?') ? n * 3 : -n)) * pitch, F = { a: [800, 1200], e: [500, 1900], i: [320, 2300], o: [480, 850], u: [340, 720], y: [320, 2100] }[ch]; const x = this.x, o = x.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * 1.1, t); o.frequency.linearRampToValueAtTime(f0 * .92, t + .1); for (const [i, q] of F.entries()) { const b = x.createBiquadFilter(), g = x.createGain(); b.type = 'bandpass'; b.frequency.value = q * (0.8 + pitch * .2); b.Q.value = 7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * (i ? .8 : 1.5), t + .015); g.gain.exponentialRampToValueAtTime(.001, t + .105); o.connect(b).connect(g).connect(this.arcade.buses[2]); } o.start(t); o.stop(t + .12); t += .083; n++; } else if (/[ ,.!?]/.test(ch)) t += ch === ' ' ? .028 : .13; } this.arcade.focus(2, st, t-st); return t - st; }
  song(n) { if (this.sn === n) return; this.sn = n; this.step = 0; this.next = this.t + .08; }
  duck(on) { if (this.x) this.mf.frequency.setTargetAtTime(on ? 420 : 18000, this.t, .12); }
  speed(k) { this.rate = k; }
  /** Every frame. hype is how excited the room is, 0 to 1. */
  tick(hype = 0) {
    if (this.x) { const c = Math.min(1, hype) ** 1.6 * .085; if (Math.abs(c - (this.cv ?? -1)) > .0015) { this.cv = c; this.cr.gain.setTargetAtTime(c, this.t, .25); } }
    if (!this.x || !this.sn) return; const S = SONGS[this.sn]; if (this.next < this.t - .3) this.next = this.t + .05; while (this.next < this.t + .12) { this.stepAt(S, this.step, this.next); const d = 60 / (S.bpm * (this.rate || 1)) / 4; this.next += d * (this.step % 2 ? 1 - S.sw : 1 + S.sw); this.step = (this.step + 1) % 128; }
  }
  stepAt(S, i, t) {
    const bar = (i >> 4) % 8, s = i & 15, od = this.dr, dt = this.dirt, T = this.tone.bind(this), Z = this.noise.bind(this), d = 60 / S.bpm / 4, I = this.int, root = note(S.roots[bar % S.roots.length]), hit = q => q === 'x' ? 1 : q === 'o' ? .4 : 0;
    const k = hit(S.kick[s]), c = hit(S.clap[s]), m = hit(S.metal[s]);
    if (k) { T(190, t, .3, { to: 34, v: .95 * k, out: od }); T(60, t, .12, { to: 40, type: 'square', lp: 300, v: .4 * k, out: od }); Z(t, .025, { f: 2400, v: .4 * k, out: od }); const g = this.tn.gain; g.setValueAtTime(.4, t); g.linearRampToValueAtTime(1, t + .2); } // the rest ducks under the forge
    if (c) { Z(t, .17, { f: 1300, to: 600, v: .5 * c, q: .6, out: od }); for (const [f, v] of [[187, .22], [331, .14], [742, .07]]) T(f, t, .14, { type: 'square', lp: 2600, v: v * c, out: od }); }
    if (m && I > .4) { const f = [523, 611, 447][(i * 7) % 3]; for (const [q, v] of [[1, .07], [1.51, .05], [2.76, .04]]) T(f * q, t, .11 + m * .12, { v: v * m * rand(.7, 1.2), out: od }); Z(t, .03, { f: 6200, v: .11 * m, q: 1, type: 'highpass', out: od }); }
    const b = S.bass[bar % S.bass.length][s]; if (b !== '.') { const n = root + 12 + +b; T(hz(n), t, d * 1.7, { type: 'sawtooth', lp: 420 + (s % 4 ? 0 : 500), v: .5, out: dt }); T(hz(n - 12), t, d * 1.8, { type: 'triangle', v: .4, out: this.tn }); }
    if (s === 0 && S.drone) for (const q of [0, .11, 7.02]) T(hz(root + 24 + q), t, d * 15.5, { type: 'sawtooth', lp: 260 + bar * 40, v: .06 * S.drone, a: d * 4, out: this.tn });
    if (s === 8 && bar % 4 === 3) Z(t, d * 7, { f: 5200, to: 1700, v: .09, q: .6, a: .05, out: od }); // steam
    if (I > .3 && S.mel[bar]) for (const q of S.mel[bar].split(' ')) { const [a, n, l] = q.split(':'); if (+a !== s) continue; const f = hz(note(n)), D = l * d + .1; T(f, t, D, { type: 'square', lp: 1100, v: .09, vib: .008, a: .015, out: this.tn }); T(f * 1.009, t, D, { type: 'sawtooth', lp: 1400, v: .08, a: .02, out: this.tn }); T(f * 2.76, t, .2, { v: .035, out: this.tn }); }
  }
}
