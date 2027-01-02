import { HAND, HASH, CODE } from './core/device.js';
import { steady } from './core/steady.js';
const $ = id => document.getElementById(id), load = $('load'), bar = load.querySelector('i'), fail = m => { load.querySelector('p').textContent = m; };
window.BOOTED = 1; steady(); if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch { /* keeps sound on when an iPhone is set to silent */ }
let role = CODE || HASH === 'phone' ? 'phone' : HAND && HASH !== 'tv' ? 'ask' : 'host';
if (role === 'ask') { document.body.classList.add('phone'); $('ph').hidden = false; load.hidden = true; const { start } = await import('./start.js'); role = await start($('ph')); $('ph').hidden = true; load.hidden = false; }
if (role === 'phone') { document.body.classList.add('phone'); $('ph').hidden = false; const { Phone } = await import('./phone.js'); await import('./pads.js'); load.remove(); new Phone($('ph'), CODE); }
else {
  document.body.classList.remove('phone'); $('ph').hidden = true; $('tv').hidden = false; if (HAND) document.body.classList.add('console');
  const awake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); }; if (HAND) { awake(); document.addEventListener('visibilitychange', awake); }
  try {
    const { Show } = await import('./show.js'); const S = window.S = new Show(); await S.init(k => { bar.style.width = k * 100 + '%'; }); if (HAND) { const { Touch } = await import('./touch.js'); S.touch = new Touch(S); S.keepLocal = true; $('mine').hidden = false; const say = () => { $('mine').textContent = S.keepLocal ? 'Playing on this phone' : 'This phone is just the screen'; }; say(); $('mine').onclick = () => { S.keepLocal = !S.keepLocal; say(); S.seatLocal(); }; }
    const wake = () => { S.A.start(); S.A.sn && (S.A.next = S.A.t + .05); }; addEventListener('pointerdown', wake); addEventListener('keydown', wake); if (HAND) wake();
    $('go').onclick = () => S.go?.('full'); $('carry').onclick = () => S.go?.('carry'); $('pick').onclick = () => S.go?.('pick'); for (const [id, d] of [['bless', -1], ['bmore', 1]]) $(id).onclick = () => { S.A.start(); S.crew('bots', d); }; $('trial').querySelector('button').onclick = () => S.endTrial?.();
    // bots, sound, gore, camera: one button away, so that the menu itself is two choices
    const gear = on => { $('adv').hidden = !on; $('menu').classList.toggle('set', on); $('gear').textContent = on ? 'Done' : 'Settings'; $('gear').setAttribute('aria-expanded', on); }; $('gear').onclick = () => { S.A.start(); gear($('adv').hidden); S.A.play('latch'); }; S.gear = gear; if (HAND) $('foot').before($('who')); // the phone on the TV is somebody's own phone: this is how they join
    const gore = () => { $('gore').textContent = S.gore ? 'Gore: on' : 'Gore: off'; $('gore').classList.toggle('no', !S.gore); }; gore(); $('gore').onclick = () => { S.A.start(); S.setGore(!S.gore); gore(); const h = S.local?.hero || S.val, X = h.root.position; if (S.gore) S.fx.gore(X.x, 1, X.z, 30, 6, 0); else S.fx.fluff(X.x, 1, X.z); S.A.play(S.gore ? 'gib' : 'pop'); };
    // the slider on the title screen and the button in the game list are the same volume, and it is remembered. .8 was always full
    const dial = $('vol').querySelector('input'); const vol = v => { v = Math.min(100, Math.max(0, Math.round(v))); S.A.vol = .8 * (v / 100) ** 1.6; S.A.master?.gain.setTargetAtTime(S.A.vol, S.A.x.currentTime, .02); dial.value = v; dial.style.setProperty('--v', v + '%'); $('vol').querySelector('span').textContent = v ? v + '%' : 'Off'; try { localStorage.ruckusVol = v; } catch { /* private mode */ } };
    { let v = 100; try { const s = localStorage.ruckusVol; if (s !== undefined && s !== '' && Number.isFinite(+s)) v = +s; } catch { /* private mode */ } vol(v); } dial.oninput = () => { S.A.start(); vol(+dial.value); }; dial.onchange = () => { S.A.play('select'); dial.blur(); };
    // the sound desk: three channels and the quieter mix, all remembered
    const kept = k => { try { return localStorage['ruckus_' + k]; } catch { return undefined; } }, keep = (k, v) => { try { localStorage['ruckus_' + k] = v; } catch { /* private mode */ } };
    for (const i of $('mix').querySelectorAll('input')) { const k = i.dataset.k, set = v => { i.value = v; i.style.setProperty('--v', v + '%'); i.nextElementSibling.textContent = v ? v + '%' : 'Off'; S.A.level(k, (v / 100) ** 1.6); }, was = +kept(k); set(kept(k) && was >= 0 && was <= 100 ? was : 100); i.oninput = () => { S.A.start(); set(+i.value); keep(k, i.value); }; i.onchange = () => { if (k === 'fx') S.A.play('clang'); else if (k === 'crowd') S.A.D.cue('cheer', { d: 1.1 }); }; }
    const calm = on => { S.A.quieter(on); $('calm').textContent = `Quieter mix: ${on ? 'on' : 'off'}`; $('calm').classList.toggle('no', !on); }; calm(kept('calm') === '1'); $('calm').onclick = () => { S.A.start(); calm(!S.A.D.calm); keep('calm', S.A.D.calm ? '1' : '0'); S.A.play('press_'); };
    const desk = on => { $('mix').hidden = !on; $('desk').setAttribute('aria-expanded', on); }; $('desk').onclick = () => { S.A.start(); desk($('mix').hidden); S.A.play('latch'); }; addEventListener('pointerdown', e => { if (!$('mix').hidden && !e.target.closest('#mix,#desk')) desk(false); });
    $('full').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {}); $('full').blur(); }; document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; }); if (HAND) $('camb').hidden = true; if (HAND || !document.documentElement.requestFullscreen) $('full').hidden = true;
    $('camb').onclick = async () => { const { RoomCam } = await import('./roomcam.js'); (S.cam ||= new RoomCam(S)).toggle(); };
    const { Notes } = await import('./notes.js'); S.notes = new Notes(S);
    if (!window.TEST) S.start(); S.host(); load.remove(); S.main();
  } catch (e) { console.error(e); fail('This device could not start 3D graphics. Try another phone, or Chrome on a laptop.'); }
}
