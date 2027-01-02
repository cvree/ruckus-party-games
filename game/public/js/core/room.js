// How much floor a game needs for this many people: 1 is what it was drawn for, 4 to 8 players.
export const size = n => n < 3 ? .86 : n < 4 ? .93 : n <= 8 ? 1 : Math.min(1.22, Math.sqrt(n / 8));
