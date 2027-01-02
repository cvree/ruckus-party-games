// Names only, so phones never have to download the 3D engine.
export const CAST = ['ella', 'lefty', 'queenie', 'argyle', 'doublea', 'tuppence', 'crumbs', 'bob'];
export const HEROES = {
  ella: { name: 'Ella', title: 'Breaking, entering and vacuuming.', dark: '#0d7f8d' },
  lefty: { name: 'Lefty', title: 'One mitten. No next of kin.', dark: '#c42b1b' }, queenie: { name: 'Queenie', title: 'Royalty. Has reported you to HR.', dark: '#6a35d0' }, argyle: { name: 'Argyle', title: 'Elegant. Exhausted. Crusty.', dark: '#0b7d49' },
  doublea: { name: 'Double-A', title: 'Wired or dead. Never between.', dark: '#c2610a' }, tuppence: { name: 'Tuppence', title: 'Cheap. Will deny it.', dark: '#c93a80' },
  crumbs: { name: 'Crumbs', title: 'Runs hot. Cries crumbs.', dark: '#2456c9' }, bob: { name: 'Bob', title: 'Has seen you naked.', dark: '#b98500' },
};
/** More than eight players: the same eight characters again, in other colors. Nobody new, so the cast stays eight (owner, 2026-12-28). Their colors are in TWINS in core/heroes.js. */
export const TWINS = CAST.map(c => c + '2'), ALL = [...CAST, ...TWINS];
for (const [id, name, title, dark] of [['ella2', 'Stella', 'Same bottle. Stronger stuff.', '#8d1440'], ['lefty2', 'Righty', 'The other one. Was in the drier.', '#5d8212'], ['queenie2', 'Noir', 'The other side of the board.', '#4d5875'], ['argyle2', 'Paisley', 'Found behind the radiator.', '#7a4a20'], ['doublea2', 'Triple-A', 'Same size. Will not discuss it.', '#0b6f6b'], ['tuppence2', 'Thruppence', 'Worth one more. Mentions it.', '#7a5cc0'], ['crumbs2', 'Burnt', 'Setting six. Every time.', '#2f8f6b'], ['bob2', 'Not Bob', 'Has also seen you naked.', '#8a8574']]) HEROES[id] = { name, title, dark };
/** Which of the eight somebody is, whatever color they came in: for their note, and for anything measured from the model. */
export const kin = id => id.replace(/2$/, ''), castNo = id => CAST.indexOf(kin(id));
// Everybody has a note, all from one scale, so a couch full of thumbs plays a chord.
export const NOTES = [62, 65, 67, 69, 72, 74, 77, 79];
