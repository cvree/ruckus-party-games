// DON'T FLINCH. Everybody on a button, one signal, and a small theatre that lies.
// Let go early, or let go last, and your own button punches you. The last one standing wins.
import * as THREE from 'three';
import { mat } from '../core/materials.js';
import { sculpt, S as D, clamp, lerp } from '../core/sdf.js';
import { G, put, gold, curtain, text } from '../core/set.js';
import { merge, at } from '../core/geo.js';
import { el, img } from '../ui.js';
import { pick, shuffle } from '../show.js';
import { prizes, LOOKS } from './trust.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z); let GEO; const INK = '#14110d', Z = 1.7, PZ = 2.75;
const geos = () => GEO ||= {
  fluff: sculpt((x, y, z, c) => c.add(D.sphere(x, y, z, .6) + .1 * Math.sin(x * 11 + y * 5) * Math.sin(y * 9 + z * 7), 0, '#ffffff'), [-.8, -.8, -.8, .8, .8, .8], .08),
  spring: merge(Array.from({ length: 6 }, (_, i) => [G.torus(.2, .045).clone().rotateY(Math.PI / 2 + .25), '#ffffff', at(i / 6 + .06, 0, 0)])),
  glove: sculpt((x, y, z, c) => { c.add(D.ell(x - .3, y, z, 1, .8, .82), 0, '#a82418').add(D.cap(x, y, z, .1, .5, .55, .9, .35, .75, .34), .12, '#a82418').add(D.cyl(y, x + .85, z, .55, .28, .1), .08, '#d9cdae'); }, [-1.3, -1.1, -1.1, 1.5, 1.1, 1.3], .09),
};
// ---- what the little screen can show
const draw = { star(c) { c.fillStyle = '#e3a81b'; c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - Math.PI / 2, r = i % 2 ? 82 : 190; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }, circle(c) { c.fillStyle = '#5c6b45'; c.beginPath(); c.arc(0, 0, 160, 0, 7); c.fill(); }, moon(c) { c.fillStyle = '#7fb8ff'; c.beginPath(); c.arc(0, 0, 165, .6, 5.6); c.arc(75, -12, 128, 5.2, .95, true); c.fill(); }, heart(c) { c.fillStyle = '#a8443a'; c.beginPath(); c.moveTo(0, 160); c.bezierCurveTo(-270, -20, -130, -230, 0, -80); c.bezierCurveTo(130, -230, 270, -20, 0, 160); c.fill(); }, square(c) { c.fillStyle = '#6e5a78'; c.fillRect(-140, -140, 280, 280); }, five(c) { c.fillStyle = '#e3a81b'; c.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = i % 2 ? 120 : 185; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }, duck(c) { c.fillStyle = '#ffd21f'; c.beginPath(); c.ellipse(-20, 60, 150, 90, 0, 0, 7); c.fill(); c.beginPath(); c.arc(60, -60, 82, 0, 7); c.fill(); c.fillStyle = '#ff7a1a'; c.beginPath(); c.moveTo(130, -75); c.lineTo(200, -45); c.lineTo(130, -30); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(80, -80, 14, 0, 7); c.fill(); } };
// ---- the rules. Each has a real signal and a drawer full of fakes
const RULES = [
  { t: 'when you see a STAR', p: 'Wait for the star', cue: T => T.show('star'), fakes: [T => T.show('circle'), T => T.show('five'), T => T.show('moon'), T => T.show('heart')] },
  { t: 'when the curtain opens ALL THE WAY', p: 'Curtain all the way open', shut: 1, cue: T => { T.openG = 1; T.snap = 1; T.show('star', 1); }, fakes: [T => T.peek(.35), T => T.peek(.6), T => T.peek(.12)] },
  { t: 'when a STAR and a MOON are up together', p: 'Star and moon together', cue: T => T.show('star+moon'), fakes: [T => T.show('star'), T => T.show('moon+heart'), T => T.show('five+moon'), T => T.show('star+star')] },
  { t: 'when the SANDWICH drops', p: 'Wait for the sandwich', sand: 1, cue: T => { T.sv = -.1; T.drop = 1; T.S.A.play('down'); }, fakes: [T => T.jig(.35), T => T.jig(.75), T => T.show('star', 0, 1)] },
  { t: 'at ANYTHING except the duck', p: 'Anything but the duck', cue: T => T.show(pick(['star', 'heart', 'moon', 'circle'])), fakes: [T => T.show('duck'), T => T.show('duck'), T => T.show('duck+duck')] },
  { t: 'when it says GO', p: 'Wait for GO', cue: T => T.show('#GO'), fakes: [T => T.show('#GOAT'), T => T.show('#NO'), T => T.show('#3'), T => T.show('#GONE'), T => T.show('#1')] },
];
const HECK = [{ id: 'horn', t: 'Horn', c: '#e3a81b' }, { id: 'boo', t: 'BOO!', c: '#a8443a' }, { id: 'fluff', t: 'Throw fluff', c: '#8fb3a6' }, { id: 'sneeze', t: 'Sneeze', c: '#7f9a4a' }];
export class Flinch {
  static info = { need: k => k.phones >= Math.min(2, k.people) ? '' : 'Connect one more phone to unlock.' };
  constructor(S) { this.S = S; this.g = new THREE.Group(); S.E.scene.add(this.g); this.t = 0; this.open = this.openG = 0; this.in = []; this.pods = new Map(); this.outs = 0; this.build(); }
  build() {
    const g = this.g; put(g, new THREE.CircleGeometry(60, 48).rotateX(-Math.PI / 2), { color: '#4a3c2c', roughness: 1, pat: 'velvet', p: [0, 1.6, 0, 0], rim: .3 }); for (let i = 0; i < 12; i++) { const a = i / 12 * 3 + .08, r = 24 + i % 3 * 5; put(g, G.ball(1, 28), { color: ['#3a3028', '#4a3626', '#2f2b24'][i % 3], roughness: 1, pat: 'velvet', p: [0, 1.2, 0, 0], rim: .7 }, -Math.cos(a) * r, -1.5, -Math.sin(a) * r - 4, 0, i, 0, [9, 4 + i % 4, 7]); }
    const sun = new THREE.Mesh(G.disc(7.5), new THREE.MeshBasicMaterial({ color: new THREE.Color('#c9591c').multiplyScalar(1.2), fog: false })); sun.position.set(0, 7, -46); sun.scale.setScalar(1.7); g.add(sun);
    for (const [x, z, s, r] of [[-11, -7, 1.3, .3], [11.6, -9, 1.6, 2.6], [-16, -14, 1.5, 1], [17, -3, 1, .5]]) { const c = new THREE.Group(); c.position.set(x, 0, z); c.rotation.y = r; c.scale.setScalar(s); g.add(c); for (const [a, b, d, col, l] of [[0, .8, 0, '#7a3d1c'], [1.35, .8, .4, '#5c6b45'], [.6, 2.4, .1, '#6d746f'], [-1.5, .55, .8, '#a82418', 1]]) put(c, G.cyl(.62, .62, 1.55, 9), { color: col, roughness: .8, rim: .5 }, a, b, d, l ? Math.PI / 2 : 0, 0, l ? .4 : 0); }
    // the theatre
    const b = this.booth = new THREE.Group(); b.position.set(0, 0, -2.4); g.add(b); const wood = { color: '#5a3a22', roughness: .5, pat: 'wood', p: [1.2, .8, 0, 0], clearcoat: .4 }, stripe = i => i % 2 ? '#d9cdae' : '#a82418'; put(b, G.box(6.6, 1.9, 2, .12), wood, 0, .95, 0); for (const x of [-3, 3]) put(b, G.box(.6, 4.6, 2, .12), wood, x, 3.8, 0); put(b, G.box(7.2, .7, 2.3, .14), wood, 0, 6.1, 0); put(b, G.box(6.9, .26, 2.3, .08), gold, 0, 1.96, 0); for (let i = 0; i < 11; i++) { put(b, G.box(.62, 1.1, .18, .08), stripe(i), -3.1 + i * .62, 5.8, 1.22, .25); put(b, G.cyl(.31, .31, .18, 20), stripe(i), -3.1 + i * .62, 5.27, 1.35, Math.PI / 2 + .25); }
    this.cv = document.createElement('canvas'); this.cv.width = 768; this.cv.height = 512; this.tx = new THREE.CanvasTexture(this.cv); this.tx.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Mesh(G.plane(5.5, 3.67), new THREE.MeshBasicMaterial({ map: this.tx, color: new THREE.Color(1.35, 1.35, 1.35) })); s.position.set(0, 3.78, -.3); s.userData.noBatch = 1; b.add(s); this.cu = [-1, 1].map(k => { const c = curtain(b, 2.9, 3.7, '#7a1c14', k * 1.42, 3.8, .35, k); return c; });
    this.sw = new THREE.Group(); this.sw.position.set(0, 4.1, .1); b.add(this.sw); this.sw.visible = false; this.sw.userData.noBatch = 1; put(this.sw, prizes().sand, LOOKS.sand); put(this.sw, G.cyl(.03, .03, 3, 6), '#ffffff', 0, 2, 0);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) { put(g, G.box(1.36, 1.1 + k * .28, 1.5, .12), { color: k % 2 ? '#d9cdae' : '#a82418', roughness: .8 }, s * (4.85 + k * 1.38), .55 + k * .14, -2.2 + k * .25); } // the bleachers, for people with opinions
    this.balls = []; this.sweat = Array.from({ length: 8 }, (_, i) => { const m = put(g, G.ball(.1, 10), { color: '#b8c4a8', roughness: .1, clearcoat: 1, rim: 1 }); m.visible = false; m.userData.noBatch = 1; return { m, k: i / 8, p: i }; }); this.blank();
  }
  blank() { const c = this.cv.getContext('2d'); const q = c.createRadialGradient(384, 256, 20, 384, 256, 430); q.addColorStop(0, '#e6dcc0'); q.addColorStop(1, '#a08c5c'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = q; c.fillRect(0, 0, 768, 512); this.tx.needsUpdate = true; this.pic = null; }
  show(k, quiet, soft) { this.blank(); this.pic = k; const c = this.cv.getContext('2d'); c.lineWidth = 16; if (k[0] === '#') text(c, k.slice(1), 384, 266, 250, INK, { max: 700 }); else { const l = k.split('+'); l.forEach((n, i) => { c.save(); c.translate(384 + (i - (l.length - 1) / 2) * 350, 260); c.scale(l.length > 1 ? .85 : 1.08, l.length > 1 ? .85 : 1.08); draw[n](c); c.restore(); }); } this.tx.needsUpdate = true; if (!quiet) this.S.A.play(soft ? 'pop' : 'hit'); this.S.E.shake(.12); if (!quiet) this.S.after(.85, () => { if (this.pic === k && !this.cueAt && this.live) this.blank(); }); }
  peek(k) { this.openG = k; this.S.A.play('creak'); this.S.after(.5, () => { if (this.live && !this.cueAt) this.openG = 0; }); }
  jig(k) { this.jit = k; this.S.A.play('creak', 1.2); }
  /** One plinth each: a button on top, and underneath it, on a spring, the consequences. */
  pod(p, x) {
    const g = new THREE.Group(); g.position.set(x, 0, PZ); this.g.add(g); put(g, G.cyl(.5, .6, .8, 28), { color: '#d9cdae', roughness: .5, clearcoat: .5 }, 0, .4, 0); put(g, G.cyl(.62, .62, .12, 28), gold, 0, .84, 0); const b = put(g, G.ball(.42, 24), { color: p.color, roughness: .25, clearcoat: 1, rim: .8 }, 0, .9, 0); b.scale.y = .62; b.userData.noBatch = 1;
    const gl = new THREE.Group(); gl.userData.noBatch = 1; gl.visible = false; gl.position.set(0, .8, 0); gl.quaternion.setFromUnitVectors(V(1, 0, 0), V(0, .75, -.66).normalize()); g.add(gl); const f = put(gl, geos().glove, { vertexColors: true, roughness: .3, clearcoat: 1, rim: .8 }); f.scale.setScalar(.72); const sp = put(gl, geos().spring, { color: '#c9d3ea', metalness: .8, roughness: .3 }); this.pods.set(p, { g, b, gl, f, sp, x, k: 0, dn: 0 });
  }
  get up() { return this.c.filter(p => p.h3 > 0 && !p.away); }
  hearts(p) { this.S.ui.tag(p, p.name, this.lives > 1 ? '♥'.repeat(Math.max(0, p.h3)) : ''); }
  // ---------------------------------------------------------------- the game
  async play() {
    const { S } = this, P = S.players, c = this.c = P.filter(p => p.bot || S.hands.includes(p)), rest = P.filter(p => !c.includes(p)), n = c.length; this.lives = n < 4 ? 2 : 1;
    await S.intro({ name: 'Don’t Flinch', how: 'Hold your button. Let go on the signal. Too soon or too late, and it punches your head off.', song: 'duel', mood: 'gold', c: '#c22a1a', set: () => { S.W.solo(true); c.forEach((p, i) => { const x = (i - (n - 1) / 2) * Math.min(2.7, 13.4 / n); p.h3 = this.lives; p.fo = 0; this.pod(p, x); this.home(p); this.hearts(p); }); rest.forEach(p => this.seat(p)); this.frame(); S.E.shadowSize(13); } });
    for (const p of rest) this.heck(p); this.ru = S.ui.stat(''); const inn = S.ui.stat('Still in', n); this.chip = () => { inn.set(this.up.length); S.ui.panel(this.ru, inn); };
    let nul = 0, x = 0; const bag = shuffle(RULES); while (this.up.length > 1 && nul < 3 && x < 16) { const w = await this.round(bag[x++ % bag.length]); nul = w ? 0 : nul + 1; }
    this.live = 0; S.ui.unpin(); const r = S.rank(c, p => p.h3 > 0 && !p.away ? 1e6 : p.fo); if (r[0][0].fo && r[0][0].h3 <= 0) return; for (const p of rest) S.give(p, 4); for (const p of c) p.hero.lookAt = null; this.openG = 1; this.blank(); await S.crown(r, r[0].length > 1 ? 'Nobody could separate them. We tried a crowbar' : pick(['Nerves of steel. Liver of felt', 'Did not blink. Could not, probably', 'Outstanding work with one finger', 'Dead inside, which helped']), { t: 3.4 });
  }
  frame(k = 0) { this.S.E.shot([0, 5 - k * .3, 17.2 - k * 1.6], [0, 3.05, 0], 34, k ? .22 : 1.4); }
  home(p) { const { S } = this; S.put(p, this.pods.get(p).x, 0, Z, 0); p.hero.root.scale.setScalar(1.12); p.hero.act('idle', 'angry'); }
  seat(p) { const i = this.outs++, s = i % 2 ? 1 : -1, k = i >> 1; p.st = [s * (4.85 + k * 1.38), 1.1 + k * .28, -2.1 + k * .25, -s * .35]; if (!this.pods.has(p)) { this.S.put(p, ...p.st); p.hero.act('idle', 'sly'); } return p.st; }
  heck(p) { if (!p.bot) this.S.screen(p, { k: 'heckle', q: 'Make them flinch', opts: HECK, cd: 3.5 }); if (p.local) this.S.ui.help(''); }
  async round(R) {
    const { S } = this, x = this.x = (this.x || 0) + 1, u = this.up, first = S.touch && S.local && u.includes(S.local) && S.flOff === undefined; this.cueAt = 0; this.due = 0; this.fast = null; this.hit = []; this.live = 0; this.end = 0; this.hits = 0; this.in = u; this.fired = new Map(); this.at = new Map(); this.armed = new Set(); this.blank(); this.openG = R.shut ? 0 : 1; this.snap = 0; this.sw.visible = !!R.sand; this.sy = 0; this.sv = 0; this.drop = 0; this.jit = 0;
    for (const p of u) { p.hero.act('idle', 'angry'); p.hero.lookAt = V(this.pods.get(p).x * .3, 4.4, 12); } this.frame(); S.A.song('duel'); if (u.length === 2 && this.c.length > 2 && !this.duel) { this.duel = 1; S.val_(`${u[0].name} against ${u[1].name}. One of you is about to lose a face.`); } this.ru.firstChild.data = R.p; this.chip(); S.ui.slam(`Go ${R.t}`, '', { t: 2, size: 'hi' });
    for (const p of u) if (!p.bot) S.screen(p, { k: 'flinch', x, tip: 0 }); else S.after(.4 + Math.random() * 1.1, () => this.x === x && this.armed.add(p)); if (u.includes(S.local)) S.ui.help(S.touch ? 'Hold a finger on the screen. Lift it on the signal' : 'Hold [space] or the mouse, let go on the signal'); await S.wait(1.9);
    const nag = S.now + 3, lim = S.now + 9; let nd = 0; const no = () => this.in.filter(p => !this.armed.has(p) && !p.away); await S.until(() => { if (S.now > nag && !nd) { nd = 1; const w = no(); if (w.length) S.val_(`${w.map(p => p.name).join(' and ')}, finger on the bloody button.`); } return !no().length || S.now > lim; });
    const late = no(); if (late.length >= this.in.length) return 0; this.in = this.in.filter(p => this.armed.has(p) && !p.away); if (late.length) { this.bonk(late, 'NOBODY HOME'); await S.wait(1.6); if (this.in.length < 2) return 1; }
    // everybody is holding. Now make them suffer
    this.live = 1; S.A.song(null); S.E.dimG = .22; this.frame(1); S.W.hypeG = 0; this.in.forEach((p, i) => p.hero.feel(i % 2 ? 'scared' : 'effort')); const F = shuffle(R.fakes), rest = async s => { const e = S.now + s; await S.until(() => this.early() || S.now >= e); return this.end; }; let out = await rest(1.1 + Math.random() * 1.3);
    for (let i = 0, n = pick([1, 1, 2, 2, 3]); i < n && !out; i++) { F[i % F.length](this); for (const p of this.in) if (p.bot && Math.random() < .13 - p.skill * .09) S.after(.2 + Math.random() * .3, () => this.fire(p, x, performance.now())); out = await rest(1.1 + Math.random() * 1.6); }
    if (!out) { R.cue(this); this.due = 1; await S.until(() => this.cueAt); S.A.play('whistle'); for (const p of this.in) if (p.bot) { const ms = 280 + (1 - p.skill) * 220 + Math.random() * 200; S.after(ms / 1000, () => this.fire(p, x, this.cueAt + ms)); } let f = 0; const lim = S.now + 3; await S.until(() => { const k = this.in.filter(p => this.fired.has(p)).length; if (k && !f) f = S.now + (S.touch ? 1.6 : 1); return k >= this.in.length || f && S.now > f || S.now > lim; }); }
    this.live = 0; S.E.dimG = 0; this.frame(); const r = out ? this.hits : this.judge(first) || this.hits; if (r) this.praise(x); await S.wait(r ? 2.1 : 1.9); S.ui.unpin(); return r;
  }
  /** Only when the round is over and nobody is holding: who was quickest, and who still has a head. Sooner would be a false signal. */
  praise(x) {
    const { S } = this, ok = this.in.filter(p => p.h3 > 0 && !p.away && !this.hit.includes(p)), v = this.hit[0] && this.pods.get(this.hit[0]); let l = ok.filter(p => p !== this.fast).sort((a, b) => !!a.bot - !!b.bot); l = l.filter((p, i) => !p.bot || i < 3); if (ok.includes(this.fast)) l.unshift(this.fast);
    for (const p of ok) if (v) p.hero.lookAt = V(v.x, 2, PZ); l.forEach((p, i) => S.after(.7 + i * .15, () => { if (S.game !== this || this.x !== x || this.live) return; const f = p === this.fast; if (f) S.ui.unpin('t' + p.heroId); S.reward(p, f ? 'right' : 'safe', { txt: f ? `FASTEST ${(Math.max(.1, Math.round(this.ft / 20) / 50)).toFixed(2)}` : this.cueAt ? '' : 'HELD IT' }); p.hero.act(f ? 'flex' : 'thumbs', 'joy'); }));
  }
  /** Anyone who let go before the signal. The rest have to hold on while it happens to them. */
  early() {
    const { S } = this; if (this.end) return 1; const l = this.in.filter(p => this.fired.has(p)); this.in = this.in.filter(p => !p.away); if (l.length && l.some(p => S.now - this.at.get(p) > .2)) {
      let lose = l; if (l.length >= this.in.length) { const o = [...l].sort((a, b) => this.fired.get(b) - this.fired.get(a)); if (o.length > 1 && this.fired.get(o[0]) - this.fired.get(o[1]) > this.band(o[0], o[1])) lose = o.slice(1); else { this.end = 1; S.ui.slam('ALL OF YOU', 'There was no signal, you muppets. Again', { t: 1.7, size: 'hi', c: '#c22a1a' }); S.A.play('cough'); S.room('laugh', .6, { big: 1 }); for (const p of l) p.hero.act('shrug', 'shock'); return 1; } }
      for (const p of lose) p.stats.early++; this.in = this.in.filter(p => !lose.includes(p)); this.bonk(lose, 'TOO SOON'); }
    if (this.in.length < 2) this.end = 1; return this.end;
  }
  /** After the real signal: who was slowest, and can we honestly tell? */
  judge(first) {
    const { S } = this, L = S.touch ? S.local : null, all = this.in.filter(p => !p.away), raw = p => this.fired.has(p) ? this.fired.get(p) - this.cueAt : Infinity, soon = all.filter(p => raw(p) < 90); if (soon.length && soon.length < all.length) { for (const p of soon) p.stats.early++; this.bonk(soon, 'TOO SOON'); }
    const l = all.filter(p => !soon.includes(p)); if (!l.length) { S.ui.slam('ALL OF YOU', 'A moment too soon. Again', { t: 1.7, size: 'hi', c: '#c22a1a' }); return 0; } if (l.every(p => raw(p) === Infinity)) { S.ui.slam('HELLO?', 'That was the signal', { t: 1.7, size: 'hi', c: '#8fb3a6' }); return 0; }
    // The phone on the TV sees the signal before AirPlay shows it to everybody else, or its owner watches the late picture. Its time is moved to the middle of the others, and learns as it goes.
    const oth = l.filter(p => p !== L && raw(p) < 1e9).map(raw).sort((a, b) => a - b), off = S.flOff || 0; if (l.includes(L) && raw(L) < 1e9 && oth.length) { const d = clamp(oth[oth.length >> 1] - raw(L), -500, 500); S.flOff = S.flOff === undefined ? d : lerp(S.flOff, d, .35); }
    const ms = p => raw(p) + (p === L ? first ? S.flOff || 0 : off : 0); for (const p of l) S.ui.pin('t' + p.heroId, () => { const v = p.hero.headWorld(V()); v.y += 1.2; return v; }, 'bub', raw(p) > 1e9 ? 'still holding' : `${(Math.max(.1, Math.round(ms(p) / 20) / 50)).toFixed(2)} s`);
    const o = l.filter(p => !(first && p === L)).sort((a, b) => ms(a) - ms(b)), none = o.filter(p => raw(p) === Infinity);
    if (o.length > 1 && raw(o[0]) < 1e9 && ms(o[1]) - ms(o[0]) > this.band(o[0], o[1])) { this.fast = o[0]; this.ft = ms(o[0]); } // only if we can honestly tell
    if (none.length && none.length < l.length) { this.bonk(none, 'ASLEEP'); return 1; } if (soon.length && l.length < 2) return 1;
    for (const k of l.length > 4 ? [2, 1, 3] : [1, 2]) if (o.length > k && ms(o[o.length - k]) - ms(o[o.length - k - 1]) > this.band(o[o.length - k], o[o.length - k - 1])) { this.bonk(o.slice(-k), 'TOO SLOW'); return 1; }
    if (o.length < 2 && first) S.ui.slam('THAT WAS PRACTICE', 'Now it hurts', { t: 1.7, size: 'hi', c: '#8fb3a6' }); else { S.A.play('gasp'); S.ui.slam('TOO CLOSE TO CALL', 'Go again', { t: 1.7, size: 'hi', c: '#8fb3a6' }); } return 0;
  }
  band(a, b) { return 40 + ((a.sync?.rtt || 0) + (b.sync?.rtt || 0)) / 4; }
  gone(p) { if (!this.c?.includes(p) || p.h3 <= 0) return; p.h3 = 0; p.fo = ++this.no; this.in = this.in.filter(q => q !== p); }
  /** The button has had enough of you. */
  bonk(l, why) {
    const { S } = this; this.hits = 1; (this.hit ||= []).push(...l); this.no = (this.no || 0) + 1; for (const p of l) {
      p.h3--; const out = p.h3 <= 0, q = this.pods.get(p), h = p.hero, r = h.root; if (out) p.fo = this.no; const to = out ? this.seat(p) : [q.x, 0, Z, 0]; this.hearts(p); S.ui.pin('t' + p.heroId, () => V(q.x, 3.1, PZ), 'bub', why + '!'); q.gl.visible = true; q.go = 1; q.k = 0; h.lookAt = null; h.act('air', 'dizzy'); S.fx.puff(q.x, 1.5, Z + .5, 7, 4); if (out) { S.splat(p, { y: 0, k: 1.3 }); S.after(1.2, () => { if (S.game !== this || p.away) return; S.put(p, ...to); r.scale.setScalar(.95); h.act('idle', 'sly'); S.fx.puff(to[0], to[1] + .3, to[2] + .5, 6, 3); S.A.play('thud'); this.heck(p); }); continue; } S.splat(p, { burst: false, y: 0 });
      const x0 = r.position.x, s0 = 1.12, s1 = 1.12, sp = pick([-1, 1]); let k = 0; S.fx.job(dt => { k = Math.min(1, k + dt / 1.15); r.position.set(lerp(x0, to[0], k), lerp(0, to[1], k) + Math.sin(k * Math.PI) * 5.2, lerp(Z, to[2], k)); r.scale.setScalar(lerp(s0, s1, k)); h.tilt.rotation.z = sp * k * 12.566; if (k < 1) return true; h.tilt.rotation.z = 0; r.rotation.y = to[3]; S.A.play('thud'); S.fx.puff(to[0], to[1] + .2, to[2] + .5, 6, 3); h.act('collapse', 'dizzy'); S.after(.8, () => { if (h.pose === 'collapse') h.act('idle', 'angry'); }); return false; }); if (!p.bot) S.look('Ouch', 'That was a warning. The next one is a funeral', [p]);
    } S.A.play('boing', .9, l[0] && this.pods.get(l[0])); S.A.D.later(.09, () => S.A.play('slam'), 'glove'); S.E.shake(.8); this.chip?.(); if (l.some(p => p.h3 <= 0)) S.room('laugh', 1.15);
  }
  // ---------------------------------------------------------------- input
  fire(p, x, t) { if (!this.fired || x !== this.x || this.fired.has(p) || !this.armed.has(p)) return; if (!this.live) { this.armed.delete(p); return; } this.fired.set(p, t); this.at.set(p, this.S.now); p.hero.act('point', 'shock'); p.hero.squash(.75, 4); this.S.A.play('latch', 1.1, this.pods.get(p)); }
  act(p, kind, v) {
    if (p.h3 > 0 && this.c?.includes(p)) { if (kind === 'btn' || kind === 'click') return void (!this.live && this.armed?.add(p)); if (kind === 'up' || kind === 'unclick') return this.fire(p, this.x, performance.now()); if (kind === 'arm' && v === this.x && !this.live) this.armed.add(p); if (kind === 'fire' && Array.isArray(v) && Number.isFinite(+v[1])) { const now = performance.now(), y = p.sync; let t = y ? +v[1] + y.off : now - 20; t = clamp(t, now - 700, now); this.fire(p, +v[0], t); } return; }
    if (kind === 'heckle') this.heckle(p, v); else if (kind === 'btn' || kind === 'click') this.heckle(p, pick(HECK).id);
  }
  heckle(p, id) { const { S } = this; if (p.hk > S.now) return; p.hk = S.now + 3.5; p.hero.act(id === 'fluff' ? 'throw' : id === 'sneeze' ? 'sneeze' : 'panic', 'sly'); S.after(1, () => p.hero.act('idle', 'sly')); { const n = { horn: 'horn', boo: 'gasp', fluff: 'fling', sneeze: 'sneeze' }[id] || 'laugh', at = p.hero.root.position; S.A.D.later(n === 'sneeze' ? .17 : 0, () => S.A.D.has(n) ? S.A.D.cue(n, { at, v: -3, p: 3 }) : S.A.play(n, 1, at), 'heckle'); } if (id === 'fluff') { const m = put(this.g, geos().fluff, { color: pick(['#c9a7ff', '#ffb3cf', '#bfe6ff']), roughness: 1, rim: 1 }); m.userData.noBatch = 1; m.position.copy(p.hero.root.position); this.balls.push({ m, vx: ((this.pods.get(pick(this.in))?.x || 0) - m.position.x) * .85, vy: 6, vz: (Z - m.position.z) * .85, l: 2.6 }); } else S.ui.pin('h' + p.heroId, () => { const v = p.hero.headWorld(V()); v.y += .9; return v; }, 'bub', { horn: 'HOOOONK', boo: 'BOO!', sneeze: 'ACHOO!' }[id] || '!'); S.after(1.3, () => S.ui.unpin('h' + p.heroId)); }
  update(dt) {
    const { S } = this, t = this.t += dt; if (this.due) { this.due = 0; this.cueAt = performance.now(); } // the signal is on the screen from this frame
    this.open = this.snap ? this.openG : lerp(this.open, this.openG, 1 - Math.exp(-dt * 9)); for (const c of this.cu) c.userData.open(this.open, t);
    if (this.sw.visible) { if (this.drop) { this.sv -= 30 * dt; this.sy += this.sv * dt; if (this.sy < -2.4) { this.sy = -2.4; if (this.drop === 1) { this.drop = 2; S.A.play('splat'); S.fx.chips(0, 2.4, -1.4, 14, ['#7f9a4a', '#a86a5a', '#e3a81b'], 5); } } } else { this.jit = Math.max(0, this.jit - dt); this.sy = -Math.sin(Math.min(1, this.jit * 2) * Math.PI) * .55; } this.sw.position.set(Math.sin(t * 34) * this.jit * .25, 4.1 + this.sy, .1); this.sw.rotation.z = Math.sin(t * 29) * this.jit * .5; this.sw.children[1].visible = !this.drop; }
    for (const q of this.sweat) { const p = this.live && this.in[q.p % (this.in.length || 1)]; q.m.visible = !!p; if (!p) continue; q.k += dt * .8; if (q.k > 1) q.k = 0; const h = p.hero.headWorld(this.hv ||= V()); q.m.position.set(h.x + Math.sin(q.p * 2.1) * .5, h.y - .2 - q.k * 1.2, h.z + .6); q.m.scale.set(1, 1.5, 1).multiplyScalar(Math.sin(q.k * Math.PI) * .9); }
    if (this.live && !this.cueAt) { this.beat = (this.beat || 0) - dt; if (this.beat < 0) { this.beat = .95; S.A.play('drum', .5); } const l = S.players.filter(p => p.bot && !(p.h3 > 0)); if (l.length && Math.random() < dt * .3) this.heckle(pick(l), pick(HECK).id); }
    for (const [p, q] of this.pods) { const dn = this.armed?.has(p) && !this.fired.has(p) && p.h3 > 0 && this.in.includes(p); q.dn = lerp(q.dn, dn ? 1 : 0, 1 - Math.exp(-dt * 18)); q.b.position.y = .92 - q.dn * .2; if (dn && !q.was && this.live !== 1) S.A.play('tap', .9 + Math.random() * .2, q); q.was = dn; if (!q.gl.visible) continue; q.k += q.go ? dt * 11 : -dt * 1.6; if (q.k > 1) { q.k = 1; q.go = 0; } if (q.k <= 0) { q.gl.visible = false; continue; } const L = .3 + q.k * 1.5; q.f.position.x = L; q.sp.scale.x = L; }
    for (const b of [...this.balls]) { b.vy -= 16 * dt; b.m.position.x += b.vx * dt; b.m.position.y += b.vy * dt; b.m.position.z += b.vz * dt; b.m.rotation.x += dt * 5; b.m.rotation.z += dt * 4; if (b.m.position.y < .55) { b.m.position.y = .55; b.vy = Math.abs(b.vy) * .55; b.vx *= .8; } if ((b.l -= dt) < 0) { this.g.remove(b.m); this.balls.splice(this.balls.indexOf(b), 1); } }
  }
  dispose() { this.S.E.scene.remove(this.g); this.tx.dispose(); this.S.W.solo(false); this.S.E.dimG = 0; for (const p of this.S.players) { p.hero.lookAt = null; p.hero.tilt.rotation.z = 0; p.hero.root.scale.setScalar(1); } }
}
