// HEAD COUNT. Hubert's plugs are on the loose, and somebody has to know how many. They do not stand still, and they are not all plugs.
import * as THREE from 'three';
import { clamp, lerp } from '../core/sdf.js';
import { G, put, sign, text } from '../core/set.js';
import { C } from '../core/grunge.js';
import { Arena, V, pick, flat, loose, floor, grime } from '../core/arena.js';
import { Hubert, Staff, RED } from '../core/hubert.js';
const HX = 9.4, Y = C.hazard, near = [5, 3, 2, 1];
/** What is being counted. is: which ones. also: who else is running about. */
const ASK = [
  { q: 'Count the plugs', t: 'COUNT THE PLUGS', is: o => o.kind === 'plug', also: [] },
  { q: 'Only plugs in hats', t: 'ONLY THE ONES IN HATS', is: o => o.kind === 'plug' && o.hat, also: ['plug'], hat: 1 },
  { q: 'Only plugs. Not bulbs', t: 'PLUGS. NOT BULBS', is: o => o.kind === 'plug', also: ['bulb'] },
  { q: 'Only the bulbs', t: 'ONLY THE BULBS', is: o => o.kind === 'bulb', also: ['plug'], of: 'bulb' },
  { q: 'Plugs without a hat', t: 'ONLY THE ONES WITHOUT HATS', is: o => o.kind === 'plug' && !o.hat, also: ['hat'] },
];
export class Count extends Arena {
  static info = { fresh: 1 };
  constructor(S) { super(S); this.acts = []; this.r = 0; this.build(); }
  build() {
    const g = this.g; floor(g, 24, 10.6, (c, w, h, px) => { c.fillStyle = '#7d8a86'; c.fillRect(0, 0, w, h); for (let i = 0; i < 24; i++) for (let j = 0; j < 11; j++) { c.fillStyle = (i + j) % 2 ? '#84918c' : '#76837f'; c.fillRect(i * px, j * px, px - 2, px - 2); } grime(c, w, h, 200); }, { z: -.4 }); put(g, G.box(24.4, 1, 11, .1), '#3a3833', 0, -.54, -.4); put(g, G.box(90, 1, 70, .1), { color: '#22241f', roughness: 1 }, 0, -1.6, 0); put(g, G.box(40, 9, .5, .05), '#55605c', 0, 2.6, -8.4);
    for (const s of [-1, 1]) { put(g, G.box(2.4, 5, 9.6, .08), '#4a524f', s * 12.2, 1.9, -.6); put(g, G.box(.2, 3.4, 8.6, .03), '#15171a', s * 10.98, 1.4, -.6); } // the doors they come out of
    this.hide = [[-4.4, -1.1, 1.5], [3.6, -2.2, 1.7], [.2, 1.1, 1.3]].map(([x, z, h], i) => { const o = loose(g); put(o, G.box(1.9, h, 1.1, .06), i % 2 ? '#a8794a' : '#96693c', x, h / 2, z); put(o, G.box(1.94, .16, 1.14, .02), '#d9c08a', x, h * .62, z); return { x, z, o }; });
    this.hub = new Hubert(this.S, g, { z: -6.3, y: -.3, s: 1.2 }); this.st = new Staff(g, 44); sign(g, 4.6, 1.3, (c, w, h) => { c.fillStyle = C.paper; c.fillRect(0, 0, w, h); text(c, 'STAFF ONLY', w / 2, h * .54, 96, C.ink); }, -7, 3.4, -8.1, { k: 1.1 });
  }
  /** The staff runs past: who, when, which way, how fast. Everybody that matters is in full view at some point. */
  script(A, r) {
    const n = [0, 7, 9, 12][r] + (Math.random() * 6 | 0), L = [], T = [0, 7.5, 9, 10.5][r], mk = (o, kind, hat) => { const s = Math.random() < .5 ? 1 : -1; L.push({ kind, hat, at: Math.random() * T, s, z: -3.9 + Math.random() * 7.1, v: lerp(3.3, 5.4, Math.random()) * (1 + r * .13), how: Math.random(), ...o }); }; for (let i = 0; i < n; i++) mk({}, A.of || 'plug', A.hat ? 1 : 0); const d = [0, 0, 7, 11][r] + (Math.random() * 3 | 0); for (let i = 0; i < d && A.also.length; i++) { const k = pick(A.also); mk({}, k === 'hat' ? 'plug' : k, k === 'hat' ? 1 : A.hat ? 0 : Math.random() < .25 ? 1 : 0); } if (A.t === ASK[2].t || A.t === ASK[3].t) for (const o of L) if (A.is(o)) o.hat = Math.random() < .2 ? 1 : 0; return L;
  }
  async play() {
    const { S, P } = this, n = P.length; for (const p of P) { p.n = 0; p.err = 0; p.exact = 0; } await S.intro({ name: 'Head Count', how: 'Count them. Closest number wins.', song: 'sneak', mood: 'day', c: Y, set: () => { S.W.solo(true); this.seat(); S.E.shot([0, 3, 8], [0, 2.4, -4], 42, 1, true); S.E.shadowSize(13); } });
    this.live = 1; this.hub.say('MY PLUGS! COUNT THEM!', 1.7); const order = [ASK[0], pick([ASK[1], ASK[4]]), pick([ASK[2], ASK[3]])]; await S.countdown('COUNT!'); for (this.r = 1; this.r <= 3 && !this.gone_; this.r++) await this.round(order[this.r - 1]);
    const g = S.rank(P, p => this.tot.get(p) || 0), w = g[0][0], a = this.most(p => p.exact, 2); this.lineup = w => { S.ui.unpin(); this.st.clear(); this.seat(1); const x = w.hero.root.position.x; S.E.shot([x * .8, 3, 13.5], [x, 1.4, 4], 34, 3); }; await this.finish(g, w.exact > 2 ? 'Three out of three. Unsettling' : 'Can use all ten fingers', [a && [a, 'Human Calculator', ` was exactly right ${a.exact} times`], g.length > 1 && [g.at(-1)[0], 'Numbers Are Hard', ` was ${g.at(-1)[0].err} out altogether`]]);
  }
  /** In the front row, backs to us, watching. turn: facing us. */
  seat(turn) { const { P } = this, n = P.length, gp = Math.min(1.7, 17 / n); P.forEach((p, i) => { this.spawn(p, (i - (n - 1) / 2) * gp, 5.4 - (turn ? 1.2 : 0), turn ? 0 : Math.PI, .62); p.hero.act('idle', 'neutral'); }); }
  act(p, kind, v) { if (!this.open) return; if (kind === 'n') p.n = clamp(Math.round(+v) || 0, 0, 99); else if (kind === 'btn' || kind === 'click') p.n = Math.min(99, p.n + 1); else if (kind === 'btn2') p.n = Math.max(0, p.n - 1); else return; this.mine?.set(p.local && S_SHOW(this.S) ? p.n : '?'); if (!p.bot) p.hero.squash(.8, 2); }
  async round(A) {
    const { S, P, st, hub } = this, r = this.r; if (r > 1) { await S.ui.wipe('val', () => { S.ui.unpin(); S.fx.mop(); st.clear(); this.seat(); }); } S.E.shot([0, 10.6, 13.6], [0, .4, -.9], 46, r > 1 ? 9 : 2.6, r > 1); this.q = A; for (const b of this.hide) b.o.visible = true; for (const p of P) { p.n = 0; p.got = null; } this.open = 1; for (const p of P) S.screen(p, { k: 'count', x: `${r}${Math.random()}`, q: A.q, go: 1 }); this.help('[space] saw one  [E] one less', 'Tap for each one you see'); this.mine = S.local ? S.ui.stat('You', S_SHOW(S) ? 0 : '?') : null; const what = S.ui.stat(A.q); S.ui.panel(...[what, this.mine].filter(Boolean)); S.ui.slam(A.t, `Round ${r} of 3`, { t: 1.8, size: 'md', c: Y }); S.A.play('bell'); await S.wait(1.7);
    const L = this.L = this.script(A, r).sort((a, b) => a.at - b.at), N = L.filter(A.is).length; this.acts = []; this.t = 0; this.on = 1; await S.until(() => this.t > 2 && !L.length && !this.acts.length || this.t > 26 || this.gone_); this.on = 0; S.ui.slam('HOW MANY?', 'Last chance to change it', { t: 1.6, size: 'lo', c: Y }); S.A.play('hurry', 1); await S.wait(2.6); this.open = 0; for (const p of P) if (p.bot) { const e = Math.random() < .3 - r * .06 + p.skill * .4 ? 0 : (1 + Math.random() * (3.4 - p.skill * 3.4 + r * .5) | 0) * (Math.random() < .6 ? -1 : 1); p.n = Math.max(0, N + e); } S.look('Look up!', 'How many was it?'); S.ui.help(''); await this.reveal(A, N);
  }
  /** They line up and get counted, out loud. Then everybody finds out. */
  async reveal(A, N) {
    const { S, P, st, hub } = this; S.ui.panel(); st.clear(); for (const b of this.hide) b.o.visible = false; const cols = Math.min(10, Math.ceil(N / 2)), row = []; for (let i = 0; i < N; i++) { const c = i % cols, l = i / cols | 0; row.push([(c - (cols - 1) / 2) * 1.35, -1.9 + l * 1.5]); } const wide = Math.max(12.4, 5.4 + (Math.min(.85 * (P.length - 1), 8) + .7) / .755); S.E.shot([0, wide * .46, wide], [0, .9, .3], 46, 3); P.forEach(p => { p.hero.root.rotation.y = 0; p.hero.act('think', 'scared'); S.ui.tag(p, p.bot ? '' : p.name + ' ', p.n); }); S.breath(1); const big = S.ui.stat('There were', 0); S.ui.panel(big); const gap = Math.min(.26, 3.2 / N); for (let i = 0; i < N && !this.gone_; i++) { const o = { kind: A.of || 'plug', hat: A.hat ? 1 : 0 }; st.add({ ...o, x: row[i][0], z: row[i][1], sq: 1, s: 1.3 }); S.A.play('tile', .8 + i * .03, { x: row[i][0] }); S.fx.puff(row[i][0], .2, row[i][1], 3, 1.6); big.set(i + 1); for (const p of P) if (p.n === i && !p.got) { p.got = 1; p.hero.act('sulk', 'sad'); } await S.wait(gap); }
    await S.wait(.35); S.ui.slam(String(N), '', { t: 1.5, size: 'hi', c: Y }); S.A.play('reveal'); const best = Math.min(...P.map(p => Math.abs(p.n - N))); let worst = 0; for (const p of P) { const e = Math.abs(p.n - N), pt = near[e] || 0; p.err += e; worst = Math.max(worst, e); this.score(p, pt + (e === best ? .5 : 0)); if (!e) { p.exact++; S.reward(p, 'right', { txt: 'EXACTLY' }); p.hero.act('cheer', 'joy'); } else { p.hero.act(e === best ? 'clap' : 'sulk', e === best ? 'happy' : 'sad'); this.say(p.k.x, p.k.z, `${p.n > N ? '+' : '−'}${e}`, e === best ? Y : '#d9cdae'); } } await S.wait(1.3);
    const l = P.filter(p => Math.abs(p.n - N) === worst); if (worst > 1 && l.length < 3) { hub.say('CANNOT COUNT.', 1.3); hub.laugh(1); for (const p of l) { const X = p.hero.root.position; hub.reach(X.x < 0 ? 0 : 1, X.x, 3.4, X.z, 9); p.hero.act('panic', 'shock'); await S.wait(.5); hub.reach(X.x < 0 ? 0 : 1, X.x, .9, X.z, 26); await S.wait(.14); S.A.play('press', 1, X); S.splat(p, { y: 0, k: .8 }); S.ui.untag(p); await S.wait(.2); hub.reach(0); hub.reach(1); } await S.wait(.9); } else await S.wait(.6); S.ui.untag();
  }
  gone(p) { p.hero.root.visible = false; this.S.ui.untag(p); }
  update(dt) {
    const s = Math.min(dt, .05), { st, hub, S } = this; if (this.on) { this.t += s; while (this.L.length && this.L[0].at <= this.t) { const o = this.L.shift(), q = st.add({ kind: o.kind, hat: o.hat, x: -o.s * 11.2, z: o.z, h: o.s * Math.PI / 2, v: o.v, s: 1.45 }); this.acts.push(Object.assign(q, { dir: o.s, z0: o.z, how: o.how, life: 0 })); if (Math.random() < .35) S.A.play('pop', 1.1, q); }
      for (const q of [...this.acts]) { // straight, in a wave, stopping for a look at you, or hopping
        q.life += s; let v = q.v0 ??= q.v; const inside = Math.abs(q.x) < HX - 1; if (q.how > .78 && inside && !q.rest && q.x * q.dir > -2.5) { q.rest = .7; q.was = 1; } if (q.rest > 0) { q.rest -= s; v = 0; q.h = 0; if (q.rest <= 0) q.rest = -1; } else q.h = q.dir * Math.PI / 2; q.v = v; q.x += q.dir * v * s; if (q.how < .3) q.z = clamp(q.z0 + Math.sin(q.life * 3) * .9, -4.3, 3.6); if (q.how > .6 && q.how < .78) { q.y = Math.abs(Math.sin(q.life * 4.2)) * 1.5; } for (const b of this.hide) if (Math.abs(q.x - b.x) < 1.5 && Math.abs(q.z - b.z) < .95) q.z = lerp(q.z, b.z + (q.z > b.z ? 1.05 : -1.05), .2); if (q.x * q.dir > 11.3) { this.acts.splice(this.acts.indexOf(q), 1); st.l.splice(st.l.indexOf(q), 1); } } }
    st.update(s); const a = this.acts[this.acts.length >> 1]; if (a) hub.look(a.x, 1, a.z); else hub.look(Math.sin(S.now) * 3, 1, 5); hub.update(s);
  }
  dispose() { this.hub.hush(); super.dispose(); }
}
/** A number on the TV is no secret, so it is only shown to somebody playing alone. */
const S_SHOW = S => S.humans.length < 2;
