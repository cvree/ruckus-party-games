// The cast: eight things from around the house, and the remote control.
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
const blush = (g, color, x, y, z, turn = 0.35) => { for (const s of [-1, 1]) { const o = mesh(G('blush', () => new THREE.SphereGeometry(1, 12, 8).scale(0.1, 0.066, 0.022)), mat({ color, roughness: 0.8, mute: 0.05 }), s * x, y, z); o.rotation.y = s * turn; o.castShadow = false; g.add(o); } };
const stick = (r, h, m) => mesh(new THREE.CapsuleGeometry(r, h, 6, 14), m);

// ------------------------------------------------------------------ cast
// w: half width at shoulder, sh: shoulder height, top: hat height, face: eyes+mouth layout
export const HEROES = {
  // Ella Gance, inmate 0001: a spray bottle who cleaned 212 houses without being asked. Who she is: docs/16-ella.md
  ella: {
    name: 'Ella', title: 'Breaking, entering and vacuuming.', color: '#35d3e6', ink: '#06272c', glove: '#ffd42e', shoe: '#ff8fb8', limb: '#e9dfc8', stripes: ['#efe6d0', '#2c2b33'], leg: 0.52, foot: 0.92,
    face: { y: 1.1, eye: 0.17, gap: 0.185, my: 0.8, mw: 0.23, lids: '#1fa9bb', brow: '#a8401a', lip: '#d81e4c', lid: 0.06 }, sh: 0.55, w: 0.47, top: 2.1, voice: 1.12,
    mat: () => mat({ vertexColors: true, roughness: 0.3, clearcoat: 0.8, clearcoatRoughness: 0.15, pat: 'jail', p: [7.2, 0.1, 0.47, 0], c2: '#2c2b33', rim: 0.75 }),
    body: (x, y, z, c) => {
      const A = '#2fcfe4', Z = z * 1.08;
      c.add(cyl(x, y - 0.5, Z, 0.51, 0.5, 0.15), 0, A).add(ell(x, y - 0.98, Z, 0.5, 0.46, 0.5), 0.1, A).add(cyl(x, y - 1.46, z, 0.17, 0.15, 0.04), 0.1, A);
      c.paint(smooth(1.31, 1.325, y + 0.02 * Math.sin(x * 9)), '#c9f6f4'); // how much is left in her
      c.paint(smooth(0.48, 0.47, y), '#efe6d0');
    }, b: [-0.64, -0.08, -0.6, 0.64, 1.7, 0.6],
    gear: g => {
      const cream = '#fff6e6', hm = mat({ vertexColors: true, roughness: 0.45, clearcoat: 0.6, rim: 0.8 }), steel = mat({ color: '#c9d2d6', roughness: 0.35, metalness: 0.7 }), hair = new THREE.Group(); hair.position.set(0, 1.53, 0);
      blush(g, '#ff9dbb', 0.345, 0.885, 0.375, 0.7);
      // the trigger is her hairdo. The file came in a cake, and she had notes on the cake
      const top = new THREE.Group(); top.rotation.y = -0.32; hair.add(top);
      top.add(mesh(G('ellatop', () => sculpt((x, y, z, c) => {
        const O = '#f2693a', Y = '#ffa65c', a = Math.atan2(x, z);
        c.add(cyl(x, y - 0.06, z, 0.255 + 0.012 * Math.cos(a * 14), 0.095, 0.03), 0, cream).add(cyl(x, y - 0.2, z, 0.17, 0.08, 0.03), 0.03, O);
        c.add(cap(x, y, z, -0.24, 0.38, 0, 0.46, 0.45, 0, 0.19, 0.13), 0.05, O).add(ell(x + 0.2, y - 0.47, z, 0.27, 0.2, 0.2), 0.08, O).add(cap(x, y, z, -0.3, 0.56, 0, 0.26, 0.61, 0, 0.09, 0.05), 0.04, Y);
        c.add(cap(x, y, z, 0.52, 0.45, 0, 0.7, 0.45, 0, 0.09, 0.1), 0.02, cream).sub(sphere(x - 0.81, y - 0.45, z, 0.055), 0.02, '#2c2b33');
        c.add(cap(x, y, z, 0.3, 0.32, 0, 0.47, 0.17, 0, 0.065, 0.06), 0.03, '#ffd42e').add(cap(x, y, z, 0.47, 0.17, 0, 0.43, -0.1, 0, 0.06, 0.055), 0.03, '#ffd42e');
      }, [-0.6, -0.22, -0.34, 0.9, 0.78, 0.34], 0.042)), hm));
      const file = mesh(new THREE.BoxGeometry(0.075, 0.6, 0.03), steel, -0.27, 0.62, 0.05); file.rotation.set(0.1, 0.5, 0.6); hair.add(file); g.add(hair);
      const fm = mat({ color: cream, roughness: 0.75, rim: 0.7 });
      g.add(mesh(G('ellafrill', () => sculpt((x, y, z, c) => { for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; c.add(sphere(x - Math.sin(a) * 0.5, y, z - Math.cos(a) * 0.465, 0.092), 0.03, '#fff'); } }, [-0.64, -0.12, -0.6, 0.64, 0.12, 0.6], 0.045)), fm, 0, 0.03, 0));
      // pearls (soap) and her number, which she asked for
      g.add(mesh(G('ellapearls', () => sculpt((x, y, z, c) => { for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283; c.add(sphere(x - Math.sin(a) * 0.515, y + 0.05 * Math.cos(a), z - Math.cos(a) * 0.48, 0.068), 0, '#fff'); } }, [-0.62, -0.16, -0.6, 0.62, 0.16, 0.6], 0.035)), mat({ color: '#fffaf0', roughness: 0.4, rim: 1 }), 0, 0.51, 0));
      const plate = new THREE.Group(), ink = mat({ color: '#2c2b33', roughness: 0.7 }); plate.position.set(0, 0.27, 0.495); plate.add(mesh(new THREE.BoxGeometry(0.38, 0.17, 0.035), mat({ color: '#fff6e6', roughness: 0.6 }))); for (let i = 0; i < 3; i++) plate.add(mesh(G('ellanought', () => new THREE.TorusGeometry(0.032, 0.012, 5, 9).scale(0.85, 1.25, 1)), ink, -0.13 + i * 0.088, 0, 0.022)); plate.add(mesh(new THREE.BoxGeometry(0.026, 0.1, 0.015), ink, 0.13, 0, 0.022)); g.add(plate);
      const fr = mat({ color: '#e0224e', roughness: 0.4, rim: 0.9 }), ring = G('ellaring', () => new THREE.TorusGeometry(0.19, 0.022, 6, 18)), wing = G('ellawing', () => new THREE.ConeGeometry(0.05, 0.19, 5));
      for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.196, 1.1, 0.505); e.rotation.y = s * 0.3; e.add(mesh(ring, fr)); const w = mesh(wing, fr, s * 0.185, 0.125, 0); w.rotation.z = -s * 0.95; e.add(w); g.add(e); }
      // the guards' keys, as earrings
      const gold = mat({ color: '#ffc42e', roughness: 0.3, metalness: 0.7, rim: 0.8 }), kg = G('ellakey', () => { const t = [new THREE.TorusGeometry(0.055, 0.019, 5, 10).translate(0, -0.06, 0), new THREE.BoxGeometry(0.034, 0.18, 0.03).translate(0, -0.2, 0), new THREE.BoxGeometry(0.066, 0.03, 0.03).translate(0.036, -0.275, 0), new THREE.BoxGeometry(0.05, 0.028, 0.03).translate(0.03, -0.22, 0)]; return merge(t.map(q => [q, '#ffffff'])); }), ears = [-1, 1].map(s => { const e = new THREE.Group(); e.position.set(s * 0.53, 1.02, 0.1); e.add(mesh(kg, gold)); g.add(e); return e; });
      // the ball and chain is a handbag now
      const bag = new THREE.Group(), iron = mat({ color: '#3a3b44', roughness: 0.4, metalness: 0.5, rim: 1 }), am = mat({ vertexColors: true, roughness: 0.8, rim: 0.7 }); bag.position.set(-0.55, 0.4, 0.14); const link = G('ellalink', () => new THREE.TorusGeometry(0.043, 0.014, 5, 9).scale(0.8, 1.2, 1)); for (let i = 0; i < 3; i++) { const l = mesh(link, steel, -0.02 * i, -0.04 - i * 0.075, 0); l.rotation.y = i * 1.4; bag.add(l); }
      bag.add(mesh(G('ellaball', () => new THREE.SphereGeometry(0.19, 12, 9)), iron, -0.07, -0.4, 0), mesh(G('ellacosy', () => sculpt((x, y, z, c) => { c.add(Math.max(Math.abs(sphere(x, y, z, 0.21)) - 0.02, y + 0.02), 0, '#ff8fb8'); for (let i = 0; i < 8; i++) c.add(sphere(x - Math.sin(i * 0.785) * 0.21, y + 0.01, z - Math.cos(i * 0.785) * 0.21, 0.048), 0.02, cream); }, [-0.28, -0.26, -0.28, 0.28, 0.1, 0.28], 0.035)), am, -0.07, -0.4, 0)); g.add(bag);
      g.userData.dangle = [hair, ...ears, bag];
    },
    // she does not stand about, she receives people
    pose: {
      idle(P, c, t) { const b = Math.sin(t * 2.1 + c.seed); P.by = b * 0.015; P.sq = 1 + b * 0.014; P.lz = 0.07 + Math.sin(t * 0.9 + c.seed) * 0.035; P.tw = -0.12; P.hr = [0.6, 0.26, 0.2]; P.gr = 'fist'; P.hl = [-0.92, 0.66 + b * 0.04, 0.12]; P.fr = [0.27, 0, 0.12]; P.fpr = Math.max(0, Math.sin(t * 4)) * -0.25; },
      run(P, c, t) { const f = c.runPhase, s = clamp(c.speed / 6, 0.25, 1.2), a = Math.sin(f), b = Math.cos(f); P.by = Math.abs(a) * 0.13 * s; P.sq = 1.05; P.lx = 0.1 * s; P.lz = a * 0.13; P.tw = a * 0.2 * s; P.fl = [-0.14, Math.max(0, a) * 0.36 * s, b * 0.4 * s]; P.fr = [0.14, Math.max(0, -a) * 0.36 * s, -b * 0.4 * s]; P.fpl = -b * 0.6 * s; P.fpr = b * 0.6 * s; P.hl = [-0.88, 0.55 + a * 0.16, 0.12]; P.hr = [0.88, 0.55 - a * 0.16, 0.12]; },
      clap(P, c, t) { const k = Math.abs(Math.sin(t * 8 + c.seed)); P.hl = [-0.06 - k * 0.2, 0.4, 0.74]; P.hr = [0.06 + k * 0.2, 0.4, 0.74]; P.lz = 0.08; P.by = k * 0.03; },
      wave(P, c, t) { P.hr = [0.78, 1.35, 0.3]; P.hr[0] += Math.sin(t * 5) * 0.07; P.hrUp = true; P.hl = [-0.6, 0.26, 0.2]; P.gl = 'fist'; P.lz = -0.06 + Math.sin(t * 2.5) * 0.04; P.tw = Math.sin(t * 5) * 0.08; },
      // a kiss from the chef, then arms out for the applause
      cheer(P, c, t) { const k = (t * 0.75 + c.seed * 0) % 1; if (k < 0.42) { P.hr = [0.16, 0.6, 0.74]; P.gr = 'point'; P.hl = [-0.6, 0.26, 0.2]; P.gl = 'fist'; P.lx = 0.1; P.sq = 0.94; } else { const j = Math.abs(Math.sin((k - 0.42) * 10.8)); P.hr = [0.95, 1.4, 0.3]; P.hl = [-0.95, 1.4, 0.3]; P.lx = -0.18; P.by = j * 0.32; P.fl[1] = P.fr[1] = j * 0.28; P.fpl = P.fpr = j * 0.5; P.sq = 1.08; } },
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
  // Crumbs, a toaster. The toast comes up whenever something is wonderful or terrible (userData.pop, see hero.js)
  crumbs: {
    name: 'Crumbs', title: 'Runs hot. Cries crumbs.', color: '#4a8cff', ink: '#fff', glove: '#fff1d4', shoe: '#ff5a4a', limb: '#3563d0', leg: 0.42,
    face: { y: 0.77, eye: 0.215, gap: 0.235, my: 0.42, mw: 0.31, lids: '#3a72e6' }, sh: 0.5, w: 0.62, top: 1.6, voice: 1.4,
    mat: () => mat({ vertexColors: true, roughness: 0.22, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.1, rim: 0.8 }),
    body: (x, y, z, c) => {
      const B = '#4a8cff', W = '#fff0d2';
      c.add(box(x, y - 0.61, z, 0.68, 0.47, 0.4, 0.21), 0, B).add(box(x, y - 0.12, z, 0.62, 0.1, 0.37, 0.07), 0.02, W);
      c.paint(smooth(0.985, 0.995, y), W);
      for (const s of [-1, 1]) { c.sub(box(x - s * 0.285, y - 1.1, z, 0.235, 0.12, 0.09, 0.03), 0.02, '#2a2320'); }
    }, b: [-0.8, -0.06, -0.52, 0.8, 1.2, 0.52],
    gear: g => {
      blush(g, '#ff9dbb', 0.47, 0.5, 0.395, 0.05);
      const bm = mat({ vertexColors: true, roughness: 0.85, rim: 0.7 }), slice = bite => (x, y, z, c) => {
        const top = Math.min(Math.hypot(Math.abs(x) - 0.12, y - 0.4) - 0.125, box(x, y - 0.4, 0, 0.12, 0.125, 1, 0.01)), flat = Math.min(box(x, y - 0.18, 0, 0.2, 0.26, 1, 0.05), top), d = bite ? Math.max(flat, -Math.min(Math.hypot(x - 0.24, y - 0.47) - 0.1, Math.hypot(x - 0.13, y - 0.56) - 0.08)) : flat, w = Math.abs(z) - 0.05;
        c.add(Math.min(Math.max(d, w), 0) + Math.hypot(Math.max(d, 0), Math.max(w, 0)) - 0.022, 0, '#a9601f'); c.paint(smooth(-0.022, -0.036, flat), '#f6d08c');
        if (!bite) c.add(box(x + 0.02, y - 0.35, z - 0.07, 0.085, 0.065, 0.035, 0.02), 0.01, '#ffe04a').add(cap(x, y, z, 0.03, 0.3, 0.06, 0.03, 0.19, 0.06, 0.035, 0.03), 0.02, '#ffe04a');
      };
      const toast = [-1, 1].map(s => { const t = new THREE.Group(); t.position.set(s * 0.285, 0.93, 0); t.rotation.z = -s * 0.1; t.userData.pop = 0.3; t.add(mesh(G('toast' + s, () => sculpt(slice(s > 0), [-0.3, -0.12, -0.13, 0.3, 0.6, 0.15], 0.033)), bm)); g.add(t); return t; });
      const red = mat({ color: '#ff5a4a', roughness: 0.35, clearcoat: 0.8, rim: 0.9 }), dark = mat({ color: '#2a2320', roughness: 0.6 });
      g.add(mesh(new THREE.BoxGeometry(0.03, 0.42, 0.07), dark, 0.675, 0.72, 0.1), mesh(G('lever', () => new THREE.CapsuleGeometry(0.06, 0.12, 4, 9).rotateX(Math.PI / 2)), red, 0.75, 0.86, 0.1)); for (const s of [-1, 1]) g.add(mesh(G('knob', () => new THREE.SphereGeometry(0.052, 9, 7)), s < 0 ? red : glow('#ffb52e', 1.6), s * 0.45, 0.13, 0.36));
      // the lead is his tail, and he is not plugged in
      const tail = new THREE.Group(), curve = new THREE.CatmullRomCurve3([[0, 0, 0], [-0.3, -0.12, -0.16], [-0.62, 0.05, -0.14], [-0.6, 0.42, -0.08], [-0.78, 0.66, -0.04]].map(p => new THREE.Vector3(...p))); tail.position.set(-0.3, 0.3, -0.36);
      tail.add(mesh(G('lead', () => new THREE.TubeGeometry(curve, 16, 0.042, 6)), dark)); const plug = new THREE.Group(); plug.position.set(-0.78, 0.66, -0.04); plug.rotation.z = 0.5; plug.add(mesh(G('plug', () => sculpt((x, y, z, c) => c.add(box(x, y - 0.1, z, 0.115, 0.1, 0.08, 0.04), 0, '#fff'), [-0.18, -0.06, -0.14, 0.18, 0.26, 0.14], 0.035)), red)); for (const s of [-1, 1]) plug.add(mesh(G('prong', () => new THREE.BoxGeometry(0.032, 0.13, 0.045)), mat({ color: '#d5dbe0', roughness: 0.3, metalness: 0.7 }), s * 0.052, 0.25, 0)); tail.add(plug); g.add(tail);
      g.userData.dangle = [...toast, tail];
    },
  },
  // Bob, a rubber duck. The foam is styled. The towel is for the look, he does not dry
  bob: {
    name: 'Bob', title: 'Has seen you naked.', color: '#ffd21f', ink: '#3a2300', glove: '#ffffff', shoe: '#ff7a1a', limb: '#f0912a', leg: 0.36, foot: 1.12,
    face: { y: 1.24, eye: 0.2, gap: 0.215, my: 0.95, mw: 0.25, lids: '#eab30f', back: 0.09 }, sh: 0.5, w: 0.54, top: 1.95, voice: 1.5,
    mat: () => mat({ vertexColors: true, roughness: 0.25, clearcoat: 0.9, clearcoatRoughness: 0.15, rim: 0.8 }),
    body: (x, y, z, c) => {
      const Y = '#ffd021';
      c.add(ell(x, y - 0.4, z + 0.04, 0.62, 0.42, 0.6), 0, Y).add(cap(x, y, z, 0, 0.5, -0.45, 0, 0.88, -0.78, 0.22, 0.07), 0.14, Y).add(sphere(x, y - 1.13, z - 0.02, 0.53), 0.1, Y);
      c.add(ell(x, y - 0.93, z - 0.47, 0.37, 0.215, 0.26), 0.03, '#ff7f1c');
    }, b: [-0.74, -0.08, -0.95, 0.74, 1.75, 0.82],
    gear: g => {
      blush(g, '#ff9a78', 0.385, 1.02, 0.36, 0.75);
      const foam = new THREE.Group(); foam.position.set(0, 1.6, -0.04); foam.add(mesh(G('foam', () => sculpt((x, y, z, c) => {
        for (const [a, b, d, r] of [[0, 0, 0.12, 0.24], [-0.24, -0.03, 0.03, 0.19], [0.24, -0.02, 0.02, 0.2], [0, 0.02, -0.2, 0.24], [0.1, 0.2, 0.16, 0.2], [-0.13, 0.17, 0.05, 0.18], [0.2, 0.36, 0.17, 0.15], [0.33, 0.45, 0.14, 0.09]]) c.add(sphere(x - a, y - b, z - d, r), 0.035, '#fff');
      }, [-0.5, -0.3, -0.5, 0.5, 0.62, 0.46], 0.045)), mat({ color: '#ffffff', roughness: 0.6, rim: 1.1 })));
      const bub = mat({ color: '#bfeeff', roughness: 0.08, clearcoat: 1, rim: 1.4 }); for (const [x, y, z, r] of [[-0.36, 0.22, 0.1, 0.085], [-0.2, 0.42, 0.04, 0.055], [0.47, 0.17, 0.1, 0.06]]) { const o = mesh(G('bubble', () => new THREE.SphereGeometry(1, 10, 8)), bub, x, y, z); o.scale.setScalar(r); foam.add(o); } g.add(foam);
      const s = scarf('#ff5a4a', 0.66, 0.46); g.add(s); g.userData.dangle = [foam];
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
/** The eight again in other colors, for parties of more than eight. dye: every color near the first one becomes the second one, keeping its shading (see dye() in core/hero.js). */
const TWINS = {
  ella2: { name: 'Stella', title: 'Same bottle. Stronger stuff.', color: '#c4235c', glove: '#8ef0d0', shoe: '#ffd42e', stripes: ['#efe6d0', '#6d1030'], dye: [['#2fcfe4', '#c4235c'], ['#c9f6f4', '#f7b7c9'], ['#1fa9bb', '#a01a4a'], ['#f2693a', '#f2ecd8'], ['#ffa65c', '#ffffff'], ['#ff8fb8', '#8ef0d0']] },
  lefty2: { name: 'Righty', title: 'The other one. Was in the drier.', color: '#a6dc2a', glove: '#2a2f45', shoe: '#ff8a1f', limb: '#7fae1c', dye: [['#f2402c', '#a6dc2a'], ['#fff1d4', '#2f3650'], ['#ffbe1f', '#e04fc0'], ['#ffc233', '#ff5a4a']] },
  queenie2: { name: 'Noir', title: 'The other side of the board.', color: '#c3cde0', ink: '#14110d', glove: '#c3cde0', shoe: '#c3cde0', limb: '#4a4658', dye: [['#fff0d2', '#3b3648'], ['#e9d3a6', '#524c64'], ['#8a4dff', '#c3cde0'], ['#ffc42e', '#dfe6f2'], ['#ffc93c', '#dfe6f2']] },
  argyle2: { name: 'Paisley', title: 'Found behind the radiator.', color: '#a5632e', glove: '#ffe9b0', shoe: '#ffc22e', limb: '#82491f', dye: [['#12b56a', '#a5632e'], ['#ff6fa3', '#ffc22e'], ['#ff3d7f', '#5fd0e0'], ['#2a1b57', '#b3261a']] },
  doublea2: { name: 'Triple-A', title: 'Same size. Will not discuss it.', color: '#12a8a0', glove: '#ffb3d9', shoe: '#f0ead8', limb: '#8f97a8', dye: [['#ff8a1f', '#12a8a0'], ['#d96f10', '#0d837d'], ['#262a3d', '#e6e0d0'], ['#caff3d', '#ffb3d9'], ['#b6ff3a', '#ff7fd0']] },
  tuppence2: { name: 'Thruppence', title: 'Worth one more. Mentions it.', color: '#b79bff', glove: '#3a3350', shoe: '#b79bff', limb: '#8d93a3', dye: [['#ffb21f', '#aeb6c6'], ['#ffcf4d', '#d3dae6'], ['#e59a18', '#8f97a8'], ['#ff5fa8', '#b79bff'], ['#5a2bd6', '#b3261a']] },
  crumbs2: { name: 'Burnt', title: 'Setting six. Every time.', color: '#9ff0c8', ink: '#14110d', glove: '#ff8a7a', shoe: '#8a4a2a', limb: '#6fc79c', dye: [['#4a8cff', '#9ff0c8'], ['#3a72e6', '#6fc79c'], ['#f6d08c', '#4a3020'], ['#a9601f', '#1c1410'], ['#ff5a4a', '#8a4a2a']] },
  bob2: { name: 'Not Bob', title: 'Has also seen you naked.', color: '#f4f1e4', ink: '#14110d', glove: '#ff8fb8', shoe: '#2c3350', limb: '#4a5374', dye: [['#ffd021', '#f4f1e4'], ['#eab30f', '#cfc8b4'], ['#ff7f1c', '#2c3350'], ['#ff5a4a', '#4a8cff'], ['#ffffff', '#ffb3d0']] },
};
for (const id in TWINS) HEROES[id] = { ...HEROES[id.slice(0, -1)], ...TWINS[id], kin: id.slice(0, -1) };
export const CAST = ['ella', 'lefty', 'queenie', 'argyle', 'doublea', 'tuppence', 'crumbs', 'bob'];
