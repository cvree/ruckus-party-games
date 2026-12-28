// Small feet, big panic: the running-about shared by the arena games.
import { clamp, lerp } from './sdf.js';
export const runner = (p, x, z, h = 0) => p.k = { x, z, vx: 0, vz: 0, h, cd: 0, dash: 0, inv: 0, stun: 0, ax: 0, ay: 0, air: 0, vy: 0 };
export function steer(p, x, z) { const l = Math.hypot(x, z); p.k.ax = l > 1 ? x / l : x; p.k.ay = l > 1 ? -z / l : -z; }
export function dash(S, p, { cd = 1.2, v = 13 } = {}) { const k = p.k; if (!k || k.cd > 0 || k.stun > 0) return false; k.cd = cd; k.dash = .22; const ax = p.bot ? k.ax : p.axis.x, az = -(p.bot ? k.ay : p.axis.y), l = Math.hypot(ax, az); const dx = l > .2 ? ax / l : Math.sin(k.h), dz = l > .2 ? az / l : Math.cos(k.h); k.vx = dx * v; k.vz = dz * v; S.A.play('whoosh', 1.3); S.fx.puff(k.x, p.hero.root.position.y + .2, k.z, 5, 2.2, '#ffffff', .55); return true; }
/** Up you go. Pressing a moment too early still counts, because thumbs are optimists. */
export function jump(S, p, v = 7.4) { const k = p.k; if (S.held || !k || k.stun > 0) return false; if (k.air > 0) { k.want = .14; return false; } k.vy = v; k.air = .01; k.want = 0; p.hero.squash(1.3, 3); const force = Math.max(.55, Math.min(1.4, v/7.4)); S.A.play('boing', (p.hero.H.voice || 1) / Math.sqrt(force), S.pan(p), { volume: force }); return true; }
/** One step for one runner. Returns the hero so the caller can pose it further. */
export function run(p, dt, { sp = 5.4, grip = 9, y = 0, pushX = 0, pushZ = 0 } = {}) {
  const k = p.k, h = p.hero; let ax = p.bot ? k.ax : p.axis.x, az = -(p.bot ? k.ay : p.axis.y); const l = Math.hypot(ax, az); if (l < .13) ax = az = 0; else { const q = Math.min(1, (l - .1) / .62) / l; ax *= q; az *= q; } k.cd = Math.max(0, k.cd - dt); k.inv = Math.max(0, k.inv - dt); if (k.stun > 0) { k.stun -= dt; ax = az = 0; } if (k.dash > 0) k.dash -= dt; else { const e = 1 - Math.exp(-dt * (k.stun > 0 ? 3 : grip)); k.vx = lerp(k.vx, ax * sp, e); k.vz = lerp(k.vz, az * sp, e); }
  if (k.want > 0) k.want -= dt; if (k.air > 0) { k.vy -= 23 * dt; k.air += k.vy * dt; if (k.air <= 0) { k.air = k.vy = 0; h.squash(.72); if (k.want > 0) { k.vy = 7.4; k.air = .01; k.want = 0; } } }
  k.x += (k.vx + pushX) * dt; k.z += (k.vz + pushZ) * dt; const v = Math.hypot(k.vx, k.vz); if (v > .5 && !(k.stun > 0)) { const w = Math.atan2(k.vx, k.vz); k.h += Math.atan2(Math.sin(w - k.h), Math.cos(w - k.h)) * (1 - Math.exp(-dt * 14)); }
  h.root.position.set(k.x, y + k.air, k.z); h.root.rotation.y = k.h; h.speed = v; if (k.stun > 0) { if (h.pose !== 'air') h.act('collapse', 'dizzy'); } else h.act(k.air > 0 ? 'air' : k.dash > 0 ? 'shove' : v > .8 ? 'run' : 'idle'); h.root.visible = !(k.inv > 0 && k.stun <= 0 && (k.inv * 9 | 0) % 2); return h;
}
/** Nobody stands inside anybody. */
export function apart(ps, r = .8) { for (let i = 0; i < ps.length; i++) for (let j = i + 1; j < ps.length; j++) { const a = ps[i].k, b = ps[j].k, dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz) || .01; if (d < r) { const q = (r - d) / 2 / d; a.x -= dx * q; a.z -= dz * q; b.x += dx * q; b.z += dz * q; } } }
export const fence = (k, x, z0, z1) => { k.x = clamp(k.x, -x, x); k.z = clamp(k.z, z0, z1); };
