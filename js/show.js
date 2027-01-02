// The party itself: who is here, what happens next, and who gets the points.
import * as THREE from 'three';
import { Engine, V3 } from './core/engine.js';
import { World } from './core/world.js';
import { mat } from './core/materials.js';
import { Hero, gloves } from './core/hero.js';
import { LITE } from './core/device.js';
import { HEROES, CAST } from './core/heroes.js';
import { ALL, TWINS, castNo } from './core/meta.js';
import { MAX } from './core/room.js';
import { FX } from './core/fx.js';
import { gag } from './gag.js';
import { Audio } from './core/audio.js';
import { UI, el, img, face } from './ui.js';
import { connect } from './core/net.js';
import { clamp, lerp } from './core/sdf.js';
import { Slope } from './games/slope.js';
import { Cushion } from './games/cushion.js';
import { Face } from './games/face.js';
import { Trust } from './games/trust.js';
import { Flinch } from './games/flinch.js';
import { Enemy } from './games/enemy.js';
import { Fetch } from './games/fetch.js';
import { Champs } from './games/champs.js';
import { Damage } from './games/damage.js';
import { Finders } from './games/finders.js';
import { Fragile } from './games/fragile.js';
import { Build } from './games/build.js';
import { Sick } from './games/sick.js';
import { Cereal } from './games/cereal.js';
import { Hugs } from './games/hugs.js';
import { Menu } from './games/menu.js';
import { Loaded } from './games/loaded.js';
import { Claw } from './games/claw.js';
import { HubertGame } from './games/hubert.js';
import { Rope } from './games/rope.js';
import { Garden } from './games/garden.js';
import { Tug } from './games/tug.js';
import { Foos } from './games/foos.js';
import { Count } from './games/count.js';
import { Plug, ambush } from './games/plug.js';
import { Picker } from './picker.js';
import { GUIDE, ORDER } from './guide.js';
import { carryText } from './core/night.js';
import { Pad } from './pads.js';
import { Seats, LEVELS } from './seats.js';
import { Track } from './core/track.js';

export const pick = a => a[Math.random() * a.length | 0];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const $ = id => document.getElementById(id);
export const GAMES = { plug: Plug, hubert: HubertGame, rope: Rope, garden: Garden, tug: Tug, foos: Foos, count: Count, finders: Finders, fragile: Fragile, hugs: Hugs, menu: Menu, cereal: Cereal, claw: Claw, sick: Sick, build: Build, loaded: Loaded, trust: Trust, flinch: Flinch, enemy: Enemy, fetch: Fetch, champs: Champs, damage: Damage, slope: Slope, face: Face, cushion: Cushion };
for (const id in GAMES) GAMES[id].info = { ...GAMES[id].info, name: GUIDE[id].name, tag: GUIDE[id].tag }; // the words live in guide.js, the phones need them too
/** Sets that were too dark for a living room with the lights on. */
const LIT = { hubert: 1.5, plug: 1.5, rope: 1.4, count: 1.35, foos: 1.35, trust: 1.45, face: 1.35, enemy: 1.6, slope: 1.25, flinch: 1.15 };
const STATS = ['dodges', 'shoves', 'falls', 'wins', 'boosts', 'booms', 'early', 'bossed', 'finds', 'ink', 'wrecked', 'loot', 'faces'];
const PTS = [10, 8, 6, 5, 4, 3, 2, 1];

