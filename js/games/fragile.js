// FRAGILE. Everybody goes home in a cardboard box. Stand still and you are post. Move and you are legs.
import * as THREE from 'three';
import { glow } from '../core/materials.js';
import { clamp, lerp } from '../core/sdf.js';
import { G, put, steel, sign, text } from '../core/set.js';
import { merge, at } from '../core/geo.js';
import { run, steer, apart } from '../core/run.js';
import { hazard } from '../core/world.js';
import { C } from '../core/grunge.js';
import { Arena, V, pick, flat, loose, floor, grime } from '../core/arena.js';
const Z0 = -4.2, Z1 = 4.6, BW = 1.5, SLIDE = 1.05, END = Z1 + 1.5, TOP = Z0 - 1.5, GY = 3.4;
/** The yard is as wide as the crowd (owner, 2027-01-02): three belts for a few people, four for a party, five for a mob. The gun, the clock and the post follow. */
let HX, BELTS, OUT, IN, SEC, RELOAD, POST;
function fit(n) { const m = n < 5 ? 3 : n < 9 ? 4 : 5, r = n - 1; HX = 2.6 + m * 1.85; BELTS = Array.from({ length: m }, (_, i) => [(i - (m - 1) / 2) * 3.72, i % 2 ? -1 : 1]); OUT = HX - 1.1; IN = .8 - HX; SEC = 22 + Math.min(6, r); RELOAD = clamp(1.25 - r * .075, .48, 1.2); POST = r < 3 ? 5 : 4; }
let GEO; const geos = () => GEO ||= {
  box: merge([[G.box(1.25, 1.3, 1.25, .03), '#b98a4e'], [G.box(1.27, .1, .3, .01), '#d9b878', at(0, .62, 0)], [G.box(.3, .5, 1.27, .01), '#d9b878', at(0, .42, 0)], [G.box(1.0, .05, .5, .01), '#a87a40', at(-.12, .68, .55, .5)], ...[-.28, 0, .28].map(x => [G.box(.13, .42, .04, .01), '#b3261a', at(x, -.12, .63)]), [G.box(.86, .1, .04, .01), '#b3261a', at(0, -.42, .63)]]),
  leg: merge([[G.cyl(.15, .15, .8, 7), '#ffffff', at(0, -.36, 0)], [G.box(.36, .26, .62, .06), '#1c1a15', at(0, -.76, .12)]]), eye: merge([[G.ball(.2, 10), '#f4efdc'], [G.ball(.1, 8), '#14110d', at(0, 0, .14)]]),
  gun: merge([[G.cyl(.26, .34, 3.2, 8), '#3a3833', at(0, 0, 1.6, Math.PI / 2)], [G.cyl(.42, .42, .5, 8), '#e3a81b', at(0, 0, 3.1, Math.PI / 2)], [G.box(.7, .8, 1.3, .05), '#7a3d1c', at(0, -.1, .1)], [G.cyl(.16, .16, 1.1, 8), '#c9d3ea', at(0, .55, .7, Math.PI / 2)]]),
};
export class Fragile extends Arena {
  static info = { fresh: 1 };
  constructor(S) { super(S); this.boxes = []; this.build(); }
  build() {
    fit(this.P.length); const g = this.g, W = HX * 2 + 4, X = HX + 1.7; floor(g, W, 13, (c, w, h, px) => { c.fillStyle = '#5b5a4e'; c.fillRect(0, 0, w, h); grime(c, w, h, 420); c.fillStyle = '#7a6424'; c.fillRect(0, 0, 3.4 * px, h); c.fillStyle = '#4d6a3a'; c.fillRect(w - 3.4 * px, 0, 3.4 * px, h); c.globalAlpha = .9; for (const [x, t] of [[1.8, 'WORK'], [W - 1.8, 'HOME']]) { c.save(); c.translate(x * px, h * .52); c.rotate(-Math.PI / 2); text(c, t, 0, 0, 96, C.ink); c.restore(); } }, { z: .2 });
    put(g, G.box(W + .6, 1, 13.4, .2), '#4a3f33', 0, -.54, .2); put(g, G.box(80, 1, 60, .1), { color: '#26231d', roughness: 1 }, 0, -1.6, 0);
    const slat = document.createElement('canvas'); slat.width = 32; slat.height = 32; const q = slat.getContext('2d'); q.fillStyle = '#35332c'; q.fillRect(0, 0, 32, 32); q.fillStyle = '#1c1a15'; q.fillRect(0, 0, 32, 5); q.fillStyle = '#e3a81b'; q.beginPath(); q.moveTo(9, 24); q.lineTo(16, 13); q.lineTo(23, 24); q.fill();
    this.belts = BELTS.map(([x, d]) => { const t = new THREE.CanvasTexture(slat); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 6); const m = new THREE.Mesh(new THREE.PlaneGeometry(BW * 2, 12).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: .9 })); m.rotation.y = d > 0 ? Math.PI : 0; m.position.set(x, .03, .2); m.receiveShadow = true; m.userData.noBatch = 1; g.add(m); for (const s of [-1, 1]) put(g, G.box(.16, .16, 12, .03), '#e3a81b', x + s * (BW + .08), .08, .2);
      for (const [z, h] of [[TOP - .1, 1.5], [END + .1, .45]]) { put(g, G.box(BW * 2 + .8, h, 1.5, .05), { color: '#6d746f', roughness: .7 }, x, h / 2, z + (z < 0 ? -.35 : .75)); if (z < 0) put(g, hazard(BW * 2 + .8, .3, .2, 9), { vertexColors: true }, x, 1.4, z + .45); } return { t, d }; });
    for (const s of [-1, 1]) { const x = s * X; put(g, G.box(.8, 4.4, 12, .1), s < 0 ? '#6d5a3a' : '#4a5f3c', x, 1.8, .2); }
    sign(g, 3.8, 1.15, (c, w, h) => { c.fillStyle = C.ink; c.fillRect(0, 0, w, h); text(c, 'HOME', w / 2, h * .54, 110, '#9fc04a'); }, HX - .4, 3.7, -5.7, { k: 1.4 }); sign(g, 3.8, 1.15, (c, w, h) => { c.fillStyle = C.ink; c.fillRect(0, 0, w, h); text(c, 'WORK', w / 2, h * .54, 110, '#e3a81b'); }, .4 - HX, 3.7, -5.7, { k: 1.2 });
    // the tower, with somebody horrible in it
    put(g, merge([...[-1.9, 1.9].flatMap(x => [-.9, .9].map(z => [G.box(.3, 5, .3, .02), '#5c3a22', at(x, 1.2, z)])), [G.box(5, .5, 3, .04), '#6d746f', at(0, 3.4, 0)], [G.box(5.2, .2, .2, .02), '#e3a81b', at(0, 4.6, 1.5)], ...[-2.4, 0, 2.4].map(x => [G.box(.14, 1.2, .14, .02), '#e3a81b', at(x, 4.1, 1.5)])]), { vertexColors: true, roughness: .8 }, 0, -1.7, -8.4);
    this.gun = loose(g); put(this.gun, geos().gun, { vertexColors: true, roughness: .5, metalness: .3 }); this.gun.position.set(0, GY, -6.9);
    this.beam = put(g, G.box(.06, .06, 1, .01).clone().translate(0, 0, .5), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff2a1a').multiplyScalar(1.7), transparent: true, opacity: .7, depthWrite: false })); this.beam.castShadow = false; this.beam.userData.noBatch = 1; this.sight = loose(g, flat(new THREE.RingGeometry(.86, 1.02, 32), '#ff2a1a'), flat(new THREE.RingGeometry(.1, .22, 16), '#ff2a1a'), flat(new THREE.PlaneGeometry(2.6, .07), '#ff2a1a'), flat(new THREE.PlaneGeometry(.07, 2.6), '#ff2a1a'));
  }
  // ---------------------------------------------------------------- the post
  mk() { const m = loose(this.g); put(m, geos().box, { vertexColors: true, roughness: .9, tx: 7 }); return m; }
  decoy(b, z) { const m = this.mk(), o = { m, b, x: BELTS[b][0] + (Math.random() - .5) * 1.5, z, h: (Math.random() - .5) * .7, j: 0 }; m.rotation.y = o.h; this.boxes.push(o); return o; }
  stock() { for (const o of this.boxes) this.g.remove(o.m); this.boxes = []; const n = POST, L = END - TOP; BELTS.forEach((_, b) => { for (let i = 0; i < n; i++) this.decoy(b, TOP + (i + .15 + Math.random() * .6) / n * L); }); for (const [x, z] of [[-3.8, 3.4], [0, -2.6], [3.8, 1.2], [-3.7, -1.2]]) { const o = this.decoy(0, z); o.b = -1; o.x = x * HX / 10; } }
  start(p, wait) { const z = lerp(Z0 + .8, Z1 - .8, Math.random()); this.spawn(p, IN, z, 1.57, .56); p.k.still = 0; p.k.lift = 1; p.k.inv = 0; if (wait) p.k.stun = .3; if (!p.box) this.wear(p); p.box.visible = true; p.hero.hideBlob = true; }
  /** A box with somebody in it: their legs, in their own colour, and a pair of eyes that only come out when they run. */
  wear(p) { const m = p.box = this.mk(), geo = geos(); p.legs = [-1, 1].map(s => { const l = loose(m); put(l, geo.leg, { color: p.color, vertexColors: true, roughness: .8, mute: .2 }); l.position.set(s * .33, -.5, .3); return l; }); p.eyes = loose(m); for (const s of [-1, 1]) put(p.eyes, geo.eye, { vertexColors: true, roughness: .4, mute: 0 }, s * .24, .2, .6); }
  // ---------------------------------------------------------------- turns
  async play() {
    const { S, P } = this, who = this.villains(); for (const p of P) p.home = p.shot = p.junk = 0;
    for (const [i, b] of who.entries()) if (!b.away || !i) await this.turn(b, i);
    this.clear(); const r = S.rank(P, p => this.tot.get(p) || 0), w = r[0][0], h = this.most(p => p.home, 2), s = this.most(p => p.shot, 2), j = this.most(p => p.junk, 3); this.boss = null;
    this.lineup = w => { const n = P.length; P.forEach((p, i) => { S.put(p, (i - (n - 1) / 2) * 1.9, 0, 1 + (i % 2) * 1.4); }); const x = w.hero.root.position.x; S.E.shot([x * .8, 3.6, 11.5], [x, 1.5, 1], 34, 3); };
    await this.finish(r, `${w.home} trips home, ${w.shot} people posted`, [s && [s, 'Return to Sender', ` shot ${s.shot} colleagues`], h && [h, 'Next Day Delivery', ` got home ${h.home} times`], j && [j, 'Enemy of Cardboard', ` shot ${j.junk} empty boxes`]]);
  }
  clear() { for (const p of this.P) { if (p.box) this.g.remove(p.box); p.box = p.legs = p.eyes = null; p.hero.hideBlob = false; } }
  async turn(b, i) {
    const { S, P } = this; this.boss = b; b.stats.bossed++; b.up = false; this.run = P.filter(p => p !== b); this.on = 0; this.t = 0; this.cool = 0; this.a = { x: 0, z: 0 }; this.ai = { t: 0 }; this.hits = 0;
    const set = () => { S.W.solo(true); this.clear(); this.stock(); S.put(b, 0, 1.95, -8.3); b.hero.root.scale.setScalar(1.5); b.hero.act('point', 'sly'); for (const p of this.run) { this.start(p); if (!p.bot) S.ui.tag(p); } };
    if (!i) await S.intro({ name: 'Fragile', how: 'Get home without being shot. Stand still and you are just a box.', song: 'sneak', mood: 'day', c: C.hazard, set: () => { set(); S.E.shot([-4, 7, 18], [-2, 1, 0], 40, 1.2, true); S.E.shadowSize(HX * 1.3); } }); else await S.ui.wipe(b.heroId, () => { S.ui.untag(); S.W.setMood('gold'); set(); S.hold(); });
    S.E.shot([1.6, 3.7, -1.8], [0, 3.5, -8.4], 44, 2.6); S.A.play('press'); S.ui.slam(`${b.name.toUpperCase()} HAS THE GUN`, pick(['And no training', 'Security, technically', 'Do not look at the legs, they said']), { t: 1.5, size: 'lo', c: b.color }); await S.wait(1.6); { const q = .3 + HX * .07; S.E.shot([0, 13.6 * q, 17 * q], [0, .9, -2.6], 41, 2.4); };
    const bs = { k: 'stick', abs: 1, btn: 'FIRE', w: 'Slide to aim. Shoot anything with legs' }; S.screen(b, { ...bs, go: 0 }); this.pads(this.run, '', 0, 'Let go to hide'); this.live = 1; this.help(b === S.local ? '[mouse] aim  [click] or [space] shoot' : '[W] [A] [S] [D] or [mouse] sneak, let go to hide', b === S.local ? 'Drag to aim, then FIRE' : 'Slide to sneak. Let go to hide'); if (!i) S.val_('Home time is six. It is four. Security, use your judgement.'); await S.countdown('SNEAK!');
    this.on = 1; S.screen(b, { ...bs, go: 1 }); this.pads(this.run, '', 1, 'Let go to hide'); const ck = S.ui.clock(), st = S.ui.stat('Got home', 0); S.ui.panel(st, ck); this.got = 0; let hurry = 0; await S.until(() => { ck.set(SEC - this.t); st.set(this.got); if (!hurry && this.t > SEC - 8) { hurry = 1; S.A.speed(1.25); } return this.t >= SEC || b.left; });
    this.on = 0; S.A.speed(1); S.ui.panel(); S.ui.help(''); S.look(); const n = this.run.length; this.score(b, Math.min(12, Math.round(this.hits * 10 / (n + 1.5)))); b.hero.act(this.hits ? 'cheer' : 'sulk', this.hits ? 'joy' : 'sad'); S.ui.slam(this.hits > this.got ? `${b.name.toUpperCase()} HELD THE GATE` : `${this.got} GOT HOME`, `${this.hits} shot, ${this.got} home`, { t: 2.2, size: 'lo', c: b.color }); await S.wait(2.3); this.live = 0;
  }
  act(p, kind) { if (this.on && p === this.boss && (kind === 'btn' || kind === 'click')) this.fire(); }
  mouseAxis(p, m) { if (p !== this.boss) return super.mouseAxis(p, m); const q = this.point(m); return [q.x / HX, -(q.z - .2) / 4.6]; }
  fire() {
    const { S } = this; if (this.cool > 0) return; const { x, z } = this.a; this.cool = RELOAD; S.A.play('slam', 1.4, this.gun.position); S.E.shake(.35); this.kick = 1; S.fx.puff(this.gun.position.x, GY, -4.6, 6, 3, '#d9cdae', .8); S.fx.ring(x, .08, z, '#ff5a2a', 1.7, .3);
    let best = null, d = 1.05; const near = (o, ox, oz, person) => { const q = Math.hypot(ox - x, oz - z) - (person ? .12 : 0); if (q < d) { d = q; best = o; } }; for (const o of this.boxes) if (!o.dead) near(o, o.x, o.z); for (const p of this.run) if (p.up && !(p.k.inv > 0) && p.k.x > IN + .7) near(p, p.k.x, p.k.z, 1);
    if (!best) { S.fx.chips(x, .2, z, 8); S.A.D.later(.14, () => S.A.play('bolt', 1, { x, z }), 'miss'); return; } if (best.k) return this.shoot(best); const o = best; o.dead = 1; this.cool = RELOAD + .4; this.boss.junk++; this.g.remove(o.m); this.boxes.splice(this.boxes.indexOf(o), 1); S.A.play('crash', 1.3, o); S.breath(.7); S.A.D.later(.75, () => S.A.play('cough'), 'box'); S.room('laugh', 1.25); S.fx.chips(o.x, .7, o.z, 16, ['#b98a4e', '#d9b878', '#d9cdae'], 6); S.fx.fluff(o.x, .8, o.z, 14, 4); this.say(o.x, o.z, pick(['SOCKS', 'JUST A LAMP', 'STAPLES', 'EMPTY', 'A CAT. IT IS FINE'])); S.after(1.5, () => { if (this.S.game === this && !this.gone_) o.b < 0 ? 0 : this.decoy(o.b, BELTS[o.b][1] > 0 ? TOP : END); });
  }
  shoot(p) { const { S } = this; p.up = false; p.box.visible = false; p.hero.root.scale.setScalar(.56); p.hero.root.position.y = 0; p.hero.root.visible = true; this.hits++; this.boss.shot++; p.stats.falls++; S.reward(this.boss, 'out', { txt: '' }); this.boss.hero.feel('joy', 1); S.fx.chips(p.k.x, .8, p.k.z, 18, ['#b98a4e', '#d9b878'], 7); S.splat(p, { y: 0 }); S.room('gasp', .4); this.say(p.k.x, p.k.z, pick(['RETURN TO SENDER', 'DAMAGED IN TRANSIT', 'SIGNED FOR', 'POSTED']), p.color); S.after(1.3, () => { if (this.live && !this.gone_ && this.run.includes(p)) this.start(p, 1); }); }
  home(p) { const { S } = this; this.got++; p.home++; this.score(p, 3); p.stats.dodges++; S.reward(p, 'bank', { txt: 'HOME' }); S.fx.puff(p.k.x, .5, p.k.z, 8, 3); p.up = false; p.hero.root.visible = p.box.visible = false; if (p.home === 1 && !this.said) this.said = S.val_(`${p.name} is home. ${p.name} has to come back in. Forgot their keys.`); S.after(.7, () => { if (this.live && !this.gone_ && this.run.includes(p)) this.start(p); }); }
  // ---------------------------------------------------------------- robots
  aim(dt) { // likes legs, sometimes changes its mind about a box
    const A = this.ai, k = this.a; A.t -= dt; const legs = this.run.filter(p => p.up && p.k.still < .1 && p.k.x > IN + 1); if (A.t < 0 || A.p && !A.p.up) { A.t = 1.1 + Math.random(); A.p = legs.length ? pick(legs) : null; A.o = pick(this.boxes); A.r = .6 + (1 - this.boss.skill) * .5 + Math.random() * .8; } const q = A.p?.k || A.o; if (!q) return [0, 0]; if ((A.r -= dt) < 0 && Math.hypot(k.x - q.x, k.z - q.z) < .8 && (A.p || Math.random() < dt * .6)) { this.fire(); A.r = 9; A.t = .3 + Math.random() * .8; } return [q.x + (q.vx || 0) * .15, q.z];
  }
  think(p, dt) { const k = p.k, q = k.b ||= { t: Math.random(), go: 0, z: k.z }; q.t -= dt; const hot = Math.hypot(this.a.x - k.x, this.a.z - k.z) < 1.8; if (q.t < 0) { q.go = !q.go; q.t = q.go ? .5 + Math.random() * 1.1 : .4 + Math.random() * 1.2; if (q.go) q.z = clamp(k.z + (Math.random() - .5) * 4, Z0 + 1, Z1 - 1); } if (k.z > Z1 - 1 || k.z < Z0 + 1) { q.go = 1; q.z = 0; } const seen = hot && k.still < .2 && Math.random() < .3 + p.skill * .8; if (seen || q.go && !(hot && k.still > .3)) steer(p, 1, clamp(q.z - k.z, -.8, .8)); else steer(p, 0, 0); }
  gone(p) { if (p.box) p.box.visible = false; if (p.k) { p.up = false; p.hero.root.visible = false; } }
  update(dt) {
    const { S } = this, b = this.boss, sec = Math.min(dt, .05); if (!b || !this.run) return; if (this.on) this.t += dt;
    this.belts.forEach(({ t, d }) => { t.offset.y = (t.offset.y + sec * SLIDE / 2) % 1; });
    for (const o of this.boxes) { if (o.b >= 0) { o.z += BELTS[o.b][1] * SLIDE * sec; if (o.z > END) o.z = TOP; if (o.z < TOP) o.z = END; } if (Math.random() < sec * .02) o.j = 1; o.j = Math.max(0, o.j - sec * 5); o.m.position.set(o.x, .67 + Math.sin(o.j * 3.14) * .12, o.z); o.m.rotation.y = o.h; }
    for (const p of this.run) if (p.box && !this.on) p.box.position.y = .67 + p.hero.hop; // the box is all there is to see of them
    if (!this.live) return; const [ax, az] = b.bot ? this.on ? this.aim(sec) : [0, 0] : [clamp(b.axis.x, -1, 1) * HX, .2 - clamp(b.axis.y, -1, 1) * 4.6], sp = b.bot ? 5 + b.skill * 4.2 : 15, dx = ax - this.a.x, dz = az - this.a.z, l = Math.hypot(dx, dz), m = Math.min(l, sp * sec); if (l > .001) { this.a.x += dx / l * m; this.a.z += dz / l * m; } if (this.cool > 0) this.cool -= sec;
    this.kick = Math.max(0, (this.kick || 0) - sec * 4); this.sight.position.set(this.a.x, .09, this.a.z); this.sight.scale.setScalar(this.cool > 0 ? .7 : 1); this.gun.lookAt(this.a.x, .4, this.a.z); const v = V(0, 0, 1).applyQuaternion(this.gun.quaternion); this.gun.position.set(this.a.x * .12, GY, -6.9).addScaledVector(v, -this.kick * .8); this.beam.position.copy(this.gun.position).addScaledVector(v, 3.2); this.beam.lookAt(this.a.x, .3, this.a.z); this.beam.scale.z = this.beam.position.distanceTo(V(this.a.x, .3, this.a.z)); this.beam.visible = this.cool <= 0; b.hero.root.rotation.y = this.a.x * .06; b.hero.root.position.x = this.a.x * .1;
    const R = this.run.filter(p => p.up); for (const p of R) {
      const k = p.k; if (p.bot) this.on ? this.think(p, sec) : steer(p, 0, 0); const i = BELTS.findIndex(([x]) => Math.abs(k.x - x) < BW), ride = i < 0 ? 0 : BELTS[i][1] * SLIDE, x0 = k.x; run(p, sec, { sp: 3.9, grip: 16, pushZ: ride }); k.z = clamp(k.z, Z0 - .2, Z1 + .2); k.x = Math.max(IN - .6, this.on ? k.x : Math.min(k.x, IN + .6)); const go = Math.hypot(p.bot ? k.ax : p.axis.x, p.bot ? k.ay : p.axis.y) > .13 && !(k.stun > 0); k.still = go ? 0 : k.still + sec; k.lift = lerp(k.lift, go ? 1 : 0, 1 - Math.exp(-sec * 16));
      const h = p.hero; h.root.visible = true; h.root.scale.setScalar(.01); h.root.position.set(k.x, 1.4 + k.lift * .5, k.z); p.legs.forEach((l, j) => { l.visible = k.lift > .1; l.rotation.x = Math.sin(this.t * 24 + p.no + j * 3.14) * .75 * k.lift; }); p.eyes.visible = k.lift > .1 || !!p.hero.hi; p.box.position.set(k.x, .67 + k.lift * .66 + Math.abs(Math.sin(this.t * 15 + p.no)) * .07 * k.lift + p.hero.hop, k.z); p.box.rotation.set(0, lerp(p.box.rotation.y, go ? (k.h - Math.PI / 2) * .35 + .35 : p.box.rotation.y, .2), p.hero.hi ? Math.sin(S.now * 14) * .16 : Math.sin(this.t * 15) * .06 * k.lift); const T = S.ui.tags.get(p); if (T) T.style.opacity = k.still > .35 && k.x > IN + 1 ? 0 : 1; if (this.on && k.x > OUT) this.home(p);
    }
    apart(R, .95);
  }
  dispose() { this.clear(); super.dispose(); }
}
