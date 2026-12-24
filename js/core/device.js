// A phone (or tablet) can be the console: it draws the game, AirPlays it to the TV and gets touch controls.
export const HASH = location.hash.slice(1);
export const HAND = matchMedia('(pointer:coarse)').matches;
export const IOS = /iPhone|iPod|iPad/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const LITE = HAND;
export const CODE = (HASH.match(/^[A-Za-z]{4}$/) || [])[0]?.toUpperCase() || '';
