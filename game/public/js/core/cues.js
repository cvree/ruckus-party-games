// Every number that decides how busy and how loud RuckUs sounds. core/director.js reads this and nothing here runs.
// Louder or quieter: MIX.level and `v` below. More or fewer reactions: `every`. More or fewer jokes: MIX.joke. The guide is docs/15-sound.md.
export const MIX = {
  voices: 8, keep: 2, // this many sounds in front at once, and how many of those places only an urgent one may take
  level: { music: 1, fx: 1, crowd: 1 }, // the starting point of the three sliders on the title screen
  duck: .6, // how much of an old "music steps back" is left. 1 is the pumping of December 25
  joke: [35, 70], // seconds of nothing happening between two accidents in the background
  every: { big: [5, 9], small: [2.4, 4.2] }, // seconds between two reactions from the shelves
  calm: { every: 2.6, crowd: .6, detail: .55 }, // the quieter mix: longer rests, softer shelves and details, and no jokes
  late: .25, // something planned that would be this late is not played at all
  steal: .025, // seconds a sound gets to fade when it has to make room
};
// How urgent a sound is. When there is no room the lowest one goes, and nothing below URGENT may take the last places.
export const URGENT = 5, OUTCOME = 4, OWN = 3, TOUCH = 2, DETAIL = 1;

// The takes. v: loudness in dB next to a big impact (they are evened out first). take: loudness changes for one take.
// odd: takes strange enough to be a treat: they turn up in every other shuffle. gap: seconds before the same family may speak again. j: how far the pitch wanders.
// cut: [from, seconds] when only a piece is wanted. crowd: goes through the shelves' own channel and rules.
export const FAMILY = {
  boing: { n: 5, v: -3, odd: [5], gap: .09, j: .05, p: OWN },
  creak: { n: 5, v: -10, odd: [2], take: { 3: -1, 5: -2 }, gap: .5, j: .06, p: DETAIL },
  clang: { n: 5, v: -4, odd: [1], gap: .16, j: .04, p: OWN },
  grind: { n: 3, v: -7, gap: .9, j: .04, p: OWN },
  steam: { n: 3, v: -8, odd: [3], gap: .7, j: .04, p: OWN },
  horn: { n: 3, v: -4, odd: [2], gap: 1.2, j: .015, p: URGENT },
  sneeze: { n: 4, v: -5, odd: [2], gap: .6, j: .07, p: OWN },
  cough: { n: 4, v: -9, gap: 1.1, j: .08, p: DETAIL },
  token: { n: 4, v: -7, gap: .12, j: .02, p: OUTCOME },
  tickets: { n: 3, v: -6, take: { 2: 1 }, gap: 1, j: 0, p: OWN },
  cabinet: { n: 2, of: 'cabinet_start', v: -4, gap: 1.5, j: 0, p: OUTCOME },
  wake: { n: 2, of: 'band_wake', v: -2, gap: 1, j: 0, p: OUTCOME },
  cheer: { n: 3, v: -5, odd: [2], j: .02, p: OWN, crowd: 1 },
  gasp: { n: 3, v: -6, j: .03, p: OWN, crowd: 1 },
  aww: { n: 3, v: -6.5, j: .03, p: OWN, crowd: 1 },
  laugh: { n: 3, v: -4, odd: [3], j: .03, p: OWN, crowd: 1 },
};
// Voice lines are extremely rare (owner, 2026-12-28: "RARELY USE THE VOICE LINES. EXTREMELY SPARINGLY"). only: the moments that may have one. odds: how often one of those does. gap: seconds of quiet after any line, whoever said it.
export const TALK = { only: ['win'], odds: .25, gap: 600 };
// Who has a voice. Nobody borrows another person's: when a character gets recordings, add a line here.
export const VOICE = {
  lefty: { hurt: { of: 'lefty_hurt', v: -4, gap: 3 }, win: { of: 'lefty_win', v: -3, gap: 6 }, fall: { of: 'lefty_fall', v: -5, gap: 4 } },
  // Ella has a file of her own (own: snd/ella.mp3, made by tools/ella.py) and three takes of everything (n). None of it is a word in any language.
  ella: {
    hi: { of: 'ella_hi', own: 1, n: 3, v: -4, gap: 2 }, win: { of: 'ella_win', own: 1, n: 3, v: -3, gap: 6 }, hurt: { of: 'ella_hurt', own: 1, n: 3, v: -4, gap: 3 }, fall: { of: 'ella_fall', own: 1, n: 3, v: -4, gap: 4 },
    gloat: { of: 'ella_gloat', own: 1, n: 3, v: -5, gap: 7, p: OWN }, lose: { of: 'ella_lose', own: 1, n: 3, v: -5, gap: 6, p: OWN }, mutter: { of: 'ella_mutter', own: 1, n: 3, v: -9, gap: 20, p: DETAIL },
  },
};
// Pieces of a take, for things a hand does and for things that click. [take, from, seconds, dB, speed]
export const BITS = {
  tap: [['tickets_02', .519, .05, -10], ['tickets_01', .556, .05, -10], ['tickets_03', .697, .06, -10]],
  tick: [['tickets_01', .42, .035, -14], ['tickets_02', .384, .035, -14], ['tickets_03', .588, .03, -13]],
  relay: [['cabinet_start_01', .3, .05, -6], ['cabinet_start_01', .34, .045, -8]],
  latch: [['token_02', .35, .16, -9], ['token_04', .4, .14, -10]],
  press_: [['cabinet_start_02', .032, .19, -5], ['cabinet_start_01', .004, .15, -5]],
  nope: [['clang_02', .519, .07, 4], ['clang_05', .616, .07, 0]],
  bolt: [['clang_02', .519, .3, 6], ['clang_03', .775, .22, 6], ['clang_04', .486, .3, 3], ['clang_05', .616, .3, 3]],
  coin: [['token_04', .163, .11, -8], ['token_02', .094, .1, -8]],
  tear: [['tickets_03', .907, .14, -8]],
};
// The sounds that are made on the spot: [how urgent, seconds in front, seconds before it may repeat].
export const MADE = {
  count: [5, .35, .2], whistle: [5, 1, .3], hurry: [5, .25, .2], alarm: [5, .8, .5], fuse: [5, .1, .06], charge: [5, .9, .2], heart: [5, .5, .2], tension: [5, 1.1, .5], drum: [5, 1.4, .5], dark: [5, .8, .5],
  title: [4, .1, .5], hit: [4, 1, .1], slam: [4, .5, .09], blast: [4, 1, .12], gib: [4, .5, .08], fanfare: [4, 1.6, 1], win: [4, .8, .3], select: [4, .3, .1], reveal: [4, .4, .1], press: [4, .7, .12], piano: [4, 1, .1], crash: [4, .8, .12], bell: [4, .8, .2], roar: [4, 1.4, .3], photo: [4, .3, .1], lock: [4, .25, .06],
  bonk: [2, .25, .07], thud: [2, .2, .07], splat: [2, .3, .08], whoosh: [2, .3, .08], fling: [2, .35, .08], squish: [2, .2, .08], down: [2, .7, .1], zip: [2, .3, .09], near: [3, .5, .3], spray: [2, .4, .1], slip: [3, .6, .15], banana: [2, .3, .1], glitch: [3, .9, .4],
  ping: [1, .3, .2], engine: [1, .4, 1],
  pop: [1, .08, .07], click: [1, .05, .05], tick: [1, .04, .065], clink: [1, .1, .065], tile: [1, .12, .065], pling: [1, .3, .07],
};
