// The party itself: who is here, what happens next, and who gets the points.
import * as THREE from 'three';
import { Engine, V3 } from './core/engine.js';
import { World } from './core/world.js';
import { mat } from './core/materials.js';
import { Hero } from './core/hero.js';
import { HEROES, CAST } from './core/heroes.js';
import { FX } from './core/fx.js';
import { Audio } from './core/audio.js';
import { UI, el, img, face } from './ui.js';
import { connect } from './core/net.js';
import { clamp, lerp } from './core/sdf.js';
import { Tilt } from './games/tilt.js';
import { Pie } from './games/pie.js';
import { Slope } from './games/slope.js';
import { Torch } from './games/torch.js';
import { Wobble } from './games/wobble.js';
import { Cushion } from './games/cushion.js';
import { Trust } from './games/trust.js';
import { Flinch } from './games/flinch.js';
import { Panic } from './games/panic.js';
import { Enemy } from './games/enemy.js';
import { Fetch } from './games/fetch.js';
import { Champs } from './games/champs.js';
import { Damage } from './games/damage.js';
import { Finders } from './games/finders.js';
import { Picker } from './picker.js';
import { Pad } from './pads.js';
import { Seats } from './seats.js';

export const pick = a => a[Math.random() * a.length | 0];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const $ = id => document.getElementById(id);
export const GAMES = { finders: Finders, trust: Trust, flinch: Flinch, panic: Panic, enemy: Enemy, fetch: Fetch, champs: Champs, damage: Damage, tilt: Tilt, slope: Slope, pie: Pie, torch: Torch, wobble: Wobble, cushion: Cushion };
const STATS = ['hits', 'dodges', 'shoves', 'falls', 'wins', 'bells', 'caught', 'boosts', 'sneezes', 'booms', 'early', 'saves', 'bossed', 'finds', 'ink', 'wrecked', 'loot'];
const PTS = [10, 8, 6, 5, 4, 3, 2, 1];

