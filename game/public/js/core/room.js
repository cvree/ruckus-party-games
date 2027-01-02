// How big a party can get, and how big the floor is for it. No three.js in here, so phones and tools can read it too.
/** Seats in a party, people and bots together. */
export const MAX = 12;
/** How much wider and deeper the floor is than the one drawn for a normal party. Two people on a floor for eight spend the round looking for each other, and twelve
 *  cannot move on it. 4 to 8 get the floor as designed; above that it grows so that everybody keeps the same amount of it; 2 and 3 get a slightly tighter one.
 *  Characters, speeds and jumps stay the same size. Pull the camera back by the same number. */
export const size = n => n < 3 ? .86 : n < 4 ? .93 : n < 9 ? 1 : Math.sqrt(n / 8);
/** Something that is counted instead of measured (houses, loot, dishes): as many as the floor has room for. */
export const many = (k, n) => Math.max(1, Math.round(k * size(n) ** 2));