export class Show {
  constructor() {
    this.players = []; this.bench = []; this.timers = []; this.waits = []; this.game = null; this.phase = 'boot'; this.gain = new Map(); this.keys = {}; this.mouse = { x: 0, y: 0, down: false, on: false }; this.now = 0; this.netT = 0; this.deaths = 0; this.used = new Set(); try { this.gore = localStorage.ruckusGore !== 'off'; } catch { this.gore = true; }
  }
  async init(progress = () => {}) {
    const step = async k => { progress(k); await new Promise(r => setTimeout(r)); };
    await Promise.all([document.fonts.load('40px Bowl'), document.fonts.load('20px Typed')].map(p => p.catch(() => 0))); await step(.15);
    this.E = new Engine($('c')); this.E.env(); await step(.25); this.W = new World(this.E); await step(.5); this.fx = new FX(this.E.scene); this.fx.gory = this.gore; this.A = new Audio(); this.A.load().catch(() => {}); this.ears(); this.ui = new UI(this); this.pad = new Pad(this); this.picker = new Picker(this); this.seats = new Seats(this);
    this.heroes = {}; let i = 0; for (const id of [...CAST, 'val']) { const h = this.heroes[id] = new Hero(id); h.root.visible = false; this.E.scene.add(h.root); await step(.5 + .45 * ++i / (CAST.length + 1)); } this.val = this.heroes.val; this.val.groundY = 0; this.input();
    this.E.r.compile(this.E.scene, this.E.cam); await step(.97); this.warm(); progress(1);
  }
  /** Where a sound comes from is where it is on the picture, and the shelves move when they make a noise. */
  ears() {
    const { D } = this.A; let v; D.where = q => { v ||= this.E.pos.clone(); v.set(q.x || 0, q.y ?? 1, q.z || 0).project(this.E.cam); return v.z < 1 ? v.x : 0; };
    D.react = n => { const W = this.W; if (n === 'cheer') W.hype = 1; else if (n === 'laugh') W.hype = Math.max(W.hype, .8); else if (n === 'gasp' || n === 'hold') W.hype = 0; else if (n === 'aww') W.hype = Math.min(W.hype, .2); };
  }
  /** What the shelves think of it: cheer, gasp, aww or laugh, once the thing itself has been heard. They keep quiet more often than not (core/director.js). */
  room(kind, wait = .5, o = {}) { this.A.D.crowd(kind, { wait, ...o }); }
  /** Everybody holds their breath: no murmur, and the band goes behind a door. For the moment before something is decided. */
  breath(s) { this.A.D.breath(s); }
  /** Somebody's own voice (hurt, fall, win). False for the ones who have not got one, so a game can use its ordinary sound instead. */
  voice(p, what) { const h = p.hero || p, L = this.A.D.say(p.heroId || h.id, what, { at: h.root?.position }); if (L) h.say?.(L * .9); return L; } // the mouth moves with it
  /** Everything that turns up without warning in the middle of a game (blood, loose eyeballs, fists, rings, the walk to the EXIT) is made
   *  and drawn once now, behind the loading screen, because making it later is a hitch somebody notices. */
  warm() {
    const { E, fx } = this, hs = Object.values(this.heroes), h = hs[0]; this.ui.lens(0); gloves(); const bits = h.spares(); this.track ||= new Track(this); if (LITE) { E.keep(); return; }
    const was = E.scene.children.map(o => [o, o.visible]), n = fx.pools.count; for (const b of [true, false]) h.cream(1, b); for (const o of bits) { o.position.y = 1; E.scene.add(o); } for (const up of [true, false]) fx.ring(0, 1, 0, '#ffffff', 2, .5, up);
    for (const o of E.scene.children) if (!o.isLight) o.visible = true; hs.forEach((q, i) => q.root.position.set(i - 4, 0, 0)); fx.pools.count = 1; E.shot([0, 4, 20], [0, 2, 0], 40, 3, true); E.update(.016); E.composer.render(.016); E.keep();
    for (const o of bits) E.scene.remove(o); h.clean(); fx.update(9); fx.pools.count = n; for (const [o, v] of was) o.visible = v; for (const q of hs) q.root.position.set(0, 0, 0); E.r.setRenderTarget(null); E.r.clear(); // nobody should see that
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
    this.local && this.localInput(); const ek = 1 - Math.exp(-raw * 24); for (const p of this.players) if (p.tok && !p.bot) { p.axis.x = lerp(p.axis.x, p.to[0], ek); p.axis.y = lerp(p.axis.y, p.to[1], ek); } this.cam?.apply?.(this); if (this.held) for (const p of this.players) { p.axis.x = p.axis.y = 0; p.btn = false; } this.game?.update?.(dt, raw); for (const k in this.heroes) { const h = this.heroes[k]; if (h.root.visible) h.update(dt); } this.W.update(dt); this.fx.update(dt); this.E.update(raw); if (draw && !this.still) { this.ui.place(); this.E.render(raw); if (this.snap) { const f = this.snap; this.snap = null; f(); } }
    this.seats.tick(raw); this.idle(raw); if (this.phase === 'title' && !this.game) this.lulls(raw); this.fuse?.(raw); if (this.trial && (this.trial.t += raw) > this.trial.max) this.endTrial();
  }
  idle(raw) { if ((this.netT -= raw) <= 0) { this.netT = .07; this.publish(); } }
  /** Nothing has happened in the lobby for a while, so something falls over. Never while anybody is arriving, reading or being told something. */
  lulls(raw) { this.lull = (this.lull || 0) + raw; const { D } = this.A; if (D.bored(raw, this.lull > 6 && this.A.t > D.talk && !$('notepad').offsetParent && this.humans.some(p => p.landed))) gag(this); this.hum = this.phase === 'title' && this.lull > 9 && !D.calm && !D.front().length ? (this.hum || 0) + raw : 0; if (this.hum > 12) { this.hum = 0; const p = this.humans.find(q => q.landed && q.heroId === 'ella'); if (p) this.voice(p, 'mutter'); } }
  // ---------------------------------------------------------------- people
  /** People in the game that is on now. `everyone` also counts saved seats and people waiting for the next game. */
  get humans() { return this.players.filter(p => !p.bot); }
  get everyone() { return [...this.players, ...this.bench]; }
  get solo() { return this.humans.length === 1 && this.humans[0].local; }
  /** The one person whose phone starts and picks the games, so that nobody else has to look at those buttons: whoever asked for it, else whoever holds the phone on the TV, else the first one in. Moves on by itself when they go. */
  get lead() { const l = this.everyone.filter(p => !p.bot && !p.away && !p.donor); return l.includes(this.boss) ? this.boss : l.includes(this.local) ? this.local : l.sort((a, b) => a.no - b.no)[0]; }
  /** The character they asked for, or one that is free. When all eight are taken, the same eight again in other colors, theirs first. Nobody when the party is full. */
  free(want) { const t = new Set(this.everyone.map(p => p.heroId)); return t.size >= MAX ? undefined : ALL.includes(want) && !t.has(want) ? want : CAST.find(c => !t.has(c)) || [want + '2', ...TWINS].find(c => ALL.includes(c) && !t.has(c)); }
  /** The puppet for a character. The second colors are only made when somebody needs them, from the shapes of the first. */
  puppet(id) { return this.heroes[id] ||= (() => { const h = new Hero(id); h.root.visible = false; this.E.scene.add(h.root); return h; })(); }
  add({ name, hero, tok = null, local = false, bot = false, late = false }) { const id = this.free(hero); if (!id) return null; const H = HEROES[id]; const p = { name: (name || H.name).slice(0, 12), heroId: id, hero: this.puppet(id), color: H.color, tok, local, bot, score: 0, axis: { x: 0, y: 0 }, to: [0, 0], btn: false, acts: [], stats: Object.fromEntries(STATS.map(k => [k, 0])), skill: .35 + Math.random() * .5, screen: { k: 'look' }, seq: 0, no: this.no = (this.no || 0) + 1 }; p.hero.setName(p.name); p.hero.clean(); (late ? this.bench : this.players).push(p); return p; }
  drop(p) { for (const l of [this.players, this.bench]) if (l.includes(p)) l.splice(l.indexOf(p), 1); if (!this.everyone.some(q => q.hero === p.hero)) p.hero.root.visible = false; this.ui.untag(p); p.chip?.remove(); }
  onPhone(d) {
    if (!d?.tok || typeof d.tok !== 'string') return; let p = this.everyone.find(q => q.tok === d.tok);
    if (d.bye || d.out) { if (p) { if (this.phase === 'title') { this.drop(p); this.seatLocal(); } else this.seats.lost(p, d.out); } return; }
    if (!p) {
      if (!d.name || !d.hero) return; const name = String(d.name).replace(/[^\p{L}\p{N} .'!-]/gu, '').trim().slice(0, 12) || 'Mystery';
      if (this.phase === 'title') { if (this.local && !this.keepLocal) { this.drop(this.local); this.local = null; } p = this.add({ name, hero: d.hero, tok: d.tok }); if (p) { this.arrive(); this.screen(p, this.lob); this.lobby(); this.menu(); } }
      else p = this.seats.late(d, name);
      if (!p) { (this.full || (this.full = new Set())).add(d.tok); return; } this.full?.delete(d.tok); p.seq = 0; this.dirty = true;
    }
    if (p.away) this.seats.back(p); p.seen = this.now; p.mo = !!d.mo; p.eye = !!d.eye; if (typeof d.art === 'string') p.art = d.art.slice(0, 7000); if (typeof d.cu === 'string') p.cu = d.cu.slice(0, 60); this.clock(p, d.c);
    if (d.cam && typeof d.cam === 'object') { if (!p.donor) { p.donor = true; this.val_(`${p.name} has given up their phone. ${p.name} still plays, with their whole body. Avert your eyes.`); this.dirty = true; if (this.phase === 'title') this.picker?.draw(); } import('./roomcam.js').then(({ RoomCam }) => { if (p.donor) (this.cam ||= new RoomCam(this)).remote(p, d.cam); }); return; } if (p.donor) { p.donor = false; p.hup = false; if (this.cam?.owner === p) this.cam.stop(); this.dirty = true; } if (Array.isArray(d.ax)) { p.to[0] = clamp(+d.ax[0] || 0, -1, 1); p.to[1] = clamp(+d.ax[1] || 0, -1, 1); } p.btn = !!d.dn; if (Number.isFinite(d.tap)) this.tapped(p, d.tap);
    if (Array.isArray(d.acts)) for (const a of d.acts) { if (!Array.isArray(a) || !(a[0] > p.seq)) continue; p.seq = a[0]; this.act(p, a[1], a[2]); }
  }
  /** Mashing. A phone counts its own taps and sends the total, so a lost message loses nothing. A game that wants them has tap(p, n). */
  tapped(p, n) { const d = n - (p.tapN ?? n); p.tapN = n; if (d > 0 && !this.held) this.game?.tap?.(p, Math.min(d, 9)); }
  act(p, kind, v) {
    if (kind === 'lead') { this.boss = p; this.dirty = true; this.A.play('latch'); if (this.phase === 'title') this.setStart(); return; }
    if (this.choosing) { if (kind === 'peek' && GUIDE[v]) this.peek(v, p); else if (kind === 'game' && GUIDE[v]) this.choose_(v); else if (kind === 'lucky') this.lucky(); else if (kind === 'done') this.done(true); return; }
    if (this.verdict) { if (kind === 'ready') this.ready(p); else if (kind === 'practice' || kind === 'back' && this.canBack) this.verdict(kind); return; }
    if (kind === 'endtrial') { this.endTrial?.(); return; } if (kind === 'emote' && this.phase === 'title') { p.hero.act(pick(['cheer', 'dance', 'floss', 'flex', 'wave']), pick(['joy', 'happy', 'sly'])); p.hero.squash(.65); this.A.play('tap', .8 + Math.random() * .4, p.hero.root.position); return; } if (kind === 'bots' || kind === 'level') { this.crew(kind, v); return; } if (['start', 'pick', 'carry'].includes(kind) && this.phase === 'title') return this.go?.(kind === 'pick' ? 'pick' : kind === 'carry' && this.seats.saved ? 'carry' : 'full'); if (kind === 'again') return this.again?.(); if (kind === 'cam') { this.dirty = true; return; } if (p.ask && kind === 'pick') { const id = Array.isArray(v) ? v[0] : v, o = p.screen.opts?.find(o => o.id === id && !o.off); if (o) p.ask(id, Array.isArray(v) ? v[1] : undefined); return; } if (this.held) return this.greet(p, kind); this.game?.act?.(p, kind, v); }
  /** Somebody new. The first one drops a token; the ones right behind are only clicks, however many there are. */
  arrive() { const t = this.A.t, first = t - (this.joinT ?? -9) > .4; if (first) { this.joinT = t; this.A.play('token'); } else this.A.play('relay', 1.1); }
  /** How far a phone's clock is from ours. The quickest round trip is the most honest one, so that is the one kept. */
  clock(p, c) { if (!Array.isArray(c) || !c.every(Number.isFinite)) return; const [sent, ours, got] = c, now = performance.now(), rtt = now - ours - (sent - got); if (rtt < 0 || rtt > 3000 || sent < got) return; const off = ((ours - got) + (now - sent)) / 2; const b = p.sync; if (!b || rtt <= b.rtt || now - b.at > 25000) p.sync = { off, rtt, at: now }; }
  /** The people who can hold a phone, and the ones whose phone everybody can see. */
  get hands() { return this.humans.filter(p => !p.donor && !p.away); }
  shy(p) { return !p.bot && !p.away && (p.donor || (p.local && !this.solo)); }
  screen(p, s) {
    if (this.held && s.go !== 0 && !['look', 'heckle'].includes(s.k)) this.unhold(); else if (!this.held && s.go === 0 && this.game) this.hold(); // a real control means it has started, go: 0 means it is about to
    if (this.held && this.players.includes(p)) return this.lock(p, s); p.screen = s; this.dirty = true; if (p.local) this.pad?.show(s);
  }
  // ---------------------------------------------------------------- locked in until GO
  /** From the moment a set is up until its game starts, nobody goes anywhere. They can jump and emote, without a sound, to find themselves.
   *  Whatever a game puts on the phones meanwhile is kept in p.want and turns up when it starts. */
  hold() { if (this.held) return; this.held = true; for (const p of this.players) this.lock(p, p.screen); this.ui.help(this.ui.hint); }
  lock(p, s) { p.want = s; p.screen = { k: 'wait', v: s.w || p.screen.k === 'wait' && p.screen.v || '', ...(GUIDE[this.gid]?.side ? { side: 1 } : {}) }; this.dirty = true; if (p.local) this.pad?.show(p.screen); }
  unhold() { if (!this.held) return; this.held = false; for (const p of this.players) { p.hero.hi = null; if (p.want) { p.screen = p.want; p.want = null; if (p.local) this.pad?.show(p.screen); } } this.dirty = true; this.ui.help(this.ui.hint); }
  greet(p, kind) {
    const h = p.hero, X = h.root.position; if (kind === 'btn' || kind === 'click') { if (h.jump() && h.root.visible) this.fx.ring(X.x, (h.groundY ?? X.y) + .07, X.z, p.color, 2.2 * Math.max(.7, h.root.scale.x), .45); }
    else if (kind === 'btn2') { const E = [['wave', 'joy'], ['dance', 'happy'], ['flex', 'sly'], ['floss', 'joy'], ['cheer', 'joy'], ['clap', 'happy']]; h.emote(...E[p.emo = ((p.emo ?? -1) + 1) % E.length]); }
  }
  screens(ps, f) { for (const p of ps) this.screen(p, typeof f === 'function' ? f(p) : f); }
  look(msg = 'Look up!', sub = '', ps = this.players) { this.screens(ps, { k: 'look', msg, sub }); }
  publish() { if (!this.net) return; const now = performance.now(); if (!this.dirty && now - (this.lastPub || 0) < (this.quick ? 180 : 1500)) return; this.dirty = false; this.lastPub = now; const s = {}, L = this.lead, own = p => ['lobby', 'games', 'brief'].includes(p.screen.k) ? { ld: p === L ? 1 : 0, by: L?.name || '' } : {}; for (const p of this.everyone) if (p.tok) s[p.tok] = { ...p.screen, n: p.name, h: p.heroId, pts: p.score, fx: p.fx, ...own(p), ...(this.trial && !p.away ? { pr: !L || p === L ? 1 : 2 } : {}) }; for (const t of this.full || []) s[t] = { k: 'look', msg: 'Party is full', sub: 'Twelve is the limit. It is a fire regulation. Shout abuse instead.' }; this.net.send({ host: 1, ck: performance.now(), ph: this.phase, taken: this.everyone.filter(p => !p.bot && (p.tok || this.phase !== 'title')).map(p => p.heroId), gone: this.seats.gone(), s }); }

  // ---------------------------------------------------------------- the person at the laptop
  input() {
    const K = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', ' ': 'b', enter: 'b', shift: 'c', e: 'c' };
    addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; this.A.start(); const k = K[e.key.toLowerCase()]; if (k && this.choosing && !(k === 'b' && e.target.tagName === 'BUTTON') && this.picker.key_(k)) { e.preventDefault(); return; } if (k) { if (e.target.tagName !== 'BUTTON') e.preventDefault(); if ((k === 'b' || k === 'c') && !e.repeat && !this.keys[k] && this.local && this.game && !(e.target.tagName === 'BUTTON')) this.act(this.local, k === 'b' ? 'btn' : 'btn2'); this.keys[k] = true; this.mouse.on = false; } });
    addEventListener('keyup', e => { const k = K[e.key.toLowerCase()]; if (k) { if (k === 'b' && this.keys.b && this.local && this.game) this.act(this.local, 'up'); this.keys[k] = false; } }); addEventListener('blur', () => { this.keys = {}; });
    addEventListener('pointermove', e => { this.mouse.x = e.clientX / innerWidth * 2 - 1; this.mouse.y = -(e.clientY / innerHeight * 2 - 1); this.mouse.on = true; });
    addEventListener('pointerdown', e => { this.A.start(); this.mouse.x = e.clientX / innerWidth * 2 - 1; this.mouse.y = -(e.clientY / innerHeight * 2 - 1); this.mouse.on = true; if (e.target.closest('button,input,#ph,#picker,#brief,#notepad')) return; this.mouse.down = true; if (this.local && this.game && !this.touch) this.act(this.local, 'click', [this.mouse.x, this.mouse.y]); }); addEventListener('pointerup', () => { if (this.mouse.down && this.local && this.game && !this.touch) this.act(this.local, 'unclick'); this.mouse.down = false; });
  }
  localInput() { if (this.touch) { this.touch.frame(); if (!this.touch.aim) { this.local.axis.x = this.touch.x; this.local.axis.y = this.touch.y; return; } } const k = this.keys, p = this.local; let x = (k.r ? 1 : 0) - (k.l ? 1 : 0), y = (k.u ? 1 : 0) - (k.d ? 1 : 0); if (!x && !y && this.game?.mouseAxis && this.mouse.on) { const m = this.game.mouseAxis(p, this.mouse); if (m) { x = clamp(m[0], -1, 1); y = clamp(m[1], -1, 1); } } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } p.axis.x = x; p.axis.y = y; p.btn = !!k.b; }

  // ---------------------------------------------------------------- shared theatre
  val_(t, face_ = 'happy') { clearTimeout(this.vt); this.ui.val(t); const d = Math.max(1.5, t.length * .052); this.val.say(d * .8); this.A.babble(t, .72); const id = this.vid = {}; this.after(d + 1.1, () => { if (this.vid === id) this.ui.val(''); }, true); return d; }
  async line(t, extra = .35) { await this.wait(this.val_(t) + extra, true); }
  give(p, n) { if (!n) return; p.score += n; this.gain.set(p, (this.gain.get(p) || 0) + n); this.ui.chips(this.players, !$('chips').classList.contains('off')); }
  /** Somebody did something good: their own sound on the TV and on their phone, and a word over their head. kind: see core/prize.js.
   *  k climbs, for a run of the same thing. Only ever call it for the person who earned it. */
  reward(p, kind, { txt = '', k = 0 } = {}) { this.A.prize(kind, castNo(p.heroId), k, p.hero.root.visible ? p.hero.root.position : undefined); if (p.tok) { p.fx = [(p.fx?.[0] || 0) + 1, [...p.fx?.[1] || [], [kind, k]].slice(-3)]; /* the last three, because two can land between sends */ this.dirty = true; } if (txt) this.ui.pop(p, txt); if (kind === 'out') this.after(.4, () => { if (p.hero.root.visible) this.voice(p, 'gloat'); }, true); }
  /** The gore switch. Off means stuffing instead of blood, everywhere, and it is remembered. */
  setGore(on) { this.gore = this.fx.gory = !!on; if (!on) { this.fx.mop(); for (const k in this.heroes) this.heroes[k].clean(); } try { localStorage.ruckusGore = on ? 'on' : 'off'; } catch { /* private mode */ } }
  /** Somebody dies, for now. They burst where they stand and stay gone until S.put, or until the game shows them again.
   *  burst false: only a wound. lens false: never on the camera, for games where people die every few seconds. y: height of the ground, null if there is none. k: how much of a mess. */
  splat(p, { burst = true, y, k = 1, lens = true } = {}) {
    const h = p.hero || p, X = h.root.position, s = h.root.scale.x, f = y === undefined ? h.groundY ?? X.y : y, Y = X.y + .8 * s; this.fx.gore(X.x, Y, X.z, (burst ? 44 : 16) * k | 0, burst ? 7 : 4.5, f);
    if (!burst) { this.A.play('squish', 1, X); this.voice(p, 'hurt'); if (this.gore) this.fx.job(h.cream(1, true)); if (f !== null) this.fx.pool(X.x, f, X.z, 1.1 * s); return; }
    this.fx.gibs(X.x, Y, X.z, h.color, 13 * k | 0, 7, f); this.fx.parts(h, f); if (f !== null) for (let i = 0; i < 3; i++) this.fx.pool(X.x + (Math.random() - .5) * 1.8 * i, f, X.z + (Math.random() - .5) * 1.6 * i, (2.6 - i * .6) * Math.max(.8, s)); this.A.play('gib', 1, X); this.E.shake(.45); h.root.visible = false; this.W.count(++this.deaths); if (lens && this.gore && Math.random() < .25) this.ui.lens(1);
  }
  put(p, x, y, z, ry = 0) { const h = p.hero || p; h.root.visible = true; h.root.position.set(x, y, z); h.root.rotation.set(0, ry, 0); h.root.scale.setScalar(1); h.tilt.rotation.set(0, 0, 0); h.tilt.position.y = h.pivot; h.groundY = y; h.speed = 0; h.a = {}; h.lookAt = null; h.hideBlob = false; h.last.set(x, y, z); return h; }
  reset() { this.still = 0; this.A.D.cut(); this.picker.close(); this.picker.unbrief(); this.track?.hide(); this.ui.unreel(); this.ui.unplaced(); this.fx.mop(); this.E.pure = 0; this.E.sharp(0); for (const p of this.players) p.hero.clean(); this.E.roll = this.E.rollV = 0; this.W.solo(false); this.W.seats = this.W.full; this.E.dimG = 0; this.E.spotGoal = 0; this.E.focusG = 0; this.E.slowT = 0; this.E.slow = 1; this.E.shadowSize(12); this.E.sun.target.position.set(0, 0, 0); this.W.hypeG = .3; this.W.crowd.visible = true; this.W.stageG.visible = true; this.A.duck(false); this.A.speed(1); for (const p of this.players) { p.hero.root.visible = false; p.hero.act('idle', 'neutral'); p.hero.stiff = 190; p.axis.x = p.axis.y = 0; p.hero.flash(0); } this.val.root.visible = false; this.ui.untag(); this.ui.unpin(); this.ui.panel(); this.ui.unask(); this.ui.unslam(); this.ui.help(''); }
  valAt(x, z, ry = 0, y = 0) { this.put(this.val, x, y, z, ry); this.val.act('talk', 'happy'); }
  // Everyone chooses once. Somebody without a private screen (their phone is the camera, or is on the TV) borrows a friend's phone when the friend has finished.
  async ask(ps, q, optsFor, { sec = 10, bot = () => null, msg = 'Locked. Look up!', panel = true, kind = 'choose', more = () => ({}), secret = true, on = () => {} } = {}) {
    const out = new Map(), wait = secret ? ps.filter(p => this.shy(p)) : []; let end = this.now + sec, lent = 0; const clock = this.ui.clock(); if (panel) this.ui.panel(this.ui.stat(q), clock);
    const sealed = (p, v, x) => { if (out.has(p)) return; out.set(p, v); this.A.play('latch', 1, p.hero.root.position); p.hero.squash(.7, 3); on(p, v, x); }; const lend = by => { const p = wait.shift(); if (!p) return this.screen(by, { k: 'look', msg, sub: '' }); if (!lent++) end = Math.max(end, this.now + 14); this.val_(`${p.name}, borrow ${by.name}’s phone.`); by.ask = (v, x) => { by.ask = null; sealed(p, v, x); lend(by); }; this.screen(by, { k: kind, q, opts: optsFor(p), ...more(p), pass: p.name, ph: p.heroId }); };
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
  place(groups, k = 1) { let i = 0; const got = []; for (const g of groups) { const n = (PTS[i] || 1) * k; for (const p of g) { this.give(p, n); if (!i) p.stats.wins++; if (i < 3) got.push([p, i + 1, n]); } i += g.length; } this.placed(got); }
  /** Who came first, second and third, and what it was worth: on the TV one after another, and on their phones. */
  placed(got) {
    this.ui.placed(got); const SAY = [['FIRST', 'Do not let it change you.'], ['SECOND', 'First, among the losers.'], ['THIRD', 'There were worse. We buried them.']];
    this.after(.3, () => { for (const [p, i, n] of got) if (!p.away) this.screen(p, { k: 'look', msg: SAY[i - 1][0], sub: this.trial ? 'In practice. It does not count.' : `+${n}. ${SAY[i - 1][1]}` }); });
    got.filter(g => g[1] > 1).forEach(([p, i, n], j) => this.after(1.9 + j * .32, () => this.reward(p, 'safe', p.hero.root.visible && !this.trial ? { txt: '+' + n } : {})));
  }
  /** Somebody jumps to a new spot. Resolves on landing. */
  hop(p, x, y, z, { h = 2.2, t = .5, ry, pose = 'air', face } = {}) { const H = p.hero, a = H.root.position.clone(), r0 = H.root.rotation.y, id = H.hopping = {}; H.act(pose, face); let k = 0; return new Promise(res => this.fx.job(dt => { if (H.hopping !== id) { res(); return false; } k = Math.min(1, k + dt / t); H.root.position.set(lerp(a.x, x, k), lerp(a.y, y, k) + Math.sin(k * Math.PI) * h, lerp(a.z, z, k)); if (ry !== undefined) H.root.rotation.y = lerp(r0, ry, k); if (k < 1) return true; H.groundY = y; H.squash(.6, -3); H.hopping = null; H.act('idle'); this.A.play('thud', 1, H.root.position); res(); return false; })); }
  /** True things that happened, handed out like prizes: [[player, title, why], ...]. */
  async files(list, t = 4.2) { if (!list.length) return; this.ui.awards(list.slice(0, 4)); this.stamps(list.slice(0, 4).length); await this.wait(t); $('awards').hidden = true; $('awards').replaceChildren(); }
  /** One stamp for each certificate, as it appears. */
  stamps(n) { for (let i = 0; i < n; i++) this.A.D.later(.12 + i * .3, () => this.A.play('latch', .9 + i * .03, (i + .5) / n * 1.6 - .8), 'stamps'); }
  valOff() { this.val.root.visible = false; }
  async intro({ name, verb, how, song, mood = 'day', c = '#e3a81b', set }) {
    await this.ui.wipe(pick(this.players).heroId, () => { this.reset(); this.ui.unboard(); this.ui.chips(this.players); this.W.setMood(mood); set(); this.E.warm(); this.hold(); }); this.A.song(song); this.A.scene = ''; this.A.play('hit'); this.A.scene = this.gid || ''; this.ui.slam(name, how, { t: 2.7, c }); await this.wait(2.8); this.verb = verb;
  }
  async countdown(verb) { for (const n of ['3', '2', '1']) { this.ui.slam(n, '', { t: .69, c: '#d9cdae' }); this.A.play('count', +n); await this.wait(.75); } this.unhold(); this.ui.slam(verb, '', { t: .9, c: '#c22a1a' }); this.A.play('whistle'); this.A.D.crowd('cheer', { d: .9, wait: .25 }); }
  /** The end of a game: groups are best first. Points, a close look at the winner, and one line about why. */
  async crown(groups, sub = '', { k = 1, shot = true, t = 3.2, title } = {}) { const g = groups[0], w = g[0]; this.A.speed(1); this.A.song(null); this.ui.panel(); this.ui.help(''); this.place(groups, k); this.look('Look up!', '', this.players); for (const p of this.players) if (!g.includes(p) && p.hero.root.visible) p.hero.act(pick(['clap', 'shrug', 'sulk', 'wail']), pick(['sad', 'betrayed', 'neutral'])); this.confettiWin(w); const z = groups.length > 1 && groups.at(-1).find(p => p.hero.root.visible); if (z) this.A.D.later(2.6, () => this.voice(z, 'lose'), 'lose'); g.slice(1).forEach((p, i) => { p.hero.act('cheer', 'joy'); this.after(.95 + i * .3, () => this.reward(p, 'first')); }); if (shot) { const X = w.hero.root.position; this.E.shot([X.x * .85, X.y + 2.7, X.z + 7.6], [X.x, X.y + 1.6, X.z], 34, 3); this.ui.untag(); this.ui.unpin(); } this.ui.slam(title || (g.length > 1 ? 'A DEAD HEAT' : `${w.name.toUpperCase()} WINS`), g.length > 1 && !title ? g.map(p => p.name).join(' and ') + (sub ? '. ' + sub : '') : sub, { t: t - .2, size: 'lo', c: g.length > 1 ? undefined : w.color }); await this.wait(t); }
  /** The end, in order: a moment of nothing, the fanfare, who it was, their own voice if they have one, and only then the shelves. big: the end of the night. */
  confettiWin(p, { big } = {}) {
    const { D } = this.A; D.cut(); this.breath(.2); this.fx.cannon(); D.later(.17, () => this.A.play('fanfare'), 'win'); this.after(.7, () => this.reward(p, 'first'), true); let t = 1.25; D.later(t, () => { const L = this.voice(p, 'win'); D.later(L ? L * .85 : 0, () => D.crowd('cheer', { win: 1, take: big ? 2 : undefined, d: big ? 0 : 1.5 }), 'win'); }, 'win');
    this.W.hypeG = 1; p.hero.act(pick(['cheer', 'floss', 'dance', 'flex']), 'joy'); }

  // ---------------------------------------------------------------- the night
  lineup(ps = this.players, z = 1.2, wide = 2.15) { const n = ps.length; ps.forEach((p, i) => { const back = n > 8 ? i % 3 * 1.5 : n > 5 && i % 2 ? 1.9 : 0, x = (i - (n - 1) / 2) * wide * (n > 8 ? 5.46 / (n - 1) : n > 5 ? .78 : 1); this.put(p, x, 0, z - back, -x * .035); }); }
  lobby() { // an empty stage. People fall into it
    const ps = this.humans.filter(p => !p.local || this.arrived), old = new Set(ps.filter(p => p.landed)), n = ps.length, gap = n > 8 ? 9.6 / (n - 1) : n > 4 ? 1.25 : 1.9; this.val.root.visible = false;
    ps.forEach((p, i) => { const x = (i - (n - 1) / 2) * gap, z = 1.6 - (n > 8 ? i % 3 * 3 : i % 2 && n > 4 ? 3 : 0), ry = -x * .03; if (old.has(p)) { const h = p.hero, a = h.root.position.x, b = h.root.position.z, id = p.mv = {}; if (Math.abs(a - x) + Math.abs(b - z) < .05) return; let t = 0; this.fx.job(dt => { if (p.mv !== id || this.phase !== 'title') return false; t = Math.min(1, t + dt * 2.6); const e = t * t * (3 - 2 * t); h.root.position.set(lerp(a, x, e), Math.sin(e * Math.PI) * .5, lerp(b, z, e)); return t < 1; }); return; }
      this.put(p, x, 0, z, ry); p.landed = true; const h = p.hero; h.root.position.y = 13; h.act('air', 'shock'); this.A.play('down', 1.2, h.root.position); let v = 0; const id = p.mv = {}; this.fx.job(dt => { if (p.mv !== id) return false; v += 26 * dt; h.root.position.y -= v * dt; if (h.root.position.y <= 0) { h.root.position.y = 0; h.squash(.35, -3); this.E.shake(.4); this.land_(h); this.after(.28, () => this.A.tune(castNo(p.heroId)), true); const X = h.root.position; this.fx.puff(X.x, .2, X.z, 14, 6, '#a39d88'); this.fx.ring(X.x, .06, X.z, p.color, 4.2); this.fx.stars(X.x, 1.2, X.z, 8, p.color); this.W.hype = 1; this.house(); this.after(.35, () => h.act(pick(['wave', 'cheer', 'flex', 'thumbs']), 'joy')); this.after(.8, () => { if (this.phase === 'title') this.voice(p, 'hi'); }, true); this.after(2.6, () => { if (this.phase === 'title') h.act('idle', 'happy'); }); return false; } }); });
    for (const p of ps) this.ui.tag(p); this.setStart(); this.dirty = true; if (!n) this.house(); /* everybody stands between the menu and the edge, under the code, so all faces and names show: the more people, the further back we look from */ const hw = .306 * Math.max(1.6, this.E.cam.aspect), d = Math.max(18, ((n - 1) / 2 * gap + 1.1) / (.36 * hw) + 1.6), e = n < 2 ? -2.9 + n * .15 : -.62 * hw * (d - 1.6); if (this.eyeX !== e) { this.eyeX = e; if (n < 2) this.E.shot([e, 3, 14.6], [e, 2.75, 0], 34, .7); else this.E.shot([e, .245 * d + (n > 8 ? 9 : n > 4 ? 4 : .3), d], [e, .245 * d, 0], 34, 1.4); }
  }
  /** The first one through the ceiling wakes the building up, once a night. A crowd of them lands as one bang and some thuds. */
  land_(h) {
    const { A } = this, t = A.t, X = h.root.position; A.play(t - (this.landT ?? -9) > .4 ? 'slam' : 'thud', 1, X); this.landT = t; this.lull = 0; if (!this.woke && A.x?.state === 'running' && A.pk) { this.woke = 1; A.D.later(.3, () => A.D.cue('wake', { take: 1, v: -2 }), 'wake'); }
    const n = this.humans.filter(p => p.landed).length; if (n > 1 && !this.lit) { this.lit = 1; $('title').classList.add('lit'); A.D.later(this.woke === 1 ? 3 : .8, () => { if (this.phase === 'title') A.D.cue('cabinet', { take: 2, v: -5, d: 1 }); }, 'ready'); this.woke = 2; }
  }
  house() { // the room wakes up a little with everyone who lands: light first, then a crowd
    if (this.phase !== 'title') return; const n = this.humans.filter(p => p.landed).length; this.W.seats = [0, 5, 13, 24, 38, 54, 72, 90, this.W.full][Math.min(8, n)]; this.E.dimG = [.92, .62, .34, .14, 0][Math.min(4, n)]; this.E.spot.position.set(0, 17, 9); this.E.spot.target.position.set(0, 0, 1.6); this.E.spotGoal = [6, 7, 4, 2, 0][Math.min(4, n)]; $('title').classList.toggle('bare', !n);
  }
  /** The bots on the menu: how many, who and how good. Everybody's phone shows the same and can change it. */
  crew(kind, v) {
    if (this.phase !== 'title') return; const Q = this.seats; if (kind) { const ok = kind === 'bots' ? Q.more(+v || 0) : Q.level(v | 0); this.A.play(ok ? 'latch' : 'nope', kind === 'bots' && +v > 0 ? 1.1 : .9); if (!ok) return; }
    const n = this.humans.length, l = Q.crew(n), [min, max] = Q.range(n), w = $('bots'), key = JSON.stringify([l, min, max]); for (const p of this.humans) if (p.screen.k === 'lobby') { p.screen = this.lob; this.dirty = true; } if (w.dataset.k === key) return; w.dataset.k = key;
    $('bless').disabled = l.length <= min; $('bmore').disabled = l.length >= max; $('bnum').textContent = l.length || 'Off'; const f = $('bfaces'); f.replaceChildren(...l.map(([h, lv], i) => { const b = el('button', 'lv' + lv); b.append(img(h), el('span', '', LEVELS[lv])); b.setAttribute('aria-label', `${HEROES[h].name}, ${LEVELS[lv]}. Change`); b.onclick = () => { this.A.start(); this.crew('level', i); $('bfaces').children[i]?.focus({ preventScroll: true }); }; return b; }));
    if (l.length < 4) f.append(el('p', '', l.length ? 'Tap a face: easy or medium' : 'Only real people. Press + to add bots'));
  }
  setStart() { this.crew(); const n = this.humans.some(p => p.tok) ? this.humans.length : 0; $('wait').textContent = n >= MAX ? 'Full house' : 'Scan to join'; $('in').textContent = n && this.lead ? `${n} ${n > 1 ? 'players' : 'player'} in. ${this.lead.name} starts the game.` : ''; }
  async title() {
    this.phase = 'title'; this.lit = this.lull = 0; $('title').classList.remove('lit'); this.game = null; this.W.count(this.deaths = 0); this.reset(); this.E.sharp(1); this.W.signM.visible = false; this.ui.unboard(); $('awards').hidden = true; this.ui.clearChips(); this.ui.chips([], false); this.W.setMood('day'); this.seats.home(); for (const p of [...this.players]) if (p.bot) this.drop(p); else { p.score = 0; p.landed = false; p.stats = Object.fromEntries(STATS.map(k => [k, 0])); p.hero.clean(); this.screen(p, this.lob); }
    if (!this.humans.length) this.local = this.add({ name: this.savedName(), hero: this.savedHero(), local: true }); this.arrived = false; this.W.seats = this.W.seatU.value = 0; this.W.hypeG = .15; this.E.dim = .92; this.E.shot([-2.9, 3.4, 17], [-2.9, 2.9, 0], 34, 2, true); this.eyeX = 0; this.A.song('lobby'); this.lobby(); this.menu(); this.after(this.humans.some(p => !p.local) ? .1 : 1.5, () => { if (this.phase === 'title') { this.arrived = true; this.lobby(); } }, true); $('title').classList.remove('off');
    const mode = await new Promise(r => { this.go = m => { this.go = null; r(m); }; }); this.notes?.close(); this.gear?.(false); $('title').classList.add('off'); this.A.D.cut(); if (mode === 'pick') this.A.play('press_'); else this.A.play('cabinet'); return mode;
  }
  seatLocal() { // the phone on the TV can also hold a player, or just be the screen
    if (this.phase !== 'title') return; const others = this.humans.some(p => !p.local); if (this.local && !this.keepLocal && others) { this.drop(this.local); this.local = null; } else if (!this.local && (this.keepLocal || !others)) this.local = this.add({ name: this.savedName(), hero: this.savedHero(), local: true }); this.dirty = true; this.lobby(); this.menu();
  }
  get lob() { const n = this.seats.saved; const h = this.humans.length, [min, max] = this.seats.range(h); return { k: 'lobby', v: { b: this.seats.crew(h), min, max, n: h }, ...(n ? { carry: carryText(n) } : {}) }; }
  savedName() { try { return localStorage.ruckusName || ''; } catch { return ''; } }
  savedHero() { try { return localStorage.ruckusHero || CAST[0]; } catch { return CAST[0]; } }
  menu() {
    const w = $('who'); w.replaceChildren(); w.hidden = !this.local; if (!this.local) return; const nm = el('input'); nm.value = this.savedName(); nm.placeholder = 'Your name'; nm.maxLength = 12; nm.id = 'pname'; nm.setAttribute('aria-label', 'Your name'); nm.oninput = () => { this.local.name = nm.value.trim() || HEROES[this.local.heroId].name; try { localStorage.ruckusName = nm.value.trim(); } catch { /* private mode */ } this.ui.untag(this.local); this.ui.tag(this.local); };
    const face = el('button', 'on'), h = this.local.heroId, turn = d => () => { const l = (CAST.every(c => c === h || this.players.some(p => p.heroId === c)) ? ALL : CAST).filter(c => c === h || !this.players.some(p => p.heroId === c)), c = l[(l.indexOf(h) + d + l.length) % l.length]; if (c === h) return; const n = nm.value.trim(); this.drop(this.local); this.local = this.add({ name: n, hero: c, local: true }); try { localStorage.ruckusHero = c; } catch { /* private mode */ } this.arrived = true; this.lobby(); this.menu(); }, arr = (x, d, say) => { const b = el('button', 'arr', x); b.setAttribute('aria-label', say); b.onclick = turn(d); return b; }; face.style.setProperty('--c', HEROES[h].color); face.append(img(h)); face.setAttribute('aria-label', `You are ${HEROES[h].name}. Next character`); face.onclick = turn(1); w.append(el('b', '', 'You'), arr('‹', -1, 'Previous character'), face, arr('›', 1, 'Next character'), nm);
  }
  /** Between games: everybody hops along the walk to the EXIT by what they just earned (core/track.js). far: how close to the door the leader should be, 0 to 1. */
  async board(mood = 'day', far = .5) {
    if (!this.gain.size) return; const all = this.seats.scored(); this.track ||= new Track(this); this.look('Look up!', 'Everybody moves');
    await this.ui.wipe(this.players[0]?.heroId || all[0].heroId, () => { this.reset(); this.W.setMood(mood); this.W.signM.visible = false; this.ui.chips(this.players, false); this.track.show(all, this.gain, far); this.seats.card(1); });
    this.A.song('lobby'); await this.track.play(); this.gain.clear(); this.seats.card(0);
  }
  /** What is next, on a reel that was always going to stop there. */
  async reel(id, i, n) {
    const I = GAMES[id].info, t = `Shift ${i + 1} of ${n}`; this.look(t, I.name); this.ui.val(''); this.A.play('latch', .8); const last = i === n - 1, { plug, ...G } = GAMES, turn = this.ui.reel(G, id, t, last); turn(0);
    if (last) { this.A.song(null); this.A.play('horn'); this.W.setMood('storm'); this.E.dimG = .72; this.E.shake(.5); this.ui.slam('LAST SHIFT', id === 'cushion' ? 'This one pays double' : 'After this, somebody leaves', { t: 1.5, size: 'hi', c: '#c22a1a' }); await this.wait(1.5); }
    let k = 0, was = 0; const T = last ? .7 : 1.25; await new Promise(res => this.fx.job(dt => { k = Math.min(1, k + dt / T); const c = turn(k); if (c !== was) { was = c; this.A.play('tick', .85); } if (k < 1) return true; res(); return false; })); this.A.D.cue('cabinet', { d: 1.1 }); this.A.pump(.5, .3); this.E.shake(.5); await this.wait(last ? .75 : .7);
  }
  async run(id) { this.gid = this.A.scene = id; $('hud').dataset.g = id; /* Val moves out of the way: see style.css */ for (const p of this.players) p.h3 = p.lobT = 0; /* nothing carries over from the last game */ const g = this.game = new GAMES[id](this); if (LIT[id]) this.E.u.exposure.value = LIT[id]; try { await g.play(); } finally { this.played = true; this.tidy(g); } }
  tidy(g) { this.unhold(); this.A.D.cut(); this.look(); this.quick = false; this.gid = this.A.scene = ''; this.ui.val(''); delete $('hud').dataset.g; g?.dispose?.(); this.E.u.exposure.value = 1; this.game = null; this.ui.unask(); this.ui.help(''); }
  async party(mode) {
    this.phase = 'game'; this.W.signM.visible = true; this.gain.clear(); const Q = this.seats; if (mode === 'carry') Q.restore(); if (mode === 'pick' || mode === 'carry' && Q.saved.pick) { Q.saved = null; return this.picks(); }
    await Q.settle(); this.ui.chips(this.players); if (GAMES[mode]) return this.picks(mode);
    let i = 0, set; if (mode === 'carry') { i = Q.saved.i; set = Q.saved.set; Q.saved = null; } else { await this.opening(); set = this.setlist(); }
    for (; i < set.length; i++) { if (i) await Q.settle(); Q.save(set, i); if (!GAMES[set[i]] || this.why(set[i])) set[i] = shuffle(Object.keys(GAMES)).find(g => !set.includes(g) && !this.why(g)) || 'cushion'; const g = set[i]; if (g === 'plug') { await ambush(this); await this.run(g); continue; } /* nobody is told about it */ const N = set.filter(q => q !== 'plug').length; await this.reel(g, i, N); await this.brief(g, { tag: `Shift ${i + 1} of ${N}` }); await this.run(g); if (i < N - 1) await this.board(['day', 'gold', 'night'][i % 3], .92 * (i + 1) / (N - 1)); } Q.save(null); await this.finale();
  }
  // ---------------------------------------------------------------- pick a game
  /** Somebody picks, everybody plays, the points add up, until somebody says that is enough. first: play this one at once, without the list or the demo (the tools do). */
  async picks(first) {
    const Q = this.seats; let id = first;
    for (let k = 1; ; k++) {
      if (!first) { id = await this.choose(); if (!id) break; await Q.settle(); if (this.why(id) || await this.brief(id, { tag: 'You picked', back: true }) === 'back') { k--; continue; } } first = null; let v;
      do { await this.run(id); Q.save('pick'); await this.board(['day', 'gold', 'night'][k % 3], k / (k + 3)); v = await this.rematch(id); if (v === 'y') await Q.settle(); } while (v === 'y' && !this.why(id)); if (v === 'done') break;
    }
    Q.save(null); if (Q.scored().some(p => p.score)) await this.finale();
  }
  async choose() {
    await this.ui.wipe('val', () => { this.reset(); this.ui.unboard(); this.ui.chips(this.players, false); this.choosing = true; this.offer(); this.picker.open(); this.still = 1; }); this.A.song('lobby');
    const id = await new Promise(r => { this.pickIt = r; }); this.choosing = false; this.pickIt = null; this.look(id ? GUIDE[id].name : 'That is that', 'Look up!'); return id;
  }
  /** The list goes to every phone, and to anybody who turns up or comes back while the list is open. */
  offer() { const b = this.bench.filter(p => !p.away); if (b.length) { this.bench = this.bench.filter(p => p.away); this.players.push(...b); } const no = {}; for (const id of ORDER) { const w = this.why(id); if (w) no[id] = w; } const s = { k: 'games', no, any: this.seats.scored().some(p => p.score) ? 1 : 0 }, key = JSON.stringify(s); for (const p of this.humans) if (!p.away && (p.screen.k !== 'games' || p.offer !== key)) { p.offer = key; this.screen(p, s); } }
  peek(id, by) { if (!this.choosing || this.spin) return; this.A.play('tick'); this.picker.show(id, by); }
  choose_(id) { if (!this.pickIt || this.spin) return; if (this.why(id)) { this.picker.show(id); this.A.play('nope'); this.picker.no(); return; } this.picker.show(id); this.A.D.cue('cabinet', { d: 1 }); this.picker.lit(id); this.pickIt(id); this.pickIt = null; }
  lucky() { if (!this.pickIt || this.spin) return; const l = ORDER.filter(id => !this.why(id) && id !== this.lastLucky); if (!l.length) return; const id = this.lastLucky = pick(l); this.spin = 1; const T = [...this.picker.wall.querySelectorAll('.tile[data-g]')]; let n = 0; const go = () => { T.forEach(t => t.classList.remove('on')); this.A.play('tick', .9); if (++n > 11) { this.spin = 0; this.choose_(id); return; } T[Math.random() * T.length | 0].classList.add('on'); this.after(.05 + n * .012, go, true); }; go(); }
  done(sure) { if (!this.pickIt || this.spin) return; const b = this.picker.out, any = this.seats.scored().some(p => p.score); if (any && !sure && !b.dataset.on) { b.dataset.on = 1; b.textContent = 'Tap again to finish'; this.after(3, () => { delete b.dataset.on; this.picker.key = ''; }, true); return; } this.A.play('press_'); this.pickIt(null); this.pickIt = null; }
  // ---------------------------------------------------------------- the demo, and the practice round
  get voters() { return this.hands; }
  /** The demo, before every game. It starts when everybody is ready, or when the fuse runs out. Anybody can ask for a practice round first. */
  async brief(id, o = {}) { for (let again = 0; ; again = 1) { const v = await this.demo(id, { ...o, again, ...(again ? { tag: 'That was practice. Now for real' } : {}) }); if (v !== 'practice') return v; await this.practice(id); } }
  async demo(id, o) {
    this.set_ = new Set(); await this.ui.wipe(pick(this.players).heroId, () => { this.reset(); this.ui.unboard(); this.ui.chips(this.players, false); this.picker.brief(id, o); this.still = 1; }); this.A.song('lobby'); this.canBack = !!o.back; const all = 26; let left = all;
    const card = p => ({ k: 'brief', g: id, r: this.set_.has(p) ? 1 : 0, again: o.again, back: o.back ? 1 : 0 }), v = await new Promise(r => { this.verdict = x => { this.verdict = this.fuse = null; r(x); }; this.screens(this.humans, card); this.brT = p => this.screen(p, card(p)); this.fuse = raw => { left -= raw; const H = this.voters, n = H.filter(p => this.set_.has(p)).length; if (H.length > 1 && n >= H.length / 2) left = Math.min(left, 8); for (const p of this.humans) if (!p.away && p.screen.k !== 'brief') this.brT(p); this.picker.tick(n, left / all, left); if (H.length && n === H.length || left <= 0) this.verdict('go'); }; });
    this.A.play(v === 'back' ? 'press_' : 'clang'); this.look(v === 'practice' ? 'Practice round' : v === 'back' ? 'Pick another' : GUIDE[id].name, v === 'practice' ? 'Nothing counts. Make mistakes' : 'Look up!'); return v;
  }
  ready(p) { if (!this.verdict || this.set_.has(p)) return; this.set_.add(p); this.A.tune(castNo(p.heroId)); this.brT(p); }
  /** The real game, except that afterwards nothing happened. It stops after a while, or when anybody presses the button. */
  async practice(id) {
    const keep = this.everyone.map(p => [p, p.score, { ...p.stats }]), gain = new Map(this.gain), dead = this.deaths, T = this.trial = { t: 0, max: 80 }; $('hud').classList.add('trial'); $('trial').hidden = false; this.dirty = true;
    const cut = new Promise(r => { this.endTrial = () => { // whatever the game was waiting for never comes, so it stays where it is
      if (this.trial !== T || !this.game) return; const g = this.game; this.endTrial = null; this.timers = []; this.waits = []; this.fx.jobs = []; for (const k in this.heroes) this.heroes[k].hopping = null; for (const p of this.players) p.ask = null; $('awards').hidden = true; $('awards').replaceChildren(); this.ui.unslam(); this.tidy(g); this.A.D.cut(); this.A.play('whistle'); r(); }; });
    try { await Promise.race([this.run(id), cut]); } finally { this.trial = this.endTrial = null; $('hud').classList.remove('trial'); $('trial').hidden = true; for (const [p, n, st] of keep) { p.score = n; p.stats = st; } this.gain = gain; this.W.count(this.deaths = dead); this.dirty = true; }
  }
  /** Same game again, the list, or the end of the night. Answers itself with the list, so the party never gets stuck here. */
  async rematch(id) { this.ui.untag(); this.ui.board(this.seats.scored(), new Map()); const opts = [{ id: 'n', t: 'Pick another', c: '#e3a81b' }, { id: 'y', t: 'Same again', c: '#8fb3a6' }, { id: 'done', t: 'Finish the night', c: '#c22a1a', f: '#ffffff' }]; let v = null; const L = this.lead; for (const p of this.humans) if (!L || p === L) { p.ask = x => { v ||= x; }; this.screen(p, { k: 'choose', q: 'What next?', opts }); } else this.screen(p, { k: 'look', msg: 'What next?', sub: `${L.name} is choosing` }); if (this.local) this.ui.ask('What next?', opts, x => { v ||= x; }); else this.ui.panel(this.ui.stat(L ? `What next? ${L.name} chooses` : 'What next? Choose on your phone')); await this.until(() => v, 30); for (const p of this.humans) p.ask = null; this.ui.unask(); this.ui.panel(); this.ui.unboard(); this.look(); return v || 'n'; }
  // ---------------------------------------------------------------- what this room can play
  get kit() { const h = this.hands; return { people: this.humans.length, phones: h.length, secret: h.filter(p => !this.shy(p)).length, motion: h.filter(p => p.tok ? p.mo : this.touch?.mo.ok).length, cam: !!this.cam?.on, eyes: h.filter(p => p.eye || p.local && navigator.mediaDevices?.getUserMedia).length }; }
  /** Why a game cannot run right now, or nothing if it can. Every game works from one person (against robots) and from two (without). */
  why(id) { return GAMES[id].info.need?.(this.kit) || ''; }
  setlist() { // a different night every time: something frantic, some lying, a duel, a mess, then the couch gives way
    const k = this.kit, ok = l => l.filter(g => !this.why(g)), last = this.lastSet || [], one = (l, n = 1) => shuffle(ok(l)).sort((a, b) => last.includes(a) - last.includes(b)).slice(0, n), mates = k.people > 1; const out = [...one(['finders', 'damage', 'slope', 'hugs', 'menu', 'cereal', 'sick', 'garden', 'rope']), ...one(['trust', 'loaded', 'count']), ...one(['tug', 'foos']), ...one(['flinch', 'face', 'build']), ...(mates ? ['champs'] : []), ...one(['fetch', 'champs']), ...one(['hubert', 'enemy', 'fragile', 'claw']), 'cushion']; /* Hubert has the last word (ambush in games/plug.js) */ const set = [...new Set(out)], a = set.slice(0, -2), keep = a.filter(g => ['trust', 'loaded', 'count', 'flinch', 'face', 'build', 'champs', 'fetch'].includes(g)), act = a.filter(g => !keep.includes(g)); return this.lastSet = [act[0], keep[0], act[1], ...keep.slice(1), ...set.slice(-2), 'plug'].filter(Boolean);
  }
  async opening() { await this.ui.wipe('val', () => { this.reset(); this.ui.chips(this.players, false); this.W.setMood('day'); this.lineup(this.players, 2.4); this.players.forEach((p, i) => { p.hero.act(['wave', 'cheer', 'dance', 'flex', 'clap', 'smug', 'floss', 'thumbs'][i % 8], 'happy'); this.ui.tag(p); }); this.valAt(0, 5.6); this.E.shot([0, 2.5, this.players.length > 8 ? 17 : 12.4], [0, 2, 4], 30, 1.4, true); }); this.W.hypeG = .9; this.look('Clocked in', 'Watch the TV'); if (this.opened) this.A.play('cheer'); else { this.opened = 1; this.E.dimG = .85; if (this.A.D.cue('wake', { take: 2 })) this.room('cheer', 2.2, { big: 1 }); this.after(.8, () => { this.E.dimG = .4; }); this.after(1.45, () => { this.E.dimG = 0; }); await this.wait(1.6, true); this.E.dimG = 0; } await this.line('Evening. I am Val Volume, floor manager. The last one is in the carpet.'); this.E.shot([0, 4.4, 15.5], [0, 2.2, 0], 36, 1.6); await this.line('You were lost property. Now you are staff. One of you gets to leave. The rest of you get mopped.'); }
  async finale() {
    this.seats.all(); const s = [...this.players].sort((a, b) => b.score - a.score || b.stats.wins - a.stats.wins), w = s[0];
    const pos = [[0, 2.45, 0], [-3.1, 1.45, .3], [3.1, 1.05, .3]], top = s.slice(0, 3), P = () => { this.podium = this.podium || this.mkPodium(); this.podium.visible = true; };
    await this.ui.wipe('val', () => { this.reset(); this.ui.chips(this.players, false); this.W.setMood('night'); P(); s.slice(3).forEach((p, k) => { const x = (k % 2 ? -1 : 1) * (5.3 + (k >> 1) * (s.length > 8 ? .85 : 1.6)); this.put(p, x, 0, 1.1 - (s.length > 8 ? (k >> 1) % 2 * 1.7 : (k >> 1) * .5), -x * .05); p.hero.act('think', 'scared'); this.ui.tag(p, p.name, p.score); }); this.E.dimG = .55; this.E.shot([0, 4.2, s.length > 8 ? 17 : 12.5], [0, 2.6, 0], 34, 1, true); });
    // third, then second, then a drum and the one who gets to leave. Each of them is dropped in from above
    this.A.song(null); this.look('Results', 'Nobody breathe'); this.A.play('drum'); await this.wait(1.3);
    for (let i = top.length - 1; i > 0; i--) { const p = top[i]; this.E.shot([pos[i][0] * .8, 3.6, 9], [pos[i][0] * .8, pos[i][1] + 1, 0], 34, 5); this.ui.slam(p.name.toUpperCase(), `${['', 'Second', 'Third'][i]}, with ${p.score}`, { t: 1.3, size: 'lo', c: p.color }); await this.land(p, pos[i]); p.hero.act(pick(['clap', 'shrug', 'wave']), pick(['happy', 'sad'])); this.reward(p, 'safe'); this.screen(p, { k: 'look', msg: ['', 'SECOND', 'THIRD'][i], sub: 'Close. You still get mopped.' }); await this.wait(1.05); }
    this.E.dimG = .85; this.E.spot.position.set(0, 17, 9); this.E.spot.target.position.set(0, 2.4, 0); this.E.spotGoal = 6; this.E.shot([0, 4, 9.6], [0, 3.5, 0], 32, 1.6); for (const p of s.slice(1)) p.hero.feel('scared'); this.A.play('drum'); await this.wait(1.6);
    this.E.dimG = this.E.spotGoal = 0; this.W.setMood('gold'); await this.land(w, pos[0]); this.E.flash(.5); w.hero.act('cheer', 'joy'); for (const p of s.slice(1)) p.hero.act(pick(['clap', 'dance', 'sulk']), pick(['happy', 'sad', 'betrayed'])); this.ui.untag(); this.A.song('galop'); this.confettiWin(w, { big: 1 }); w.hero.act('cheer', 'joy'); this.W.hype = this.W.hypeG = 1; this.look(`${w.name} gets to leave!`, 'Look up'); this.screen(w, { k: 'look', msg: 'YOU GET TO LEAVE', sub: 'Lift your phone in the air, you smug git.' }); this.ui.slam('CLOCKED OUT', `${w.name} wins with ${w.score} points`, { t: 3.4, size: 'lo', c: w.color }); const conf = () => { if (this.podium.visible) { this.fx.confetti((Math.random() - .5) * 9, 10, 0, 50, 5); this.after(1.1, conf); } }; conf(); await this.wait(3.6); this.E.shot([0, 4.2, 14.5], [0, 1.4, 0], 36, 1.8); this.ui.untag(); await this.line(`${w.name} may leave. The rest of you, stand on the yellow cross, please.`); await this.retire(s.slice(1)); this.room('laugh', .1, { big: 1 }); await this.line('Shift over. Mind the floor.'); this.E.shot([0, 3.4, 15.5], [0, .7, 0], 36, 1.4); this.ui.awards(this.titles(s)); this.stamps(s.length);
    let early = 0; const agn = () => { if (this.again) this.again(); else early = 1; }; /* a tap during the awards counts too: the phone only offers one */ this.ui.keys = {}; const b = el('button', 'btn', 'Again!'); this.screens(this.humans, { k: 'choose', q: 'One more?', opts: [{ id: 'again', t: 'AGAIN!', c: '#e3a81b' }] }); for (const p of this.humans) p.ask = agn; await this.wait(2.6 + s.length * .3); b.id = 'again'; $('awards').append(b); b.onclick = agn; this.ui.keys = { enter: agn }; await new Promise(r => { this.again = () => { this.again = null; r(); }; if (early) this.again(); }); this.humans.forEach(p => { p.ask = null; }); this.podium.visible = false;
  }
  /** Dropped onto a spot from the crane, with a thud. */
  async land(p, [x, y, z]) { this.put(p, x, y, z); this.A.play('down', 1.2, { x, y, z }); let v = 6; const h = p.hero; h.root.position.y = y + 7; h.act('air', 'shock'); await new Promise(res => this.fx.job(dt => { v += 30 * dt; h.root.position.y -= v * dt; if (h.root.position.y > y) return true; h.root.position.y = y; h.squash(.4, -3); res(); return false; })); this.A.play('slam', 1, { x, y, z }); this.E.shake(.45); this.fx.puff(x, y + .2, z, 12, 5); this.fx.ring(x, y + .06, z, p.color, 3.4); this.ui.tag(p, p.name, p.score); }
  /** Redundancies. Everyone who did not win goes, one at a time, and then everyone is back for the awards, because this is only a party game. */
  async retire(l) { for (const p of l) { p.hero.act('panic', 'shock'); await this.wait(.32); const X = p.hero.root.position; this.A.play('press', 1, X); this.fx.ring(X.x, X.y + .1, X.z, '#e3a81b', 3); this.splat(p, { y: X.y > .5 ? null : 0 }); await this.wait(.22); } await this.wait(1.1); for (const p of l) { p.hero.root.visible = true; p.hero.act(pick(['shrug', 'sulk', 'clap']), pick(['neutral', 'betrayed'])); const X = p.hero.root.position; this.fx.puff(X.x, X.y + .6, X.z, 6, 3); } this.A.play('steam'); }
  titles(s) { // everyone leaves as something
    const best = (f, min = 1) => { let b = null, v = min - 1e-6; for (const p of s) if (!got.has(p) && f(p) > v) { v = f(p); b = p; } return b; }; const got = new Map(); const T = [[() => s[0], 'Allowed to Leave', ' has been signed out'], [p => p.stats.shoves * 2, 'Workplace Bully', ' shoved everyone'], [p => p.stats.boosts, 'Uninsurable Driver', ' has no brakes'], [p => p.stats.dodges, 'Slippery Bastard', ' got away with it'], [p => p.stats.sneezes, 'Biohazard', ' sneezed on friends'], [p => p.stats.booms * 1.5, 'Blast Radius', ' was scraped off the ceiling'], [p => p.stats.bossed, 'Middle Management', ' enjoyed being huge too much'], [p => p.stats.wrecked, 'Criminal Damage', ' broke the most'], [p => p.stats.loot * .5, 'Light Fingers', ' nicked everything'], [p => p.stats.saves, 'Will Not Die', ' was tested thoroughly'], [p => p.stats.finds * 2, 'Good Boy', ' fetched it. Who’s a good boy'], [p => p.stats.ink * 2, 'Tortured Artist', ' drew that sober'], [p => p.stats.faces * 1.5, 'Plastic Surgeon', ' has no licence'], [p => p.stats.early * 2, 'Finishes Early', ' could not wait'], [p => p.stats.falls, 'Mostly Floor Now', ' died the most']]; for (const [f, t, w] of T) { const p = f.length ? best(f) : f(); if (p && !got.has(p)) got.set(p, [p, t, w]); } const spare = [['Moral Support', ' was also here'], ['Bare Minimum', ' turned up'], ['Best Boots', ' they were found in them'], ['Drunk, Probably', ' has questions to answer']]; for (const p of s) if (!got.has(p)) got.set(p, [p, ...spare.shift() || ['Present', ' has a pulse']]); return s.map(p => got.get(p));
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
