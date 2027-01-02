// SICK LEAVE. Hot potato, with a virus (owner, 2027-01-02). Touch somebody to get rid of it. Whoever has it when it bursts is dead, and it starts again.
import * as THREE from 'three';
import { G, put, sign, text } from '../core/set.js';
import { merge, at } from '../core/geo.js';
import { run, steer, dash, apart, fence } from '../core/run.js';
import { clamp, lerp } from '../core/sdf.js';
import { C } from '../core/grunge.js';
import { Arena, pick, flat, loose, floor, grime } from '../core/arena.js';
import { size } from '../core/room.js';
const HX = 9.7, Z0 = -4.6, Z1 = 4.6, DX = 1.05, DZ = .62, GREEN = '#8fe03a', HOT = '#ff4a2a';
/** Desks to run around: eleven for a full office, six when there are only a few people to chase. */
const DESKS = { few: [[-4.8, -2.5], [0, -2.5], [4.8, -2.5], [-2.4, 1.6], [2.4, 1.6], [-7.1, 1.6], [7.1, 1.6]], many: [[-6.6, -2.7], [-2.2, -2.7], [2.2, -2.7], [6.6, -2.7], [-4.5, .1], [0, .1], [4.5, .1], [-6.6, 2.8], [-2.2, 2.8], [2.2, 2.8], [6.6, 2.8]] };
let GEO; const geos = () => GEO ||= {
  desk: merge([[G.box(2, .16, 1.15, .02), '#a8794a', at(0, .85, 0)], [G.box(.14, .85, 1, .02), '#5c6b6f', at(-.9, .42, 0)], [G.box(.14, .85, 1, .02), '#5c6b6f', at(.9, .42, 0)], [G.box(1.9, .55, .08, .02), '#5c6b6f', at(0, .55, -.5)], [G.box(.8, .6, .5, .05), '#d9cdae', at(-.35, 1.3, -.15)], [G.box(.62, .42, .06, .02), '#24383a', at(-.35, 1.32, .11)], [G.box(.7, .06, .26, .02), '#cfc3a0', at(-.35, .96, .35)], [G.cyl(.12, .1, .26, 7), '#b3261a', at(.45, 1.06, .2)], [G.box(.42, .16, .55, .02), '#f0e8d0', at(.62, 1.0, -.2, 0, .2)]]),
  /** The virus itself: a ball of snot with pegs in it, and a face that has seen your attendance record. */
  germ: merge([[G.ball(.5, 12), GREEN], ...Array.from({ length: 16 }, (_, i) => { const y = 1 - (i + .5) / 8, r = Math.sqrt(1 - y * y), a = i * 2.4; return [G.ball(.13, 6), i % 2 ? '#c8ff5a' : '#5fae22', at(Math.cos(a) * r * .6, y * .6, Math.sin(a) * r * .6)]; }), ...[-1, 1].flatMap(s => [[G.ball(.15, 8), '#f4efdc', at(s * .18, .1, .44)], [G.ball(.07, 6), '#14110d', at(s * .17, .08, .57)], [G.box(.24, .07, .08, .01), '#2c4a10', at(s * .19, .27, .5, 0, 0, -s * .45)]]), [G.box(.3, .08, .06, .01), '#2c4a10', at(0, -.17, .49)]]),
};
export class Sick extends Arena {
  static info = { fresh: 1 };
  constructor(S) { super(S); this.germs = []; this.build(); }
  build() {
    const g = this.g, n = this.P.length, k = this.k = size(n); this.HX = HX * k; this.Z0 = Z0 * Math.min(1.12, k); this.Z1 = Z1 * Math.min(1.12, k); g.scale.set(k, 1, Math.min(1.12, k)); floor(g, 22.4, 11.6, (c, w, h, px) => { for (let i = 0; i < 23; i++) for (let j = 0; j < 12; j++) { c.fillStyle = (i + j) % 2 ? '#8f9a86' : '#7d8876'; c.fillRect(i * px, j * px, px, px); } grime(c, w, h, 260); c.strokeStyle = '#e3a81b'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); });
    put(g, G.box(23, 1, 12.2, .1), '#4a3f33', 0, -.54, 0); put(g, G.box(80, 1, 60, .1), { color: '#2a2a22', roughness: 1 }, 0, -1.6, 0); put(g, G.box(23, 4, .5, .05), '#7f8a72', 0, 1.6, -6.1); for (const s of [-1, 1]) put(g, G.box(.5, 1.4, 12.2, .05), '#5c6b6f', s * 11.5, .3, 0); for (const x of [-8.6, -3.2, 3.2, 8.6]) { put(g, G.box(2.4, 1.5, .1, .03), '#2c3a38', x, 2.2, -5.82); put(g, G.box(2.2, .08, .16, .02), '#d9cdae', x, 2.2, -5.75); }
    sign(g, 3, 1.5, (c, w, h) => { c.fillStyle = '#d9cdae'; c.fillRect(0, 0, w, h); text(c, 'DAYS SINCE', w / 2, h * .26, 44, C.ink); text(c, 'SNEEZE: 0', w / 2, h * .66, 66, C.red); }, 0, 2.3, -5.8, { k: 1.2 });
    this.desks = (n < 5 ? DESKS.few : DESKS.many).map(([x, z]) => { const o = put(g, geos().desk, { vertexColors: true, roughness: .7 }, x, 0, z); o.scale.set(1 / g.scale.x, 1, 1 / g.scale.z); return { x: x * g.scale.x, z: z * g.scale.z }; });
    this.air = loose(this.S.E.scene); /* what moves is measured in real steps, not stretched with the floor */
    for (let i = 0; i < 3; i++) { const o = { g: loose(this.air), ring: flat(new THREE.RingGeometry(.66, .92, 28), GREEN), p: null, t: 0, all: 1, x: 0, y: 2.4, z: 0 }; o.m = put(o.g, geos().germ, { vertexColors: true, roughness: .35, mute: 0 }); this.air.add(o.ring); o.g.visible = o.ring.visible = false; this.germs.push(o); }
  }
  has(p) { return this.germs.find(o => o.p === p); }
  async play() {
    const { S, P } = this, n = P.length; for (const p of P) { p.gave = p.had = 0; p.out = 0; }
    await S.intro({ name: 'Sick Leave', how: 'Somebody has the virus. Touch a friend to pass it on. When it bursts, you die.', song: 'sneak', mood: 'day', c: GREEN, set: () => { S.W.solo(true); this.seat(); S.E.shot([-7, 5, 12], [0, .6, 0], 40, 1, true); S.E.shadowSize(12 * Math.max(1, this.k)); } });
    const k = this.k; S.E.shot([0, 13.4 * k, 13.6 * k], [0, 0, -.1], 46.5, 2.2); this.btns(0); this.live = 1; this.help('[W] [A] [S] [D] or [mouse] run  [space] dash', 'Touch somebody to pass it on');
    S.val_('It is going round the office. The last person to have it will be missed, briefly.'); await S.countdown('RUN!'); this.on = 1; this.btns(1); this.round = 0; const left = S.ui.stat('Still breathing', n); S.ui.panel(left); this.deal();
    await S.until(() => { const u = this.up.length; left.set(u); if (!this.next && u > 1 && !this.germs.some(o => o.p)) { this.next = 1; S.after(1.5, () => { this.next = 0; if (this.on && !this.gone_ && this.up.length > 1) this.deal(); }); } return u < 2 || this.t > 150 || this.gone_; });
    this.on = 0; for (const o of this.germs) this.drop(o); S.A.speed(1); await S.wait(1); const g = S.rank(P, p => p.up ? 1e4 : p.out), a = this.most(p => p.gave, 3), b = this.most(p => p.had, 3), w = g[0][0];
    this.lineup = w => { P.forEach((p, i) => { const x = (i - (n - 1) / 2) * Math.min(1.9, 15 / n); S.put(p, x, 0, this.Z1 - .2 + (i % 2) * .8); }); const x = w.hero.root.position.x; S.E.shot([x * .8, 3.2, this.Z1 + 9.4], [x, 1.4, this.Z1 - .2], 34, 3); };
    await this.finish(g, 'In perfect health, and all alone', [a && [a, 'Super Spreader', ` gave it to ${a.gave} people`], b && [b, 'Weak Immune System', ` had it ${b.had} times`]]);
  }
  /** In the two aisles, spread out and facing us. Nobody starts inside a desk, which would push them about before GO. */
  seat() { const n = this.P.length, few = n < 5; this.P.forEach((p, i) => { this.spawn(p, ((i + .5) / n - .5) * this.HX * 1.75, (few ? [-.5, 3.3] : [-1.3, 1.45])[i % 2], 0, .78); if (!p.bot) this.S.ui.tag(p); }); }
  btns(go) { for (const p of this.up) this.S.screen(p, { k: 'stick', btn: 'DASH', go, w: 'Do not be holding it when it bursts', v: this.has(p) ? 'PASS IT' : 'DASH' }); }
  /** Somebody gets it: whoever has had it least. Two or three at once in a big office, and the fuse gets shorter every time. */
  deal() {
    const { S } = this, u = this.up, many = u.length > 8 ? 3 : u.length > 4 ? 2 : 1, l = [...u].sort((a, b) => a.had - b.had || (S.humans.length === 1 && !this.round ? !!b.bot - !!a.bot : 0) || Math.random() - .5); this.round++;
    for (let i = 0; i < many; i++) { const o = this.germs[i]; o.all = o.t = Math.max(6, 12.5 - this.round * 1.1) + Math.random() * 2.5 + i * 1.4; o.tk = 0; const p = l[i], k = p.k; o.x = k.x; o.z = k.z; o.y = 7; this.give(o, p, null); }
    S.ui.slam(many > 1 ? (many > 2 ? 'THREE OF THEM' : 'TWO OF THEM') : `${l[0].name.toUpperCase()} HAS IT`, many > 1 ? l.slice(0, many).map(p => p.name).join(' and ') : pick(['Touch somebody. Anybody', 'It is probably nothing', 'Came in anyway']), { t: 1.1, size: 'hi', c: GREEN }); if (u.length === 2) { S.A.speed(1.2); S.room('gasp', .2); }
  }
  give(o, p, by) {
    const { S } = this, k = p.k; o.p = p; o.by = by; o.g.visible = o.ring.visible = true; p.had++; k.stun = by ? .4 : 0; k.inv = 0; S.fx.ring(k.x, .07, k.z, GREEN, 2.4, .35); S.fx.puff(k.x, .9, k.z, 7, 3, GREEN, .8); p.hero.feel('shock', 1); S.A.play('squish', 1, k);
    if (by) { by.gave++; by.k.safe = .9; by.hero.feel('joy', 1); S.reward(by, 'out', { txt: '' }); this.say(k.x, k.z, pick(['ACHOO', 'YOURS NOW', 'HAVE A TISSUE', 'TAG']), GREEN); if (S.A.D.rested('caught', 2.6)) S.A.D.cue('sneeze', { from: .24, at: by.k }); } this.btns(1);
  }
  drop(o) { o.p = null; o.g.visible = o.ring.visible = false; }
  burst(o) {
    const { S } = this, p = o.p, k = p.k; this.drop(o); p.up = false; p.out = this.t; p.stats.falls++; S.ui.untag(p); S.A.play('blast', 1.15, k); S.A.play('squish', .7, k); S.E.shake(.55); S.splat(p, { y: 0, k: 1.4 }); S.fx.splat(k.x, 1.2, k.z, 30, 6); S.fx.puff(k.x, 1, k.z, 16, 5, GREEN, 1.3); S.fx.ring(k.x, .08, k.z, GREEN, 4, .45); S.room('gasp', .3); this.say(k.x, k.z, pick(['SICK LEAVE', 'PASSED AWAY', 'NOT FIT FOR WORK', 'GET WELL SOON']), GREEN);
    for (const q of this.up) { const dx = q.k.x - k.x, dz = q.k.z - k.z, l = Math.hypot(dx, dz) || .1; if (l < 1.8) q.stats.dodges++; if (l < 2.6) { q.k.vx = dx / l * 8; q.k.vz = dz / l * 8; q.k.dash = .2; } }
    this.ghost(p, { btn: 'SNEEZE', w: 'Sneeze on them. It blows people over', cd: 2.6, box: () => [this.HX, this.Z0, this.Z1], use: (q, x, z) => { S.fx.ring(x, .07, z, q.color, 2.3, .35); S.fx.puff(x, .6, z, 9, 4, '#d9f0a0', .9); S.A.play('steam', 1.3, { x, z }); for (const o of this.up) { const dx = o.k.x - x, dz = o.k.z - z, l = Math.hypot(dx, dz) || .1; if (l < 2) { o.k.vx = dx / l * 11; o.k.vz = dz / l * 11; o.k.dash = .24; } } } }); this.btns(1);
  }
  act(p, kind) { if (!this.on || kind !== 'btn' && kind !== 'click' || this.lob(p) || !p.up) return; dash(this.S, p, { cd: 1.4, v: 12 }); }
  think(p, s) { // it: run at the nearest person. everybody else: not near it
    const k = p.k, me = this.has(p), b = k.b ||= { a: Math.random() * 6.3, t: 0, x: 0, z: 0 }; let x = 0, z = 0; if ((b.t -= s) < 0) { b.t = .8 + Math.random(); b.a = Math.random() * 6.3; }
    if (me) { const d = q => Math.hypot(q.k.x - k.x, q.k.z - k.z) + (q === p.prey ? 0 : 1.2) + (q === me.by ? 1.5 : 0), q = p.prey = this.up.filter(q => q !== p && !this.has(q)).sort((a, b) => d(a) - d(b))[0]; if (q) { x = q.k.x - k.x; z = q.k.z - k.z; if (Math.hypot(x, z) < 2.6 && Math.random() < s * (.4 + p.skill * 1.6)) dash(this.S, p, { cd: 1.8, v: 12 }); } }
    else { for (const o of this.germs) if (o.p) { const dx = k.x - o.p.k.x, dz = k.z - o.p.k.z, l = Math.hypot(dx, dz) || .1, see = 3 + p.skill * 2.4; if (l < see) { x += dx / l * (see + 1 - l); z += dz / l * (see + 1 - l); if (l < 1.8 && Math.random() < s * p.skill * 4) dash(this.S, p, { cd: 1.9, v: 12 }); } } x += Math.sin(b.a) * .5; z += Math.cos(b.a) * .5; if (Math.abs(k.x) > this.HX - 1.5) x -= Math.sign(k.x) * 1.8; if (k.z > this.Z1 - 1.1) z -= 1.5; if (k.z < this.Z0 + 1.1) z += 1.5; }
    for (const d of this.desks) { const dx = k.x - d.x, dz = k.z - d.z; if (Math.abs(dx) < DX + .7 && Math.abs(dz) < DZ + .7 && Math.hypot(x, z) > .3) { const q = Math.abs(dx) / DX > Math.abs(dz) / DZ ? [0, Math.sign(z || 1) * 1.4] : [Math.sign(dx || 1) * 1.6, 0]; x += q[0]; z += q[1]; } }
    const l = Math.max(1, Math.hypot(x, z)), e = 1 - Math.exp(-s * 9); b.x = lerp(b.x, x / l, e); b.z = lerp(b.z, z / l, e); steer(p, b.x, b.z);
  }
  gone(p) { p.up = false; p.out = this.t; p.hero.root.visible = false; this.S.ui.untag(p); const o = this.has(p), u = this.up.filter(q => !this.has(q)); if (!o) return; if (this.on && u.length) this.give(o, pick(u), null); else this.drop(o); }
  update(dt) {
    const s = Math.min(dt, .05), { S } = this, w = this.w = (this.w || 0) + s; if (!this.live) return; if (this.on) this.t += s; const u = this.up;
    for (const p of u) {
      const k = p.k, sick = this.has(p); if (p.bot) this.on ? this.think(p, s) : steer(p, 0, 0); if (k.safe > 0) k.safe -= s; run(p, s, { sp: sick ? 5.95 : 5.3, grip: 12 });
      for (const d of this.desks) { const dx = k.x - d.x, dz = k.z - d.z, ox = DX + .32 - Math.abs(dx), oz = DZ + .32 - Math.abs(dz); if (ox > 0 && oz > 0) { if (ox < oz) k.x += Math.sign(dx || 1) * ox; else k.z += Math.sign(dz || 1) * oz; } } fence(k, this.HX, this.Z0, this.Z1); if (sick && !(k.stun > 0)) p.hero.act(p.hero.speed > .8 ? 'run' : 'sneeze', 'dizzy');
    }
    if (this.on) for (const o of this.germs) { const p = o.p; if (!p) continue; o.t -= s; if (o.t <= 0) { this.burst(o); continue; } if (!(p.k.stun > 0)) { const q = u.find(q => q.up && q !== p && !this.has(q) && !(q.k.safe > 0) && Math.hypot(p.k.x - q.k.x, p.k.z - q.k.z) < 1.15); if (q) this.give(o, q, p); } }
    for (const o of this.germs) if (o.p) { // it swells, and it beats faster and faster: nobody is told exactly when
      const k = o.p.k, f = clamp(1 - o.t / o.all), e = 1 - Math.exp(-s * 14); o.x = lerp(o.x, k.x, e); o.z = lerp(o.z, k.z, e); o.y = lerp(o.y, 2.2 + f * .35, e); o.ph = (o.ph || 0) + s * (3 + f * f * 16); const beat = Math.abs(Math.sin(o.ph)) * (.08 + f * .2); o.g.position.set(o.x, o.y, o.z); o.g.scale.setScalar(.7 + f * .5 + beat); o.g.rotation.set(0, Math.sin(w * 3) * .5, Math.sin(o.ph) * .15 * f); o.ring.position.set(k.x, .06, k.z); o.ring.scale.setScalar(1 + beat); o.ring.material.color.set(f > .72 && Math.sin(o.ph) > 0 ? HOT : GREEN).multiplyScalar(1.4); if (Math.random() < s * (2 + f * 7)) S.fx.puff(o.x, o.y - .3, o.z, 1, .8, GREEN, .5); const n = o.ph / Math.PI | 0; if (this.on && n !== o.tk) { o.tk = n; S.A.play('tick', 1 + f * .6, k); }
    }
    apart(u, .8); this.haunts(s);
  }
  dispose() { this.S.E.scene.remove(this.air); super.dispose(); }
}
