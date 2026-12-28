// What a reward sounds like. Good sounds belong to whoever earned them: S.reward(p, kind) plays one of these in that person's own
// key (NOTES in meta.js) on the TV and again on their phone. Both use ring() below, so the two always match.
// The owner's bright recordings (ding, zing, flash) are only ever heard here and in the winner's tune, so hearing one always means
// that somebody did something good. Keep one meaning for each kind.
// n: [semitones above their note, seconds in, seconds long], each a ding.
// rec: [recording, seconds in, loudness, { m: tuned to that many semitones above their note, or r: speed, d: cut to this many seconds }].
// v: louder than the rest, for the ones with no weight under them. wave: the tone under the dings. big: never thinned out, however much is going on. buzz: how the phone shakes.
export const PRIZES = {
  get: { n: [[0, 0, .2]], rec: [['tick', 0, .3, { r: .4 }]], v: 2, buzz: 14 }, // picked something up: one coin. k climbs a scale, for a run of them
  dodge: { n: [[14, .07, .15]], rec: [['sw5', 0, .5, { r: 2.2, d: .12 }], ['zing', .04, .6, { m: 14, d: .19 }]], buzz: 12 }, // something just missed you: it goes past, then a glint
  safe: { n: [[0, .02, .16], [7, .2, .45]], rec: [['heart', 0, .6, { r: 1.2, d: .5 }]], buzz: [20, 40, 20] }, // still alive at the end of something dangerous: your heart, then a breath out
  right: { n: [[7, 0, .1], [12, .1, .4], [16, .1, .4]], rec: [['zing', .1, .35, { m: 12, d: .3 }]], wave: 'square', v: 1.5, buzz: [18, 30, 40] }, // the right answer, word or colour: a game show buzzer that likes you
  out: { n: [[0, .05, .08], [12, .15, .35]], rec: [['hit', 0, .8, { r: 1.5, d: .26 }], ['tick', .15, .5, { r: .28 }]], buzz: [40, 30, 60] }, // you got somebody: the blow, then the confirmation
  bank: { n: [[12, 0, .07], [16, .06, .07], [19, .12, .07], [24, .2, .45]], rec: [['tick', 0, .5, { r: .3 }], ['tick', .06, .5, { r: .35 }], ['tick', .12, .5, { r: .42 }], ['soft', .18, .7, { r: .9 }], ['flash', .2, .3, { m: 24, d: .4 }]], big: 1, buzz: [15, 25, 15, 25, 50] }, // loot is safely yours: coins, then the drawer shuts
  gold: { n: [[0, 0, .08], [7, .08, .08], [12, .16, .08], [16, .24, .08], [19, .32, .08], [24, .4, .65]], rec: [['riser', 0, .5, { r: 2.6, d: .5 }], ['zing', .2, .4, { m: 12, d: .25 }], ['flash', .4, .75, { m: 24, d: .7 }]], big: 1, buzz: [20, 20, 20, 20, 20, 20, 90] }, // the rare thing: it climbs and climbs, then shines
  round: { n: [[0, 0, .13], [7, .13, .13], [12, .26, .7], [16, .26, .7], [19, .26, .7]], rec: [['hit', 0, .5, {}], ['impact', .26, .6, { r: 1.2, d: .8 }], ['zing', .26, .45, { m: 12 }]], big: 1, buzz: [60, 40, 60] }, // won a round: two steps up and a chord
  first: { n: [[0, 0, .09], [0, .1, .09], [7, .2, .09], [12, .3, .09], [16, .4, .09], [12, .52, .65], [19, .52, .65], [24, .52, .65]], rec: [['hit', 0, .6, {}], ['zing', .3, .4, { m: 7, d: .22 }], ['impact', .52, .8, { r: 1.1, d: .65 }], ['flash', .52, .75, { m: 24, d: .65 }]], big: 1, buzz: [80, 40, 80, 40, 160] }, // won the game: everything at once
};
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19];
/** How far a run of pickups has climbed, in semitones. */
export const climb = k => SCALE[Math.max(0, Math.min(SCALE.length - 1, Math.round(k) || 0))];
/** How long a reward lasts, in seconds. */
export const lasts = kind => Math.max(...PRIZES[kind].n.map(([, at, d]) => at + d));
const PITCH = { ding: 72, zing: 87.6, flash: 90.8 }; // measured: the note each recording is at its own speed
const LOW = { sw5: 1, heart: 1, hit: 1, soft: 1, riser: 1, impact: 1 }; // the weight under a reward. One at a time is plenty

