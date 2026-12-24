// The party itself: who is here, what happens next, and who believed in whom.
import * as THREE from 'three';
import { Engine, V3 } from './core/engine.js';
import { World, cushionGeo } from './core/world.js';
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
import { Prove } from './games/prove.js';
import { Cushion } from './games/cushion.js';

export const pick = a => a[Math.random() * a.length | 0];
export const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const $ = id => document.getElementById(id);
export const GAMES = { tilt: Tilt, pie: Pie, prove: Prove, cushion: Cushion };

export class Show {
  constructor() {
    this.players = []; this.timers = []; this.waits = []; this.game = null; this.phase = 'boot'; this.gain = new Map(); this.used = new Set(); this.keys = {}; this.mouse = { x: 0, y: 0, down: false, on: false }; this.now = 0; this.netT = 0;
  }
  async init(progress = () => {}) {
    const step = async k => { progress(k); await new Promise(r => setTimeout(r)); };
    await Promise.all([document.fonts.load('40px Bowl')].map(p => p.catch(() => 0))); await step(.15);
    this.E = new Engine($('c')); this.E.env(); await step(.25); this.W = new World(this.E); await step(.5); this.fx = new FX(this.E.scene); this.A = new Audio(); this.ui = new UI(this);
    this.heroes = {}; let i = 0; for (const id of [...CAST, 'val']) { const h = this.heroes[id] = new Hero(id); h.root.visible = false; this.E.scene.add(h.root); await step(.5 + .45 * ++i / 9); } this.val = this.heroes.val; this.val.groundY = 0; this.input();
    this.E.r.compile(this.E.scene, this.E.cam); progress(1);
  }
  // ---------------------------------------------------------------- time
  after(s, f, real) { this.timers.push({ t: s, f, real }); }
  wait(s, real) { const g = this.game; return new Promise((res, rej) => this.timers.push({ t: s, f: res, real, rej, g })); }
  until(fn, max = 1e9) { return new Promise(res => this.waits.push({ fn, res, t: max })); }
  start() { let last = performance.now(); const loop = n => { requestAnimationFrame(loop); const raw = Math.min((n - last) / 1000, .1); last = n; if (!this.paused) this.frame(raw); }; requestAnimationFrame(loop); }
  frame(raw, draw = true) {
    const dt = this.E.tick(raw); this.now += dt; this.A.tick();
    for (const t of [...this.timers]) if ((t.t -= t.real ? raw : dt) <= 0) { this.timers.splice(this.timers.indexOf(t), 1); t.f(); }
    for (const w of [...this.waits]) { if (w.fn() || (w.t -= dt) <= 0) { this.waits.splice(this.waits.indexOf(w), 1); w.res(); } }
    this.local && this.localInput(); this.cam?.apply?.(this); this.game?.update?.(dt, raw); for (const k in this.heroes) { const h = this.heroes[k]; if (h.root.visible) h.update(dt); } this.W.update(dt); this.fx.update(dt); this.E.update(raw); if (draw) { this.ui.place(); this.E.render(raw); }
    if ((this.netT -= raw) <= 0) { this.netT = .07; this.publish(); }
  }
  // ---------------------------------------------------------------- people
  get humans() { return this.players.filter(p => !p.bot); }
  get solo() { return this.humans.length === 1 && this.humans[0].local; }
  free(want) { const t = new Set(this.players.map(p => p.heroId)); return want && !t.has(want) ? want : CAST.find(c => !t.has(c)); }
  add({ name, hero, tok = null, local = false, bot = false }) { const id = this.free(hero); if (!id) return null; const H = HEROES[id]; const p = { name: (name || H.name).slice(0, 12), heroId: id, hero: this.heroes[id], color: H.color, tok, local, bot, score: 0, axis: { x: 0, y: 0 }, btn: false, acts: [], stats: { calls: 0, right: 0, hits: 0, dodges: 0, shoves: 0, falls: 0, cheat: 0, lone: 0, bids: 0, wins: 0, wrong: 0 }, skill: .35 + Math.random() * .5, screen: { k: 'look' }, seq: 0 }; p.hero.setName(p.name); p.hero.clean(); this.players.push(p); return p; }
  drop(p) { this.players.splice(this.players.indexOf(p), 1); p.hero.root.visible = false; this.ui.untag(p); p.chip?.remove(); }
  fill() { const n = this.humans.length, want = n <= 2 ? 8 : Math.max(6, n); while (this.players.length < want && this.add({ bot: true })); }
  onPhone(d) {
    if (!d?.tok || typeof d.tok !== 'string') return; let p = this.players.find(q => q.tok === d.tok);
    if (d.bye) { if (p) { if (this.phase === 'title') { this.drop(p); this.seatLocal(); } else { p.away = true; p.hero.feel('asleep'); } } return; }
    if (!p) {
      if (!d.name || !d.hero) return; const name = String(d.name).replace(/[^\p{L}\p{N} .'!-]/gu, '').trim().slice(0, 12) || 'Mystery';
      if (this.phase === 'title') { if (this.local && !this.keepLocal) { this.drop(this.local); this.local = null; } p = this.add({ name, hero: d.hero, tok: d.tok }); if (p) { this.A.play('boing'); this.screen(p, { k: 'lobby' }); this.lobby(); this.menu(); } }
      else { p = this.players.find(q => q.bot && q.heroId === d.hero) || this.players.find(q => q.bot); if (p) { p.bot = false; p.tok = d.tok; p.name = name; p.hero.setName(name); if (this.ui.tags.has(p)) { this.ui.untag(p); this.ui.tag(p); } this.ui.chips(this.players, !$('chips').classList.contains('off')); this.val_(`${name} has taken over from a robot. The robot is relieved.`); } }
      if (!p) { (this.full || (this.full = new Set())).add(d.tok); return; } p.seq = 0; this.dirty = true;
    }
    p.away = false; p.seen = this.now; if (Array.isArray(d.ax)) { p.axis.x = clamp(+d.ax[0] || 0, -1, 1); p.axis.y = clamp(+d.ax[1] || 0, -1, 1); } p.btn = !!d.dn;
    if (Array.isArray(d.acts)) for (const a of d.acts) { if (!Array.isArray(a) || !(a[0] > p.seq)) continue; p.seq = a[0]; this.act(p, a[1], a[2]); }
  }
  act(p, kind, v) { if (kind === 'emote' && this.phase === 'title') { p.hero.act(pick(['cheer', 'dance', 'floss', 'flex', 'wave']), pick(['joy', 'happy', 'sly'])); p.hero.squash(.65); this.A.play('pop', .8 + Math.random() * .6); return; } if (kind === 'start' && this.phase === 'title') return this.go?.('full'); if (kind === 'again') return this.again?.(); if (p.ask && kind === 'pick') { const o = p.screen.opts?.find(o => o.id === v && !o.off); if (o) p.ask(v); return; } this.game?.act?.(p, kind, v); }
  screen(p, s) { p.screen = s; this.dirty = true; }
  screens(ps, f) { for (const p of ps) this.screen(p, typeof f === 'function' ? f(p) : f); }
  look(msg = 'Look up!', sub = '', ps = this.players) { this.screens(ps, { k: 'look', msg, sub }); }
  publish() { if (!this.net) return; const now = performance.now(); if (!this.dirty && now - (this.lastPub || 0) < 1500) return; this.dirty = false; this.lastPub = now; const s = {}; for (const p of this.players) if (p.tok) s[p.tok] = { ...p.screen, n: p.name, h: p.heroId, pts: p.score }; for (const t of this.full || []) s[t] = { k: 'look', msg: 'Party is full', sub: 'Eight lost things is the limit. Shout advice.' }; this.net.send({ host: 1, ph: this.phase, taken: this.players.filter(p => p.tok).map(p => p.heroId), s }); }

  // ---------------------------------------------------------------- the person at the laptop
  input() {
    const K = { arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r', arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', ' ': 'b', enter: 'b' };
    addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; this.A.start(); const k = K[e.key.toLowerCase()]; if (k) { if (e.target.tagName !== 'BUTTON') e.preventDefault(); if (k === 'b' && !e.repeat && !this.keys.b && this.local && this.game && !(e.target.tagName === 'BUTTON')) this.act(this.local, 'btn'); this.keys[k] = true; this.mouse.on = false; } });
    addEventListener('keyup', e => { const k = K[e.key.toLowerCase()]; if (k) this.keys[k] = false; }); addEventListener('blur', () => { this.keys = {}; });
    addEventListener('pointermove', e => { this.mouse.x = e.clientX / innerWidth * 2 - 1; this.mouse.y = -(e.clientY / innerHeight * 2 - 1); this.mouse.on = true; });
    addEventListener('pointerdown', e => { this.A.start(); this.mouse.x = e.clientX / innerWidth * 2 - 1; this.mouse.y = -(e.clientY / innerHeight * 2 - 1); this.mouse.on = true; if (e.target.closest('button,input')) return; this.mouse.down = true; if (this.local && this.game && !this.touch) this.act(this.local, 'click', [this.mouse.x, this.mouse.y]); }); addEventListener('pointerup', () => { this.mouse.down = false; });
  }
  localInput() { if (this.touch) { this.touch.frame(); if (this.touch.kind !== 'throw') { this.local.axis.x = this.touch.x; this.local.axis.y = this.touch.y; return; } } const k = this.keys, p = this.local; let x = (k.r ? 1 : 0) - (k.l ? 1 : 0), y = (k.u ? 1 : 0) - (k.d ? 1 : 0); if (!x && !y && this.game?.mouseAxis && this.mouse.on) { const m = this.game.mouseAxis(p, this.mouse); if (m) { x = clamp(m[0], -1, 1); y = clamp(m[1], -1, 1); } } const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } p.axis.x = x; p.axis.y = y; p.btn = !!k.b; }

  // ---------------------------------------------------------------- shared theatre
  val_(t, face_ = 'happy') { clearTimeout(this.vt); this.ui.val(t); const d = Math.max(1.5, t.length * .052); this.val.say(d * .8); this.A.babble(t, .72); const id = this.vid = {}; this.after(d + 1.1, () => { if (this.vid === id) this.ui.val(''); }, true); return d; }
  async line(t, extra = .35) { await this.wait(this.val_(t) + extra, true); }
  give(p, n) { if (!n) return; p.score += n; this.gain.set(p, (this.gain.get(p) || 0) + n); this.ui.chips(this.players, !$('chips').classList.contains('off')); }
  put(p, x, y, z, ry = 0) { const h = p.hero || p; h.root.visible = true; h.root.position.set(x, y, z); h.root.rotation.set(0, ry, 0); h.root.scale.setScalar(1); h.tilt.rotation.set(0, 0, 0); h.tilt.position.y = h.pivot; h.groundY = y; h.speed = 0; h.a = {}; h.lookAt = null; h.hideBlob = false; h.last.set(x, y, z); return h; }
  reset() { this.E.dimG = 0; this.E.spotGoal = 0; this.E.focusG = 0; this.E.slowT = 0; this.E.slow = 1; this.E.shadowSize(12); this.E.sun.target.position.set(0, 0, 0); this.W.hypeG = .3; this.W.crowd.visible = true; this.W.stageG.visible = true; this.A.duck(false); this.A.speed(1); for (const p of this.players) { p.hero.root.visible = false; p.hero.act('idle', 'neutral'); p.hero.stiff = 190; p.axis.x = p.axis.y = 0; p.hero.flash(0); } this.val.root.visible = false; this.ui.untag(); this.ui.panel(); this.ui.unask(); this.ui.unslam(); this.ui.help(''); }
  valAt(x, z, ry = 0, y = 0) { this.put(this.val, x, y, z, ry); this.val.act('talk', 'happy'); }
  async ask(ps, q, optsFor, { sec = 10, bot = () => null, msg = 'Locked. Look up!', panel = true } = {}) { // everyone chooses once
    const out = new Map(), end = this.now + sec; const clock = this.ui.clock(); if (panel) this.ui.panel(this.ui.stat(q), clock);
    for (const p of ps) { const opts = optsFor(p); if (p.bot || p.away) { this.after(.7 + Math.random() * Math.min(3, sec - 1.5), () => { if (!out.has(p)) { out.set(p, bot(p, opts)); p.hero.root.visible && p.hero.feel('sly', .7); } }); continue; } const done = v => { out.set(p, v); p.ask = null; this.A.play('lock'); p.hero.squash(.7, 3); this.screen(p, { k: 'look', msg, sub: '' }); }; p.ask = done; this.screen(p, { k: 'choose', q, opts }); if (p.local) this.ui.ask(q, opts, done); }
    const tm = { update: 1 }; await this.until(() => { clock.set(end - this.now); return ps.every(p => out.has(p)) || this.now >= end; }); for (const p of ps) { p.ask = null; if (!out.has(p)) out.set(p, null); } this.ui.unask(); if (panel) this.ui.panel(); this.look(); return out;
  }
  // Loyalty, not betting: back one of two friends
  async calls(a, b, others, q = 'Who are you backing?') {
    this.screens([a, b], { k: 'look', msg: 'You’re on!', sub: 'They are deciding about you right now.' });
    return this.ask(others, q, () => [a, b].map(p => ({ id: p.heroId, t: p.name, hero: p.heroId, c: '#fff4dc' })), { sec: 9, bot: () => Math.random() < clamp(.5 + (a.skill - b.skill) * .5 + (a.score - b.score) * .02, .15, .85) ? a.heroId : b.heroId, msg: 'Loyalty locked. Look up!' });
  }
  async settleCalls(calls, winner, loser) {
    const right = [...calls].filter(([, v]) => v === winner.heroId).map(([p]) => p), wrong = [...calls].filter(([, v]) => v === loser.heroId).map(([p]) => p); for (const p of calls.keys()) p.stats.calls++; for (const p of right) p.stats.right++; for (const p of wrong) p.stats.wrong++;
    const n = right.length + wrong.length; if (n < 3) { right.forEach(p => this.give(p, 2)); return; }
    if (right.length === 1) { const p = right[0]; p.stats.lone++; await this.believer(p, winner); this.give(p, 5); await this.wait(1.7); }
    else if (!right.length) { await this.nobody(winner); }
    else { const u = right.length < n / 2; right.forEach(p => this.give(p, u ? 3 : 2)); if (!wrong.length) await this.line(pick(['Everybody knew. Shocking scenes.', 'Unanimous. How thrilling for no one.'])); else await this.line(u ? `${right.map(p => p.name).join(' and ')} saw it coming. The rest of you, sit down.` : `${wrong.map(p => p.name).slice(0, 2).join(' and ')} would like to change their answer.`); }
  }
  async believer(p, w) { // ONE BELIEVER
    await this.ui.wipe(p.heroId, () => { this.reset(); this.ui.chips(this.players, false); this.W.crowd.visible = false; this.W.setMood('gold'); this.valOff(); const a = Math.PI, R = 18.2; this.put(p, 0, 2.95, -R - .1, 0); p.hero.act('sit', 'neutral'); this.E.drift = .3; this.E.shot([0, 7.2, 5], [0, 4, -18], 46, 2, true); }); this.A.song(null); this.A.play('cough');
    await this.wait(1.1); this.E.shot([0, 5, -9.6], [0, 4.4, -18], 32, 2.6); await this.wait(.9); p.hero.act('cheer', 'joy'); p.hero.squash(.5, 8); this.A.play('fanfare'); this.fx.confetti(0, 9, -17.5, 70, 4); this.ui.slam('ONE BELIEVER', `Only ${p.name} backed ${w.name}. +5 Ruckus`, { t: 3.4, size: 'lo', c: '#ffc21f' }); await this.wait(3.3); this.E.drift = 1;
  }
  async nobody(w) { await this.ui.wipe(w.heroId, () => { this.reset(); this.ui.chips(this.players, false); this.W.crowd.visible = false; this.put(w, 0, 0, 3, Math.PI); w.hero.act('wave', 'joy'); this.E.shot([0, 3, 9.4], [0, 2.6, -6], 40, 2, true); }); this.A.song(null); await this.wait(.8); this.A.play('cough'); this.ui.slam('NOT ONE OF YOU', `${w.name} won. Nobody backed them. +2 for the pain`, { t: 3, size: 'lo', c: '#ff8f7a' }); this.give(w, 2); await this.wait(.8); w.hero.root.rotation.y = 0; w.hero.act('shrug', 'betrayed'); await this.wait(2.4); }
  valOff() { this.val.root.visible = false; }
  async intro({ name, verb, how, song, mood = 'day', c = '#ffc21f', set }) {
    await this.ui.wipe(pick(this.players).heroId, () => { this.reset(); this.ui.unboard(); this.ui.chips(this.players); this.W.setMood(mood); set(); }); this.A.song(song); this.A.play('hit'); this.ui.slam(name, how, { t: 3.3, c }); await this.wait(3.4); this.verb = verb;
  }
  async countdown(verb) { for (const n of ['3', '2', '1']) { this.ui.slam(n, '', { t: .62, c: '#fff4dc' }); this.A.play('tick', 1); this.A.play('thud'); await this.wait(.7); } this.ui.slam(verb, '', { t: .9, c: '#ff4a35' }); this.A.play('whistle'); this.A.play('cheer', .6); }
  confettiWin(p) { this.fx.cannon(); this.A.play('fanfare'); this.A.play('cheer'); this.W.hypeG = 1; p.hero.act(pick(['cheer', 'floss', 'dance', 'flex']), 'joy'); }

  // ---------------------------------------------------------------- the night
  lineup(ps = this.players, z = 1.2, wide = 2.15) { const n = ps.length; ps.forEach((p, i) => { const back = n > 5 && i % 2; const x = (i - (n - 1) / 2) * wide * (n > 5 ? .78 : 1); this.put(p, x, 0, z - (back ? 1.9 : 0), -x * .035); }); }
  lobby() { // characters drop in as people join
    const ps = this.humans.length ? this.humans : this.players; const old = new Set(ps.filter(p => p.landed)); const n = ps.length; ps.forEach((p, i) => { const x = (i - (n - 1) / 2) * Math.min(2.1, 7.2 / n) + 3, z = 2.6 - (i % 2 && n > 4 ? 1.4 : 0); if (old.has(p)) { const h = p.hero, X = h.root.position.x; h.root.position.set(x, 0, z); return; } this.put(p, x, 0, z, 0); p.landed = true; const h = p.hero; h.root.position.y = 11; h.act('air', 'shock'); let v = 0; this.fx.job(dt => { v += 26 * dt; h.root.position.y -= v * dt; if (h.root.position.y <= 0) { h.root.position.y = 0; h.squash(.35, -3); this.E.shake(.35); this.A.play('thud'); this.A.play('boing', p.hero.H.voice); this.fx.puff(x, .2, z, 12, 5, '#fff0cf'); this.fx.ring(x, .06, z, p.color, 2.6); this.after(.35, () => h.act(pick(['wave', 'cheer', 'flex', 'thumbs']), 'joy')); this.after(2.6, () => { if (this.phase === 'title') h.act('idle', 'happy'); }); return false; } }); }); for (const p of ps) this.ui.tag(p); this.extras(); this.setStart(); this.dirty = true;
  }
  extras() { // unclaimed characters loiter at the back
    const free = CAST.filter(c => !this.players.some(p => p.heroId === c)), n = free.length; free.forEach((c, i) => { const h = this.heroes[c], x = (i - (n - 1) / 2) * (9.2 / Math.max(n, 5)) + 4.6; const was = h.root.visible && h.extra; this.put(h, x, 0, i % 2 ? -1.7 : -.2, -x * .03); h.extra = true; if (!was) h.act(['dance', 'wave', 'smug', 'flex', 'cheer', 'think', 'floss'][(i * 3 + 1) % 7], ['happy', 'joy', 'smug', 'sly', 'joy', 'confused', 'happy'][(i * 3 + 1) % 7]); });
  }
  setStart() { const n = this.humans.some(p => p.tok) ? this.humans.length : 0; const b = $('go'); b.textContent = n ? `Start the party (${n})` : 'Play now'; }
  async title() {
    this.phase = 'title'; this.game = null; this.reset(); this.W.signM.visible = false; this.ui.unboard(); $('awards').hidden = true; this.ui.clearChips(); this.ui.chips([], false); this.W.setMood('day'); for (const p of [...this.players]) if (p.bot) this.drop(p); else { p.score = 0; p.landed = false; p.stats = Object.fromEntries(Object.keys(p.stats).map(k => [k, 0])); p.hero.clean(); this.screen(p, { k: 'lobby' }); }
    if (!this.humans.length) this.local = this.add({ name: this.savedName(), hero: this.savedHero(), local: true }); this.E.shot([0, 2.7, 13.2], [-.3, 2.75, 0], 34, 2, true); this.valAt(6.6, 2.4, -.4); this.A.song('lobby'); this.lobby(); this.menu(); $('title').classList.remove('off'); this.used.clear();
    const mode = await new Promise(r => { this.go = m => { this.go = null; r(m); }; }); $('title').classList.add('off'); this.A.play('select'); return mode;
  }
  seatLocal() { // the phone on the TV can also hold a player, or just be the screen
    if (this.phase !== 'title') return; const others = this.humans.some(p => !p.local); if (this.local && !this.keepLocal && others) { this.drop(this.local); this.local = null; } else if (!this.local && (this.keepLocal || !others)) this.local = this.add({ name: this.savedName(), hero: this.savedHero(), local: true }); this.dirty = true; this.lobby(); this.menu();
  }
  savedName() { try { return localStorage.ruckusName || ''; } catch { return ''; } }
  savedHero() { try { return localStorage.ruckusHero || 'lefty'; } catch { return 'lefty'; } }
  menu() {
    const w = $('who'); w.replaceChildren(); w.hidden = !this.local; if (!this.local) return; const nm = el('input'); nm.value = this.savedName(); nm.placeholder = 'Your name'; nm.maxLength = 12; nm.id = 'pname'; nm.setAttribute('aria-label', 'Your name'); nm.oninput = () => { this.local.name = nm.value.trim() || HEROES[this.local.heroId].name; try { localStorage.ruckusName = nm.value.trim(); } catch { /* private mode */ } this.ui.untag(this.local); this.ui.tag(this.local); };
    w.append(nm); for (const c of CAST) { const b = el('button', c === this.local.heroId ? 'on' : ''); b.style.setProperty('--c', HEROES[c].color); b.title = `${HEROES[c].name}. ${HEROES[c].title}`; b.setAttribute('aria-label', HEROES[c].name); b.append(img(c)); b.onclick = () => { if (this.players.some(p => p.heroId === c)) return; const n = nm.value.trim(); this.drop(this.local); this.local = this.add({ name: n, hero: c, local: true }); try { localStorage.ruckusHero = c; } catch { /* private mode */ } this.lobby(); this.menu(); }; w.append(b); }
  }
  async board(mood = 'day') { if (!this.gain.size) return; await this.ui.wipe(this.players[0].heroId, () => { this.reset(); this.W.setMood(mood); this.ui.chips(this.players, false); const s = [...this.players].sort((a, b) => b.score - a.score), l = s[0], z = s[s.length - 1]; this.put(l, 3.7, 0, 3.4, -.15); this.put(z, 6.2, 0, 1.6, -.3); l.hero.act('smug', 'smug'); z.hero.act('sulk', 'sad'); this.E.shot([2.4, 2.4, 11], [1.8, 1.9, 0], 34, 2, true); this.ui.board(this.players, this.gain); }); this.A.play('win'); await this.wait(1.2, true); const s = [...this.players].sort((a, b) => b.score - a.score); await this.line(s[0].score - s[1].score < 2 ? `${s[0].name} leads by a crumb.` : pick([`${s[0].name} is in front. Somebody do something.`, `${s[s.length - 1].name} is saving their energy, apparently.`, `${s[0].name} has ${s[0].score}. I had a hand in that, probably.`])); await this.wait(.6, true); this.gain.clear(); this.ui.unboard(); }
  async run(id, opt) { const g = this.game = new GAMES[id](this, opt); try { await g.play(); } finally { this.look(); g.dispose?.(); this.game = null; this.ui.unask(); this.ui.help(''); } }
  pair() { const fresh = shuffle(this.players.filter(p => !this.used.has(p))); const h = fresh.filter(p => !p.bot), b = fresh.filter(p => p.bot); let two = [...h, ...b].slice(0, 2); if (two.length < 2) two = shuffle(this.players).slice(0, 2); two.forEach(p => this.used.add(p)); return shuffle(two); }
  async party(mode) {
    this.phase = 'game'; this.W.signM.visible = true; this.fill(); this.ui.chips(this.players); this.gain.clear();
    if (mode !== 'full') { await this.run(mode, mode === 'pie' ? { pair: this.pair() } : {}); await this.board(); return; }
    await this.opening(); await this.run('tilt'); await this.board(); await this.run('pie', { pair: this.pair() }); await this.board('gold'); await this.run('prove'); await this.board('gold');
    if (this.solo) { this.used = new Set([this.local]); } await this.run('pie', { pair: this.pair(), again: true }); await this.board('night'); await this.run('cushion'); await this.finale();
  }
  async opening() { await this.ui.wipe('val', () => { this.reset(); this.ui.chips(this.players, false); this.W.setMood('day'); this.lineup(this.players, 2.4); this.players.forEach((p, i) => { p.hero.act(['wave', 'cheer', 'dance', 'flex', 'clap', 'smug', 'floss', 'thumbs'][i % 8], 'happy'); this.ui.tag(p); }); this.valAt(0, 5.6); this.E.shot([0, 2.5, 12.4], [0, 2, 4], 30, 1.4, true); }); this.W.hypeG = .9; this.A.play('cheer'); this.look('Welcome!', 'Watch the TV'); await this.line('Good evening. I am Val Volume, and I am in charge of this television.'); this.E.shot([0, 4.4, 15.5], [0, 2.2, 0], 36, 1.6); await this.line('You were all lost down the back of this couch. Tonight, one of you gets found.'); }
  async finale() {
    const s = [...this.players].sort((a, b) => (b.champ ? 1 : 0) - (a.champ ? 1 : 0) || b.score - a.score), w = s[0];
    await this.ui.wipe(w.heroId, () => { this.reset(); this.ui.chips(this.players, false); this.W.setMood('gold'); this.podium = this.podium || this.mkPodium(); this.podium.visible = true; const pos = [[0, 2.45, 0], [-3.1, 1.45, .3], [3.1, 1.05, .3]]; s.forEach((p, i) => { if (i < 3) this.put(p, ...pos[i], 0); else { const k = i - 3, n = s.length - 3, x = (k - (n - 1) / 2) * 2.3; this.put(p, x + (x >= 0 ? 4.4 : -4.4) * (n > 2 ? .55 : .8), 0, 2.4 + Math.abs(x) * .1, -x * .05); } p.hero.act(i === 0 ? 'cheer' : pick(['clap', 'dance', 'sulk']), i === 0 ? 'joy' : pick(['happy', 'sad', 'betrayed'])); this.ui.tag(p); }); this.E.shot([0, 3.6, 8], [0, 3.6, 0], 30, 1, true); }); this.A.song('galop'); this.A.play('fanfare'); this.fx.cannon(); this.W.hypeG = 1; this.look(`${w.name} got found!`, 'Look up'); this.screen(w, { k: 'look', msg: 'YOU GOT FOUND', sub: 'Lift your phone in the air.' }); this.ui.slam('FOUND!', `${w.name} is no longer lost`, { t: 3.4, size: 'lo' }); const conf = () => { if (this.podium.visible) { this.fx.confetti((Math.random() - .5) * 9, 10, 0, 50, 5); this.after(1.1, conf); } }; conf(); await this.wait(3.6); this.E.shot([0, 4.2, 14.5], [0, 1.4, 0], 36, 1.8); this.ui.untag(); await this.line(`${w.name} has been found. The rest of you can stay down here with me.`); this.E.shot([0, 3.4, 15.5], [0, .7, 0], 36, 1.4); this.ui.awards(this.titles(s));
    const agn = () => this.again?.(); this.ui.keys = {}; const b = el('button', 'btn', 'Again!'); this.screens(this.humans, { k: 'choose', q: 'One more?', opts: [{ id: 'again', t: 'AGAIN!', c: '#ffc21f' }] }); for (const p of this.humans) p.ask = agn; await this.wait(2.6 + s.length * .3); b.id = 'again'; $('awards').append(b); b.onclick = agn; this.ui.keys = { enter: agn }; await new Promise(r => { this.again = () => { this.again = null; r(); }; }); this.humans.forEach(p => { p.ask = null; }); this.podium.visible = false; this.players.forEach(p => { p.champ = false; });
  }
  titles(s) { // everyone leaves as something
    const best = (f, min = 1) => { let b = null, v = min - 1e-6; for (const p of s) if (!got.has(p) && f(p) > v) { v = f(p); b = p; } return b; }; const got = new Map(); const T = [[() => s.find(p => p.champ) || s[0], 'Officially Found', ' can leave the couch'], [p => p.stats.lone * 9, 'The One Believer', ' backed them alone'], [p => p.stats.cheat * 5, 'Best Liar', ' was tilting. Obviously'], [p => p.stats.hits, 'Pie Sniper', ' does not miss'], [p => p.stats.shoves, 'Furniture Mover', ' shoved everyone'], [p => p.stats.right, 'Judge of Character', ' called it'], [p => p.stats.wrong, 'Loudest Wrong Opinion', ' was sure, though'], [p => p.stats.bids, 'All Mouth', ' kept on bidding'], [p => p.stats.falls, 'Gravity’s Favourite', ' fell the most'], [p => p.stats.dodges, 'Slippery', ' got away with it']]; for (const [f, t, w] of T) { const p = f.length ? best(f) : f(); if (p && !got.has(p)) got.set(p, [p, t, w]); } const spare = [['Moral Support', ' was also here'], ['Most Improved by Losing', ' has grown'], ['Best Shoes', ' wins on style'], ['Emotional Weather', ' was cloudy']]; for (const p of s) if (!got.has(p)) got.set(p, [p, ...spare.shift() || ['Present', ' attended']]); return s.map(p => got.get(p));
  }
  mkPodium() { const g = new THREE.Group(); const geo = cushionGeo(1.45, .5, 1.3, .8, .09, '#fff0cf'); const c = ['#ff4a35', '#8a4dff', '#2f8bff', '#ffb51f', '#22c98b', '#ff7fb6']; let k = 0; for (const [x, z, n] of [[0, 0, 3], [-3.1, .3, 2], [3.1, .3, 1.4]]) for (let i = 0; i < Math.ceil(n); i++) { const m = new THREE.Mesh(geo, mat({ color: c[k++ % 6], vertexColors: true, roughness: .9, pat: 'weave', p: [5, 3, 0, 0], bump: .015, rim: .7 })); m.position.set(x, .42 + i * (n === 3 ? .82 : n === 2 ? .52 : .3), z); m.rotation.y = i * .35 - .2; m.castShadow = m.receiveShadow = true; g.add(m); } this.E.scene.add(g); return g; }
  async main() { for (;;) { const m = await this.title(); try { await this.party(m); } catch (e) { console.error(e); this.ui.wipe('val'); } } }
  async host() {
    this.net = await connect('host'); const j = $('join'); if (!this.net) { j.hidden = true; return; } this.net.on = d => this.onPhone(d); this.dirty = true; const url = this.net.join(); if (!url) { j.hidden = true; return; } this.net.onCode = () => this.drawJoin(); await this.drawJoin(); }
  async drawJoin() { const j = $('join'), url = this.net.join(), code = this.net.code; const { default: qr } = await import('../vendor/qrcode.mjs'); const q = qr(0, 'M'); q.addData(url); q.make(); j.querySelector('#qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); const t = j.querySelector('p'); t.replaceChildren(); if (code) { t.append(url.replace(/^https?:\/\//, '').replace(/\/?#[A-Z]{4}$/, '').replace('/', '/\u200b').replace(/-/g, '\u2011'), el('strong', '', code)); } else t.append('Scan, then sign in to Claude on your phone'); j.hidden = false;
  }
}
