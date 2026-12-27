// OFF THE MENU. The canteen floor is made of lunch. Val shouts a dish, and everything that is not that dish falls into the soup.
import * as THREE from 'three';
import { clamp } from '../core/sdf.js';
import { G, put, sign, text } from '../core/set.js';
import { merge, at } from '../core/geo.js';
import { mat, canvasTex } from '../core/materials.js';
import { run, steer, dash, apart, fence } from '../core/run.js';
import { hazard } from '../core/world.js';
import { C } from '../core/grunge.js';
import { Arena, pick, loose } from '../core/arena.js';
const NX = 8, NZ = 6, T = 1.8, N = NX * NZ, X = i => (i % NX - (NX - 1) / 2) * T, Z = i => ((i / NX | 0) - (NZ - 1) / 2) * T, SOUP = -3.6, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), CO = new THREE.Color();
const dot = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, blob = (c, f, pts) => { c.fillStyle = f; c.beginPath(); pts.forEach(p => c.lineTo(...p)); c.closePath(); c.fill(); }, bar = (c, f, x, y, w, h, r = 8) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
/** Six dishes, told apart by colour and by shape. Drawn 128 wide. */
const DISH = [
  ['PICKLE', '#4f8f2c', '#a9e06a', c => { c.save(); c.translate(64, 64); c.rotate(-.7); bar(c, '#1f4a14', -48, -20, 96, 40, 20); bar(c, '#6fbf3a', -43, -15, 86, 30, 15); for (const x of [-26, -6, 14, 30]) dot(c, x, x % 4 ? 4 : -5, 4.5, '#1f4a14'); c.restore(); }],
  ['CHEESE', '#e8a91c', '#ffe27a', c => { blob(c, '#8a5a08', [[14, 92], [104, 26], [116, 92]]); blob(c, '#ffd84a', [[24, 86], [100, 34], [109, 86]]); dot(c, 88, 62, 9, '#b57a10'); dot(c, 62, 76, 7, '#b57a10'); dot(c, 96, 80, 5, '#b57a10'); }],
  ['HAM', '#c8506a', '#ffa9b8', c => { dot(c, 58, 60, 40, '#7a1f34'); dot(c, 58, 60, 34, '#ff9fb0'); dot(c, 58, 60, 11, '#fff2e2'); bar(c, '#fff2e2', 88, 84, 32, 14, 7); dot(c, 118, 84, 9, '#fff2e2'); dot(c, 114, 99, 9, '#fff2e2'); }],
  ['EGG', '#d9d2c0', '#ffffff', c => { blob(c, '#8a8474', [[22, 40], [60, 14], [104, 34], [114, 76], [84, 112], [36, 106], [12, 74]]); blob(c, '#ffffff', [[28, 44], [60, 22], [98, 40], [106, 74], [80, 104], [40, 98], [20, 72]]); dot(c, 62, 64, 21, '#ff9a1a'); }],
  ['FISH', '#2f78b8', '#8fd0ff', c => { blob(c, '#0e2f52', [[84, 64], [120, 30], [120, 98]]); c.fillStyle = '#0e2f52'; c.beginPath(); c.ellipse(52, 64, 45, 28, 0, 0, 7); c.fill(); c.fillStyle = '#8fd0ff'; c.beginPath(); c.ellipse(52, 64, 38, 21, 0, 0, 7); c.fill(); dot(c, 30, 58, 6, '#0e2f52'); }],
  ['JELLY', '#7a3fb0', '#d0a0ff', c => { blob(c, '#33105a', [[16, 100], [34, 28], [94, 28], [112, 100]]); blob(c, '#c58aff', [[26, 92], [40, 36], [88, 36], [102, 92]]); bar(c, '#efdcff', 44, 44, 10, 34, 5); dot(c, 64, 22, 11, '#e0218a'); }],
];
export class Menu extends Arena {
  static info = { fresh: 1 };
  constructor(S) { super(S); this.build(); }
  build() {
    const g = this.g; this.tiles = Array.from({ length: N }, (_, i) => ({ i, f: 0, y: 0, v: 0, r: 0, on: 1 }));
    this.slab = new THREE.InstancedMesh(G.box(T * .95, .5, T * .95, .06), mat({ color: '#ffffff', roughness: .7, mute: .25 }), N); this.slab.castShadow = this.slab.receiveShadow = true; for (let i = 0; i < N; i++) this.slab.setColorAt(i, CO.set('#fff'));
    this.tops = DISH.map(([, , l, draw]) => { const t = canvasTex(128, 128, c => { c.fillStyle = l; c.fillRect(0, 0, 128, 128); c.save(); c.translate(6, 6); c.scale(.906, .906); draw(c); c.restore(); }); return new THREE.InstancedMesh(new THREE.PlaneGeometry(T * .88, T * .88).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .85 }), N); }); for (const m of [this.slab, ...this.tops]) { m.frustumCulled = false; m.userData.noBatch = 1; m.receiveShadow = true; g.add(m); }
    // the pot
    const w = NX * T / 2 + 2.3, d = NZ * T / 2 + 1.9; this.soup = put(g, new THREE.PlaneGeometry(w * 2, d * 2, 18, 12).rotateX(-Math.PI / 2), { color: '#c8611c', roughness: .35 }, 0, SOUP, 0); this.soup.userData.noBatch = 1; this.soup.castShadow = false; this.wave = Float32Array.from(this.soup.geometry.attributes.position.array); const rim = '#6d746f';
    put(g, merge([[G.box(.8, 5.4, d * 2 + 1.6, .1), rim, at(-w - .3, -2.4, 0)], [G.box(.8, 5.4, d * 2 + 1.6, .1), rim, at(w + .3, -2.4, 0)], [G.box(w * 2 + 1.4, 5.4, .8, .1), rim, at(0, -2.4, -d - .3)], [G.box(w * 2 + 1.4, 3, .8, .1), rim, at(0, -4.6, d + .3)]]), { vertexColors: true, roughness: .6, metalness: .3 }); put(g, hazard(w * 2 + 1.4, .3, .1, 22), { vertexColors: true }, 0, .1, -d + .12); put(g, G.box(80, 1, 60, .1), { color: '#26231d', roughness: 1 }, 0, -6.6, 0);
    this.bits = Array.from({ length: 9 }, (_, i) => { const m = put(g, G.ball(.35 + i % 3 * .14, 8), ['#d9662a', '#5c8a3a', '#e0c890'][i % 3], (i * 3.7 % 1 - .5) * 2, SOUP, 0); m.userData.noBatch = 1; m.position.set(((i * .37) % 1 - .5) * w * 1.8, SOUP, ((i * .61) % 1 - .5) * d * 1.8); return m; });
    // the board that says what is for lunch
    const bz = -d - 1.2; put(g, G.box(10.4, 3.5, .4, .1), '#3a2a1c', 0, 1.6, bz - .3); this.bc = document.createElement('canvas'); this.bc.width = 640; this.bc.height = 200; this.bt = new THREE.CanvasTexture(this.bc); this.bt.colorSpace = THREE.SRGBColorSpace; const b = new THREE.Mesh(G.plane(9.9, 3.1), new THREE.MeshBasicMaterial({ map: this.bt })); b.position.set(0, 1.6, bz); b.userData.noBatch = 1; g.add(b); this.menu(-1); this.lamp = loose(g);
  }
  menu(f, say) { const c = this.bc.getContext('2d'); c.fillStyle = f < 0 ? C.ink : DISH[f][1]; c.fillRect(0, 0, 640, 200); if (f < 0) text(c, say || 'NEXT!', 320, 106, 104, '#e3a81b'); else { c.fillStyle = DISH[f][2]; c.fillRect(0, 0, 200, 200); c.save(); c.translate(16, 16); c.scale(1.31, 1.31); DISH[f][3](c); c.restore(); text(c, DISH[f][0], 420, 106, 104, '#fff', { stroke: C.ink, w: .2, max: 410 }); } this.bt.needsUpdate = true; }
  serve(f, n) { // what is where, with exactly n of the dish that will be called, spread about
    const o = [...this.tiles].sort(() => Math.random() - .5), good = []; for (const t of o) if (good.length < n && !good.some(q => Math.abs(X(q.i) - X(t.i)) + Math.abs(Z(q.i) - Z(t.i)) < (n > 6 ? T * 1.5 : T * 2.4))) good.push(t); for (const t of o) if (good.length < n && !good.includes(t)) good.push(t); const rest = DISH.map((_, i) => i).filter(i => i !== f); for (const t of this.tiles) t.f = good.includes(t) ? f : pick(rest); this.good = good; this.dirty = 1;
  }
  draw() { const n = DISH.map(() => 0); for (const t of this.tiles) { const s = t.shake ? .05 : 0, a = Math.sin(this.t * 60 + t.i * 7) * s; E.set(t.r + a, 0, a); M.compose(this.v3 ||= new THREE.Vector3(), Q.setFromEuler(E), this.one ||= new THREE.Vector3(1, 1, 1)); M.setPosition(X(t.i), t.y - .26, Z(t.i)); this.slab.setMatrixAt(t.i, M); this.slab.setColorAt(t.i, CO.set(DISH[t.f][1])); M.setPosition(X(t.i), t.y + .012, Z(t.i)); this.tops[t.f].setMatrixAt(n[t.f]++, M); } this.slab.instanceMatrix.needsUpdate = this.slab.instanceColor.needsUpdate = true; this.tops.forEach((m, i) => { m.count = n[i]; m.instanceMatrix.needsUpdate = true; }); }
  async play() {
    const { S, P } = this; await S.intro({ name: 'Off the Menu', how: 'Get on the dish Val shouts. Everything else falls in the soup.', song: 'galop', mood: 'day', c: C.hazard, set: () => {
      S.W.solo(true); this.serve(0, 8); this.draw(); P.forEach((p, i) => { const a = i / P.length * 6.283; this.spawn(p, Math.sin(a) * 3.6, Math.cos(a) * 2.6, a + 3.14, .82); p.lives = 2; p.out = 0; p.shoved = 0; this.hearts(p); }); S.E.shot([-5, 7, 15], [0, 0, -1], 40, 1, true); S.E.shadowSize(12); } });
    S.E.shot([0, 14.4, 14.6], [0, .1, -1.7], 42, 2.2); this.pads(P, 'SHOVE', 0, 'Run to the dish Val shouts'); this.live = 1; this.help('[W] [A] [S] [D] or [mouse] run  [space] shove', 'Run to the dish Val shouts'); S.val_('Lunch. The floor is lunch. I will call a dish. Be on it.'); await S.countdown('LUNCH!'); this.on = 1; this.pads(P, 'SHOVE', 1, 'Run to the dish Val shouts');
    const ck = S.ui.clock(); let last = -1, r = 0; for (; r < 16 && this.up.length > 1 && !this.gone_; r++) {
      const n = this.up.length; let f; do f = Math.random() * 6 | 0; while (f === last); last = f; if (r) { this.serve(f, Math.max(r > 9 ? 1 : 2, Math.min(9, Math.round(n * (1.25 - r * .11)) + (r < 3 ? 2 : 0)))); this.back(); } else this.serve(f, Math.min(9, n + 3)); await S.wait(r ? .75 : .3);
      this.f = f; this.menu(f); S.A.play('horn', 1.2); S.A.play('bell'); S.ui.slam(DISH[f][0] + '!', '', { t: 1.1, size: 'hi', c: DISH[f][2] }); const sec = Math.max(1.9, 3.9 - r * .19), end = this.t + sec; S.ui.panel(ck); let rattle = 0; await S.until(() => { ck.set(end - this.t); if (!rattle && end - this.t < .7) { rattle = 1; S.A.play('creak'); for (const t of this.tiles) t.shake = t.f !== f; } return this.t >= end; });
      S.ui.panel(); S.A.play('slam'); S.A.play('steam'); S.E.shake(.35); for (const t of this.tiles) { t.shake = 0; if (t.f !== f) { t.on = 0; t.v = -1 - Math.random() * 2; t.w = (Math.random() - .5) * 5; } } this.f = -1; await S.wait(1.7); this.menu(-1, pick(['NEXT!', 'SECONDS?', 'STILL HUNGRY?', 'NO REFUNDS'])); if (r === 7) { S.A.speed(1.2); S.val_('Portions are getting smaller. Head office.'); }
    }
    this.on = 0; for (const t of this.tiles) t.on = 1; this.back(); await S.wait(.5); const g = S.rank(P, p => p.up ? 1000 + p.lives : p.out), w = g[0][0]; for (const p of g[0]) if (p.k && p.up) { S.put(p, p.k.x, 0, p.k.z); } const s = this.most(p => p.shoved, 2);
    await this.finish(g, 'Everybody else is the soup of the day', [s && [s, 'Bad Table Manners', ` shoved ${s.shoved} people`], [g[g.length - 1][0], 'Main Course', ' was in the soup first']]);
  }
  back() { for (const t of this.tiles) { t.on = 1; t.y = 0; t.v = t.r = t.w = 0; t.shake = 0; } this.dirty = 1; this.S.A.play('clang', 1.2); for (const p of this.P) if (p.dunk) { p.dunk = 0; if (p.lives > 0 && !p.away) { const t = pick(this.tiles); this.spawn(p, X(t.i), Z(t.i), 0, .82); p.k.air = 5; p.k.inv = 1.2; this.hearts(p); } } }
  tile(x, z) { const i = Math.round(x / T + (NX - 1) / 2), j = Math.round(z / T + (NZ - 1) / 2); return i < 0 || j < 0 || i >= NX || j >= NZ ? null : this.tiles[j * NX + i]; }
  drown(p) {
    const { S } = this, k = p.k; S.fx.splat(k.x, SOUP + .3, k.z, 34, 6); S.fx.puff(k.x, SOUP + .5, k.z, 10, 4, '#e8a060', 1.2); S.splat(p, { y: null, k: .6 }); S.A.play('splat'); p.lives--; p.stats.falls++; p.up = false; p.dunk = 1; p.fall = 0; this.say(k.x * .9, Math.min(k.z, 3), pick(['PLOP', `${p.name.toUpperCase()} BROTH`, 'A HINT OF ' + p.name.toUpperCase(), 'SEASONED']), p.color); S.ui.untag(p);
    if (p.lives <= 0) { p.out = this.t; p.dunk = 0; this.ghost(p, { btn: 'HAM', w: 'Drop a ham on somebody', cd: 2.4, box: () => [NX * T / 2, -NZ * T / 2, NZ * T / 2], use: (q, x, z) => this.ham(q, x, z) }); }
  }
  ham(p, x, z) { // the dead work in the kitchen now
    const { S } = this, m = loose(this.g); this.hg ||= merge([[G.ball(.62, 10), '#c8506a', at(0, 0, 0, 0, 0, 0, 1, 1.2, 1)], [G.cyl(.16, .16, .9, 7), '#f4e6d0', at(0, .95, 0)], [G.ball(.24, 7), '#f4e6d0', at(.13, 1.4, 0)], [G.ball(.24, 7), '#f4e6d0', at(-.13, 1.4, 0)]]); put(m, this.hg, { vertexColors: true, roughness: .5 }); m.position.set(x, 11, z); let v = 0; S.fx.job(dt => { if (this.gone_) return false; v += 34 * dt; m.position.y -= v * dt; m.rotation.x += dt * 5; if (m.position.y > .5) return true; this.g.remove(m); S.A.play('slam', 1.3); S.A.play('squish'); S.fx.ring(x, .08, z, p.color, 2.4, .35); S.fx.splat(x, .5, z, 12, 4); for (const q of this.up) { const dx = q.k.x - x, dz = q.k.z - z, l = Math.hypot(dx, dz) || .1; if (l < 2.1 && !(q.k.inv > 0) && !q.fall) { q.k.vx = dx / l * 9; q.k.vz = dz / l * 9; q.k.dash = .12; q.k.stun = .45; q.hero.feel('shock', .8); } } return false; });
  }
  act(p, kind) { if (kind !== 'btn' && kind !== 'click' || !this.on || this.lob(p) || !p.up || p.fall) return; dash(this.S, p, { cd: 1, v: 11 }); }
  think(p, dt) {
    const k = p.k, b = k.b ||= { t: 0 }; b.t -= dt; if (this.f >= 0) { if (b.f !== this.f || b.t < 0) { if (b.f !== this.f) { b.f = this.f; b.t = .25 + Math.random() * .55; b.go = null; return steer(p, 0, 0); } const c = this.good.map(t => [t, Math.hypot(X(t.i) - k.x, Z(t.i) - k.z) + this.up.filter(q => q !== p && this.tile(q.k.x, q.k.z) === t).length * 1.6 + Math.random() * 1.5]).sort((a, b) => a[1] - b[1]); b.go = c[0]?.[0]; b.t = 1.2; } } else if (b.t < 0) { b.f = -1; const u = this.tiles.filter(t => t.on && t.y > -.1); b.go = !this.tile(k.x, k.z)?.on || this.tiles.some(t => !t.on) ? this.tile(k.x, k.z) : pick(u); b.t = .6 + Math.random(); }
    if (!b.go) return steer(p, 0, 0); const dx = X(b.go.i) - k.x, dz = Z(b.go.i) - k.z, l = Math.hypot(dx, dz); l < .3 ? steer(p, 0, 0) : steer(p, dx, dz); if (this.f >= 0 && k.cd <= 0) for (const q of this.up) if (q !== p && Math.hypot(q.k.x - k.x, q.k.z - k.z) < 1.2 && Math.random() < dt * 1.5) { steer(p, q.k.x - k.x, q.k.z - k.z); dash(this.S, p, { cd: 1.4, v: 11 }); break; }
  }
  gone(p) { if (p.up) { p.up = false; p.out = this.t; p.lives = 0; p.hero.root.visible = false; this.S.ui.untag(p); } }
  update(dt) {
    const s = Math.min(dt, .05), { S } = this; this.t += this.live ? s : 0; this.w = (this.w || 0) + s; const a = this.soup.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.array[i * 3 + 1] = Math.sin(this.wave[i * 3] * 1.3 + this.w * 2) * .14 + Math.sin(this.wave[i * 3 + 2] * 1.9 + this.w * 2.7) * .12; a.needsUpdate = true; this.bits.forEach((m, i) => { m.position.y = SOUP + Math.sin(this.w * 1.7 + i) * .2; m.rotation.x += s; }); if (Math.random() < s * 3) S.fx.puff((Math.random() - .5) * 14, SOUP + .2, (Math.random() - .5) * 10, 2, 1, '#e8a060', .7);
    let mv = 0; for (const t of this.tiles) { if (!t.on && t.y > -9) { t.v -= 26 * s; const y0 = t.y; t.y += t.v * s; t.r += t.w * s; if (y0 > SOUP && t.y <= SOUP && Math.random() < .4) S.fx.splat(X(t.i), SOUP + .1, Z(t.i), 4, 3); mv = 1; } if (t.shake) mv = 1; } if (mv || this.dirty) { this.draw(); this.dirty = 0; } if (!this.live) return;
    for (const p of this.P) { if (!p.up) continue; const k = p.k; if (p.fall) { p.fv += 26 * s; p.fy -= p.fv * s; p.hero.root.position.set(k.x += k.vx * s * .6, p.fy, k.z += k.vz * s * .6); p.hero.root.rotation.z += s * 4; p.hero.act('air', 'shock'); if (p.fy < SOUP) this.drown(p); continue; }
      if (p.bot) this.on ? this.think(p, s) : steer(p, 0, 0); run(p, s, { sp: 5.6, grip: 11 }); if (!this.on) { fence(k, NX * T / 2 - .3, -NZ * T / 2 + .3, NZ * T / 2 - .3); continue; } const t = this.tile(k.x, k.z); if (k.air <= 0 && (!t || !t.on && t.y < -.35)) { p.fall = 1; p.fy = 0; p.fv = 0; p.hero.act('air', 'shock'); S.A.play('gasp'); } }
    const u = this.up.filter(p => !p.fall); for (const p of u) if (p.k.dash > 0) for (const q of u) if (q !== p && !(q.k.inv > 0) && !(q.k.stun > 0) && Math.hypot(q.k.x - p.k.x, q.k.z - p.k.z) < 1.15) { const dx = p.k.vx, dz = p.k.vz, l = Math.hypot(dx, dz) || 1; q.k.vx = dx / l * 12; q.k.vz = dz / l * 12; q.k.dash = .16; q.k.stun = .32; q.k.inv = .4; p.k.dash = 0; p.k.vx *= .2; p.k.vz *= .2; p.shoved++; S.A.play('bonk'); S.fx.stars(q.k.x, .9, q.k.z, 6, p.color); q.hero.feel('shock', .6); }
    apart(u, .86); this.haunts(s);
  }
}
