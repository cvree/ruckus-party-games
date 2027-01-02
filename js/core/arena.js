// What every arena game was writing again and again: the pointer, the dead and their toy, whose turn it is to be hated.
import * as THREE from 'three';
import { runner, fence } from './run.js';
import { clamp } from './sdf.js';
import { size } from './room.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const pick = a => a[Math.random() * a.length | 0];
export const HEART = '♥\ufe0e';
/** Something flat on the floor: a ring, a blob, a stripe. */
export const flat = (geo, c, o = 1) => { const m = new THREE.Mesh(geo.rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(1.4), transparent: true, opacity: o, depthWrite: false })); m.userData.noBatch = 1; return m; };
/** A group that moves, so the phone tier leaves it alone. */
export const loose = (parent, ...kids) => { const g = new THREE.Group(); g.userData.noBatch = 1; if (kids.length) g.add(...kids); parent.add(g); return g; };
/** A floor painted on a canvas, w by d, seen from above. */
export function floor(g, w, d, draw, { px = 48, x = 0, z = 0, y = .01, rough = .9 } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(d * px); draw(c.getContext('2d'), c.width, c.height, px); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: rough })); m.position.set(x, y, z); m.receiveShadow = true; m.userData.noBatch = 1; g.add(m); return m;
}
/** Dirt, in the colours it comes in. */
export const grime = (c, w, h, n = 260, cols = ['#14110d', '#7a3d1c'], a = .13) => { c.save(); c.globalAlpha = a; for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; c.beginPath(); c.arc(i * 379 % w, i * 211 % h, 4 + i % 9 * 3, 0, 7); c.fill(); } c.restore(); };

