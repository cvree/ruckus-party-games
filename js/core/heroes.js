// The cast: things that fell down the back of the couch.
import * as THREE from 'three';
import { sculpt as clay, S, smooth, clamp } from './sdf.js';
import { mat as dirty, glow } from './materials.js';
import { LITE } from './device.js';
import { merge } from './geo.js';

const mat = o => dirty({ mute: .22, tx: 13, ...o }); // the staff stay brighter than the building, so you can find yourself
const sculpt = LITE ? (f, b, cell) => clay(f, b, cell * 1.18, true) : clay;
const { sphere, ell, cap, box, cyl, torus, torusY } = S;
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; return o; };
const rot = (o, x, y, z) => { o.rotation.set(x, y, z); return o; };
const once = {}; const G = (k, f) => once[k] || (once[k] = f());

// ------------------------------------------------------------------ props
function scarf(color, y, r, seed = 1) {
  const g = new THREE.Group();
  const m = mat({ color, roughness: 0.85, pat: 'weave', p: [9, 6, 0, 0], bump: 0.01, rim: 0.7 });
  g.add(mesh(G('scarf' + r, () => sculpt((x, y, z, c) => {
    c.start(); const a = Math.atan2(x, z);
    c.add(torusY(x, y - 0.03 * Math.sin(a * 2), z, r, 0.12), 0, '#ffffff').add(torusY(x, y + 0.13 + 0.03 * Math.cos(a * 3), z, r * 0.97, 0.1), 0.05, '#ffffff');
    c.add(sphere(x - r * 0.55, y + 0.05, z - r * 0.86, 0.16), 0.06, '#ffffff');
  }, [-r - 0.2, -0.35, -r - 0.2, r + 0.2, 0.25, r + 0.25], 0.05)), m, 0, y, 0));
  const tail = new THREE.Group(); tail.position.set(r * 0.55, y - 0.08, r * 0.92);
  const tg = G('tail', () => sculpt((x, y, z, c) => c.add(box(x - 0.03 * Math.sin(y * 6), y + 0.28, z, 0.12, 0.3, 0.045, 0.04), 0, '#ffffff'), [-0.2, -0.65, -0.1, 0.2, 0.08, 0.1], 0.035));
  tail.add(mesh(tg, m)); tail.rotation.set(-0.25, 0.3, -0.18); g.add(tail); g.userData.dangle = [tail];
  return g;
}
function cape(color, y, w, h, z) {
  const geo = new THREE.PlaneGeometry(w, h, 8, 10); geo.translate(0, -h / 2, 0);
  const m = mat({ color, side: THREE.DoubleSide, roughness: 0.75, rim: 0.7, pat: 'weave', p: [7, 5, 0, 0], bump: 0.008 });
  const o = mesh(geo, m, 0, y, z); o.userData.cape = { base: geo.attributes.position.array.slice(), w, h }; return o;
}
function goggles(lens, strap, y, r, z, s = 1) {
  const g = new THREE.Group(); const metal = mat({ color: '#5b4636', roughness: 0.45, metalness: 0.3 });
  const ring = G('gring', () => new THREE.TorusGeometry(0.17, 0.055, 12, 24)), disc = G('gdisc', () => new THREE.SphereGeometry(0.165, 20, 10, 0, 6.3, 0, 1.1));
  const lm = mat({ color: lens, roughness: 0.05, metalness: 0.1, clearcoat: 1, emissive: lens, emissiveIntensity: 0.25, rim: 1 });
  for (const sx of [-1, 1]) { const e = new THREE.Group(); e.position.set(sx * 0.19 * s, 0, 0); e.rotation.y = sx * 0.22; e.scale.setScalar(s); e.add(mesh(ring, metal), rot(mesh(disc, lm, 0, 0, -0.07), Math.PI / 2, 0, 0)); g.add(e); }
  g.position.set(0, y, z); g.rotation.x = -0.35;
  const st = mesh(new THREE.TorusGeometry(r, 0.045, 8, 40), mat({ color: strap, roughness: 0.8 }), 0, y - 0.0, 0); st.rotation.x = Math.PI / 2 + 0.12; st.scale.z = 1.6;
  const w = new THREE.Group(); w.add(g, st); return w;
}
const stick = (r, h, m) => mesh(new THREE.CapsuleGeometry(r, h, 6, 14), m);

