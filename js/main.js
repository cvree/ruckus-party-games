import { HAND, HASH, CODE } from './core/device.js';
const $ = id => document.getElementById(id), load = $('load'), bar = load.querySelector('i'), fail = m => { load.querySelector('p').textContent = m; };
window.BOOTED = 1; if (navigator.audioSession) try { navigator.audioSession.type = 'playback'; } catch { /* keeps sound on when an iPhone is set to silent */ }
let role = CODE || HASH === 'phone' ? 'phone' : HAND && HASH !== 'tv' ? 'ask' : 'host';
if (role === 'ask') { document.body.classList.add('phone'); $('ph').hidden = false; load.hidden = true; const { start } = await import('./start.js'); role = await start($('ph')); $('ph').hidden = true; load.hidden = false; }
if (role === 'phone') { document.body.classList.add('phone'); $('ph').hidden = false; const { Phone } = await import('./phone.js'); load.remove(); new Phone($('ph'), CODE); }
else {
  document.body.classList.remove('phone'); $('ph').hidden = true; $('tv').hidden = false; if (HAND) document.body.classList.add('console');
  const awake = () => { if (!document.hidden) navigator.wakeLock?.request('screen').catch(() => {}); }; if (HAND) { awake(); document.addEventListener('visibilitychange', awake); }
  try {
    const { Show } = await import('./show.js'); const S = window.S = new Show(); await S.init(k => { bar.style.width = k * 100 + '%'; }); if (HAND) { const { Touch } = await import('./touch.js'); S.touch = new Touch(S); S.keepLocal = true; $('mine').hidden = false; const say = () => { $('mine').textContent = S.keepLocal ? 'Playing on this phone' : 'This phone is just the screen'; }; say(); $('mine').onclick = () => { S.keepLocal = !S.keepLocal; say(); S.seatLocal(); }; }
    const wake = () => { S.A.start(); S.A.sn && (S.A.next = S.A.t + .05); }; addEventListener('pointerdown', wake); addEventListener('keydown', wake); if (HAND) wake();
    $('go').onclick = () => S.go?.('full'); $('more').onclick = e => { const on = $('title').classList.toggle('more'); e.target.textContent = on ? 'Less' : 'More'; e.target.setAttribute('aria-expanded', on); }; for (const b of document.querySelectorAll('[data-g]')) b.onclick = () => S.go?.(b.dataset.g);
    $('snd').onclick = e => { S.A.start(); S.A.vol = S.A.vol ? 0 : .8; if (S.A.master) S.A.master.gain.value = S.A.vol; e.target.textContent = S.A.vol ? 'Sound on' : 'Sound off'; };
    $('full').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {}); }; if (HAND) $('full').hidden = $('camb').hidden = true;
    $('camb').onclick = async () => { const { RoomCam } = await import('./roomcam.js'); (S.cam ||= new RoomCam(S)).toggle(); };
    if (!window.TEST) S.start(); S.host(); load.remove(); S.main();
  } catch (e) { console.error(e); fail('This device could not start 3D graphics. Try another phone, or Chrome on a laptop.'); }
}
