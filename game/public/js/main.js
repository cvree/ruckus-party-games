const h = location.hash.slice(1), touch = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 560;
const phone = h === 'phone' || (h !== 'tv' && touch); const $ = id => document.getElementById(id);
if (phone) { document.body.classList.add('phone'); $('ph').hidden = false; const { Phone } = await import('./phone.js'); $('load').remove(); new Phone($('ph')); }
else {
  $('tv').hidden = false; const bar = document.querySelector('#load i'); const fail = m => { document.querySelector('#load p').textContent = m; };
  try {
    const { Show } = await import('./show.js'); const S = window.S = new Show(); await S.init(k => { bar.style.width = k * 100 + '%'; });
    const wake = () => { S.A.start(); S.A.sn && (S.A.next = S.A.t + .05); }; addEventListener('pointerdown', wake); addEventListener('keydown', wake);
    $('go').onclick = () => S.go?.('full'); for (const b of document.querySelectorAll('[data-g]')) b.onclick = () => S.go?.(b.dataset.g);
    $('snd').onclick = e => { S.A.start(); S.A.vol = S.A.vol ? 0 : .8; if (S.A.master) S.A.master.gain.value = S.A.vol; e.target.textContent = S.A.vol ? 'Sound on' : 'Sound off'; };
    $('full').onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.())?.catch?.(() => {}); };
    $('camb').onclick = async () => { const { RoomCam } = await import('./roomcam.js'); (S.cam ||= new RoomCam(S)).toggle(); };
    if (!window.TEST) S.start(); S.host(); $('load').remove(); S.main();
  } catch (e) { console.error(e); fail('This browser could not start 3D graphics. Try Chrome, Edge or Safari on a laptop.'); }
}
