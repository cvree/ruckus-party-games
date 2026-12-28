// The way out: a raised walk of floor plates that winds from the lockers to the EXIT. One plate is one point (two on a very long night).
// It only shows the scores. Nothing on it is lucky, nothing can be chosen, and no plate does anything.
import * as THREE from 'three';
import { mat, canvasTex } from './materials.js';
import { merge, at } from './geo.js';
import { G, put, sign, text } from './set.js';
import { hazard } from './world.js';
import { C } from './grunge.js';
const A = 15.2, R = 2.5, B = Math.PI * R, LEN = 3 * A + 2 * B, W = 1.62, Y = .7, PEN = 4.4, SIZE = .82;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, k) => a + (b - a) * k, pick = a => a[Math.random() * a.length | 0];
/** d along the walk, o across it: [x, z, dx, dz]. Three straights and two bends; before 0 is the locker end, after LEN the door. */
const way = (d, o = 0) => {
  let x, z, a; // a: heading, 0 is right, going round anticlockwise as the camera sees it
  if (d < A) { x = -7.6 + d; z = 5.4; a = 0; } else if ((d -= A) < B) { a = d / R; x = 7.6 + Math.sin(a) * R; z = 2.9 + Math.cos(a) * R; } else if ((d -= B) < A) { x = 7.6 - d; z = .4; a = Math.PI; } else if ((d -= A) < B) { a = Math.PI - d / R; x = -7.6 - Math.sin(d / R) * R; z = -2.1 + Math.cos(d / R) * R; } else { x = -7.6 + d - B; z = -4.6; a = 0; }
  const dx = Math.cos(a), dz = -Math.sin(a); return [x - dz * o, z + dx * o, dx, dz];
};
/** Slabs along the walk: [from, to, half width, top, bottom, colour] each. One mesh, a handful of triangles a slab. */
const slabs = list => {
  const p = [], n = [], c = [], K = new THREE.Color(), quad = (a, b, d, e, nx, ny, nz) => { for (const q of [a, b, d, a, d, e]) { p.push(...q); n.push(nx, ny, nz); c.push(K.r, K.g, K.b); } };
  for (const [d0, d1, w, t, b, col] of list) { const P = (d, o, y) => { const q = way(d, o); return [q[0], y, q[1]]; }, m = way((d0 + d1) / 2), [, , x, z] = m; K.set(col); quad(P(d0, w, t), P(d1, w, t), P(d1, -w, t), P(d0, -w, t), 0, 1, 0); K.multiplyScalar(.55); quad(P(d0, w, b), P(d1, w, b), P(d1, w, t), P(d0, w, t), -z, 0, x); quad(P(d1, -w, b), P(d0, -w, b), P(d0, -w, t), P(d1, -w, t), z, 0, -x); quad(P(d0, -w, b), P(d0, w, b), P(d0, w, t), P(d0, -w, t), -x, 0, -z); quad(P(d1, w, b), P(d1, -w, b), P(d1, -w, t), P(d1, w, t), x, 0, z); }
  const g = new THREE.BufferGeometry(); for (const [k, v] of [['position', p], ['normal', n], ['color', c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(v, 3)); g.setIndex(p.map((_, i) => i).slice(0, p.length / 3)); return g;
};
const skin = { vertexColors: true, roughness: .8, metalness: .15, rim: .3, tx: 5, side: 2 };

export class Track {
  constructor(S) {
    this.S = S; const g = this.g = new THREE.Group(); g.userData.world = 1; g.visible = false; S.E.scene.add(g); this.m = mat(skin); this.guests = [];
    const tray = []; for (let d = -PEN; d < LEN + 2; d += 1.2) tray.push([d, Math.min(d + 1.2, LEN + 2), W + .2, Y - .1, Y - .5, C.dark]); put(g, slabs(tray), this.m);
    const legs = []; for (let d = -3; d < LEN + 2; d += 4.3) for (const s of [-1, 1]) { const [x, z] = way(d, s * (W - .1)), low = Math.hypot(x, z) > 8.6 ? 2.7 : .2; legs.push([G.box(.26, low, .26, .01), C.rust, at(x, Y - .4 - low / 2, z)]); }
    // lockers, at the end where everybody starts
    for (let i = 0; i < 5; i++) { const k = at(-12.6 + i * .25, Y, 7.3 - i * 1.02, 0, 1.25), a = (q, c, x, y, z, ...r) => legs.push([q, c, at(x, y, z, ...r).premultiply(k)]), c = ['#5c6b45', '#6d746f', '#7a3d1c', '#5c6b45', '#6d746f'][i]; a(G.box(1, 3.1, .9, .02), c, 0, 1.55, 0); a(G.box(.84, 2.8, .06, .01), i === 2 ? '#1c1a15' : c, 0, 1.55, .46); for (const y of [2.5, 2.3, 2.1]) a(G.box(.5, .07, .05, .01), '#14110d', 0, y, .5); a(G.box(.1, .34, .1, .01), C.hazard, .3, 1.4, .5); if (i === 2) a(G.box(.8, 2.8, .06, .01), c, -.62, 1.55, .84, 0, 1.25); }
    put(g, merge(legs), mat({ ...skin, side: 0 })); put(g, G.box(4.4, .3, 6, .02), this.m, -13, Y - .3, 5.3);
    // the door
    const d = this.door = new THREE.Group(); d.position.set(11.1, Y, -5); d.rotation.y = -.5; g.add(d); const stripe = hazard(4.6, .44, .5, 9); put(d, merge([[stripe, '#ffffff', at(0, 4.2, 0)], [stripe, '#ffffff', at(-2.05, 2.1, 0, 0, 0, Math.PI / 2, .9)], [stripe, '#ffffff', at(2.05, 2.1, 0, 0, 0, Math.PI / 2, .9)], [G.box(1.9, 4, .16, .01), '#8e1410', at(-2.7, 2, .75, 0, .95)], [G.box(.2, .5, .3, .01), C.bone, at(-3.1, 2, 1.25)]]), mat({ ...skin, side: 0 }));
    put(d, G.plane(3.7, 4), new THREE.MeshBasicMaterial({ map: canvasTex(48, 64, c => { const q = c.createLinearGradient(0, 0, 0, 64); q.addColorStop(0, '#6d5a2c'); q.addColorStop(.7, '#e8d9a0'); q.addColorStop(1, '#fff3c4'); c.fillStyle = q; c.fillRect(0, 0, 48, 64); }) }), 0, 2, -.1).castShadow = false;
    this.lamp = sign(d, 3.4, 1.25, (c, w, h) => { c.fillStyle = '#10140c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6f8f3a'; c.lineWidth = 9; c.strokeRect(8, 8, w - 16, h - 16); text(c, 'EXIT', w / 2, h * .54, h * .74, '#b6dc5a'); }, 0, 5.1, .1, { px: 64, k: 1.3 });
    this.marks = [1, 2, 3, 4, 5, 6, 7].map(i => { const n = [0, 1].map(k => sign(g, 1.5, .9, (c, w, h) => text(c, String(i * 10 * (k + 1)), w / 2, h * .54, h, '#14110d'), 0, Y + .03, 0, { px: 48, clear: true })); n.forEach(o => { o.rotation.x = -Math.PI / 2; }); return n; });
  }
  get on() { return this.g.visible; }
  hide() { if (!this.on) return; this.g.visible = false; this.job = null; this.S.ui.spread = false; document.getElementById('hud').classList.remove('track'); for (const p of [...this.guests, ...this.S.players]) p.hero.root.scale.setScalar(1); for (const p of this.guests) p.hero.root.visible = false; this.guests = []; }
  /** How many points it is to the door, so that whoever leads is `far` of the way there. */
  lay(top, far) {
    let T = clamp(top / Math.max(.1, far), Math.max(24, top + 3), Math.max(70, top + 3)); const U = this.U = T > 78 ? 2 : 1, P = Math.ceil(T / U); if (P !== this.P) { this.P = P; const s = LEN / P, l = [[-PEN, -.12, W, Y, Y - .3, '#5a5c50']]; for (let i = 0; i < P; i++) l.push([(i + .05) * s, (i + .95) * s, W, Y, Y - .3, (i + 1) % 10 ? (i + 1) % 5 ? i % 2 ? '#8f8b78' : '#79786a' : '#a0562c' : C.hazard]); l.push([LEN + .1, LEN + 2, W, Y, Y - .3, '#8e1410']); this.plates?.geometry.dispose(); if (this.plates) this.plates.geometry = slabs(l); else this.plates = put(this.g, slabs(l), this.m); }
    this.marks.forEach((n, i) => n.forEach((o, k) => { const at = (i + 1) * 10; o.visible = k === U - 1 && at <= P; if (!o.visible) return; const q = way((at - .5) / P * LEN), [x, z] = way((at - .5) / P * LEN, q[2] >= 0 ? 1.12 : -1.12); o.position.set(x, Y + .03, z); o.scale.setScalar(Math.min(1, LEN / P / 1.05)); }));
  }
  d(score) { return score > 0 ? (Math.max(1, score / this.U) - .5) / this.P * LEN : -1.1; }
  /** Room for everyone: people on the same plate, or nearly, stand side by side, and then behind. */
  seat(ps, f) {
    const out = new Map(), took = []; for (const p of [...ps].sort((a, b) => f(b) - f(a) || a.no - b.no)) { const d0 = this.d(f(p)); let best; find: for (let b = 0; b < 9; b++) for (const o of b % 2 ? [.6, -.6, 0] : [0, 1.12, -1.12]) { const d = Math.max(-PEN + .5, d0 - b * .55), [x, z] = way(d, o), gap = Math.min(9, ...took.map(q => Math.hypot(q[0] - x, q[1] - z))); if (!best || gap > best.gap) best = { d, o, x, z, gap }; if (gap >= 1.22) break find; } took.push([best.x, best.z]); out.set(p, best); } return out;
  }
  stand(p, d, o, y = 0, turn = .5) { const [x, z, dx, dz] = way(d, o), r = p.hero.root; r.position.set(x, Y + y, z); r.rotation.y = Math.atan2(dx, dz) * turn; p.hero.groundY = Y; }
  view(ds, k, cut) { // a camera that holds all of these places, never closer than a small crowd
    let x0 = 99, x1 = -99, z0 = 99, z1 = -99; for (const { d, o } of ds) { const [x, z] = way(d, o); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const x = (x0 + x1) / 2, z = (z0 + z1) / 2, far = Math.max(10.5, (x1 - x0 + 5.4) / 1.02, ((z1 - z0) * .56 + 5.2) / .56) + (z1 - z0) * .4; this.S.E.shot([x * .94, Y + 1 + far * .5, z + far * .87], [x, Y - .3, z], 34, k, cut);
  }
  /** Put everybody where they stood before this round. */
  show(all, gain, far) {
    const { S } = this; this.all = all; this.gain = gain; const was = this.was = p => p.score - (gain.get(p) || 0); this.guests = all.filter(p => !S.players.includes(p)); this.g.visible = true; S.ui.spread = true; document.getElementById('hud').classList.add('track'); S.E.shadowSize(15);
    this.lay(Math.max(1, ...all.map(p => p.score)), far); this.from = this.seat(all, was); this.to = this.seat(all, p => p.score); const rank = this.rank = f => new Map(all.map(p => [p, 1 + all.filter(q => f(q) > f(p)).length])); this.r0 = rank(was); this.r1 = rank(p => p.score);
    for (const p of all) { const f = this.from.get(p); S.put(p, 0, Y, 0); p.hero.root.scale.setScalar(SIZE); this.stand(p, f.d, f.o); p.hero.act('idle', p.away ? 'asleep' : 'neutral'); this.label(p, was(p), this.r0.get(p)); if (gain.get(p)) S.ui.tag(p, p.name, was(p)).firstChild.lastChild.dataset.g = '+' + gain.get(p); if (p.away) S.seats.mark(p); }
    this.S.E.shot([.8, 14.5, 25.5], [0, -.5, .2], 34, 1, true);
  }
  label(p, n, r) { const t = this.S.ui.tag(p, p.name, n); t.firstChild.dataset.r = r; t.classList.toggle('top', r === 1 && n > 0); }
  /** Several people hop at once, along the walk, each by exactly what they earned. Whoever is standing in the way gets shoved. */
  hop(ps, sec, all = this.all) {
    const { S } = this, L = ps.map(p => { const a = this.from.get(p), b = this.to.get(p), g = this.gain.get(p) || 0, moved = b.d - a.d; return { p, a, b, g, n: clamp(Math.round(moved / 2.2), 1, 5), k: 0, i: 0, lag: Math.random() * .12 }; }), still = all.filter(p => !ps.includes(p)); let t = 0, hits = 0; const job = this.job = {};
    for (const q of L) { q.p.hero.act('air', q.p.away ? undefined : 'happy'); q.now = q.a.d; }
    S.fx.job(dt => {
      if (this.job !== job) return false; t += dt; let live = 0;
      for (const q of L) { if (q.done) continue; live++; const { p, a, b } = q, k = clamp((t - q.lag) / (sec * mix(.7, 1, q.n / 5)), 0, 1), u = k * q.n, i = Math.min(q.n - 1, Math.floor(u)), f = u - i, e = (i + Math.min(1, f * 1.15)) / q.n, y = Math.sin(Math.min(1, f * 1.15) * Math.PI) * (1.1 + .5 * (i === q.n - 1)), was = q.now; q.now = mix(a.d, b.d, e); this.stand(p, q.now, mix(a.o, b.o, e), y, k < 1 ? .75 : .5); const X = p.hero.root.position;
        if (i > q.i || k >= 1) { q.i = i; p.hero.squash(.62, -3); S.A.play('thud', k < 1 ? 1.3 : .9, X); S.fx.puff(X.x, Y + .1, X.z, k < 1 ? 3 : 9, k < 1 ? 1.6 : 3.4, '#a39d88', .7); this.label(p, k < 1 ? this.was(p) + Math.round(q.g * i / q.n) : p.score, S.ui.tags.get(p)?.firstChild.dataset.r); }
        for (const o of still) { const s = this.from.get(o); if (s.d > was && s.d <= q.now) { this.knock(o, s, mix(a.o, b.o, e)); hits++; } } for (const o of L) if (o !== q && !o.done && o.now > was && o.now <= q.now && hits < 3 && a.d < o.a.d) { hits++; o.p.hero.squash(.7, 3); o.p.hero.feel('shock', .6); S.A.play('bonk'); }
        if (k >= 1) { q.done = 1; this.from.set(p, b); S.E.shake(.12); S.fx.ring(X.x, Y + .06, X.z, p.color, 1.7); p.hero.act('idle'); S.ui.tags.get(p)?.classList.add('up'); }
      } return live > 0;
    });
  }
  knock(p, s, o) { // elbowed to one side, and back when it is safe
    const { S } = this, X = p.hero.root.position, side = s.o >= o ? 1 : -1; let t = 0; const job = this.job; p.hero.act('panic', p.away ? undefined : 'shock'); p.hero.squash(.7, 4); S.A.play('bonk', .9 + Math.random() * .3, X); S.E.shake(.25); S.W.hype = 1; S.fx.puff(X.x, Y + .8, X.z, 5, 2.6); S.fx.job(dt => { if (this.job !== job) { p.hero.tilt.rotation.z = 0; return false; } t = Math.min(1, t + dt / .75); const k = Math.sin(Math.PI * Math.sqrt(t)); this.stand(p, s.d, s.o + side * k * .8, k * .35); p.hero.tilt.rotation.z = -side * k * .6; if (t < 1) return true; if (p.hero.pose === 'panic') p.hero.act('idle', p.away ? undefined : 'angry'); return false; });
  }
  /** The one thing worth saying about this round: who it is about, and Val's line. */
  story() {
    const { all, r0, r1, was } = this, by = [...all].sort((a, b) => b.score - a.score), top = by.filter(p => r1.get(p) === 1), a = top[0], z = by[by.length - 1], low = by.filter(p => p.score === z.score), first = all.every(p => !was(p)), rose = p => r0.get(p) - r1.get(p), up = [...all].sort((p, q) => rose(q) - rose(p))[0], gap = by[1] ? a.score - by[1].score : 0;
    if (top.length > 2) return { p: top[0], t: `${top.length} people share the lead. Nobody deserves it.` };
    if (top.length > 1) { const p = rose(top[1]) > rose(a) ? top[1] : a; return { p, t: pick([`${a.name} and ${top[1].name} are level. Settle it with a chair.`, `Dead level at the top. ${a.name}, ${top[1].name}: one door.`]) }; }
    if (!first && r0.get(a) > 1) return { p: a, good: 1, up: 1, t: pick([`New leader: ${a.name}. Push them.`, `${a.name} takes the lead. Nobody clapped. I checked.`, `${a.name} is in front. Loosen something above them.`]) };
    if (!first && rose(up) > 2) return { p: up, good: 1, up: 1, t: pick([`${up.name}, up ${rose(up)} places. Over people, mostly.`, `${up.name} climbed ${rose(up)} places. Check their pockets.`]) };
    if (!first && low.length === 1 && all.length > 2 && r0.get(z) < all.length - 1) return { p: z, t: pick([`${z.name} is last now. It suits them.`, `${z.name} fell to last. Straight down, no rope.`]) };
    if (first) return { p: a, good: 1, t: pick([`${a.name} leads. It is early. So was the last one.`, `${a.name} is nearest the door. Do not get attached.`]) };
    if (gap > 11) return { p: a, t: pick([`${a.name} is ${gap} clear. That is just rude.`, `${a.name} can smell the car park. Stop them.`]) }; if (gap && gap < 3) return { p: a, t: `${a.name} leads by a fingernail. Not theirs.` };
    return pick([{ p: a, t: `${a.name} has ${a.score}. I found a hand in that. Is it yours?` }, ...(low.length === 1 ? [{ p: z, t: `${z.name} is last. We have stopped pretending to be surprised.` }, { p: z, t: `${z.name}, you are shit at this. That is feedback.` }] : [])]);
  }
  /** The whole beat, about eight seconds. */
  async play() {
    const { S, all, gain } = this, st = this.story(), go = all.filter(p => gain.get(p)), star = go.includes(st.p) && (st.good || this.r1.get(st.p) < this.r0.get(st.p)) ? st.p : [...go].sort((a, b) => gain.get(b) - gain.get(a))[0], rest = go.filter(p => p !== star), ends = [...all].flatMap(p => [this.from.get(p), this.to.get(p)]);
    S.A.play('grind', .9); await S.wait(.7); this.view(ends, 2.6); await S.wait(.8); // the gains are over their heads
    if (rest.length) { this.hop(rest, 1.45); S.W.hypeG = .6; await S.wait(1.6); } if (star) { this.view([...ends.filter(q => Math.abs(q.d - this.to.get(star).d) < 9), this.from.get(star), this.to.get(star)], 2.4); const n = clamp(Math.round((this.to.get(star).d - this.from.get(star).d) / 2.2), 1, 5), sec = 1.15 * mix(.7, 1, n / 5); S.A.D.cue('tickets', { take: 2, k: 1.12 / sec, at: star.hero.root.position }); this.hop([star], 1.15); await S.wait(1.2); } // the strip is torn off as they land
    for (const p of all) this.label(p, p.score, this.r1.get(p)); const last = Math.min(...all.map(p => p.score)), top = Math.max(...all.map(p => p.score)); for (const p of all) if (!p.away) p.hero.act(p.score === top ? pick(['smug', 'flex']) : p.score === last ? 'sulk' : 'idle', p.score === top ? 'smug' : p.score === last ? 'sad' : 'neutral');
    if (st.good) { S.W.hypeG = 1; S.W.hype = 1; S.reward(st.p, 'round'); S.room('cheer', .5, { big: 1, take: st.up ? 2 : undefined }); } else S.A.play(st.p.score === last ? 'aww' : 'gasp'); const sec = S.val_(st.t); this.view([...all].map(p => this.to.get(p)), 1.6); await S.wait(Math.max(2.2, sec + .3)); S.W.hypeG = .3;
  }
}
