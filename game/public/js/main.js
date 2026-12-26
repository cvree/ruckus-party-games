import { HAND, HASH, CODE } from './core/device.js';
const $ = id => document.getElementById(id), load = $('load'), bar = load.querySelector('i'), fail = m => { load.querySelector('p').textContent = m; };
window.BOOTED = 1; if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch { /* keeps sound on when an iPhone is set to silent */ }
let role = CODE || HASH === 'phone' ? 'phone' : HAND && HASH !== 'tv' ? 'ask' : 'host';
if (role === 'ask') { document.body.classList.add('phone'); $('ph').hidden = false; load.hidden = true; const { start } = await import('./start.js'); role = await start($('ph')); $('ph').hidden = true; load.hidden = false; }
if (role === 'phone') { document.body.classList.add('phone'); $('ph').hidden = false; const { Phone } = await import('./phone.js'); await import('./pads.js'); load.remove(); new Phone($('ph'), CODE); }
else {
  document.body.classList.remove('phone'); $('ph').hidden = true; $('tv').hidden = false; if (HAND) document.body.classList.add('console');
  const awake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); }; if (HAND) { awake(); document.addEventListener('visibilitychange', awake); }
  try {
    const { Show } = await import('./show.js'); const S = window.S = new Show(); await S.init(k => { bar.style.width = k * 100 + '%'; }); if (HAND) { const { Touch } = await import('./touch.js'); S.touch = new Touch(S); S.keepLocal = true; $('mine').hidden = false; const say = () => { $('mine').textContent = S.keepLocal ? 'Playing on this phone' : 'This phone is just the screen'; }; say(); $('mine').onclick = () => { S.keepLocal = !S.keepLocal; say(); S.seatLocal(); }; }
    const wake = () => { S.A.start(); S.A.sn && (S.A.next = S.A.t + .05); }; addEventListener('pointerdown', wake); addEventListener('keydown', wake); if (HAND) wake();
    $('go').onclick = () => S.go?.('full'); $('carry').onclick = () => S.go?.('carry'); $('more').onclick = () => S.picker.open(); $('picker').querySelector('.x').onclick = () => S.picker.close();
    const gore = () => { $('gore').textContent = S.gore ? 'Gore: on' : 'Gore: off'; $('gore').classList.toggle('no', !S.gore); }; gore(); $('gore').onclick = () => { S.A.start(); S.setGore(!S.gore); gore(); const h = S.local?.hero || S.val, X = h.root.position; if (S.gore) S.fx.gore(X.x, 1, X.z, 30, 6, 0); else S.fx.fluff(X.x, 1, X.z); S.A.play(S.gore ? 'gib' : 'pop'); };
    // the slider on the title screen and the button in the game list are the same volume, and it is remembered. .8 was always full
    const dial = $('vol').querySelector('input'); let loud = 100; const vol = v => { v = Math.min(100, Math.max(0, Math.round(v))); if (v) loud = v; S.A.vol = .8 * (v / 100) ** 1.6; S.A.master?.gain.setTargetAtTime(S.A.vol, S.A.x.currentTime, .02); dial.value = v; dial.style.setProperty('--v', v + '%'); $('vol').querySelector('span').textContent = v ? v + '%' : 'Off'; $('snd').textContent = v ? 'Sound on' : 'Sound off'; try { localStorage.ruckusVol = v; } catch { /* private mode */ } };
    { let v = 100; try { const s = localStorage.ruckusVol; if (s !== undefined && s !== '' && Number.isFinite(+s)) v = +s; } catch { /* private mode */ } vol(v); } dial.oninput = () => { S.A.start(); vol(+dial.value); }; dial.onchange = () => { S.A.play('select'); dial.blur(); }; $('snd').onclick = () => { S.A.start(); vol(S.A.vol ? 0 : loud); };
    $('full').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {}); $('full').blur(); }; document.addEventListener('fullscreenchange', () => { $('full').textContent = document.fullscreenElement ? 'Leave full screen' : 'Full screen'; }); if (HAND) $('camb').hidden = true; if (HAND || !document.documentElement.requestFullscreen) $('full').hidden = true;
    $('camb').onclick = async () => { const { RoomCam } = await import('./roomcam.js'); (S.cam ||= new RoomCam(S)).toggle(); };
    if (!window.TEST) S.start(); S.host(); load.remove(); S.main();
  } catch (e) { console.error(e); fail('This device could not start 3D graphics. Try another phone, or Chrome on a laptop.'); }
}
