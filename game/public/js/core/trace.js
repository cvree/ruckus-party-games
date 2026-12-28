// Made-up evenings for the soundboard and test/sound.mjs. The game itself never loads this. The same number always gives the same evening.
const COSMETIC = ['bonk', 'thud', 'whoosh', 'pop', 'tick', 'tile', 'clink', 'squish', 'splat', 'fling', 'latch', 'tap', 'relay', 'coin', 'boing', 'creak', 'clang', 'steam', 'cough', 'down'];
/** What must be heard whatever else is going on. */
export const MUST = ['count', 'whistle', 'alarm', 'hurry', 'horn'];
function dice(n) { let a = n >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/** Eight people in a panic: `rate` small events a second for s seconds, and through it everything that matters. [when, name, speed or number, where from -1 to 1] */
export function panic(seed = 1, s = 12, rate = 34) {
  const r = dice(seed), l = []; for (let t = 0; t < s; t += 1 / rate) l.push([t + r() / rate, COSMETIC[r() * COSMETIC.length | 0], .8 + r() * .5, r() * 2 - 1]);
  [3, 2, 1].forEach((n, i) => l.push([.5 + i * .75, 'count', n, 0])); l.push([2.75, 'whistle', 1, 0], [4.5, 'alarm', 1, 0], [6, 'horn', 1, 0]); for (let i = 0; i < 5; i++) l.push([s - 5.5 + i, 'hurry', 1, 0]); l.push([5.2, 'hit', 1, -.6], [7.9, 'gib', 1, .5], [s - .4, 'whistle', 1, 0]); return l.sort((a, b) => a[0] - b[0]);
}
/** The joke the whole building is built on: a spring, a silence, a miss, a clang, a bolt, a laugh, and one machine that is late. */
export const JOKE = [[0, 'boing', 1, -.7], [.05, '!breath', 1], [1.05, 'clang', 1, .7], [1.9, '!laugh', 1], [4.1, 'steam', 1, -.4]];
/** Plays a list by the director's own clock. Call the answer every frame, it says false when it is over. miss(name) is told about anything that was refused. */
export function player(A, list, miss) { const t0 = A.t; let i = 0; return () => { const t = A.t - t0; while (i < list.length && list[i][0] <= t) { const [, n, k, at] = list[i++]; if (n === '!breath') A.D.breath(k); else if (n[0] === '!') A.D.crowd(n.slice(1)); else { const was = A.D.stats.played; A.play(n, k, at); if (A.D.stats.played === was) miss?.(n); } } return i < list.length; }; }
