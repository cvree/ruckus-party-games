// A phone in a party gets grabbed with four fingers at once. iPhones ignore "no zooming" in the page's settings, and a page that is
// zoomed in has its buttons hanging off both edges with no way back, because the game takes every touch. So: refuse the zoom, and if
// one gets through anyway, shrink the page by the same amount and slide it under the glass, so that it looks and works as if nothing happened.
export function steady() {
  const no = e => { if (e.cancelable) e.preventDefault(); }, o = { passive: false };
  for (const k of ['gesturestart', 'gesturechange']) document.addEventListener(k, no, o); // Safari's own pinch
  document.addEventListener('touchmove', e => { if (e.touches.length > 1 || e.scale > 1.01) no(e); }, o); // a second finger never scrolls or pinches. Pointer events still arrive for both thumbs
  document.addEventListener('dblclick', no, o); document.addEventListener('wheel', e => { if (e.ctrlKey) no(e); }, o); // a laptop's touchpad pinch
  const v = window.visualViewport; if (!v) return; const s = document.body.style; let on = false;
  const fit = () => {
    const k = v.scale, typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName); if (k < 1.02 || typing) { if (on) { on = false; for (const k of ['position', 'left', 'top', 'width', 'height', 'transform', 'transform-origin']) s.removeProperty(k); } return; }
    on = true; Object.assign(s, { position: 'fixed', left: v.offsetLeft + 'px', top: v.offsetTop + 'px', width: v.width * k + 'px', height: v.height * k + 'px', transform: `scale(${1 / k})`, transformOrigin: '0 0' });
  };
  v.addEventListener('resize', fit); v.addEventListener('scroll', fit); document.addEventListener('focusout', () => setTimeout(fit, 300)); fit();
}