export class Show {
  constructor() {
    this.players = []; this.bench = []; this.timers = []; this.waits = []; this.game = null; this.phase = 'boot'; this.gain = new Map(); this.used = new Set(); this.keys = {}; this.mouse = { x: 0, y: 0, down: false, on: false }; this.now = 0; this.netT = 0; this.deaths = 0; try { this.gore = localStorage.ruckusGore !== 'off'; } catch { this.gore = true; }
  }
  async init(progress = () => {}) {
    const step = async k => { progress(k); await new Promise(r => setTimeout(r)); };
    await Promise.all([document.fonts.load('40px Bowl'), document.fonts.load('20px Typed')].map(p => p.catch(() => 0))); await step(.15);
    this.E = new Engine($('c')); this.E.env(); await step(.25); this.W = new World(this.E); await step(.5); this.fx = new FX(this.E.scene); this.fx.gory = this.gore; this.A = new Audio(); this.ui = new UI(this); this.pad = new Pad(this); this.picker = new Picker(this); this.seats = new Seats(this);
    this.heroes = {}; let i = 0; for (const id of [...CAST, 'val']) { const h = this.heroes[id] = new Hero(id); h.root.visible = false; this.E.scene.add(h.root); await step(.5 + .45 * ++i / 9); } this.val = this.heroes.val; this.val.groundY = 0; this.input();
    this.E.r.compile(this.E.scene, this.E.cam); progress(1);
  }
  // ---------------------------------------------------------------- time
  after(s, f, real) { this.timers.push({ t: s, f, real }); }
  wait(s, real) { const g = this.game; return new Promise((res, rej) => this.timers.push({ t: s, f: res, real, rej, g })); }
  until(fn, max = 1e9) { return new Promise(res => this.waits.push({ fn, res, t: max })); }
  start() { let last = performance.now(); const loop = n => { requestAnimationFrame(loop); const raw = Math.min((n - last) / 1000, .1); last = n; if (this.paused) this.idle(raw); else this.frame(raw); }; requestAnimationFrame(loop); }
  frame(raw, draw = true) {
    const dt = this.E.tick(raw); this.now += dt; this.A.tick(this.W.hype * (this.W.seats ? 1 : 0));
    for (const t of [...this.timers]) if ((t.t -= t.real ? raw : dt) <= 0) { this.timers.splice(this.timers.indexOf(t), 1); t.f(); }
    for (const w of [...this.waits]) { if (w.fn() || (w.t -= dt) <= 0) { this.waits.splice(this.waits.indexOf(w), 1); w.res(); } }
    this.local && this.localInput(); const ek = 1 - Math.exp(-raw * 24); for (const p of this.players) if (p.tok && !p.bot) { p.axis.x = lerp(p.axis.x, p.to[0], ek); p.axis.y = lerp(p.axis.y, p.to[1], ek); } this.cam?.apply?.(this); this.game?.update?.(dt, raw); for (const k in this.heroes) { const h = this.heroes[k]; if (h.root.visible) h.update(dt); } this.W.update(dt); this.fx.update(dt); this.E.update(raw); if (draw) { this.ui.place(); this.E.render(raw); if (this.snap) { const f = this.snap; this.snap = null; f(); } }
    this.seats.tick(raw); this.idle(raw);
  }
  idle(raw) { if ((this.netT -= raw) <= 0) { this.netT = .07; this.publish(); } }
  // ---------------------------------------------------------------- people
  /** People in the game that is on now. `everyone` also counts saved seats and people waiting for the next game. */
  get humans() { return this.players.filter(p => !p.bot); }
  get everyone() { return [...this.players, ...this.bench]; }
  get solo() { return this.humans.length === 1 && this.humans[0].local; }
  free(want) { const t = new Set(this.everyone.map(p => p.heroId)); return want && !t.has(want) ? want : CAST.find(c => !t.has(c)); }
  add({ name, hero, tok = null, local = false, bot = false, late = false }) { const id = this.free(hero); if (!id) return null; const H = HEROES[id]; const p = { name: (name || H.name).slice(0, 12), heroId: id, hero: this.heroes[id], color: H.color, tok, local, bot, score: 0, axis: { x: 0, y: 0 }, to: [0, 0], btn: false, acts: [], stats: Object.fromEntries(STATS.map(k => [k, 0])), skill: .35 + Math.random() * .5, screen: { k: 'look' }, seq: 0, no: this.no = (this.no || 0) + 1 }; p.hero.setName(p.name); p.hero.clean(); (late ? this.bench : this.players).push(p); return p; }
  drop(p) { for (const l of [this.players, this.bench]) if (l.includes(p)) l.splice(l.indexOf(p), 1); if (!this.everyone.some(q => q.hero === p.hero)) p.hero.root.visible = false; this.ui.untag(p); p.chip?.remove(); }
  onPhone(d) {
    if (!d?.tok || typeof d.tok !== 'string') return; let p = this.everyone.find(q => q.tok === d.tok);
    if (d.bye || d.out) { if (p) { if (this.phase === 'title') { this.drop(p); this.seatLocal(); } else this.seats.lost(p, d.out); } return; }
    if (!p) {
      if (!d.name || !d.hero) return; const name = String(d.name).replace(/[^\p{L}\p{N} .'!-]/gu, '').trim().slice(0, 12) || 'Mystery';
      if (this.phase === 'title') { if (this.local && !this.keepLocal) { this.drop(this.local); this.local = null; } p = this.add({ name, hero: d.hero, tok: d.tok }); if (p) { this.A.play('boing'); this.screen(p, this.lob); this.lobby(); this.menu(); } }
      else p = this.seats.late(d, name);
      if (!p) { (this.full || (this.full = new Set())).add(d.tok); return; } this.full?.delete(d.tok); p.seq = 0; this.dirty = true;
    }
    if (p.away) this.seats.back(p); p.seen = this.now; p.mo = !!d.mo; p.eye = !!d.eye; if (typeof d.art === 'string') p.art = d.art.slice(0, 7000); this.clock(p, d.c);
    if (d.cam && typeof d.cam === 'object') { if (!p.donor) { p.donor = true; this.val_(`${p.name} has given up their phone. ${p.name} still plays, with their whole body. Avert your eyes.`); this.dirty = true; if (this.phase === 'title') this.picker?.draw(); } import('./roomcam.js').then(({ RoomCam }) => { if (p.donor) (this.cam ||= new RoomCam(this)).remote(p, d.cam); }); return; } if (p.donor) { p.donor = false; p.hup = false; if (this.cam?.owner === p) this.cam.stop(); this.dirty = true; } if (Array.isArray(d.ax)) { p.to[0] = clamp(+d.ax[0] || 0, -1, 1); p.to[1] = clamp(+d.ax[1] || 0, -1, 1); } p.btn = !!d.dn;
    if (Array.isArray(d.acts)) for (const a of d.acts) { if (!Array.isArray(a) || !(a[0] > p.seq)) continue; p.seq = a[0]; this.act(p, a[1], a[2]); }
  }
  act(p, kind, v) { if (kind === 'emote' && this.phase === 'title') { p.hero.act(pick(['cheer', 'dance', 'floss', 'flex', 'wave']), pick(['joy', 'happy', 'sly'])); p.hero.squash(.65); this.A.play('pop', .8 + Math.random() * .6); return; } if ((kind === 'start' || kind === 'carry') && this.phase === 'title') return this.go?.(kind === 'carry' && this.seats.saved ? 'carry' : 'full'); if (kind === 'again') return this.again?.(); if (kind === 'cam') { this.dirty = true; return; } if (p.ask && kind === 'pick') { const id = Array.isArray(v) ? v[0] : v, o = p.screen.opts?.find(o => o.id === id && !o.off); if (o) p.ask(id, Array.isArray(v) ? v[1] : undefined); return; } this.game?.act?.(p, kind, v); }
  /** How far a phone's clock is from ours. The quickest round trip is the most honest one, so that is the one kept. */
  clock(p, c) { if (!Array.isArray(c) || !c.every(Number.isFinite)) return; const [sent, ours, got] = c, now = performance.now(), rtt = now - ours - (sent - got); if (rtt < 0 || rtt > 3000 || sent < got) return; const off = ((ours - got) + (now - sent)) / 2; const b = p.sync; if (!b || rtt <= b.rtt || now - b.at > 25000) p.sync = { off, rtt, at: now }; }
  /** The people who can hold a phone, and the ones whose phone everybody can see. */
  get hands() { return this.humans.filter(p => !p.donor && !p.away); }
  shy(p) { return !p.bot && !p.away && (p.donor || (p.local && !this.solo)); }
  screen(p, s) { p.screen = s; this.dirty = true; if (p.local) this.pad?.show(s); }
  screens(ps, f) { for (const p of ps) this.screen(p, typeof f === 'function' ? f(p) : f); }
  look(msg = 'Look up!', sub = '', ps = this.players) { this.screens(ps, { k: 'look', msg, sub }); }
  publish() { if (!this.net) return; const now = performance.now(); if (!this.dirty && now - (this.lastPub || 0) < (this.quick ? 180 : 1500)) return; this.dirty = false; this.lastPub = now; const s = {}; for (const p of this.everyone) if (p.tok) s[p.tok] = { ...p.screen, n: p.name, h: p.heroId, pts: p.score }; for (const t of this.full || []) s[t] = { k: 'look', msg: 'Party is full', sub: 'Eight is the limit. It is a fire regulation. Shout abuse instead.' }; this.net.send({ host: 1, ck: performance.now(), ph: this.phase, taken: this.everyone.filter(p => !p.bot && (p.tok || this.phase !== 'title')).map(p => p.heroId), gone: this.seats.gone(), s }); }

  // ---------------------------------------------------------------- the person at the laptop
  input() {
    const K = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', ' ': 'b', enter: 'b', shift: 'c', e: 'c' };
    addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; this.A.start(); const k = K[e.key.toLowerCase()]; if (k) { if (e.target.tagName !== 'BUTTON') e.preventDefault(); if ((k === 'b' || k === 'c') && !e.repeat && !this.keys[k] && this.local && this.game && !(e.target.tagName === 'BUTTON')) this.act(this.local, k === 'b' ? 'btn' : 'btn2'); this.keys[k] = true; this.mouse.on = false; } });
    addEventListener('keyup', e => { const k = K[e.key.toLowerCase()]; if (k) { if (k === 'b' && this.keys.b && this.local && this.game) this.act(this.local, 'up'); this.keys[k] = false; } }); addEventListener('blur', () => { this.keys = {}; });
    addEventListener('pointermove', e => { this.mouse.x = e.clientX / innerWidth * 2 - 1; this.mouse.y = -(e.clientY / innerHeight * 2 - 1); this.mouse.on = true; });
    addEventListener('pointerdown', e => { this.A.start(); this.mouse.x = e.clientX / innerWidth * 2 - 1; this.mouse.y = -(e.clientY / innerHeight * 2 - 1); this.mouse.on = true; if (e.target.closest('button,input,#ph,#picker')) return; this.mouse.down = true; if (this.local && this.game && !this.touch) this.act(this.local, 'click', [this.mouse.x, this.mouse.y]); }); addEventListener('pointerup', () => { if (this.mouse.down && this.local && this.game && !this.touch) this.act(this.local, 'unclick'); this.mouse.down = false; });
  }
  localInput() { if (this.touch) { this.touch.frame(); if (!this.touch.aim) { this.local.axis.x = this.touch.x; this.local.axis.y = this.touch.y; return; } } const k = this.keys, p = this.local; let x = (k.r ? 1 : 0) - (k.l ? 1 : 0), y = (k.u ? 1 : 0) - (k.d ? 1 : 0); if (!x && !y && this.game?.mouseAxis && this.mouse.on) { const m = this.game.mouseAxis(p, this.mouse); if (m) { x = clamp(m[0], -1, 1); y = clamp(m[1], -1, 1); } } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } p.axis.x = x; p.axis.y = y; p.btn = !!k.b; }

  // ---------------------------------------------------------------- shared theatre
  val_(t, face_ = 'happy') { clearTimeout(this.vt); this.ui.val(t); const d = Math.max(1.5, t.length * .052); this.val.say(d * .8); this.A.babble(t, .72); const id = this.vid = {}; this.after(d + 1.1, () => { if (this.vid === id) this.ui.val(''); }, true); return d; }
  async line(t, extra = .35) { await this.wait(this.val_(t) + extra, true); }
  give(p, n) { if (!n) return; p.score += n; this.gain.set(p, (this.gain.get(p) || 0) + n); this.ui.chips(this.players, !$('chips').classList.contains('off')); }
  /** The gore switch. Off means stuffing instead of blood, everywhere, and it is remembered. */
  setGore(on) { this.gore = this.fx.gory = !!on; if (!on) { this.fx.mop(); for (const k in this.heroes) this.heroes[k].clean(); } try { localStorage.ruckusGore = on ? 'on' : 'off'; } catch { /* private mode */ } }
  /** Somebody dies, for now. They burst where they stand and stay gone until S.put, or until the game shows them again.
   *  burst false: only a wound. y: height of the ground, null if there is none. k: how much of a mess. */
  splat(p, { burst = true, y, k = 1 } = {}) {
    const h = p.hero || p, X = h.root.position, s = h.root.scale.x, f = y === undefined ? h.groundY ?? X.y : y, Y = X.y + .8 * s; this.fx.gore(X.x, Y, X.z, (burst ? 44 : 16) * k | 0, burst ? 7 : 4.5, f);
    if (!burst) { this.A.play('squish'); if (this.gore) this.fx.job(h.cream(1, true)); if (f !== null) this.fx.pool(X.x, f, X.z, 1.1 * s); return; }
    this.fx.gibs(X.x, Y, X.z, h.color, 13 * k | 0, 7, f); this.fx.parts(h, f); if (f !== null) for (let i = 0; i < 3; i++) this.fx.pool(X.x + (Math.random() - .5) * 1.8 * i, f, X.z + (Math.random() - .5) * 1.6 * i, (2.6 - i * .6) * Math.max(.8, s)); this.A.play('gib'); this.E.shake(.45); h.root.visible = false; this.W.count(++this.deaths); if (this.gore && Math.random() < .25) this.ui.lens(1);
  }
  put(p, x, y, z, ry = 0) { const h = p.hero || p; h.root.visible = true; h.root.position.set(x, y, z); h.root.rotation.set(0, ry, 0); h.root.scale.setScalar(1); h.tilt.rotation.set(0, 0, 0); h.tilt.position.y = h.pivot; h.groundY = y; h.speed = 0; h.a = {}; h.lookAt = null; h.hideBlob = false; h.last.set(x, y, z); return h; }
  reset() { this.fx.mop(); this.E.pure = 0; for (const p of this.players) p.hero.clean(); this.E.roll = this.E.rollV = 0; this.W.solo(false); this.W.seats = this.W.full; this.E.dimG = 0; this.E.spotGoal = 0; this.E.focusG = 0; this.E.slowT = 0; this.E.slow = 1; this.E.shadowSize(12); this.E.sun.target.position.set(0, 0, 0); this.W.hypeG = .3; this.W.crowd.visible = true; this.W.stageG.visible = true; this.A.duck(false); this.A.speed(1); for (const p of this.players) { p.hero.root.visible = false; p.hero.act('idle', 'neutral'); p.hero.stiff = 190; p.axis.x = p.axis.y = 0; p.hero.flash(0); } this.val.root.visible = false; this.ui.untag(); this.ui.unpin(); this.ui.panel(); this.ui.unask(); this.ui.unslam(); this.ui.help(''); }
  valAt(x, z, ry = 0, y = 0) { this.put(this.val, x, y, z, ry); this.val.act('talk', 'happy'); }
  // Everyone chooses once. Somebody without a private screen (their phone is the camera, or is on the TV) borrows a friend's phone when the friend has finished.
  async ask(ps, q, optsFor, { sec = 10, bot = () => null, msg = 'Locked. Look up!', panel = true, kind = 'choose', more = () => ({}), secret = true, on = () => {} } = {}) {
    const out = new Map(), wait = secret ? ps.filter(p => this.shy(p)) : []; let end = this.now + sec, lent = 0; const clock = this.ui.clock(); if (panel) this.ui.panel(this.ui.stat(q), clock);
    const sealed = (p, v, x) => { if (out.has(p)) return; out.set(p, v); this.A.play('lock'); p.hero.squash(.7, 3); on(p, v, x); }; const lend = by => { const p = wait.shift(); if (!p) return this.screen(by, { k: 'look', msg, sub: '' }); if (!lent++) end = Math.max(end, this.now + 14); this.val_(`${p.name}, borrow ${by.name}’s phone.`); by.ask = (v, x) => { by.ask = null; sealed(p, v, x); lend(by); }; this.screen(by, { k: kind, q, opts: optsFor(p), ...more(p), pass: p.name, ph: p.heroId }); };
    for (const p of ps) { const opts = optsFor(p); if (p.away) continue; if (p.bot) { this.after(.7 + Math.random() * Math.max(.3, Math.min(3, sec - 1.5)), () => { if (!out.has(p)) { out.set(p, bot(p, opts)); on(p, out.get(p)); p.hero.root.visible && p.hero.feel('sly', .7); } }); continue; } if (wait.includes(p)) { this.screen(p, { k: 'look', msg: 'Borrow a phone', sub: 'Yours is busy being the show.' }); continue; }
      const done = (v, x) => { p.ask = null; this.ui.unask(); sealed(p, v, x); lend(p); }; p.ask = done; this.screen(p, { k: kind, q, opts, ...more(p) }); if (p.local && kind === 'choose') this.ui.ask(q, opts, v => done(v)); }
    if (wait.length && !ps.some(p => p.ask)) { const h = this.hands.find(p => p.tok && !wait.includes(p)); if (h) lend(h); else wait.length = 0; } // nobody else is choosing: borrow from the audience
    await this.until(() => { clock.set(end - this.now); return ps.every(p => out.has(p) || p.away) || this.now >= end; }); for (const p of this.players) p.ask = null; for (const p of ps) if (!out.has(p)) out.set(p, null); this.ui.unask(); if (panel) this.ui.panel(); this.look(); return out;
  }
  /** A vote from the couch. Nobody can vote for themselves, and robots only vote when no people can. Returns [[choice, votes], ...], most first. */
  async vote(q, who, choices, { sec = 9, bot } = {}) {
    const people = who.filter(p => !p.bot), v = await this.ask(people.length ? people : who, q, p => choices.filter(c => !c.own?.includes(p)).map(({ own, ...o }) => o), { sec, bot: bot || ((p, o) => pick(o)?.id) }); const n = new Map(choices.map(c => [c.id, []])); for (const [p, c] of v) if (c !== null) n.get(c)?.push(p); return [...n].sort((a, b) => b[1].length - a[1].length);
  }
  // Points come from two places only: how well you did, and where you finished.
  rank(ps, f) { const m = new Map(); for (const p of ps) { const v = f(p); m.set(v, [...m.get(v) || [], p]); } return [...m].sort((a, b) => b[0] - a[0]).map(([, g]) => g); }
  place(groups, k = 1) { let i = 0; for (const g of groups) { for (const p of g) { this.give(p, (PTS[i] || 1) * k); if (!i) p.stats.wins++; } i += g.length; } }
  /** Somebody jumps to a new spot. Resolves on landing. */
  hop(p, x, y, z, { h = 2.2, t = .5, ry, pose = 'air', face } = {}) { const H = p.hero, a = H.root.position.clone(), r0 = H.root.rotation.y, id = H.hopping = {}; H.act(pose, face); let k = 0; return new Promise(res => this.fx.job(dt => { if (H.hopping !== id) { res(); return false; } k = Math.min(1, k + dt / t); H.root.position.set(lerp(a.x, x, k), lerp(a.y, y, k) + Math.sin(k * Math.PI) * h, lerp(a.z, z, k)); if (ry !== undefined) H.root.rotation.y = lerp(r0, ry, k); if (k < 1) return true; H.groundY = y; H.squash(.6, -3); H.hopping = null; H.act('idle'); this.A.play('thud'); res(); return false; })); }
  /** True things that happened, handed out like prizes: [[player, title, why], ...]. */
  async files(list, t = 4.2) { if (!list.length) return; this.ui.awards(list.slice(0, 4)); this.A.play('pop'); await this.wait(t); $('awards').hidden = true; $('awards').replaceChildren(); }
  valOff() { this.val.root.visible = false; }
  async intro({ name, verb, how, song, mood = 'day', c = '#e3a81b', set }) {
    await this.ui.wipe(pick(this.players).heroId, () => { this.reset(); this.ui.unboard(); this.ui.chips(this.players); this.W.setMood(mood); set(); }); this.A.song(song); this.A.scene = ''; this.A.play('hit'); this.A.scene = this.gid || ''; this.ui.slam(name, how, { t: 2.7, c }); await this.wait(2.8); this.verb = verb;
  }
  async countdown(verb) { for (const n of ['3', '2', '1']) { this.ui.slam(n, '', { t: .52, c: '#d9cdae' }); this.A.play('count', +n); await this.wait(.58); } this.ui.slam(verb, '', { t: .9, c: '#c22a1a' }); this.A.play('whistle'); this.A.play('cheer', .6); }
  /** The end of a game: groups are best first. Points, a close look at the winner, and one line about why. */
  async crown(groups, sub = '', { k = 1, shot = true, t = 3.2, title } = {}) { const g = groups[0], w = g[0]; this.A.speed(1); this.A.song(null); this.ui.panel(); this.ui.help(''); this.place(groups, k); this.look('Look up!', '', this.players); for (const p of this.players) if (!g.includes(p) && p.hero.root.visible) p.hero.act(pick(['clap', 'shrug', 'sulk', 'wail']), pick(['sad', 'betrayed', 'neutral'])); this.confettiWin(w); for (const p of g.slice(1)) p.hero.act('cheer', 'joy'); if (shot) { const X = w.hero.root.position; this.E.shot([X.x * .85, X.y + 2.7, X.z + 7.6], [X.x, X.y + 1.6, X.z], 34, 3); this.ui.untag(); this.ui.unpin(); } this.ui.slam(title || (g.length > 1 ? 'A DEAD HEAT' : `${w.name.toUpperCase()} WINS`), g.length > 1 && !title ? g.map(p => p.name).join(' and ') + (sub ? '. ' + sub : '') : sub, { t: t - .2, size: 'lo' }); await this.wait(t); }
  confettiWin(p) { this.fx.cannon(); this.A.play('fanfare'); this.A.play('cheer'); this.after(1.9, () => this.A.tune(CAST.indexOf(p.heroId), 1), true); this.W.hypeG = 1; p.hero.act(pick(['cheer', 'floss', 'dance', 'flex']), 'joy'); }

  // ---------------------------------------------------------------- the night
  lineup(ps = this.players, z = 1.2, wide = 2.15) { const n = ps.length; ps.forEach((p, i) => { const back = n > 5 && i % 2; const x = (i - (n - 1) / 2) * wide * (n > 5 ? .78 : 1); this.put(p, x, 0, z - (back ? 1.9 : 0), -x * .035); }); }
  lobby() { // an empty stage. People fall into it
    const ps = this.humans.filter(p => !p.local || this.arrived), old = new Set(ps.filter(p => p.landed)), n = ps.length; this.val.root.visible = false;
    ps.forEach((p, i) => { const x = n === 1 ? 0 : (i - (n - 1) / 2) * Math.min(2.5, 12.5 / n), z = 1.6 - (i % 2 && n > 5 ? 1.7 : 0), ry = -x * .03; if (old.has(p)) { const h = p.hero, a = h.root.position.x, b = h.root.position.z, id = p.mv = {}; if (Math.abs(a - x) + Math.abs(b - z) < .05) return; let t = 0; this.fx.job(dt => { if (p.mv !== id || this.phase !== 'title') return false; t = Math.min(1, t + dt * 2.6); const e = t * t * (3 - 2 * t); h.root.position.set(lerp(a, x, e), Math.sin(e * Math.PI) * .5, lerp(b, z, e)); return t < 1; }); return; }
      this.put(p, x, 0, z, ry); p.landed = true; const h = p.hero; h.root.position.y = 13; h.act('air', 'shock'); this.A.play('down', 1.2); let v = 0; const id = p.mv = {}; this.fx.job(dt => { if (p.mv !== id) return false; v += 26 * dt; h.root.position.y -= v * dt; if (h.root.position.y <= 0) { h.root.position.y = 0; h.squash(.35, -3); this.E.shake(.4); this.A.play('slam'); this.A.play('boing', h.H.voice); this.after(.28, () => this.A.tune(CAST.indexOf(p.heroId)), true); const X = h.root.position; this.fx.puff(X.x, .2, X.z, 14, 6, '#a39d88'); this.fx.ring(X.x, .06, X.z, p.color, 4.2); this.fx.stars(X.x, 1.2, X.z, 8, p.color); this.W.hype = 1; this.house(); this.after(.35, () => h.act(pick(['wave', 'cheer', 'flex', 'thumbs']), 'joy')); this.after(2.6, () => { if (this.phase === 'title') h.act('idle', 'happy'); }); return false; } }); });
    for (const p of ps) this.ui.tag(p); this.setStart(); this.dirty = true; if (!n) this.house();
  }
  house() { // the room wakes up a little with everyone who lands: light first, then a crowd
    if (this.phase !== 'title') return; const n = this.humans.filter(p => p.landed).length; this.W.seats = [0, 5, 13, 24, 38, 54, 72, 90, this.W.full][Math.min(8, n)]; this.E.dimG = [.92, .62, .34, .14, 0][Math.min(4, n)]; this.E.spot.position.set(0, 17, 9); this.E.spot.target.position.set(0, 0, 1.6); this.E.spotGoal = [6, 7, 4, 2, 0][Math.min(4, n)]; $('title').classList.toggle('bare', !n);
  }
  setStart() { const n = this.humans.some(p => p.tok) ? this.humans.length : 0; const b = $('go'); b.textContent = n > 1 ? `Start the shift (${n})` : 'Clock in'; $('wait').textContent = n > 1 ? n > 7 ? 'Full house' : 'Room for more' : 'Scan to join'; }
  async title() {
    this.phase = 'title'; this.game = null; this.W.count(this.deaths = 0); this.reset(); this.W.signM.visible = false; this.ui.unboard(); $('awards').hidden = true; this.ui.clearChips(); this.ui.chips([], false); this.W.setMood('day'); this.seats.home(); for (const p of [...this.players]) if (p.bot) this.drop(p); else { p.score = 0; p.landed = false; p.stats = Object.fromEntries(STATS.map(k => [k, 0])); p.hero.clean(); this.screen(p, this.lob); }
    if (!this.humans.length) this.local = this.add({ name: this.savedName(), hero: this.savedHero(), local: true }); this.arrived = false; this.W.seats = this.W.seatU.value = 0; this.W.hypeG = .15; this.E.dim = .92; this.E.shot([-.9, 3.4, 17], [-.9, 2.9, 0], 34, 2, true); this.E.shot([-.9, 3, 14.6], [-.9, 2.75, 0], 34, .7); this.A.song('lobby'); this.lobby(); this.menu(); $('title').classList.remove('more'); $('more').textContent = 'More'; this.after(this.humans.some(p => !p.local) ? .1 : 1.5, () => { if (this.phase === 'title') { this.arrived = true; this.lobby(); } }, true); $('title').classList.remove('off'); this.used.clear();
    const mode = await new Promise(r => { this.go = m => { this.go = null; r(m); }; }); $('title').classList.add('off'); this.A.play('select'); return mode;
  }
  seatLocal() { // the phone on the TV can also hold a player, or just be the screen
    if (this.phase !== 'title') return; const others = this.humans.some(p => !p.local); if (this.local && !this.keepLocal && others) { this.drop(this.local); this.local = null; } else if (!this.local && (this.keepLocal || !others)) this.local = this.add({ name: this.savedName(), hero: this.savedHero(), local: true }); this.dirty = true; this.lobby(); this.menu();
  }
  get lob() { const n = this.seats.saved; return { k: 'lobby', ...(n ? { carry: `Carry on: game ${n.i + 1} of ${n.set.length}` } : {}) }; }
  savedName() { try { return localStorage.ruckusName || ''; } catch { return ''; } }
  savedHero() { try { return localStorage.ruckusHero || 'lefty'; } catch { return 'lefty'; } }
  menu() {
    const w = $('who'); w.replaceChildren(); w.hidden = !this.local; if (!this.local) return; const nm = el('input'); nm.value = this.savedName(); nm.placeholder = 'Your name'; nm.maxLength = 12; nm.id = 'pname'; nm.setAttribute('aria-label', 'Your name'); nm.oninput = () => { this.local.name = nm.value.trim() || HEROES[this.local.heroId].name; try { localStorage.ruckusName = nm.value.trim(); } catch { /* private mode */ } this.ui.untag(this.local); this.ui.tag(this.local); };
    w.append(nm); for (const c of CAST) { const b = el('button', c === this.local.heroId ? 'on' : ''); b.style.setProperty('--c', HEROES[c].color); b.title = `${HEROES[c].name}. ${HEROES[c].title}`; b.setAttribute('aria-label', HEROES[c].name); b.append(img(c)); b.onclick = () => { if (this.players.some(p => p.heroId === c)) return; const n = nm.value.trim(); this.drop(this.local); this.local = this.add({ name: n, hero: c, local: true }); try { localStorage.ruckusHero = c; } catch { /* private mode */ } this.arrived = true; this.lobby(); this.menu(); }; w.append(b); }
  }
  async board(mood = 'day') { if (!this.gain.size) return; const all = this.seats.scored(); await this.ui.wipe(this.players[0].heroId, () => { this.reset(); this.W.setMood(mood); this.ui.chips(this.players, false); const s = [...this.players].sort((a, b) => b.score - a.score), l = s[0], z = s[s.length - 1]; if (z !== l) this.put(l, 3.7, 0, 3.4, -.15); this.put(z, 6.2, 0, 1.6, -.3); l.hero.act('smug', 'smug'); z.hero.act('sulk', 'sad'); this.E.shot([2.4, 2.4, 11], [1.8, 1.9, 0], 34, 2, true); this.ui.board(all, this.gain); this.seats.card(1); }); this.A.play('win'); await this.wait(1.2, true); const s = [...all].sort((a, b) => b.score - a.score); await this.line(!s[1] || s[0].score - s[1].score < 2 ? `${s[0].name} leads by a fingernail. Not theirs.` : pick([`${s[0].name} is in front. Loosen something above them.`, `${s[s.length - 1].name} is last. We have all stopped pretending to be surprised.`, `${s[0].name} has ${s[0].score}. I found a hand in that, actually. Is it yours?`, `${s[s.length - 1].name}, you are shit at this. That is feedback.`])); await this.wait(.6, true); this.gain.clear(); this.ui.unboard(); this.seats.card(0); }
  async run(id, opt) { this.gid = this.A.scene = id; for (const p of this.players) p.h3 = p.up3 = p.slip = p.lobT = p.nanaT = 0; /* nothing carries over from the last game */ const g = this.game = new GAMES[id](this, opt); try { await g.play(); } finally { this.look(); this.quick = false; this.gid = this.A.scene = ''; g.dispose?.(); this.game = null; this.ui.unask(); this.ui.help(''); } }
  pair(ok = () => true) { const fresh = shuffle(this.players.filter(p => !this.used.has(p) && ok(p))); const h = fresh.filter(p => !p.bot), b = fresh.filter(p => p.bot); let two = [...h, ...b].slice(0, 2); if (two.length < 2) two = shuffle(this.players.filter(ok).length > 1 ? this.players.filter(ok) : this.players).sort((a, b) => a.bot - b.bot).slice(0, 2); two.forEach(p => this.used.add(p)); return shuffle(two); }
  async party(mode) {
    this.phase = 'game'; this.W.signM.visible = true; this.gain.clear(); const Q = this.seats; if (mode === 'carry') Q.restore(); await Q.settle(); this.ui.chips(this.players);
    if (mode !== 'full' && mode !== 'carry') { for (;;) { await this.run(mode, this.opt(mode)); await this.board(); if (!await this.rematch(mode)) return; await Q.settle(); } }
    let i = 0, set; if (mode === 'carry') { i = Q.saved.i; set = Q.saved.set; Q.saved = null; } else { await this.opening(); set = this.setlist(); }
    for (; i < set.length; i++) { if (i) await Q.settle(); Q.save(set, i); if (this.why(set[i])) set[i] = shuffle(Object.keys(GAMES)).find(g => !set.includes(g) && !this.why(g)) || 'cushion'; const g = set[i]; await this.run(g, this.opt(g)); if (i < set.length - 1) await this.board(['day', 'gold', 'night'][i % 3]); } Q.save(null); await this.finale();
  }
  opt(id) { const I = GAMES[id].info; return I.pair ? { pair: this.pair(I.fit?.(this)) } : {}; }
  /** Same game, straight away, or back to the couch. */
  async rematch(id) { this.ui.board(this.seats.scored(), new Map()); const opts = [{ id: 'y', t: 'Rematch!', c: '#e3a81b' }, { id: 'n', t: 'Pick another', c: '#d9cdae' }]; let v = null; for (const p of this.humans) { p.ask = x => { v ||= x; }; this.screen(p, { k: 'choose', q: GAMES[id].info.name, opts }); } if (this.local) this.ui.ask('Go again?', opts, x => { v ||= x; }); await this.until(() => v, 25); for (const p of this.humans) p.ask = null; this.ui.unask(); this.ui.unboard(); this.look(); return v === 'y'; }
  // ---------------------------------------------------------------- what this room can play
  get kit() { const h = this.hands; return { people: this.humans.length, phones: h.length, secret: h.filter(p => !this.shy(p)).length, motion: h.filter(p => p.tok ? p.mo : this.touch?.mo.ok).length, cam: !!this.cam?.on, eyes: h.filter(p => p.eye || p.local && navigator.mediaDevices?.getUserMedia).length }; }
  /** Why a game cannot run right now, or nothing if it can. Every game works from one person (against robots) and from two (without). */
  why(id) { return GAMES[id].info.need?.(this.kit) || ''; }
  setlist() { // a different night every time: something frantic, some lying, a duel, a mess, then the couch gives way
    const k = this.kit, ok = l => l.filter(g => !this.why(g)), last = this.lastSet || [], one = (l, n = 1) => shuffle(ok(l)).sort((a, b) => last.includes(a) - last.includes(b)).slice(0, n), mates = k.people > 1; const out = [...one(['finders', 'damage', 'panic', 'slope']), ...one(['trust']), ...one(['flinch', 'pie']), ...one(['panic', 'torch', 'wobble', 'damage', 'slope', 'tilt', 'finders'], 3), ...(mates ? ['champs'] : []), ...one(['fetch', 'champs']), 'enemy', 'cushion']; const set = [...new Set(out)], a = set.slice(0, -2), keep = a.filter(g => ['trust', 'flinch', 'pie', 'champs', 'fetch'].includes(g)), act = a.filter(g => !keep.includes(g)).slice(0, 2); return this.lastSet = [act[0], keep[0], act[1], ...keep.slice(1), 'enemy', 'cushion'].filter(Boolean);
  }
  async opening() { await this.ui.wipe('val', () => { this.reset(); this.ui.chips(this.players, false); this.W.setMood('day'); this.lineup(this.players, 2.4); this.players.forEach((p, i) => { p.hero.act(['wave', 'cheer', 'dance', 'flex', 'clap', 'smug', 'floss', 'thumbs'][i % 8], 'happy'); this.ui.tag(p); }); this.valAt(0, 5.6); this.E.shot([0, 2.5, 12.4], [0, 2, 4], 30, 1.4, true); }); this.W.hypeG = .9; this.A.play('cheer'); this.look('Clocked in', 'Watch the TV'); await this.line('Evening. I am Val Volume, floor manager. The last one is in the carpet.'); this.E.shot([0, 4.4, 15.5], [0, 2.2, 0], 36, 1.6); await this.line('You were lost property. Now you are staff. One of you gets to leave. The rest of you get mopped.'); }
  async finale() {
    this.seats.all(); const s = [...this.players].sort((a, b) => b.score - a.score || b.stats.wins - a.stats.wins), w = s[0];
    await this.ui.wipe(w.heroId, () => { this.reset(); this.ui.chips(this.players, false); this.W.setMood('gold'); this.podium = this.podium || this.mkPodium(); this.podium.visible = true; const pos = [[0, 2.45, 0], [-3.1, 1.45, .3], [3.1, 1.05, .3]]; s.forEach((p, i) => { if (i < 3) this.put(p, ...pos[i], 0); else { const k = i - 3, n = s.length - 3, x = (k - (n - 1) / 2) * 2.3; this.put(p, x + (x >= 0 ? 4.4 : -4.4) * (n > 2 ? .55 : .8), 0, 2.4 + Math.abs(x) * .1, -x * .05); } p.hero.act(i === 0 ? 'cheer' : pick(['clap', 'dance', 'sulk']), i === 0 ? 'joy' : pick(['happy', 'sad', 'betrayed'])); this.ui.tag(p); }); this.E.shot([0, 3.6, 8], [0, 3.6, 0], 30, 1, true); }); this.A.song('galop'); this.A.play('fanfare'); this.fx.cannon(); this.W.hypeG = 1; this.look(`${w.name} gets to leave!`, 'Look up'); this.screen(w, { k: 'look', msg: 'YOU GET TO LEAVE', sub: 'Lift your phone in the air, you smug git.' }); this.ui.slam('CLOCKED OUT', `${w.name} wins with ${w.score} points`, { t: 3.4, size: 'lo' }); const conf = () => { if (this.podium.visible) { this.fx.confetti((Math.random() - .5) * 9, 10, 0, 50, 5); this.after(1.1, conf); } }; conf(); await this.wait(3.6); this.E.shot([0, 4.2, 14.5], [0, 1.4, 0], 36, 1.8); this.ui.untag(); await this.line(`${w.name} may leave. The rest of you, stand on the yellow cross, please.`); await this.retire(s.slice(1)); await this.line('Shift over. Mind the floor.'); this.E.shot([0, 3.4, 15.5], [0, .7, 0], 36, 1.4); this.ui.awards(this.titles(s));
    const agn = () => this.again?.(); this.ui.keys = {}; const b = el('button', 'btn', 'Again!'); this.screens(this.humans, { k: 'choose', q: 'One more?', opts: [{ id: 'again', t: 'AGAIN!', c: '#e3a81b' }] }); for (const p of this.humans) p.ask = agn; await this.wait(2.6 + s.length * .3); b.id = 'again'; $('awards').append(b); b.onclick = agn; this.ui.keys = { enter: agn }; await new Promise(r => { this.again = () => { this.again = null; r(); }; }); this.humans.forEach(p => { p.ask = null; }); this.podium.visible = false;
  }
  /** Redundancies. Everyone who did not win goes, one at a time, and then everyone is back for the awards, because this is only a party game. */
  async retire(l) { for (const p of l) { p.hero.act('panic', 'shock'); await this.wait(.32); const X = p.hero.root.position; this.A.play('press'); this.fx.ring(X.x, X.y + .1, X.z, '#e3a81b', 3); this.splat(p, { y: X.y > .5 ? null : 0 }); await this.wait(.22); } await this.wait(1.1); for (const p of l) { p.hero.root.visible = true; p.hero.act(pick(['shrug', 'sulk', 'clap']), pick(['neutral', 'betrayed'])); const X = p.hero.root.position; this.fx.puff(X.x, X.y + .6, X.z, 6, 3); } this.A.play('steam'); }
  titles(s) { // everyone leaves as something
    const best = (f, min = 1) => { let b = null, v = min - 1e-6; for (const p of s) if (!got.has(p) && f(p) > v) { v = f(p); b = p; } return b; }; const got = new Map(); const T = [[() => s[0], 'Allowed to Leave', ' has been signed out'], [p => p.stats.hits * 2, 'Pie Sniper', ' does not miss'], [p => p.stats.shoves * 2, 'Workplace Bully', ' shoved everyone'], [p => p.stats.caught, 'Moth Botherer', ' cleared the air'], [p => p.stats.bells, 'Meatball Whisperer', ' was good to Gerald'], [p => p.stats.boosts, 'Uninsurable Driver', ' has no brakes'], [p => p.stats.dodges, 'Slippery Bastard', ' got away with it'], [p => p.stats.sneezes, 'Biohazard', ' sneezed on friends'], [p => p.stats.booms * 1.5, 'Blast Radius', ' was scraped off the ceiling'], [p => p.stats.bossed, 'Middle Management', ' enjoyed being huge too much'], [p => p.stats.wrecked, 'Criminal Damage', ' broke the most'], [p => p.stats.loot * .5, 'Light Fingers', ' nicked everything'], [p => p.stats.saves, 'Will Not Die', ' was tested thoroughly'], [p => p.stats.finds * 2, 'Good Boy', ' fetched it. Who’s a good boy'], [p => p.stats.ink * 2, 'Tortured Artist', ' drew that sober'], [p => p.stats.early * 2, 'Finishes Early', ' could not wait'], [p => p.stats.falls, 'Mostly Floor Now', ' died the most']]; for (const [f, t, w] of T) { const p = f.length ? best(f) : f(); if (p && !got.has(p)) got.set(p, [p, t, w]); } const spare = [['Moral Support', ' was also here'], ['Bare Minimum', ' turned up'], ['Best Boots', ' they were found in them'], ['Drunk, Probably', ' has questions to answer']]; for (const p of s) if (!got.has(p)) got.set(p, [p, ...spare.shift() || ['Present', ' has a pulse']]); return s.map(p => got.get(p));
  }
  mkPodium() { // three things that were already lying about
    const g = new THREE.Group(), drum = new THREE.CylinderGeometry(1.25, 1.25, 1, 12), rib = new THREE.CylinderGeometry(1.31, 1.31, .09, 12), M = (q, c, x, y, z, s = 1) => { const m = new THREE.Mesh(q, mat({ color: c, roughness: .75, pat: 'scuff', rim: .5 })); m.position.set(x, y, z); m.scale.y = s; m.castShadow = m.receiveShadow = true; g.add(m); };
    for (const [x, z, h, c] of [[0, 0, 2.45, '#e3a81b'], [-3.1, .3, 1.45, '#6d746f'], [3.1, .3, 1.05, '#7a3d1c']]) { M(drum, c, x, h / 2, z, h); for (const y of [.06, h * .35, h * .68, h - .05]) M(rib, '#2b2a25', x, y, z); } this.E.scene.add(g); return g;
  }
  async main() { for (;;) { const m = await this.title(); try { await this.party(m); } catch (e) { console.error(e); this.ui.wipe('val'); } } }
  async host() {
    this.net = await connect('host'); const j = $('join'); if (!this.net) { j.hidden = true; return; } this.net.on = d => this.onPhone(d); this.dirty = true; const url = this.net.join(); if (!url) { j.hidden = true; return; } this.net.onCode = () => this.drawJoin(); await this.drawJoin(); }
  async drawJoin() { const j = $('join'), url = this.net.join(), code = this.net.code; const { default: qr } = await import('../vendor/qrcode.mjs'); const q = qr(0, 'M'); q.addData(url); q.make(); j.querySelector('#qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); const t = j.querySelector('p'); t.replaceChildren(); if (code) { t.append(url.replace(/^https?:\/\//, '').replace(/\/?#[A-Z]{4}$/, '').replace('/', '/\u200b').replace(/-/g, '\u2011'), el('strong', '', code)); } else t.append('Scan, then sign in to Claude on your phone'); j.hidden = false;
  }
}
