// LIVE WIRE. Hubert has an extension lead, and it is a skipping rope now. A tap is a hop, holding on is a big jump, and a hop is enough until it is not.
import * as THREE from 'three';
import { clamp, lerp } from '../core/sdf.js';
import { G, put, sign, text } from '../core/set.js';
import { C } from '../core/grunge.js';
import { Arena, V, pick, flat, loose, floor, grime, HEART } from '../core/arena.js';
import { Hubert, RED } from '../core/hubert.js';
const N = 46, HAND = 2.15, LOW = .12, HIGH = .78, PINK = '#ff4fd0', BLUE = '#6fd8ff', T2 = Math.PI * 2, GR = 23, HOP = 5.3, HOLD = .25, CAP = 95;
export class Rope extends Arena {
  static info = { fresh: 1 };
  constructor(S) { super(S); const n = S.players.length; this.gap = n > 8 ? 1.12 : n > 5 ? 1.3 : 1.55; this.W = Math.max(3.1, (n - 1) / 2 * this.gap + 1.7); this.ph = Math.PI; this.turns = 0; this.kind = this.nextK = 'low'; this.boost = 0; this.lag = 0; this.offs = []; this.stop = 0; this.build(); }
  build() {
    const g = this.g, W = this.W; floor(g, W * 2 + 5, 7.4, (c, w, h, px) => { c.fillStyle = '#59615e'; c.fillRect(0, 0, w, h); for (let i = 0; i * px * 1.5 < w; i++) { c.fillStyle = i % 2 ? '#5f6764' : '#525a57'; c.fillRect(i * px * 1.5, 0, px * 1.5 - 3, h); } grime(c, w, h, 240); c.fillStyle = C.hazard; c.fillRect(0, h * .52 - 5, w, 10); }, { z: .2 });
    put(g, G.box(W * 2 + 5.4, 1, 7.8, .1), '#3a3833', 0, -.54, .2); put(g, G.box(90, 1, 70, .1), { color: '#1d1f20', roughness: 1 }, 0, -1.6, 0); put(g, G.box(W * 2 + 16, 11, .5, .05), '#3f4a4c', 0, 3.8, -6.6); sign(g, 5.4, 1.5, (c, w, h) => { c.fillStyle = C.hazard; c.fillRect(0, 0, w, h); text(c, 'DO NOT TOUCH', w / 2, h * .54, 104, C.ink, { max: w * .9 }); }, -W - .6, 5.2, -6.3, { k: 1.1 }); sign(g, 5.4, 1.5, (c, w, h) => { c.fillStyle = '#14110d'; c.fillRect(0, 0, w, h); text(c, '9000 VOLTS', w / 2, h * .54, 120, BLUE, { max: w * .9 }); }, W + .6, 5.2, -6.3, { k: 1.3 });
    for (const s of [-1, 1]) { put(g, G.cyl(.32, .46, HAND, 8), '#6d746f', s * (W + .5), HAND / 2, 0); put(g, G.ball(.4, 8), '#c9d3ea', s * (W + .5), HAND + .1, 0); } // what it is plugged into
    this.hub = new Hubert(this.S, g, { z: -4.6, y: -.2, s: 1.12 }); this.rm = new THREE.MeshBasicMaterial({ color: new THREE.Color(BLUE).multiplyScalar(1.9) }); this.rope = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), this.rm, N); this.rope.frustumCulled = false; this.rope.userData.noBatch = 1; g.add(this.rope); this.glow = flat(new THREE.PlaneGeometry(W * 2, .5), BLUE, .4); g.add(this.glow); this.pose(0);
  }
  /** Where the rope is, from one end (-1) to the other (1). The middle is almost flat, so everybody has the same jump to make. */
  at(u, ph = this.ph) { const r = (1 - Math.abs(u) ** 5) * (HAND - (this.kind === 'high' ? HIGH : LOW)), top = (1 - Math.abs(u) ** 5) * 2.1, c = Math.cos(ph), R = c > 0 ? r : lerp(r, top, -c); return V(u * (this.W + .1), HAND - c * R, -Math.sin(ph) * (1 - Math.abs(u) ** 5) * 2.1); }
  pose(dt) {
    const fat = this.kind === 'high' ? .24 : .13, j = this.on ? .07 : .02, M = new THREE.Matrix4(), q = new THREE.Quaternion(), X = V(1, 0, 0); let a = this.at(-1); for (let i = 0; i < N; i++) { const b = this.at((i + 1) / N * 2 - 1); if (i < N - 1) { b.y += (Math.random() - .5) * j; b.z += (Math.random() - .5) * j; } const d = b.clone().sub(a), l = d.length(); M.compose(a.clone().add(b).multiplyScalar(.5), q.setFromUnitVectors(X, d.normalize()), V(l + .05, fat, fat)); this.rope.setMatrixAt(i, M); a = b; } this.rope.instanceMatrix.needsUpdate = true;
    const c = this.kind === 'high' ? PINK : BLUE; this.rm.color.set(c).multiplyScalar(1.7 + Math.random() * .5); const m = this.at(0); this.glow.position.set(0, .05, m.z); this.glow.material.color.set(c); this.glow.material.opacity = clamp(.75 - m.y * .28); this.hub.reach(0, -this.W * .55, 2.6 - Math.cos(this.ph) * .6, -2.6 - Math.sin(this.ph) * .6, 30); this.hub.reach(1, this.W * .55, 2.6 - Math.cos(this.ph) * .6, -2.6 - Math.sin(this.ph) * .6, 30);
  }
  async play() {
    const { S, P } = this, n = P.length; await S.intro({ name: 'Live Wire', how: 'Jump the rope. Tap is a hop. Hold for a big jump.', song: 'galop', mood: 'night', c: BLUE, set: () => { S.W.solo(true); P.forEach((p, i) => { this.spawn(p, (i - (n - 1) / 2) * this.gap, 0, 0, .8); p.lives = n < 5 ? 3 : 2; p.out = 0; p.jumps = 0; p.crank = 0; p.k.y = p.k.vy = p.k.up = 0; p.k.top = []; p.low = true; this.hearts(p); }); this.cam(1, true); S.E.shadowSize(this.W + 3); } });
    const d = this.W; S.E.shot([0, 3.3, 4.6 + d * 1.28], [0, 1.75, -.8], 42, 1.6); this.jumpers(0); this.live = 1; this.help('[space] tap to hop, hold to jump higher', 'Tap to hop. Hold to jump higher'); this.hub.say('SKIP, IDIOTS.', 1.5); await S.countdown('JUMP!'); this.on = 1; this.jumpers(1); this.say(0, 1.6, 'FIRST TWO ARE FREE', BLUE);
    await S.until(() => this.up.length < 2 && !this.ask_ || this.t > CAP || this.gone_); this.on = 0; await S.wait(.5); this.hub.die(); this.rm.color.set('#26282e'); await S.wait(.7); const g = S.rank(P, p => p.up ? 9999 + p.lives : p.out), a = this.most(p => p.crank, 15), w = g[0][0]; for (const p of g[0]) S.put(p, p.k.x, 0, 0); S.ui.untag();
    await this.finish(g, `${this.turns} turns of the rope`, [a && [a, 'Bad Influence', ` cranked it ${a.crank} times`], [w, 'Good Knees', ` jumped ${w.jumps} times`], g.length > 1 && [g.at(-1)[0], 'Well Done', ' and crispy on the outside']]);
  }
  cam(k, cut) { this.S.E.shot([0, 2.6, 5 + this.W], [0, 2.2, -2], 42, k, cut); }
  jumpers(go) { for (const p of this.up) this.S.screen(p, { k: 'mash', t: 'JUMP', w: 'Tap: hop. Hold: big jump', hold: 1, c: p.color, f: '#14110d', go }); }
  act(p, kind) {
    if (!this.on) return; if (!p.up) { if (kind === 'btn' || kind === 'click') this.tap(p, 1); return; } const k = p.k; if (kind === 'up' || kind === 'unclick') { k.held = 0; return; } if (kind !== 'btn' && kind !== 'click') return; k.held = 1; if (k.y > 0) { k.want = .13; return; } this.jump(p);
  }
  jump(p) { const k = p.k; if (k.stun > 0) return; k.vy = HOP; k.y = .01; k.up = HOLD; k.want = 0; k.from = this.t; p.jumps++; p.hero.squash(1.3, 3); this.S.A.play('boing', p.hero.H.voice || 1, { x: k.x, z: 0 }); }
  // out: you get the handle
  tap(p, n) { if (!this.on || p.up || !p.out || p.away) return; n = Math.min(n, 4); p.crank += n; this.boost = Math.min(1, this.boost + n * .022); if (Math.random() < .25) this.S.A.play('tick', 1.2); }
  /** Everybody sees the rope a little late through AirPlay, so everybody jumps a little late. The middle of everybody's error is taken off everybody. */
  learn(t0) { for (const p of this.up) if (!p.bot && p.k.from !== undefined && Math.abs(p.k.from - t0) < .45 && p.k.y > 0) { const ideal = t0 - .2; this.offs.push(p.k.from - ideal); } if (this.offs.length > 24) this.offs.splice(0, this.offs.length - 24); if (this.offs.length > 2) { const a = [...this.offs].sort((x, y) => x - y); this.lag = clamp(a[a.length >> 1], 0, .2); } }
  pass() { // the rope has just gone under. It is judged a moment later, and the best height around that moment counts
    this.turns++; this.S.A.play('whoosh', this.kind === 'high' ? .8 : 1.15); this.judge = { t: this.t + this.lag, lo: this.kind === 'high' ? HIGH : LOW, t0: this.t, high: this.kind === 'high' }; this.ask_ = 1; if (this.stop === 2) this.stop = 0;
  }
  verdict(j) {
    this.ask_ = 0; const { S } = this, free = this.turns < 3, hit = []; this.learn(j.t0); for (const p of this.up) { const k = p.k, top = Math.max(k.y, ...k.top.filter(q => Math.abs(q[0] - j.t) < .1).map(q => q[1])); if (top > j.lo + .06) { if (j.high && !p.bot && this.t > (k.dg || 0)) { k.dg = this.t + 4; S.reward(p, 'dodge', { txt: 'BIG ONE' }); } continue; } if (k.safe > 0) { k.safe--; continue; } hit.push(p); } const all = !free && this.up.length > 1 && hit.length === this.up.length && hit.every(p => p.lives < 2) && (this.spare ??= 2) > 0; if (all) { this.spare--; S.ui.slam('ALL OF YOU?', 'That does not count. Again', { t: 1.3, size: 'lo', c: RED }); } // somebody has to win
    for (const p of hit) { const k = p.k; S.fx.stars(k.x, 1, .1, 10, j.high ? PINK : BLUE); k.stun = .55; k.y = k.vy = 0; p.hero.act('panic', 'shock'); p.hero.flash?.(1); S.after(.25, () => p.hero.flash?.(0)); S.A.play('glitch', 1.2, { x: k.x, z: 0 }); if (free) { this.say(k.x, 0, 'TICKLES', BLUE); continue; } k.safe = 1; if (all) continue; p.lives--; p.stats.falls++; this.hearts(p); S.E.shake(.25); if (p.lives > 0) { this.say(k.x, 0, pick(['BZZT', 'ZAP', 'CRISPY', 'OW']), BLUE); S.fx.puff(k.x, 1.5, 0, 5, 2, '#3a3833', .7); continue; } this.fry(p); }
    if (hit.length && !free) { this.hub.laugh(.9); if (hit.length > 2) S.room('laugh', .4); } // what comes next, decided while the rope is still at their feet, so its colour shows all the way round
    const t = this.turns, hot = t > 6; this.kind = this.nextK; const r = Math.random(); this.nextK = hot && this.kind === 'low' && r < .36 ? 'high' : hot && r < .12 ? 'high' : 'low'; if (t > 12 && !this.stop && Math.random() < .17) this.stop = 1;
  }
  fry(p) { const { S } = this; p.up = false; p.out = this.turns; S.splat(p, { y: 0, k: 1.1 }); S.ui.untag(p); if (Math.random() < .6) this.hub.say(pick(['OVERCOOKED.', 'DUMB.', 'JUMP HIGHER.', 'SMELLS GOOD.'])); if (p.bot || p.away) { p.lobT = 1; return; } S.after(.9, () => { if (!this.on || p.up) return; S.screen(p, { k: 'mash', t: 'FASTER', w: 'You are out. Mash to speed up the rope', c: RED, f: '#fff', go: 1 }); if (p.local) this.help('[space] mash to speed up the rope', 'Mash to speed up the rope'); }); }
  gone(p) { if (!p.up) return; p.up = false; p.out = this.turns; p.hero.root.visible = false; this.S.ui.untag(p); }
  /** Robots know the trick. Easy ones are late for it. */
  think(p, period) { const k = p.k, b = k.b ||= {}; if (b.turn !== this.turns) { b.turn = this.turns; const e = (.035 + Math.max(0, this.turns - 8) * .0035) * (2.5 - p.skill * 2.2); b.off = (Math.random() + Math.random() - 1) * 2 * e; b.miss = Math.random() < .015 + (1 - p.skill) * .03; b.done = 0; } b.big = this.kind === 'high'; b.at = (b.big ? .33 : .2) + b.off; const left = ((T2 - this.ph) % T2) / T2 * period; if (!b.done && !(k.y > 0) && left < b.at && !(this.stop === 2)) { b.done = 1; if (b.miss) return; k.held = b.big; this.jump(p); } }
  update(dt) {
    const s = Math.min(dt, .05); this.w = (this.w || 0) + s; const { S } = this; if (this.on) {
      this.t += s; this.boost = Math.max(0, this.boost - s * .3); const P = this.period = Math.max(.78, 1.62 - this.turns * .024) * (1 - this.boost * .2); let v = T2 / P;
      if (this.stop && this.ph > Math.PI * .95 && this.ph < Math.PI * 1.2) { if (this.stop === 1) { this.stop = 2; this.stopT = .45 + Math.random() * .6; this.hub.laugh(.6); this.hub.say('WAIT FOR IT.', .9); } } if (this.stop === 2 && this.stopT > 0) { this.stopT -= s; v = 0; } const was = this.ph; this.ph += v * s; if (this.ph >= T2) { this.ph -= T2; this.pass(); } if (this.judge && this.t >= this.judge.t + .09) { const j = this.judge; this.judge = null; this.verdict(j); } for (const p of this.up) if (p.bot) this.think(p, P);
      for (const p of this.P) if (!p.up && p.bot && p.out && (p.lobT -= s) < 0) { p.lobT = .3 + Math.random() * .4; this.tap(p, 1); }
    }
    this.pose(s); if (this.up[0]) { const m = this.at(0); this.hub.look(m.x + Math.sin(this.w) * this.W * .6, 1, 1); } this.hub.update(s); if (!this.live) return;
    for (const p of this.up) { const k = p.k, h = p.hero; if (k.stun > 0) k.stun -= s; if (k.want > 0) k.want -= s; if (k.y > 0) { k.vy -= (k.held && k.up > 0 ? 5 : GR) * s; k.up -= s; k.y += k.vy * s; if (k.y <= 0) { k.y = k.vy = 0; h.squash(.72); if (k.want > 0) this.jump(p); } } (k.top ||= []).push([this.t, k.y]); if (k.top.length > 14) k.top.shift(); h.root.position.set(k.x, k.y, 0); h.root.rotation.y = 0; h.speed = 0; if (!(k.stun > 0)) h.act(k.y > 0 ? 'air' : 'idle', k.y > 0 ? 'joy' : this.kind === 'high' ? 'scared' : 'neutral'); }
  }
  dispose() { for (const p of this.P) p.low = false; this.hub.hush(); super.dispose(); }
}