/** The recordings: one small file. The click at its start says how much silence this browser's decoder added. */
export async function loadBank(x, file = 'snd/bank.mp3') {
  const r = await fetch(file); if (!r.ok) throw r.status; const b = await r.arrayBuffer(), raw = await new Promise((y, n) => { x.decodeAudioData(b, y, n)?.catch?.(n); });
  const d = raw.getChannelData(0), n = Math.min(d.length, raw.sampleRate * .5); let i = 0; while (i < n && Math.abs(d[i]) < .3) i++; return { raw, zero: i < n ? i / raw.sampleRate : .1 };
}
/** Play a reward. x: audio context, t: when, a: their note, k: how far a run has climbed. raw, zero: the recordings, if they have arrived.
 *  thin: 0 everything, 1 without the weight, 2 only the last ding. */
export function ring(x, out, t, kind, a, k, { raw, zero = 0, bank, v = 1, thin = 0 } = {}) {
  const Z = PRIZES[kind]; v *= (Z.v || 1) * (raw ? 1 : 1.6); let root = a + climb(k); while (root + Math.max(...Z.n.map(q => q[0])) > 102) root -= 12; // above that it is only shrill
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const tone = (f, at, d, g0, type = 'triangle', to = 0) => { const o = x.createOscillator(), g = x.createGain(), s = t + at; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(g0 * v, s + .005); g.gain.exponentialRampToValueAtTime(.0008, s + d); o.connect(g).connect(out); o.start(s); o.stop(s + d + .02); };
  const clip = (n, at, g0, { r = 1, m, d = 9 }) => { if (m !== undefined) { r = 2 ** ((root + m - PITCH[n]) / 12); if (n !== 'ding') { while (r > 1.7) r /= 2; while (r < .8) r *= 2; } } const c = bank[n], s = x.createBufferSource(), g = x.createGain(), D = Math.min(d, c[1] / r), T = t + at; s.buffer = raw; s.playbackRate.value = r; g.gain.setValueAtTime(g0 * v, T); g.gain.setValueAtTime(g0 * v, T + D * .6); g.gain.linearRampToValueAtTime(0, T + D); s.connect(g).connect(out); s.start(T, zero + c[0], D * r); };
  const chord = {}; for (const q of Z.n) chord[q[1]] = (chord[q[1]] || 0) + 1; // notes that land together share the loudness
  for (const [m, at, d] of thin > 1 ? [Z.n.at(-1)] : Z.n) { const q = 1 / Math.sqrt(chord[at]), f = hz(root + m), D = Math.max(.07, d); tone(f, at, D, (Z.wave ? .06 : .16) * q, Z.wave); if (raw) clip('ding', at, .55 * q, { m, d: D }); else tone(f * 2.76, at, D * .6, .05 * q, 'sine'); }
  if (thin > 1) return;
  for (const [n, at, g0, o] of Z.rec) { if (thin && LOW[n]) continue; if (raw) clip(n, at, g0, o); // and something in its place until the file arrives
    else if (LOW[n]) tone(170, at, .16, g0 * .5, 'sine', 48); else if (n === 'tick') tone(3800, at, .03, g0 * .12, 'square'); else if (n === 'zing') tone(hz(root + o.m - 5), at, .16, g0 * .2, 'triangle', hz(root + o.m)); else for (const m of [0, 7]) tone(hz(root + 12 + m), at + m * .01, .4, g0 * .08, 'sine'); }
}
/** Phones stop audio when they lock, and only a finished tap may start it again. iPhones sometimes come back saying they are playing
 *  with the clock stood still, so check. get(tap): gives the audio context, or nothing yet. tap says whether it may be made now. */
export function keepAwake(get) {
  let slept = false; const wake = e => { const x = get(!!e); if (!x || x.state === 'closed') return; if (x.state !== 'running') { x.resume?.()?.catch?.(() => {}); return; } if (!slept) return; slept = false; const t = x.currentTime; setTimeout(() => { if (x.state === 'running' && x.currentTime === t) x.suspend().then(() => x.resume()).catch(() => {}); }, 300); };
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, wake, { capture: true, passive: true }); document.addEventListener('visibilitychange', () => { if (document.hidden) slept = true; else wake(); });
}