// ------------------------------------------------------------------ cast
// w: half width at shoulder, sh: shoulder height, top: hat height, face: eyes+mouth layout
export const HEROES = {
  // Ella Gance, inmate 0001. The first person in the building who is one. Who she is: docs/16-ella.md
  ella: {
    name: 'Ella', title: 'Breaking, entering and vacuuming.', color: '#35d3e6', ink: '#06272c', glove: '#ffd42e', shoe: '#ff8fb8', limb: '#e9dfc8', stripes: ['#efe6d0', '#2c2b33'], leg: .76, foot: .88,
    face: { y: 1.2, eye: 0.155, gap: 0.17, my: 0.945, mw: 0.2, lids: '#58c4cf', brow: '#8a3514', lip: '#c4143f', lid: .06 }, sh: 0.63, w: 0.31, top: 2.28, voice: 1.12,
    mat: () => mat({ vertexColors: true, roughness: 0.8, pat: 'jail', p: [5.1, .1, 0.745, 0], c2: '#2c2b33', rim: 0.65 }),
    body: (x, y, z, c) => {
      const W = '#efe6d0', K = '#eeb08c';
      c.add(ell(x, y - 0.16, z, 0.35, 0.23, 0.29), 0, W).add(cap(x, y, z, 0, 0.32, 0, 0, 0.52, 0.01, 0.2, 0.255), 0.1, W).add(cap(x, y, z, -0.21, 0.635, 0, 0.21, 0.635, 0, 0.105, 0.105), 0.08, W);
      c.add(cap(x, y, z, 0, 0.72, 0, 0, 0.95, 0, 0.11, 0.115), 0.03, K).add(ell(x, y - 1.24, z, 0.405, 0.38, 0.37), 0.04, K).add(ell(x, y - 0.985, z - 0.05, 0.25, 0.185, 0.255), 0.13, K);
    }, b: [-0.55, -0.1, -0.5, 0.55, 1.72, 0.5],
    gear: g => {
      // hair, rolled up like a cinnamon bun, with what she could get from the kitchen stuck through it
      const hm = mat({ vertexColors: true, roughness: 0.75, rim: 0.8 }), A = '#d85f22', B = '#f59a4c', hair = new THREE.Group(); hair.position.set(0, 1.52, -0.07);
      g.add(mesh(G('ellacap', () => sculpt((x, y, z, c) => {
        c.add(ell(x, y - 1.33, z + 0.09, 0.465, 0.41, 0.42), 0, A).sub(ell(x, y - 1.06, z - 0.42, 0.4, 0.46, 0.42), 0.04);
        c.add(cap(x, y, z, -0.31, 1.52, 0.2, 0.27, 1.62, 0.2, 0.085, 0.13), 0.04, B); for (const s of [-1, 1]) c.add(ell(x - s * 0.42, y - 1.06, z + 0.07, 0.11, 0.17, 0.17), 0.07, A).add(sphere(x - s * 0.5, y - 0.91, z + 0.03, 0.095), 0.05, B);
      }, [-0.68, 0.76, -0.6, 0.68, 1.85, 0.45], 0.045)), hm));
      hair.add(mesh(G('ellabun', () => sculpt((x, y, z, c) => { [[0.12, 0.37, 0.155, A], [0.32, 0.31, 0.14, B], [0.5, 0.235, 0.125, A], [0.655, 0.14, 0.11, B]].forEach(([h, r, w, k], i) => { const X = x - 0.02 * i; c.add(torusY(X, y - h - 0.05 * Math.sin(Math.atan2(x, z) + i), z, r * 0.72, w), i ? 0.02 : 0, k).add(ell(X, y - h, z, r * 0.8, w, r * 0.8), 0.02, k); }); }, [-0.55, -0.1, -0.55, 0.55, 0.85, 0.55], 0.045)), hm));
      const wood = mat({ color: '#c98a4b', roughness: 0.8 }), steel = mat({ color: '#c9d2d6', roughness: 0.35, metalness: 0.7 }), spoon = new THREE.Group(); spoon.add(stick(0.032, 0.95, wood), mesh(G('ellaspoon', () => new THREE.SphereGeometry(0.13, 10, 8).scale(0.85, 1.15, 0.4)), wood, 0, 0.56, 0)); spoon.position.set(0.12, 0.36, 0.12); spoon.rotation.set(0.15, 0, -0.95); hair.add(spoon);
      const file = mesh(new THREE.BoxGeometry(0.07, 1.15, 0.025), steel, -0.05, 0.42, 0.05); file.rotation.set(0.1, 0.2, 0.85); hair.add(file); g.add(hair);
      // apron, with a frill, a pocket and her number, which she asked for
      const F = '#fff6e6', am = mat({ vertexColors: true, roughness: 0.8, rim: 0.7 });
      g.add(mesh(G('ellaapron', () => sculpt((x, y, z, c) => {
        const body = Math.min(ell(x, y - 0.16, z, 0.4, 0.3, 0.345), cap(x, y, z, 0, 0.32, 0, 0, 0.5, 0.01, 0.25, 0.3)), cut = Math.max(0.07 - z, Math.abs(x) - (y > 0.36 ? 0.2 : 0.42), y - 0.62); c.add(Math.max(body, cut, -0.02 - y), 0, '#35d3e6');
        for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * 2.5; c.add(sphere(x - Math.sin(a) * 0.4, y - 0.0, z - Math.cos(a) * 0.35, 0.082), 0.03, F); }
        c.add(torusY(x, y - 0.35, z, 0.255, 0.045), 0.02, F);
      }, [-0.55, -0.14, -0.4, 0.55, 0.68, 0.5], 0.042)), am));
      const plate = new THREE.Group(), ink = mat({ color: '#2c2b33', roughness: 0.7 }); plate.position.set(0, 0.52, 0.335); plate.rotation.x = -0.08; plate.add(mesh(new THREE.BoxGeometry(0.31, 0.13, 0.03), mat({ color: F, roughness: 0.6 }))); for (let i = 0; i < 3; i++) { const o = mesh(new THREE.TorusGeometry(0.026, 0.009, 5, 9).scale(0.85, 1.25, 1), ink, -0.105 + i * 0.07, 0, 0.018); plate.add(o); } plate.add(mesh(new THREE.BoxGeometry(0.02, 0.08, 0.015), ink, 0.1, 0, 0.018)); g.add(plate);
      // pearls (soap), nose, glasses
      g.add(mesh(G('ellapearls', () => sculpt((x, y, z, c) => { for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283; c.add(sphere(x - Math.sin(a) * 0.225, y + 0.045 * Math.cos(a), z - Math.cos(a) * 0.21, 0.066), 0, '#fff'); } }, [-0.3, -0.14, -0.3, 0.3, 0.14, 0.3], 0.03)), mat({ color: '#fffaf0', roughness: 0.45, rim: 1 }), 0, 0.775, 0.015));
      g.add(mesh(new THREE.SphereGeometry(0.062, 8, 6).scale(0.85, 0.8, 1.1), mat({ color: '#e79a78', roughness: 0.7 }), 0, 1.1, 0.385));
      const fr = mat({ color: '#e0224e', roughness: 0.45, rim: 0.9 }), ring = G('ellaring', () => new THREE.TorusGeometry(0.174, 0.02, 6, 18).scale(1, 0.98, 1)), wing = G('ellawing', () => new THREE.ConeGeometry(0.045, 0.17, 5));
      for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.18, 1.197, 0.4); e.rotation.y = s * 0.3; e.add(mesh(ring, fr)); const w = mesh(wing, fr, s * 0.168, 0.115, 0); w.rotation.z = -s * 0.95; e.add(w); g.add(e); } g.add(mesh(new THREE.BoxGeometry(0.06, 0.025, 0.025), fr, 0, 1.21, 0.425));
      // the guards' keys, as earrings
      const gold = mat({ color: '#ffc42e', roughness: 0.3, metalness: 0.7, rim: 0.8 }), kg = G('ellakey', () => { const t = [new THREE.TorusGeometry(0.05, 0.017, 5, 10).translate(0, -0.06, 0), new THREE.BoxGeometry(0.03, 0.17, 0.026).translate(0, -0.19, 0), new THREE.BoxGeometry(0.06, 0.028, 0.026).translate(0.035, -0.26, 0), new THREE.BoxGeometry(0.045, 0.026, 0.026).translate(0.03, -0.21, 0)]; return merge(t.map(q => [q, '#ffffff'])); }), ears = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.43, 0.95, 0.13); e.add(mesh(kg, gold)); g.add(e); return e; });
      // the ball and chain is a handbag now
      const bag = new THREE.Group(), iron = mat({ color: '#3a3b44', roughness: 0.4, metalness: 0.5, rim: 1 }); bag.position.set(-0.37, 0.32, 0.08); const link = G('ellalink', () => new THREE.TorusGeometry(0.043, 0.014, 5, 9).scale(0.8, 1.2, 1)); for (let i = 0; i < 3; i++) { const l = mesh(link, steel, -0.02 * i, -0.04 - i * 0.075, 0); l.rotation.y = i * 1.4; bag.add(l); }
      bag.add(mesh(G('ellaball', () => new THREE.SphereGeometry(0.19, 12, 9)), iron, -0.07, -0.4, 0), mesh(G('ellacosy', () => sculpt((x, y, z, c) => { c.add(Math.max(Math.abs(sphere(x, y, z, 0.21)) - 0.02, y + 0.02), 0, '#ff8fb8'); for (let i = 0; i < 8; i++) c.add(sphere(x - Math.sin(i * 0.785) * 0.21, y + 0.01, z - Math.cos(i * 0.785) * 0.21, 0.048), 0.02, F); }, [-0.28, -0.26, -0.28, 0.28, 0.1, 0.28], 0.035)), am, -0.07, -0.4, 0)); g.add(bag);
      g.userData.dangle = [hair, ...ears, bag];
    },
    // she does not stand about, she receives people
    pose: {
      idle(P, c, t) { const b = Math.sin(t * 2.1 + c.seed); P.by = b * 0.015; P.sq = 1 + b * 0.014; P.lz = 0.07 + Math.sin(t * 0.9 + c.seed) * 0.035; P.tw = -0.12; P.hr = [0.4, 0.24, 0.12]; P.gr = 'fist'; P.hl = [-0.78, 0.66 + b * 0.04, 0.12]; P.fr = [0.27, 0, 0.12]; P.fpr = Math.max(0, Math.sin(t * 4)) * -0.25; },
      run(P, c, t) { const f = c.runPhase, s = clamp(c.speed / 6, 0.25, 1.2), a = Math.sin(f), b = Math.cos(f); P.by = Math.abs(a) * 0.13 * s; P.sq = 1.05; P.lx = 0.1 * s; P.lz = a * 0.13; P.tw = a * 0.2 * s; P.fl = [-0.14, Math.max(0, a) * 0.36 * s, b * 0.4 * s]; P.fr = [0.14, Math.max(0, -a) * 0.36 * s, -b * 0.4 * s]; P.fpl = -b * 0.6 * s; P.fpr = b * 0.6 * s; P.hl = [-0.74, 0.55 + a * 0.16, 0.12]; P.hr = [0.74, 0.55 - a * 0.16, 0.12]; },
      clap(P, c, t) { const k = Math.abs(Math.sin(t * 8 + c.seed)); P.hl = [-0.06 - k * 0.2, 0.42, 0.62]; P.hr = [0.06 + k * 0.2, 0.42, 0.62]; P.lz = 0.08; P.by = k * 0.03; },
      wave(P, c, t) { P.hr = [0.6, 1.3, 0.3]; P.hr[0] += Math.sin(t * 5) * 0.07; P.hrUp = true; P.hl = [-0.4, 0.24, 0.12]; P.gl = 'fist'; P.lz = -0.06 + Math.sin(t * 2.5) * 0.04; P.tw = Math.sin(t * 5) * 0.08; },
      // a kiss from the chef, then arms out for the applause
      cheer(P, c, t) { const k = (t * 0.75 + c.seed * 0) % 1; if (k < 0.42) { P.hr = [0.12, 0.88, 0.6]; P.gr = 'point'; P.hl = [-0.4, 0.24, 0.12]; P.gl = 'fist'; P.lx = 0.1; P.sq = 0.94; } else { const j = Math.abs(Math.sin((k - 0.42) * 10.8)); P.hr = [0.88, 1.35, 0.3]; P.hl = [-0.88, 1.35, 0.3]; P.lx = -0.18; P.by = j * 0.32; P.fl[1] = P.fr[1] = j * 0.28; P.fpl = P.fpr = j * 0.5; P.sq = 1.08; } },
    },
  },
  lefty: {
    name: 'Lefty', title: 'One mitten. No next of kin.', color: '#f2402c', ink: '#fff', glove: '#fff1d4', shoe: '#2d6bff', limb: '#c92f20',
    face: { y: 0.98, eye: 0.215, gap: 0.235, my: 0.63, mw: 0.33 }, sh: 0.62, w: 0.56, top: 1.72, voice: 1.15,
    mat: () => mat({ vertexColors: true, roughness: 0.92, sheen: 0.7, sheenRoughness: 0.5, sheenColor: '#ff9a80', pat: 'knit', p: [5.6, 6.6, 0, 0], bump: 0.022, rim: 0.75 }),
    body: (x, y, z, c) => {
      const R = '#f2402c';
      c.add(ell(x, y - 0.98, z, 0.61, 0.72, 0.42), 0, R).add(ell(x, y - 0.5, z, 0.53, 0.42, 0.4), 0.2, R);
      c.add(cap(x, y, z, 0.42, 0.72, 0, 0.83, 1.2, 0.02, 0.17, 0.2), 0.1, R); // the thumb
      c.add(torusY(x, y - 0.2, z * 1.18, 0.44, 0.13), 0.05, '#fff1d4').add(torusY(x, y - 0.06, z * 1.18, 0.4, 0.11), 0.05, '#fff1d4').add(ell(x, y - 0.1, z, 0.4, 0.15, 0.33), 0.05, '#fff1d4');
    }, b: [-0.75, -0.15, -0.6, 1.12, 1.8, 0.6],
    gear: g => { g.add(goggles('#ffc233', '#3a2c22', 1.36, 0.505, 0.4, 1.02)); g.children[0].children[1].scale.set(1, 0.78, 1.5); const s = scarf('#ffbe1f', 0.33, 0.47); s.scale.set(1, 1, 0.85); g.add(s); },
  },
  tuppence: {
    name: 'Tuppence', title: 'Cheap. Will deny it.', color: '#ff5fa8', ink: '#fff', glove: '#ffffff', shoe: '#ff4f9e', limb: '#c97a16',
    face: { y: 1.02, eye: 0.21, gap: 0.24, my: 0.64, mw: 0.34 }, sh: 0.62, w: 0.6, top: 1.62, voice: 1.35,
    mat: () => mat({ vertexColors: true, roughness: 0.27, metalness: 0.82, clearcoat: 0.6, pat: 'scuff', bump: 0.012, rim: 0.7 }),
    body: (x, y, z, c) => {
      const Y = y - 0.86, r = Math.hypot(x, Y), a = Math.atan2(Y, x);
      const disc = (() => { const dx = r - 0.74 - 0.012 * Math.cos(a * 44), dy = Math.abs(z) - 0.15; return Math.min(Math.max(dx, dy), 0) + Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) - 0.06; })();
      c.add(disc, 0, '#ffb21f').sub(cyl(x, z - 0.27, Y, 0.62, 0.1, 0.03), 0.04, '#ffcf4d').sub(cyl(x, z + 0.27, Y, 0.62, 0.1, 0.03), 0.04, '#ffcf4d');
    }, b: [-0.9, -0.02, -0.32, 0.9, 1.75, 0.32],
    gear: g => {
      const boa = mat({ color: '#ff5fa8', roughness: 1, rim: 1.1, sheen: 1, sheenColor: '#ffd0e6' });
      const bg = G('boa', () => sculpt((x, y, z, c) => { for (let i = 0; i < 15; i++) { const a = i / 14 * 4.6 - 2.3 + Math.PI / 2; const px = Math.cos(a) * 0.66, py = -0.12 - Math.sin(a) * 0.36 + 0.28; c.add(sphere(x - px, y - py, z - 0.02 - 0.2 * Math.sin(a), 0.15 + 0.03 * Math.sin(i * 5)), 0.03, '#ffffff'); } }, [-0.95, -0.5, -0.4, 0.95, 0.75, 0.5], 0.05));
      g.add(mesh(bg, boa, 0, 0.36, 0));
      const hat = new THREE.Group(); const hm = mat({ color: '#5a2bd6', roughness: 0.5, rim: 0.8 });
      hat.add(mesh(G('hat', () => sculpt((x, y, z, c) => c.add(cyl(x, y, z, 0.36, 0.035, 0.03), 0, '#fff').add(cyl(x, y - 0.24, z, 0.23 + y * 0.05, 0.24, 0.03), 0.04, '#fff'), [-0.42, -0.1, -0.42, 0.42, 0.55, 0.42], 0.035)), hm), mesh(new THREE.TorusGeometry(0.245, 0.045, 8, 28).rotateX(Math.PI / 2), mat({ color: '#ffd84a', roughness: 0.4 }), 0, 0.09, 0));
      hat.position.set(0.2, 1.62, 0); hat.rotation.z = -0.24; g.add(hat); g.userData.dangle = [hat];
    },
  },
  queenie: {
    name: 'Queenie', title: 'Royalty. Has reported you to HR.', color: '#8a4dff', ink: '#fff', glove: '#f4e7ff', shoe: '#8a4dff', limb: '#d9c39a',
    face: { y: 1.27, eye: 0.185, gap: 0.2, my: 0.98, mw: 0.25 }, sh: 0.6, w: 0.37, top: 1.75, voice: 1.0,
    mat: () => mat({ vertexColors: true, roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, pat: 'scuff', bump: 0.006, rim: 0.6 }),
    body: (x, y, z, c) => {
      const W = '#fff0d2', r = Math.hypot(x, z);
      c.add(sphere(x, y - 1.2, z, 0.49), 0, W).add(cyl(x, y - 0.76, z, 0.42, 0.055, 0.05), 0.05, W);
      const t = clamp(y / 0.8), rr = 0.5 - 0.27 * smooth(0, 0.75, t) + 0.02; c.add(Math.max((r - rr) * 0.8, Math.abs(y - 0.4) - 0.4), 0.06, W);
      c.add(cyl(x, y - 0.12, z, 0.58, 0.12, 0.08), 0.08, W).add(torusY(x, y - 0.27, z, 0.5, 0.05), 0.03, '#ffc93c');
    }, b: [-0.7, -0.06, -0.7, 0.7, 1.78, 0.7],
    gear: g => {
      const gold = mat({ color: '#ffc42e', roughness: 0.25, metalness: 0.75, rim: 0.8 });
      const cr = new THREE.Group(); cr.add(mesh(G('crown', () => sculpt((x, y, z, c) => {
        const r = Math.hypot(x, z), a = Math.atan2(x, z), top = 0.17 + 0.17 * Math.abs(Math.cos(a * 2.5)) ** 1.5; const R = 0.34 + y * 0.14;
        c.add(Math.max(Math.abs(r - R) - 0.035, (y - top) * 0.6, -y) - 0.012, 0, '#fff'); for (let i = 0; i < 5; i++) { const b = i / 5 * 6.2832; c.add(sphere(x - Math.sin(b) * 0.4, y - 0.38, z - Math.cos(b) * 0.4, 0.055), 0.02, '#fff'); }
      }, [-0.5, -0.06, -0.5, 0.5, 0.5, 0.5], 0.032)), gold));
      const ruby = mat({ color: '#ff2e63', roughness: 0.1, clearcoat: 1, emissive: '#ff2e63', emissiveIntensity: 0.4 }); cr.add(mesh(new THREE.OctahedronGeometry(0.075), ruby, 0, 0.12, 0.38));
      cr.position.set(0.05, 1.57, 0); cr.rotation.z = -0.13; g.add(cr); g.userData.dangle = [cr];
      const cp = cape('#8a4dff', 0.8, 1.05, 0.95, -0.36); g.add(cp); g.userData.cape = cp;
      const fur = mat({ color: '#ffffff', roughness: 1, rim: 0.8 }); g.add(mesh(G('ruff', () => sculpt((x, y, z, c) => { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; c.add(sphere(x - Math.sin(a) * 0.38, y, z - Math.cos(a) * 0.38, 0.115), 0.03, '#fff'); } }, [-0.55, -0.15, -0.55, 0.55, 0.15, 0.55], 0.045)), fur, 0, 0.78, 0));
    },
  },
  argyle: {
    name: 'Argyle', title: 'Elegant. Exhausted. Crusty.', color: '#12b56a', ink: '#fff', glove: '#ffe3ee', shoe: '#ff6fa3', limb: '#0d8d53',
    face: { y: 1.12, eye: 0.19, gap: 0.2, my: 0.8, mw: 0.25, lid: 0.32 }, sh: 0.6, w: 0.42, top: 1.75, voice: 0.8,
    mat: () => mat({ vertexColors: true, roughness: 0.9, sheen: 0.6, sheenColor: '#9fffd0', pat: 'argyle', p: [5, 1.75, 0.2, 0.68], c2: '#ff6fa3', bump: 0.012, rim: 0.7 }),
    body: (x, y, z, c) => {
      const A = '#12b56a', P = '#ff6fa3';
      c.add(cap(x, y, z, 0, 0.35, 0, 0, 1.3, 0, 0.43, 0.42), 0, A).add(cap(x, y, z, 0, 1.4, -0.02, -0.5, 1.72, 0, 0.36, 0.26), 0.18, A);
      c.add(sphere(x + 0.62, y - 1.72, z, 0.24), 0.05, P).add(cyl(x, y - 0.08, z, 0.45, 0.1, 0.06), 0.03, P);
    }, b: [-0.95, -0.1, -0.55, 0.6, 2.1, 0.55],
    gear: g => {
      const b = mesh(G('band', () => new THREE.TorusGeometry(0.435, 0.075, 10, 36).rotateX(Math.PI / 2)), mat({ color: '#ffffff', roughness: 0.95, pat: 'weave', p: [12, 6, 0, 0], bump: 0.01 }), 0, 1.42, 0); b.scale.y = 1.35; b.rotation.z = -0.06; g.add(b);
      const s2 = mesh(new THREE.TorusGeometry(0.45, 0.032, 8, 36).rotateX(Math.PI / 2), mat({ color: '#ff3d7f' }), 0, 1.42, 0); g.add(s2);
      const m = mat({ color: '#2a1b57', roughness: 0.55, rim: 0.9 }); const bow = mesh(G('bow', () => sculpt((x, y, z, c) => { const ax = Math.abs(x); c.add(box(ax - 0.17, y, z, 0.13, 0.05 + ax * 0.45, 0.05, 0.04), 0, '#fff').add(sphere(x, y, z, 0.075), 0.02, '#fff'); }, [-0.36, -0.25, -0.12, 0.36, 0.25, 0.12], 0.028)), m, 0, 0.5, 0.46); g.add(bow); g.userData.dangle = [bow];
    },
  },
  bunn: {
    name: 'Bunn', title: 'Medicated. Barely.', color: '#b9a4ff', ink: '#2a1b57', glove: '#ffffff', shoe: '#ffb01f', limb: '#8f7ad6', fur: true,
    face: { y: 0.92, eye: 0.235, gap: 0.255, my: 0.55, mw: 0.27 }, sh: 0.52, w: 0.62, top: 1.55, voice: 1.6,
    mat: () => mat({ vertexColors: true, roughness: 1, rim: 0.9 }),
    body: (x, y, z, c) => {
      const L = '#a993f2'; c.add(sphere(x, y - 0.76, z, 0.67), 0, L);
      for (const s of [-1, 1]) c.add(cap(x, y, z, s * 0.24, 1.25, -0.03, s * 0.36, 1.82, -0.1, 0.13, 0.15), 0.12, L);
      c.paint(smooth(0.5, 0.42, Math.hypot(x, (y - 0.74) * 1.05)) * (z > 0 ? 1 : 0), '#efe6ff');
      for (const s of [-1, 1]) c.paint(smooth(0.11, 0.07, Math.hypot(x - s * 0.31, (y - 1.55) * 0.35)) * (z > -0.02 ? 1 : 0), '#ff9fc4');
    }, b: [-0.8, 0.02, -0.8, 0.8, 2.05, 0.8],
    gear: g => {
      const lm = mat({ color: '#46c84f', roughness: 0.6, side: 2 }); const leaf = new THREE.Group();
      const lg = G('leaf', () => sculpt((x, y, z, c) => c.add(ell(x, y - 0.22, z + 0.12 * y * y, 0.13 * (1.1 - y * 0.9), 0.24, 0.035), 0, '#fff'), [-0.2, -0.08, -0.2, 0.2, 0.52, 0.15], 0.03)); leaf.add(rot(mesh(lg, lm), 0, 0.3, 0.7), rot(mesh(lg, lm), 0, -0.4, -0.75)); leaf.position.set(0, 1.4, 0.06); g.add(leaf); g.userData.dangle = [leaf];
      const s = scarf('#ff7a1a', 0.27, 0.7); g.add(s);
    },
  },
  keith: {
    name: 'Keith', title: 'Extremely confident. Fits nothing.', color: '#2a7bff', ink: '#fff', glove: '#ffe08a', shoe: '#ff7a1a', limb: '#1b55c4',
    face: { y: 1.06, eye: 0.195, gap: 0.21, my: 0.74, mw: 0.28 }, sh: 0.5, w: 0.44, top: 1.85, voice: 0.7,
    mat: () => mat({ vertexColors: true, roughness: 0.3, metalness: 0.45, clearcoat: 0.8, clearcoatRoughness: 0.2, pat: 'scuff', bump: 0.014, rim: 0.8 }),
    body: (x, y, z, c) => {
      const B = '#2a7bff';
      c.add(ell(x, y - 0.98, z, 0.62, 0.52, 0.23), 0, B);
      c.add(torus(x, y - 1.56, z, 0.24, 0.095), 0.07, B);
      c.add(box(x, y - 0.3, z, 0.24, 0.36, 0.19, 0.1), 0.1, B);
      c.add(box(x - 0.36, y - 0.1, z, 0.17, 0.075, 0.12, 0.04), 0.03, B).add(box(x - 0.33, y - 0.33, z, 0.12, 0.075, 0.12, 0.04), 0.03, B);
      c.add(cyl(x, y - 0.5, z, 0.3, 0.05, 0.04), 0.02, '#ffc93c');
    }, b: [-0.75, -0.12, -0.42, 0.75, 1.98, 0.42],
    gear: g => {
      const tag = new THREE.Group(); tag.position.set(-0.22, 1.72, 0.08); const cm = mat({ color: '#ff7a1a', roughness: 0.4, clearcoat: 0.6 });
      tag.add(mesh(new THREE.TorusGeometry(0.1, 0.022, 8, 20), mat({ color: '#ffd45a', metalness: 0.8, roughness: 0.25 })), mesh(G('tag', () => sculpt((x, y, z, c) => c.add(box(x, y + 0.27, z, 0.13, 0.17, 0.035, 0.03), 0, '#ff7a1a').add(cyl(x, z, y + 0.27, 0.07, 0.05), 0.0, '#ffffff'), [-0.2, -0.5, -0.1, 0.2, 0, 0.1], 0.026)), mat({ vertexColors: true, roughness: 0.4 }))); g.add(tag); g.userData.dangle = [tag];
      const pad = mat({ color: '#ff7a1a', roughness: 0.4, metalness: 0.2, clearcoat: 0.6, rim: 0.9 });
      const pg = G('pad', () => sculpt((x, y, z, c) => { c.add(ell(x, y, z, 0.25, 0.2, 0.26), 0, '#fff').sub(ell(x, y + 0.13, z, 0.22, 0.2, 0.23), 0.02); c.add(torusY(x, y + 0.02, z, 0.24, 0.03), 0.01, '#ffd45a'); }, [-0.32, -0.16, -0.32, 0.32, 0.26, 0.32], 0.035));
      const pm = mat({ vertexColors: true, color: '#ffffff', roughness: 0.35, metalness: 0.2 }); for (const s of [-1, 1]) g.add(rot(mesh(pg, s > 0 ? pad : pad, s * 0.5, 0.62, 0), 0, 0, -s * 0.5));
    },
  },
  doublea: {
    name: 'Double-A', title: 'Wired or dead. Never between.', color: '#ff8a1f', ink: '#2a1300', glove: '#caff3d', shoe: '#262a3d', limb: '#3b3f57',
    face: { y: 1.02, eye: 0.2, gap: 0.215, my: 0.69, mw: 0.29 }, sh: 0.55, w: 0.49, top: 1.62, voice: 0.95,
    mat: () => mat({ vertexColors: true, roughness: 0.3, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.12, rim: 0.7 }),
    body: (x, y, z, c) => {
      c.add(cyl(x, y - 0.74, z, 0.52, 0.73, 0.1), 0, '#262a3d'); c.paint(smooth(0.52, 0.545, y), '#ff8a1f'); c.paint(smooth(0.49, 0.5, y) * smooth(0.57, 0.56, y), '#fff3da');
      c.add(cyl(x, y - 1.52, z, 0.21, 0.12, 0.05), 0.03, '#e9eef7'); c.paint(smooth(1.4, 1.42, y) * smooth(0.6, 0.4, Math.hypot(x, z)), '#d7deea');
    }, b: [-0.62, -0.05, -0.62, 0.62, 1.72, 0.62],
    gear: g => {
      const L = glow('#b6ff3a', 2.2); const bolt = new THREE.Shape([[0.05, 0.2], [-0.12, -0.03], [-0.02, -0.03], [-0.06, -0.2], [0.12, 0.05], [0.02, 0.05]].map(p => new THREE.Vector2(...p)));
      g.add(mesh(new THREE.ExtrudeGeometry(bolt, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), L, 0, 0.27, 0.49));
      const ant = new THREE.Group(); ant.position.set(0, 1.62, 0); const am = mat({ color: '#9aa3b8', metalness: 0.8, roughness: 0.3 });
      const a = mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.34, 8), am, 0, 0.17, 0); ant.add(a, mesh(new THREE.SphereGeometry(0.075, 16, 12), glow('#b6ff3a', 2.6), 0, 0.38, 0)); g.add(ant); g.userData.dangle = [ant];
      const hp = mat({ color: '#caff3d', roughness: 0.45, rim: 0.8 }); for (const s of [-1, 1]) g.add(rot(mesh(G('hp', () => sculpt((x, y, z, c) => c.add(cyl(x, y, z, 0.21, 0.08, 0.06), 0, '#fff').sub(cyl(x, y - 0.1, z, 0.13, 0.06, 0.02), 0.02), [-0.25, -0.12, -0.25, 0.25, 0.12, 0.25], 0.03)), hp, s * 0.55, 1.1, 0), 0, 0, -s * Math.PI / 2));
      const arc = mesh(new THREE.TorusGeometry(0.58, 0.04, 8, 28, Math.PI), hp, 0, 1.12, 0); arc.scale.y = 0.92; g.add(arc);
    },
  },
  crisp: {
    name: 'Crisp', title: 'Fragile. Hungover. Delicious.', color: '#ffd21f', ink: '#3a2300', glove: '#ffffff', shoe: '#0fb7c9', limb: '#d99412',
    face: { y: 0.92, eye: 0.205, gap: 0.225, my: 0.58, mw: 0.3 }, sh: 0.45, w: 0.5, top: 1.6, voice: 1.25,
    mat: () => mat({ vertexColors: true, roughness: 0.62, pat: 'chip', c2: '#e2391b', bump: 0.02, rim: 0.65 }),
    body: (x, y, z, c) => {
      const zz = z - 0.16 * x * x + 0.05, Y = y - 0.62; const k = Math.sqrt(3); let px = Math.abs(x) - 0.62, py = Y + 0.62 / k;
      if (px + k * py > 0) { const t = px; px = (px - k * py) / 2; py = (-k * t - py) / 2; } px -= clamp(px, -1.24, 0); const tri = -Math.hypot(px, py) * Math.sign(py) - 0.27;
      const q = Math.max(tri, 0), w = Math.abs(zz) - 0.1; c.add((Math.min(Math.max(tri, w), 0) + Math.hypot(q, Math.max(w, 0)) - 0.07) * 0.85, 0, '#ffc71f');
      c.sub(cyl(x + 0.62, z, y - 1.12, 0.2, 0.6), 0.03, '#fff0b8').sub(cyl(x + 0.42, z, y - 1.33, 0.15, 0.6), 0.03, '#fff0b8');
    }, b: [-1.1, -0.1, -0.4, 1.1, 1.85, 0.5],
    gear: g => {
      const m = mat({ color: '#0fb7c9', roughness: 0.8, pat: 'weave', p: [10, 6, 0, 0], bump: 0.01, rim: 0.8 });
      const b = mesh(G('cband', () => sculpt((x, y, z, c) => c.add(box(x, y - x * 0.12, z - 0.16 * x * x, 0.47, 0.085, 0.215, 0.05), 0, '#fff'), [-0.55, -0.2, -0.3, 0.55, 0.2, 0.35], 0.035)), m, 0.02, 1.2, -0.03); g.add(b);
      const tails = new THREE.Group(); tails.position.set(0.5, 1.27, -0.12); for (const s of [0.5, 1.0]) { const t = mesh(G('ctail', () => sculpt((x, y, z, c) => c.add(box(x, y + 0.22, z, 0.07 + y * -0.08, 0.24, 0.025, 0.02), 0, '#fff'), [-0.16, -0.5, -0.06, 0.16, 0.06, 0.06], 0.028)), m); t.rotation.z = s; tails.add(t); } g.add(tails); g.userData.dangle = [tails];
      const wood = mat({ color: '#e8b56a', roughness: 0.6 }); const tp = stick(0.035, 1.5, wood); tp.position.set(0, 0.85, -0.3); tp.rotation.z = 0.75; g.add(tp); const ol = mesh(new THREE.SphereGeometry(0.13, 16, 12), mat({ color: '#6fae2a', roughness: 0.25, clearcoat: 1 }), 0.44, 1.32, -0.3); g.add(ol);
    },
  },
  val: {
    name: 'Val Volume', title: 'Floor manager. Has seen things.', color: '#3a3357', ink: '#fff', glove: '#ffffff', shoe: '#1d1830', limb: '#2b2645', host: true,
    face: { y: 1.32, eye: 0.17, gap: 0.185, my: 1.0, mw: 0.25 }, sh: 0.72, w: 0.4, top: 1.85, voice: 0.6,
    mat: () => mat({ vertexColors: true, roughness: 0.35, clearcoat: 0.6, rim: 0.8 }),
    body: (x, y, z, c) => {
      c.add(box(x, y - 0.88, z, 0.45, 0.9, 0.22, 0.16), 0, '#3d3560'); c.add(box(x, y - 1.2, z - 0.05, 0.38, 0.42, 0.2, 0.12), 0.02, '#5b4f8c');
    }, b: [-0.55, -0.1, -0.35, 0.55, 1.88, 0.42],
    gear: g => {
      for (const [k, a, b] of [['#ff3b4e', -0.2, 0.52], ['#ffcc22', 0, 0.52], ['#2fd07a', 0.2, 0.52], ['#3aa0ff', -0.2, 0.32], ['#ff7fd0', 0, 0.32], ['#ffffff', 0.2, 0.32]]) { const o = mesh(G('rbtn', () => new THREE.SphereGeometry(0.075, 18, 12).scale(1, 1, 0.7)), mat({ color: k, roughness: 0.15, clearcoat: 1, rim: 0.8 }), a, b - 0.05, 0.225); g.add(o); }
      const st = mat({ color: '#ffffff', roughness: 0.9, rim: 0.8 });
      const mu = mesh(G('mus', () => sculpt((x, y, z, c) => { const ax = Math.abs(x); c.add(cap(ax, y, z, 0.05, 0, 0, 0.2, -0.03, -0.01, 0.075, 0.05), 0, '#fff').add(cap(ax, y, z, 0.2, -0.03, -0.01, 0.31, 0.07, -0.03, 0.05, 0.015), 0.03, '#fff'); }, [-0.4, -0.14, -0.12, 0.4, 0.14, 0.12], 0.024)), st, 0, 1.13, 0.31); g.add(mu); g.userData.dangle = [mu];
      const bow = mesh(G('bow', () => sculpt((x, y, z, c) => { const ax = Math.abs(x); c.add(box(ax - 0.17, y, z, 0.13, 0.05 + ax * 0.45, 0.05, 0.04), 0, '#fff').add(sphere(x, y, z, 0.075), 0.02, '#fff'); }, [-0.36, -0.25, -0.12, 0.36, 0.25, 0.12], 0.028)), mat({ color: '#ff3b4e', roughness: 0.5, rim: 0.9 }), 0, 0.74, 0.28); g.add(bow);
      g.add(mesh(new THREE.SphereGeometry(0.09, 16, 12), glow('#ff3040', 2.4), 0, 1.8, 0));
    },
  },
};
export const CAST = ['ella', 'lefty', 'keith', 'queenie', 'argyle', 'bunn', 'doublea', 'crisp', 'tuppence'];
