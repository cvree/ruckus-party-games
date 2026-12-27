// A party that was cut short. It lives in this tab only, so a reload of the phone on the TV can carry on where it stopped.
const KEY = 'rk_night';
export const savedNight = () => { try { const n = JSON.parse(sessionStorage[KEY] || 'null'); return n && Date.now() - n.t < 3 * 3600e3 && Array.isArray(n.set) && Array.isArray(n.ps) && (n.pick ? n.ps.some(p => p.score) : n.i > 0 && n.i < n.set.length) ? n : null; } catch { return null; } };
export const carryText = n => n.pick ? 'Carry on: your points are safe' : `Carry on: game ${n.i + 1} of ${n.set.length}`;
export const saveNight = n => { try { if (n) sessionStorage[KEY] = JSON.stringify({ t: Date.now(), ...n }); else sessionStorage.removeItem(KEY); } catch { /* private mode */ } };