export class Arena {
  constructor(S) { this.S = S; this.sz = size(S.players.length); /* how big the floor is for this many people, see room.js */ this.g = new THREE.Group(); S.E.scene.add(this.g); this.t = 0; this.y = 0; this.on = this.live = 0; this.ghosts = new Map(); S.E.u.exposure.value = 1.22; document.getElementById('hud').dataset.side = 1; }
  /** A place for scenery that grows with the crowd: wider and deeper, not taller. Nothing that moves about belongs in here. */
  stage() { const w = new THREE.Group(); w.scale.set(this.sz, 1, this.sz); this.g.add(w); return w; }
  /** The camera for everybody at once, further back when the floor is bigger. */
  wide([x, y, z], [a, b, c], f, k, cut) { const q = this.sz; this.S.E.shot([x * q, y * q, z * q], [a * q, b, c * q], f, k, cut); }
  get P() { return this.S.players; }
  get up() { return this.P.filter(p => p.up); }
  /** WASD people get this for free, mouse people walk towards the pointer. */
  mouseAxis(p, m) { const q = this.point(m), k = p.k; if (!k) return null; const dx = q.x - k.x, dz = q.z - k.z, l = Math.hypot(dx, dz); return l < .45 ? [0, 0] : [dx / l * Math.min(1, l / 1.4), -dz / l * Math.min(1, l / 1.4)]; }
  /** Where a pointer touches the floor. */
  point(m) { const c = this.S.E.cam.position, v = V(m.x, m.y, .5).unproject(this.S.E.cam), k = (this.y - c.y) / (v.y - c.y); return { x: c.x + (v.x - c.x) * k, z: c.z + (v.z - c.z) * k }; }
  /** Puts somebody on the floor, alive. */
  spawn(p, x, z, h = 0, s = .8) { this.S.put(p, x, this.y, z, h); p.hero.root.scale.setScalar(s); p.hero.clean(); runner(p, x, z, h); p.up = !p.away; }
  hearts(p, name = p.name) { this.S.ui.tag(p, p.bot ? '' : name + ' ', HEART.repeat(Math.max(0, p.lives))); }
  /** A joystick and one button for these people. */
  pads(ps, btn, go, w) { for (const p of ps) this.S.screen(p, { k: 'stick', btn, go, ...(w ? { w } : {}) }); }
  help(t, touch) { this.S.ui.help(!this.S.local ? '' : this.S.touch ? touch || '' : t); }
  // ---------------------------------------------------------------- out, but not finished
  /** A ring to aim with and something to drop. use(p, x, z) does it, cd is how long until the next. */
  ghost(p, { btn, w, cd = 2.6, use, box }) {
    if (this.ghosts.has(p) || p.away || !p.k) return; const m = loose(this.g, flat(new THREE.RingGeometry(.62, .82, 32), p.color), flat(new THREE.RingGeometry(.08, .2, 32), p.color)); m.visible = false; p.lobT = p.bot ? 2 + Math.random() * 3 : .8; this.ghosts.set(p, { m, cd, use, box }); if (p.bot) return; this.S.screen(p, { k: 'stick', btn, go: 1, w }); if (p.local) this.S.ui.help(w);
  }
  /** True if this person is dead, and has now used their toy if it was ready. */
  lob(p) { const G = this.ghosts.get(p); if (!G) return false; if (this.on && p.lobT <= 0 && G.use(p, p.k.x, p.k.z) !== false) p.lobT = p.bot ? G.cd * 1.7 + Math.random() * 3 : G.cd; return true; }
  haunts(dt) {
    for (const [p, G] of this.ghosts) {
      const k = p.k; if (!k) continue; p.lobT -= dt; let x = p.away ? 0 : p.axis.x, z = p.away ? 0 : -p.axis.y; const [bx, z0, z1] = G.box();
      if (p.bot) { const u = this.up; if (!u.includes(p.prey)) p.prey = pick(u); const q = p.prey?.k; x = z = 0; if (q) { x = clamp((q.x + Math.sin(this.t * 1.3 + p.no) * 1.6 - k.x) * .5, -1, 1); z = clamp((q.z + Math.cos(this.t * 1.1 + p.no) * 1.4 - k.z) * .5, -1, 1); } if (p.lobT < 0) { this.lob(p); p.prey = null; } }
      k.x += x * 9 * dt; k.z += z * 9 * dt; fence(k, bx, z0, z1); G.m.visible = !!this.on && !p.away; G.m.position.set(k.x, this.y + .07, k.z); G.m.scale.setScalar(p.lobT > 0 ? .6 : 1 + Math.sin(this.t * 7) * .07); G.m.children[0].material.opacity = p.lobT > 0 ? .35 : 1;
    }
  }
  unghost(p) { for (const [q, G] of this.ghosts) if (!p || p === q) { this.g.remove(G.m); this.ghosts.delete(q); } }
  /** A word that jumps off the floor where something happened. */
  say(x, z, txt, c = '#d9cdae') { const { S } = this, k = 'say' + (this.sn = ((this.sn || 0) + 1) % 5), v = V(x, this.y + 1.6, z), id = (this.sid ||= {})[k] = {}; S.ui.pin(k, () => v, 'pop', Object.assign(document.createElement('b'), { textContent: txt })).style.setProperty('--c', c); S.after(1, () => { if (this.sid[k] === id) S.ui.unpin(k); }); }
  // ---------------------------------------------------------------- one against everybody
  /** Who is the villain, in order: two turns, three for three people. A robot goes first when one person plays alone. Whoever has done it least goes first. */
  villains() { const { S } = this, H = S.humans.filter(p => !p.away); if (H.length < 2) return [pick(this.P.filter(p => p.bot)), H[0]].filter(Boolean); return [...H].sort((a, b) => (a.stats.bossed - b.stats.bossed) || Math.random() - .5).slice(0, H.length === 3 ? 3 : 2); }
  score(p, n) { (this.tot ||= new Map()).set(p, (this.tot.get(p) || 0) + n); }
  /** Everybody lined up in front of the camera, best in the middle of it, and the points. */
  async finish(groups, sub, facts = []) {
    const { S, P } = this, w = groups[0][0]; this.on = this.live = 0; this.unghost(); S.ui.panel(); S.ui.help(''); S.ui.untag(); S.ui.unpin(); S.A.speed(1); S.look(); this.lineup?.(w); await S.crown(groups, sub, { shot: !this.lineup, t: 3.4, title: this.title }); const seen = new Set(); await S.files(facts.filter(f => f && !seen.has(f[0]) && seen.add(f[0])), 4);
  }
  /** The person with the most of something, if it is worth mentioning. */
  most(f, min = 1) { const p = [...this.P].sort((a, b) => f(b) - f(a))[0]; return p && f(p) >= min ? p : null; }
  dispose() {
    const { S } = this; this.on = this.live = 0; this.gone_ = 1; this.unghost(); S.A.vacuum(false); S.A.speed(1); S.E.scene.remove(this.g); S.W.solo(false); S.E.u.exposure.value = 1; delete document.getElementById('hud').dataset.side;
    for (const p of this.P) { p.hero.root.scale.setScalar(1); p.hero.root.visible = true; p.hero.tilt.rotation.set(0, 0, 0); p.hero.hideBlob = false; p.hero.hopping = null; p.hero.lookAt = null; p.hero.flash(0); p.k = p.up = p.prey = p.ask = null; }
  }
}
