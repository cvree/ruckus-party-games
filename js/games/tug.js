// TUG OF GORE. A rope, two teams, and a shredder that has been running since March. Whoever mashes hardest keeps their legs.
// Hubert is the referee. When he looks at you, take your hands off.
import * as THREE from 'three';
import { clamp, lerp } from '../core/sdf.js';
import { G, put, sign, text } from '../core/set.js';
import { merge, at } from '../core/geo.js';
import { hazard } from '../core/world.js';
import { C } from '../core/grunge.js';
import { Arena, V, pick, flat, loose, floor, grime } from '../core/arena.js';
import { Hubert, RED } from '../core/hubert.js';
import { teams, ring, TEAM } from '../core/teams.js';
const PIT = 1.5, FIRST = 2.5, EDGE = 1.15, TOP = 13; // how far the rope has to go, and the fastest a thumb is believed
let GEO; const geos = () => GEO ||= { roll: merge([[G.cyl(.62, .62, 4.6, 9), '#4a4e58', at(0, 0, 0, Math.PI / 2)], ...Array.from({ length: 33 }, (_, i) => { const a = i * 2.1; return [G.cone(.17, .44, 4), '#d3dae6', at(Math.cos(a) * .72, Math.sin(a) * .72, -2.1 + i * .131, 0, 0, a - Math.PI / 2)]; })]) };
export class Tug extends Arena {
  static info = { fresh: 1 };
  constructor(S) { super(S); this.T = teams(S.players); this.big = Math.max(...this.T.map(t => t.length)); this.step = this.big > 4 ? 1.02 : 1.3; this.W = FIRST + this.big * this.step + .7; this.o = 0; this.v = 0; this.win = [0, 0]; this.r = 0; this.st = ''; this.build(); }
  build() {
    const g = this.g, W = this.W; for (const s of [-1, 1]) { const w = W - PIT, x = s * (PIT + w / 2), c = TEAM[s < 0 ? 0 : 1].c; floor(g, w, 5.4, (q, a, b, px) => { q.fillStyle = s < 0 ? '#7a4438' : '#3f5a74'; q.fillRect(0, 0, a, b); for (let i = 0; i * px < a; i++) { q.fillStyle = i % 2 ? '#ffffff12' : '#00000014'; q.fillRect(i * px, 0, px - 3, b); } grime(q, a, b, 120); q.globalAlpha = .8; text(q, TEAM[s < 0 ? 0 : 1].n, a / 2, b * .8, 90, c); }, { x, z: .3 }); put(g, G.box(w, 2.6, 5.5, .05), '#3a3833', x, -1.34, .3); put(g, hazard(.34, .1, 5.5, 10), { vertexColors: true }, s * (PIT + .17), .02, .3); }
    put(g, G.box(90, 1, 70, .1), { color: '#1d1c1a', roughness: 1 }, 0, -3.4, 0); put(g, G.box(W * 2 + 14, 11, .5, .05), '#4a443c', 0, 3, -6.4); this.rolls = [-.72, .72].map(x => { const r = put(g, geos().roll, { vertexColors: true, roughness: .4, metalness: .4 }, x, -1.1, .3); r.userData.noBatch = 1; return r; }); put(g, G.box(3, .2, 5.4, .02), { color: '#5a0c08', roughness: .5 }, 0, -2.4, .3);
    sign(g, 5, 1.3, (c, w, h) => { c.fillStyle = C.hazard; c.fillRect(0, 0, w, h); text(c, 'MIND YOUR LEGS', w / 2, h * .54, 82, C.ink, { max: w * .9 }); }, -W * .66, 3.9, -6.1, { k: 1.1 }); this.hub = new Hubert(this.S, g, { z: -4.3, y: -.2, s: 1.15 });
    this.rope = put(g, G.cyl(.09, .09, 1, 6), '#d9c08a', 0, 1, .3, 0, 0, Math.PI / 2); this.rope.scale.y = W * 2 - 1; this.rope.userData.noBatch = 1; this.knot = loose(g); put(this.knot, G.ball(.24, 8), RED); put(this.knot, G.box(.5, .8, .05, .01), RED, 0, -.5, 0); this.knot.position.set(0, 1, .3);
  }
  home(p) { const s = p.team ? 1 : -1, i = this.T[p.team].indexOf(p); return s * (FIRST + i * this.step); }
  async play() {
    const { S, P } = this; for (const p of P) { p.taps = 0; p.rate = 0; p.slips = 0; p.q = 0; } await S.intro({ name: 'Tug of Gore', how: 'Two teams. Mash to pull. Hands off when Hubert looks.', song: 'duel', mood: 'storm', c: C.hazard, set: () => { S.W.solo(true); this.seat(); S.E.shot([0, 3.4, 6], [0, 1, 0], 44, 1, true); S.E.shadowSize(this.W + 3); } });
    this.view(1.8); this.live = 1; this.help('[space] mash', 'Mash'); const { ui } = S; this.score = [ui.pill('RED', 2, 0, TEAM[0].c), ui.pill('BLUE', 2, 0, TEAM[1].c)]; ui.panel(...this.score); S.val_(pick(['First to two. The loser goes in the machine.', 'It is a team building exercise. It builds one team.']));
    for (this.r = 1; Math.max(...this.win) < 2 && !this.gone_; this.r++) { if (this.r > 1) { await ui.wipe('val', () => { this.seat(); this.view(0, true); S.fx.mop(); S.hold(); }); ui.slam(this.win[0] && this.win[1] ? 'DECIDER' : `ROUND ${this.r}`, '', { t: 1, size: 'lo' }); await S.wait(.8); } this.pull(0); await S.countdown('HEAVE!'); await this.round(); }
    const w = this.win[0] > this.win[1] ? 0 : 1, [A, B] = [this.T[w], this.T[1 - w]], top = this.most(p => p.taps, 20), bad = this.most(p => p.slips, 2); this.hub.mood('mean'); if (top) { S.give(top, 2); S.reward(top, 'gold', { txt: 'GREAT MASHER +2' }); await S.wait(1); }
    this.lineup = () => { A.forEach((p, i) => { S.put(p, (w ? 1 : -1) * (this.W * .5) + (i - (A.length - 1) / 2) * 1.35, 0, 1.2); p.hero.act('cheer', 'joy'); }); const x = (w ? 1 : -1) * this.W * .5; S.E.shot([x, 2.7, 9.5 + A.length * .5], [x, 1.4, 1], 36, 3); }; this.title = `${TEAM[w].n} WIN`; await this.finish([A, B], `${TEAM[w].n} keep their legs`, [top && [top, 'Great Masher', ` mashed ${top.taps} times`], bad && [bad, 'Cannot Stop', ` was caught ${bad.slips} times`], [pick(B), 'Mince', ' went in feet first']]);
  }
  view(k, cut) { this.S.E.shot([0, 4.2, 4 + this.W * 1.02], [0, 1.4, -.5], 42, k || 2, cut); }
  seat() { this.o = this.v = 0; this.st = ''; this.hub.mood('mean'); this.hub.laugh(.01); for (const p of this.P) { p.sunk = 0; this.spawn(p, this.home(p), .3, p.team ? -Math.PI / 2 : Math.PI / 2, 1); p.rate = p.q = 0; p.hero.act('pull'); if (p.ring) this.g.remove(p.ring); p.ring = ring(this.g, p, .55); p.ring.position.set(p.k.x, .04, .3); if (!p.bot) this.S.ui.tag(p); } }
  pull(go) { for (const p of this.P) this.S.screen(p, { k: 'mash', t: 'HEAVE', w: `You are ${TEAM[p.team].n}. Mash!`, c: TEAM[p.team].c, f: '#14110d', go, v: go && this.st === 'look' ? 'STOP' : '' }); }
  act(p, kind) { if (kind === 'btn' || kind === 'click') this.tap(p, 1); }
  tap(p, n) {
    if (!this.on || p.away) return; if (this.st === 'look') { if (this.t < this.grace) return; if (this.t > (p.slipT || 0)) { p.slipT = this.t + .5; p.slips++; this.v += (p.team ? -1 : 1) * .32 / this.T[p.team].length; const X = p.hero.root.position; p.hero.feel('shock', .6); p.zap = .5; this.S.fx.stars(X.x, 1.4, .5, 7, '#ff6a5a'); this.S.A.play('glitch', 1.3, X); this.say(X.x, .3, 'CAUGHT', RED); } return; } // one tap too many and your own team pays for it
    p.taps += n; p.q += n; p.pop = 1; if (Math.random() < .12) this.S.A.play('creak', 1, p.hero.root.position);
  }
  async round() {
    const { S, hub } = this; this.t = 0; this.on = 1; this.pull(1); this.lookT = 5 + Math.random() * 3.5; this.looks = 0; const ck = S.ui.clock(); S.ui.panel(this.score[0], ck, this.score[1]); const MAX = 26; await S.until(() => { ck.set(MAX - this.t); if (this.st !== 'look' && this.t > this.lookT && Math.abs(this.o) < EDGE * .82) this.peek(); else if (this.st === 'look' && this.t > this.lookE) { this.st = ''; this.lookT = this.t + 5 + Math.random() * 4; hub.mood('mean'); this.pull(1); S.ui.unslam(); S.A.play('whistle'); } return Math.abs(this.o) >= EDGE || this.t > MAX || this.gone_; });
    this.on = 0; this.st = ''; const w = this.o > 0 ? 1 : 0, L = this.T[1 - w]; this.win[w]++; this.score[w].set(this.win[w]); hub.laugh(1.4); S.ui.slam(`${TEAM[w].n} WIN`, '', { t: 1.5, size: 'lo', c: TEAM[w].c }); for (const p of this.T[w]) p.hero.act('cheer', 'joy'); S.A.play('grind', .7); // in they go, one behind the other
    for (let i = 0; i < L.length; i++) { const p = L[i]; if (p.away) continue; p.sunk = 1; p.hero.act('panic', 'shock'); S.ui.untag(p); p.ring.visible = false; S.hop(p, (p.team ? .3 : -.3), -1, .3, { h: .8, t: Math.min(.42, .22 + i * .05), pose: 'panic', face: 'shock' }).then(() => { if (this.gone_) return; p.stats.falls++; S.splat(p, { y: null, k: .9 }); }); await S.wait(Math.max(.16, 1.3 / L.length)); } S.room('cheer', .2); this.T[w].forEach(p => !p.bot && S.reward(p, 'round')); await S.wait(1.5);
  }
  peek() { const { S, hub } = this; this.st = 'look'; this.looks++; this.grace = this.t + .75; this.lookE = this.t + 1.9 + Math.random() * .7; hub.mood('charge', 3); hub.say('HANDS OFF.', 1.5); S.ui.slam('STOP', '', { t: 1.3, c: RED }); S.A.play('alarm'); for (const p of this.P) p.q = 0; this.pull(1); for (const p of this.P) if (p.bot) p.nerve = Math.random() < .28 - p.skill * .3; }
  gone(p) { p.hero.root.visible = false; if (p.ring) p.ring.visible = false; this.S.ui.untag(p); }
  /** One side's strength is the average of everybody on it, so a short team is not a weak one. */
  power(i) { const l = this.T[i].filter(p => !p.away); return l.length ? l.reduce((a, p) => a + p.rate, 0) / l.length : 0; }
  update(dt) {
    const s = Math.min(dt, .05), { hub, S } = this; for (const r of this.rolls) r.rotation.z += s * (r.position.x < 0 ? -1 : 1) * (this.on ? 5 : 9);
    if (this.on) {
      this.t += s; for (const p of this.P) { if (p.bot) { const want = this.st === 'look' ? (p.nerve && this.t > this.grace ? 5 : 0) : 4.3 + p.skill * 4.2 + Math.sin(this.t * .9 + p.no) * .9; if (Math.random() < want * s) this.tap(p, 1); } p.win_ = (p.win_ || 0) + s; if (p.win_ > .1) { const now = Math.min(TOP, p.q / p.win_); p.rate = lerp(p.rate, now, .28); p.q = 0; p.win_ = 0; } if (this.st === 'look') p.rate *= 1 - s * 6; }
      const a = this.power(0), b = this.power(1), push = (b - a) * (.085 + this.t * .009); this.v = lerp(this.v, push, 1 - Math.exp(-s * 3.5)); this.o += this.v * s; if (this.t > 22) this.o += Math.sign(this.o || 1) * s * .02; const hot = Math.abs(this.o) > EDGE * .7; if (hot && !this.hot) { S.A.play('hurry', 1.2); S.E.shake(.15); } this.hot = hot;
    } const X = this.o * 1.25; this.rope.position.x = X; this.knot.position.x = X; this.knot.position.y = 1 + Math.sin(S.now * 23) * .02; this.rope.position.y = 1 + Math.sin(S.now * 31) * .012;
    if (this.live) for (const p of this.P) { if (p.sunk || p.away || !p.k) continue; const h = p.hero; p.k.x = this.home(p) + X; h.a.pull = this.on ? lerp(h.a.pull || 0, clamp(p.rate / 8), .2) : 0; if (this.on) { if (p.zap > 0) { p.zap -= s; h.act('panic'); } else if (this.st === 'look') h.act('idle', 'scared'); else h.act('pull', 'effort'); } else if (!this.held_) h.act(h.pose === 'cheer' ? 'cheer' : 'pull'); if (p.pop) { p.pop = 0; h.squash(.86, -1); } const jit = this.on ? (Math.random() - .5) * .03 : 0; h.root.position.set(p.k.x + jit, 0, .3); p.ring.position.x = p.k.x; }
    if (this.st !== 'look') hub.look(X, 1, 0); else { const q = pick(this.P); if (Math.random() < .08) hub.look(q.k.x, 1, .5); } hub.update(s);
  }
  dispose() { this.hub.hush(); super.dispose(); for (const p of this.P) { p.ring = null; p.sunk = 0; } }
}
