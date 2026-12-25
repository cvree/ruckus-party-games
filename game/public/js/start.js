// First screen when a phone opens RuckUs: be the console, or join somebody else's.
import { IOS } from './core/device.js';
import { Motion } from './core/motion.js';
import { savedNight } from './core/night.js';
const el = (t, c = '', x) => { const e = document.createElement(t); if (c) e.className = c; if (x !== undefined) e.textContent = x; return e; };
const pic = h => { const i = el('img'); i.src = `img/${h}.webp`; i.alt = ''; return i; };
const btn = (id, text, f, bg) => { const b = el('button', 'btn', text); b.id = id; b.onclick = f; if (bg) b.style.setProperty('--b', bg); return b; };
// Drawn here so nobody has to hunt for the right little symbol.
const MIRROR = '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><rect x="3" y="5" width="19" height="13" rx="3"/><path d="M26 13v0a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H13a3 3 0 0 1-3-3v-2" stroke-linecap="round"/></svg>';
const APPLE = [['Swipe down from the top right corner of your screen'], ['Tap Screen Mirroring', MIRROR], ['Tap your TV. If the TV shows a code, type it in']];
const DROID = [['Swipe down from the top of your screen, twice'], ['Tap Smart View, Cast or Screen Cast', MIRROR], ['Tap your TV. If the TV asks, allow it']];
export const start = root => new Promise(done => {
  const page = (...x) => { const m = el('div', 'mid'); m.append(...x); root.replaceChildren(m); };
  const home = () => {
    const l = el('h1', 'out logo'), crew = el('div', 'crew'); l.append(el('span', 'r', 'Ruck'), el('span', 'u', 'Us')); crew.append(pic('keith-joy'), pic('lefty-joy'), pic('bunn-joy'));
    const n = savedNight(); page(l, crew, ...(n ? [btn('be-back', `Carry on the shift (${n.i + 1} of ${n.set.length})`, () => { Motion.ask(); done('host'); }, '#8fb3a6')] : []), btn('be-tv', 'Put it on the TV', cast), btn('be-phone', 'Join a party', () => done('phone'), '#d9cdae'), el('p', 'small', 'One phone goes on the TV. Everyone else joins it. Adults only: cartoon gore and bad language.'));
  };
  const cast = () => {
    const ol = el('ol', 'steps'); for (const [t, svg] of IOS ? APPLE : DROID) { const li = el('li', '', t); if (svg) { const s = el('span', 'sym'); s.innerHTML = svg; li.append(s); } ol.append(li); }
    const no = el('details'); no.append(el('summary', '', 'I can’t see my TV')); const ul = el('ul'); for (const t of ['Put the phone and the TV on the same Wi‑Fi.', ...(IOS ? ['On a Roku: Settings, Apple AirPlay and HomeKit, then set AirPlay to On.', 'Still hiding? Restart the Roku from Settings, System.'] : ['On a Roku: Settings, System, Screen mirroring, then choose Prompt.'])]) ul.append(el('li', '', t)); no.append(ul);
    page(el('h1', 'out', 'Wire it up'), ol, btn('on-tv', 'I’m on the TV', async () => { Motion.ask(); try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); await screen.orientation?.lock?.('landscape'); } catch { /* iPhones say no, and that is fine */ } done('host'); }), no, (() => { const b = btn('back', 'Back', home); b.className = 'link'; return b; })());
  };
  home();
});
