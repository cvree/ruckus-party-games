// What a reward sounds like. Good sounds belong to whoever earned them: S.reward(p, kind) plays one of these in that person's own
// key (NOTES in meta.js) on the TV and again on their phone. Both read this table, so the two always match.
// n: [semitones above their note, seconds in, seconds long]. buzz: how the phone shakes. Keep one meaning for each kind.
export const PRIZES = {
  get: { n: [[12, 0, .16]], buzz: 14 }, // picked something up. k climbs a scale, for a run of them
  dodge: { n: [[7, 0, .07], [14, .06, .2]], buzz: 12 }, // something just missed you
  safe: { n: [[0, 0, .12], [7, .1, .3]], buzz: [20, 40, 20] }, // still alive at the end of something dangerous
  right: { n: [[7, 0, .1], [12, .09, .32]], buzz: [18, 30, 40] }, // the right answer, the right word, the right colour
  out: { n: [[0, 0, .1], [-5, .09, .1], [12, .18, .34]], buzz: [40, 30, 60] }, // you got somebody
  bank: { n: [[12, 0, .08], [16, .06, .08], [19, .12, .08], [24, .18, .4]], buzz: [15, 25, 15, 25, 50] }, // loot is safely yours
  gold: { n: [[0, 0, .08], [7, .07, .08], [12, .14, .08], [16, .21, .08], [19, .28, .08], [24, .35, .6]], buzz: [20, 20, 20, 20, 20, 20, 90] }, // the rare thing
  round: { n: [[0, 0, .14], [7, .13, .14], [12, .26, .5]], buzz: [60, 40, 60] }, // won a round
  first: { n: [[0, 0, .12], [7, .11, .12], [12, .22, .12], [16, .33, .12], [12, .44, .12], [19, .55, .9]], buzz: [80, 40, 80, 40, 160] }, // won the game
};
const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19];
/** How far a run of pickups has climbed, in semitones. */
export const climb = k => SCALE[Math.max(0, Math.min(SCALE.length - 1, Math.round(k)))];
