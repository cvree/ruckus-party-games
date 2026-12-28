// Small accidents in the lobby, when nothing has happened for a while. Each one is seen as well as heard, and nobody has to do anything about it.
import * as THREE from 'three';
import { mat } from './core/materials.js';
const pick = a => a[Math.random() * a.length | 0];
/** A spring gets away from something, the room waits, and it comes down where nobody was looking. */
function spring(S) {
  const { A } = S, m = new THREE.Mesh(new THREE.TorusKnotGeometry(.16, .05, 40, 5, 1, 6), mat({ color: '#e3a81b', roughness: .5, metalness: .4 })), side = Math.random() < .5 ? 1 : -1, x0 = 3.4 + side * 2.6, x1 = 3.4 - side * 1.7; let t = 0; const T = 1.05;
  m.position.set(x0, .2, -2.6); m.userData.noBatch = 1; S.E.scene.add(m); A.play('boing', .95, m.position); S.fx.puff(x0, .2, -2.6, 5, 2.4, '#a39d88', .6); A.D.breath(T); for (const p of S.players) if (p.landed) p.hero.lookAt = m.position;
  S.fx.job(dt => {
    if (S.phase !== 'title') { S.E.scene.remove(m); return false; } t += dt; const k = Math.min(1, t / T), b = t > T ? Math.abs(Math.sin((t - T) * 7)) * .5 * Math.max(0, 1 - (t - T) * 1.4) : 0; m.position.set(x0 + (x1 - x0) * Math.min(1.25, t / T), .16 + (k < 1 ? Math.sin(k * Math.PI) * 5.2 : b), -2.6); m.rotation.set(t * 9, t * 5, 0);
    if (k >= 1 && !m.hit) { m.hit = 1; A.play('clang', 1, m.position); S.fx.stars(x1, .5, -2.4, 5, '#e3a81b', 3); S.room('laugh', .8); for (const p of S.players) p.hero.lookAt = null; }
    if (t < 3.4) return true; S.fx.puff(m.position.x, .2, -2.6, 4, 2); S.E.scene.remove(m); m.geometry.dispose(); return false;
  });
}
/** Somebody winds up, everybody can see it coming, and the ones next to them get the rest. */
function sneeze(S) {
  const l = S.humans.filter(p => p.landed), p = pick(l); if (!p) return; const h = p.hero, X = h.root.position; h.act('sneeze', 'dizzy'); S.A.D.later(.17, () => S.A.play('sneeze', 1, X), 'gag'); // the blast in the takes is .38 in, and in the pose .55
  S.after(.55, () => { if (S.phase !== 'title') return; S.fx.puff(X.x, 1.4, X.z + .6, 9, 5, '#d9e0c0', .8); S.E.shake(.12); for (const q of l) if (q !== p && Math.abs(q.hero.root.position.x - X.x) < 2.6) { q.hero.squash(.7, 4); q.hero.act('panic', 'shock'); S.after(1.1, () => S.phase === 'title' && q.hero.act('idle', 'angry')); } }, true); S.after(1.6, () => S.phase === 'title' && h.act('idle', 'happy'), true);
}
/** A pipe lets go. Somebody on the shelves thinks that is about them. */
function pipe(S) { const x = 2 + Math.random() * 5; S.A.D.cue('steam', { take: 3, at: { x, z: -3 } }); S.fx.puff(x, 2.4, -3.4, 10, 2.6, '#c9c4b0', 1.1); S.A.D.later(1.35, () => S.A.play('cough', 1, .7), 'gag'); }
const ALL = [spring, sneeze, pipe]; let bag = [];
/** which: 0 the spring, 1 the sneeze, 2 the pipe. Left out, they take turns. */
export function gag(S, which) { if (ALL[which]) return ALL[which](S); if (!bag.length) bag = [...ALL].sort(() => Math.random() - .5); bag.pop()(S); }
