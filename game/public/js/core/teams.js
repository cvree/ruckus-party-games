// Two sides, as even as they can be. People are spread out before robots, so nobody gets all the robots.
import * as THREE from 'three';
import { flat } from './arena.js';
export const TEAM = [{ n: 'RED', c: '#ff4a34' }, { n: 'BLUE', c: '#3f9bff' }];
const mix = a => a.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
/** [[...red], [...blue]]. An odd one out makes one side bigger by one, and the game has to make that fair. */
export function teams(P) {
  const T = [[], []], bots = P.filter(p => p.bot).sort((a, b) => b.skill - a.skill), put = p => { const k = T[0].length === T[1].length ? (T[0].filter(q => !q.bot).length > T[1].filter(q => !q.bot).length ? 1 : 0) : T[0].length < T[1].length ? 0 : 1; p.team = k; T[k].push(p); }; for (const p of [...mix(P.filter(p => !p.bot)), ...bots]) put(p); return T;
}
/** A ring in the team's colour under somebody's feet. */
export const ring = (g, p, r = .62) => { const m = flat(new THREE.RingGeometry(r, r + .2, 28), TEAM[p.team].c); g.add(m); return m; };
