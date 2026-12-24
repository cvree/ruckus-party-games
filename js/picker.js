// The menu: every game, what this room is able to play, and exactly what is missing when it isn't.
import { el } from './ui.js';
import { GAMES } from './show.js';
const $ = id => document.getElementById(id), n = (k, one, many = one + 's') => `${k} ${k === 1 ? one : many}`;
export class Picker {
  constructor(S) { this.S = S; this.on = false; }
  open() { this.on = true; $('picker').hidden = false; $('title').classList.add('picking'); this.key = ''; this.draw(); this.t = setInterval(() => this.draw(), 700); }
  close() { this.on = false; clearInterval(this.t); $('picker').hidden = true; $('title').classList.remove('picking'); }
  draw() {
    if (!this.on) return; const { S } = this, k = S.kit, ids = Object.keys(GAMES), key = JSON.stringify([k, ids.map(i => S.why(i))]); if (key === this.key) return; this.key = key;
    $('picker').querySelector('.kit').replaceChildren(...[n(k.people, 'player'), n(k.phones, 'controller'), k.motion ? n(k.motion, 'motion phone') : 'Touch controls', k.cam ? 'Room Cam connected' : 'No Room Cam', ...k.cam ? ['2 tracking zones'] : []].map((t, i) => el('span', i === 3 && !k.cam ? 'no' : '', t)));
    const g = $('picker').querySelector('.pgrid'); g.replaceChildren(...ids.map(id => { const I = GAMES[id].info, why = S.why(id), b = el('button', 'gcard' + (why ? ' lock' : '')); b.dataset.g = id; b.style.backgroundImage = `url(img/g-${id}.webp)`; const t = el('div'); t.append(el('b', '', I.name), el('span', '', why || I.with?.(k) || I.tag)); b.append(t); if (I.fresh) b.append(el('i', '', 'New')); b.setAttribute('aria-disabled', !!why); b.onclick = () => { if (S.why(id)) { b.classList.remove('nope'); void b.offsetWidth; b.classList.add('nope'); S.A.play('bonk'); return; } this.close(); S.go?.(id); }; return b; }));
  }
}
