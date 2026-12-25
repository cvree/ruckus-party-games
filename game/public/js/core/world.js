// RuckUs Industrial, sub-basement 4. A pit, a press plate, and a night shift with nothing better to do than watch.
import * as THREE from 'three';
import { sculpt, S, smooth, clamp, lerp } from './sdf.js';
import { mat, glow, shared, canvasTex } from './materials.js';
import { LITE } from './device.js';
import { bake } from './lite.js';
import { merge, at } from './geo.js';
import { G, put, text } from './set.js';
import { C as INK, POSES } from './grunge.js';
const L = (full, lite) => LITE ? lite : full;

const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), C = new THREE.Color(), SC = new THREE.Vector3();
const mesh = (g, m, cast = true, recv = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; return o; };
const RUST = '#8a4a26', STEEL = '#7d857c', DARK = '#33322c', CONC = '#7b776a', HAZ = '#e3a81b';
const vc = (o = {}) => ({ vertexColors: true, roughness: .8, metalness: .15, rim: .3, tx: 5, ...o });

export function cushionGeo(w, h, d, puff = 0.35, cell = 0.14, trim = '#ffffff', body = '#ffffff') {
  return sculpt((x, y, z, c) => {
    const k = Math.min(1, (1 - (x / w) ** 4) * (1 - (z / d) ** 4) * 1.4), hh = h * (0.45 + 0.55 * Math.sqrt(Math.max(k, 0)));
    c.add(S.box(x, y, z, w, hh + 0.02, d, Math.min(hh, 0.9 * puff + 0.1)) * 0.75, 0, body);
    const ax = Math.abs(x) - w + 0.5, az = Math.abs(z) - d + 0.5, l = Math.hypot(Math.max(ax, 0), Math.max(az, 0)) + Math.min(Math.max(ax, az), 0) - 0.5; c.add(Math.hypot(l + 0.06, y) - 0.13, 0.05, trim);
  }, [-w - 0.3, -h - 0.3, -d - 0.3, w + 0.3, h + 0.3, d + 0.3], cell);
}

/** A gear: teeth, spokes and a hub in one mesh, flat in the xy plane. */
export const gear = (R, n, d = .6, c = RUST) => merge([[new THREE.TorusGeometry(R * .84, R * .13, 4, n), c, at(0, 0, 0, 0, 0, 0, 1, 1, d / (R * .26))], ...Array.from({ length: n }, (_, i) => [G.box(R * .3, Math.PI * R / n * .95, d, .02), c, at(Math.cos(i / n * 6.2832) * R, Math.sin(i / n * 6.2832) * R, 0, 0, 0, i / n * 6.2832)]), ...[0, 1, 2].map(i => [G.box(R * 1.7, R * .16, d * .6, .02), DARK, at(0, 0, 0, 0, 0, i * 1.047)]), [G.cyl(R * .24, R * .24, d * 1.3, 8), STEEL, at(0, 0, 0, Math.PI / 2)]]);
/** Black and yellow stripes along a bar, for anything that would like to hurt you. */
export const hazard = (w, h, d, n = Math.round(w / h)) => merge(Array.from({ length: n }, (_, i) => [G.box(w / n, h, d, .01), i % 2 ? '#1c1a15' : HAZ, at((i - (n - 1) / 2) * w / n)]));
const barrel = (c = RUST) => merge([[G.cyl(.62, .62, 1.7, 9), c, at(0, .85, 0)], ...[.05, .6, 1.15, 1.65].map(y => [G.cyl(.67, .67, .1, 9), DARK, at(0, y, 0)]), [G.box(.7, .5, .06, .01), HAZ, at(0, .9, .6)]]);
const crate = () => merge([[G.box(1.7, 1.7, 1.7, .02), '#8a6a3e'], ...[-.75, .75].flatMap(a => [[G.box(1.84, .24, 1.84, .02), '#5f4526', at(0, a, 0)], [G.box(.24, 1.8, 1.84, .02), '#6b4f2c', at(a, 0, 0)]])]);

export class World {
  constructor(engine) {
    this.e = engine; const sc = this.g = new THREE.Group(); engine.scene.add(sc); sc.userData.world = 1; this.t = 0; this.hype = 0.25; this.hypeG = 0.25; this.moving = []; this.accidents = 0;
    this.sky(); this.hall(); this.stage(); this.stands(); this.machines(); this.sign(); this.lights(); this.dust(); if (LITE) this.settle();
  }
  settle() { // phone tier: scenery that never moves is baked into two meshes
    this.g.updateMatrixWorld(true); this.g.traverse(o => { if (o.isInstancedMesh) o.castShadow = false; });
    bake(this.stageG, [this.cap], true); bake(this.g, [this.stageG, this.floor, this.wall, this.signM, this.tally, this.skyM, ...this.shafts, ...this.moving.map(m => m.o), ...this.tubes]); this.skyM.renderOrder = 10;
  }
  sky() { // not a sky at all: the far end of a very long factory
    this.skyU = { a: { value: new THREE.Color('#0d100d') }, b: { value: new THREE.Color('#2f3a30') }, c: { value: new THREE.Color('#6e5a36') }, uTime: shared.uTime };
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU, vertexShader: 'varying vec3 p; void main(){p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p; uniform vec3 a,b,c; uniform float uTime; float h1(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);} float vn(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
        void main(){ float h=p.y/max(length(p.xz),.05), an=atan(p.x,-p.z); vec3 k=mix(c,b,smoothstep(-.02,.2,h)); k=mix(k,a,smoothstep(.22,.95,h));
        float smoke=vn(vec2(an*4.+uTime*.05,h*5.-uTime*.09))*.6+vn(vec2(an*9.-uTime*.04,h*11.-uTime*.16))*.4; k*=.55+.8*smoke;
        // rows of filthy windows, some lit, some broken
        vec2 g=vec2(an*15.,(h-.13)*17.), id=floor(g), f=fract(g); float bay=step(.16,fract(an*1.875+.5)); float in_=step(0.,id.y)*step(id.y,6.)*bay*step(.12,f.x)*step(f.x,.9)*step(.1,f.y)*step(f.y,.88); float r=h1(id+3.); float lit=step(.38,r)*(.35+.65*h1(id+9.)); k=mix(k,mix(vec3(.008),(b*1.5+c*1.1)*lit,step(.38,r)),in_);
        // girders and a roof truss
        float gd=1.-step(.16,fract(an*1.875+.5)); k*=1.-.72*gd*step(h,.62); float tr=step(abs(fract(an*7.5)-.5)*.16+.64,h)*step(h,.76); k*=1.-.6*tr; k*=1.-.7*step(abs(h-.635),.012);
        // something on fire a long way off
        k+=vec3(1.,.34,.06)*exp(-pow(abs(an+.55)*3.2,2.))*exp(-abs(h-.02)*9.)*(.55+.25*vn(vec2(uTime*3.,1.))); gl_FragColor=vec4(k,1.);}` });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 40, 24), m); sky.renderOrder = -10; this.skyM = sky; this.g.add(sky); this.e.scene.fog = new THREE.Fog('#2d2f27', 30, 120);
  }
  hall() {
    const floor = this.floor = mesh(new THREE.PlaneGeometry(150, 100, 12, 8).rotateX(-Math.PI / 2), mat({ color: CONC, roughness: .95, pat: 'velvet', p: [0, .7, 0, 0], rim: .1, tx: 3 }), false); floor.position.set(0, -2.4, -8); this.g.add(floor);
    const W = 130, H = 26, nx = 130, w = new THREE.PlaneGeometry(W, H, nx, 1), p = w.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, (i % (nx + 1)) % 2 ? .55 : 0); this.wall = mesh(w, mat({ color: '#6f6a56', roughness: .7, metalness: .3, pat: 'scuff', rim: .2, tx: 2.5 }), false); this.wall.position.set(0, H / 2 - 3, -36); this.g.add(this.wall);
    // the far wall: windows nobody has washed, pipes nobody has checked
    const lit = [], bar = [], pipe = []; for (const x of [-46, -31, 31, 46]) for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) { const on = (i * 7 + j * 5 + x + 50) % 4; (on ? lit : bar).push([G.box(2.1, 2.1, .1, .01), on ? on > 1 ? '#b9b878' : '#6f7a4e' : '#0e0f0c', at(x + (i - 1.5) * 2.4, 6 + j * 2.4, -35)]); }
    put(this.g, merge(lit), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.15, 1.15, 1.15) })).castShadow = false;
    for (const x of [-62, -38.5, -22, 22, 38.5, 62]) bar.push([G.box(1.4, 30, 1.6, .02), '#4a3a2a', at(x, 9, -34.6)], ...[0, 1, 2, 3, 4].map(i => [G.box(1.9, .3, 1.9, .02), '#5c3a22', at(x, i * 5 - 1, -34.6)])); put(this.g, merge(bar), vc()).castShadow = false;
    for (const [y, r, c] of [[18.5, .8, RUST], [16.6, .45, '#5f6b56'], [3, .6, '#6b6a5c'], [1.6, .35, RUST]]) { pipe.push([G.cyl(r, r, 124, 7), c, at(0, y, -33.4, 0, 0, Math.PI / 2)]); for (let x = -56; x <= 56; x += 14) pipe.push([G.cyl(r * 1.35, r * 1.35, .5, 7), DARK, at(x + y, y, -33.4, 0, 0, Math.PI / 2)]); }
    for (const [x, r, c] of [[-26, 1.1, RUST], [-17, .5, '#5f6b56'], [15.5, .7, '#6b6a5c'], [27.5, 1.3, RUST]]) { pipe.push([G.cyl(r, r, 30, 7), c, at(x, 11, -31.5)]); for (let y = 0; y < 26; y += 6) pipe.push([G.cyl(r * 1.3, r * 1.3, .5, 7), DARK, at(x, y, -31.5)]); } for (const [x, y] of [[-26, 5], [15.5, 7], [27.5, 9]]) pipe.push([G.torus(.9, .14), '#a8321f', at(x, y, -29.8)], [G.box(1.7, .14, .1, .01), '#a8321f', at(x, y, -29.8)]);
    put(this.g, merge(pipe), vc()).castShadow = false;
    // roof trusses and the crane rail
    const top = []; for (const z of [-30, -20, -10]) { top.push([G.box(120, .9, .8, .02), '#3f3a2e', at(0, 23, z)], [G.box(120, .5, .8, .02), '#3f3a2e', at(0, 26, z)]); for (let x = -56; x < 60; x += 4) top.push([G.box(.35, 4, .3, .01), '#4a3a2a', at(x, 24.5, z, 0, 0, x / 4 % 2 ? .7 : -.7)]); } put(this.g, merge(top), vc()).castShadow = false;
    // clutter
    const junk = [], add = (g, x, z, r = 0, s = 1, y = -2.4, rz = 0) => junk.push([g, null, at(x, y, z, 0, r, rz, s)]); const b1 = barrel(), b2 = barrel('#5c6b45'), b3 = barrel('#8a2f1e'), cr = crate();
    for (const [x, z, k, s] of [[-14.2, 5.5, 0, 1.3], [-16.2, 6.4, 1, 1.3], [-15.4, 3.6, 2, 1.3], [15.2, 6.6, 1, 1.3], [17.2, 5.4, 0, 1.3], [13.4, 10, 2, 1.3], [-12.6, 11, 1, 1.2]]) add([b1, b2, b3][k], x, z, x, s); add(b1, -11.6, 14, .4, 1.3, -1.6, 1.57); for (const [x, y, z, r, s] of [[-19, -1, 2.8, .3, 1.6], [-19.4, 1.7, 2.6, .6, 1.5], [-22, -1, 4.6, .1, 1.6], [19.6, -1, 2.4, -.2, 1.6], [22.4, -1, 3.8, .4, 1.6], [20.6, 1.7, 2.8, .1, 1.5], [15, -1.4, 10.5, .5, 1.1]]) add(cr, x, z, r, s, y);
    put(this.g, merge(junk.map(([g, , m]) => [g, '#ffffff', m])), vc()); const goo = put(this.g, G.disc(1.7, 9), glow('#7fae2e', .55), -11.2, -2.3, 12.1, -Math.PI / 2, 0, 0, [1.6, 1, 1]); goo.castShadow = false;
  }
  stage() { // a press plate over a drain. Do not ask about the drain
    const g = this.stageG = new THREE.Group(); this.g.add(g); const R = 9.2, N = 24; const cap = this.cap = mesh(new THREE.CircleGeometry(R - .3, N).rotateX(-Math.PI / 2), this.stageMat = mat({ color: '#85806c', c2: '#1a1814', c3: HAZ, roughness: .7, metalness: .25, pat: 'stage', p: [16, 7.4, 0, 0], rim: .2, tx: 9 }), false); g.add(cap);
    put(g, new THREE.CylinderGeometry(R - .28, R, .35, N, 1, true), { color: STEEL, metalness: .5, roughness: .6, tx: 4 }, 0, -.176, 0); put(g, new THREE.CylinderGeometry(R - .5, R - .9, 2.2, N, 1, true), { color: DARK, metalness: .3, tx: 3 }, 0, -1.4, 0);
    const rim = []; for (let i = 0; i < N; i++) { const a = (i + .5) / N * 6.2832, s = Math.sin(a), c = Math.cos(a); rim.push([G.box(2.42, .5, .25, .01), i % 2 ? '#1c1a15' : HAZ, at(s * (R - .02), -.45, c * (R - .02), 0, a)], [G.box(.5, 2, .5, .02), RUST, at(s * (R - .5), -1.5, c * (R - .5), 0, a)]); } put(g, merge(rim), vc({ tx: 6 }));
    const fl = new THREE.InstancedMesh(new THREE.BoxGeometry(.34, .2, .2), this.bulbM = new THREE.MeshBasicMaterial({ color: '#ff9a2a' }), 24); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.2832; E.set(0, a, 0); M4.compose(P.set(Math.sin(a) * (R + .16), -.9, Math.cos(a) * (R + .16)), Q.setFromEuler(E), SC.set(1, 1, 1)); fl.setMatrixAt(i, M4); } g.add(fl);
  }
  stands() { // steel gantries, packed with the night shift
    const inst = [], step = []; for (let row = 0; row < 5; row++) { const R = 14.6 + row * 2.1, y = -0.5 + row * 1.35, n = 9 + row; for (let i = 0; i < n; i++) { const a = Math.PI + (i - (n - 1) / 2) * 0.262 * (15 / R) * 1.25, w = R * 0.262 * (15 / R) * 1.25 * 1.02, s = Math.sin(a), c = Math.cos(a); step.push([G.box(w, .22, 1.7, .01), (i + row) % 3 ? '#6b665a' : '#7a4a2a', at(s * R, y + .55, c * R, 0, a + Math.PI)], [G.box(w, 1.1, .16, .01), '#3b382f', at(s * (R - .85), y - .1, c * (R - .85), 0, a + Math.PI)], [G.box(.16, 1.5 + y, .16, .01), '#4a3a2a', at(s * (R + .6), (y - 1.6) / 2, c * (R + .6), 0, a)]); if (row % 2 === 0) step.push([G.box(w, .1, .1, .01), HAZ, at(s * (R - .98), y + .36, c * (R - .98), 0, a + Math.PI)]); for (const d of [-0.27, 0.27]) inst.push([a + d / R * w, R - 0.4, y + 0.7, row]); } }
    put(this.g, merge(step), vc({ tx: 4 }));
    // the crowd
    const fold = sculpt((x, y, z, c) => { c.add(S.cap(x, y, z, 0, 0.3, 0, 0, 0.62, 0, 0.36, 0.33), 0, '#ffffff'); for (const s of [-1, 1]) { c.add(S.ell(x - s * 0.13, y - 0.68, z - 0.29, 0.1, 0.125, 0.07), 0.01, '#fffffe'); c.add(S.cap(x, y, z, s * 0.32, 0.45, 0, s * 0.52, 0.86, 0.06, 0.08, 0.1), 0.05, '#ffffff'); } c.add(S.ell(x, y - 0.9, z, 0.36, 0.26, 0.38), 0.01, '#f2b400').add(S.cyl(x, y - 0.87, z - 0.08, 0.5, 0.045), 0.01, '#f2b400'); }, [-0.72, -0.12, -0.5, 0.72, 1.1, 0.5], L(0.052, 0.086), true);
    // whites and mouths must not take the instance tint
    const cm = mat({ vertexColors: true, roughness: 0.8, rim: 0.8, mute: .5, tx: 12 }); const base = cm.onBeforeCompile; this.hypeU = { value: 0.3 }; this.seatU = { value: 0 }; this.seats = this.full = inst.length + 1; cm.onBeforeCompile = s => { base(s); s.uniforms.hype = this.hypeU; s.uniforms.seat = this.seatU; s.uniforms.uTime = shared.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ph,ix; uniform float hype,uTime,seat;').replace('vP=position;', `vP=position; float sk=clamp(seat-ix,0.,1.); sk=sk<1.?sk*(1.+.9*sin(sk*3.14)):1.; transformed*=sk; float k=abs(sin(uTime*(4.6+ph*1.8)+ph*40.)); float am=smoothstep(ph*.75,ph*.75+.25,hype); transformed.y*=1.+.12*(k-.5)*(.3+am); transformed.y+=k*am*.42; transformed.x+=sin(uTime*2.+ph*30.)*.06*position.y;`).replace('#include <color_vertex>', `#include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        float kp = color.r>.98&&color.b<.995&&color.b>.98?1.:(color.b<.25||color.r<.5?1.:0.); vColor.xyz = kp>.5 ? color : color*instanceColor.xyz;
      #endif`); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (vP.z > .15) { // pupils and mouths drawn per pixel, so they stay round
        float pw = fwidth(vP.x) * 1.5; vec2 q = vec2(abs(vP.x) - .14, vP.y - .62); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.62,.56,.36), 1. - smoothstep(.12 - pw, .12 + pw, length(q))); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012,.005,.02), 1. - smoothstep(.045 - pw, .045 + pw, length(q)));
        vec2 m = vec2(vP.x, (vP.y - .38) * 1.3); float mo = max(length(m) - .1, m.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.09,.004,.02), 1. - smoothstep(-pw, pw, mo)); }`); }; cm.customProgramCacheKey = () => 'crowd';
    const cr = new THREE.InstancedMesh(fold, cm, inst.length), ph = new Float32Array(inst.length), ix = Float32Array.from(inst, (_, i) => i); for (let i = ix.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [ix[i], ix[j]] = [ix[j], ix[i]]; } const pal = ['#8f9468', '#c98a3a', '#7d9098', '#b0543c', '#b3ad92', '#5f7262', '#c07a34', '#8a8078']; inst.forEach(([a, R, y], i) => { E.set(0, a + Math.PI + (rnd() - 0.5) * 0.3, 0); const s = 0.98 + rnd() * 0.42; M4.compose(P.set(Math.sin(a) * R, y - 0.12, Math.cos(a) * R), Q.setFromEuler(E), SC.set(s, s * (0.9 + rnd() * 0.25), s)); cr.setMatrixAt(i, M4); cr.setColorAt(i, C.set(pal[rnd() * 8 | 0])); ph[i] = rnd(); }); fold.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 1)); fold.setAttribute('ix', new THREE.InstancedBufferAttribute(ix, 1)); cr.frustumCulled = false; this.crowd = cr; this.g.add(cr);
  }
  /** Things that move, all of them a little too close to people. f(object, time) sets the pose, on twelves like everybody else. */
  run(o, f) { this.g.add(o); this.moving.push({ o, f }); return o; }
  machines() {
    const g = (R, n, x, y, z, v, c) => this.run(mesh(gear(R, n, .9, c), mat(vc({ metalness: .35, tx: 3 })), false), (o, t) => { o.rotation.z = t * v; }).position.set(x, y, z); g(6.4, 22, -13.6, 11.5, -32, .22); g(3.6, 13, -4.6, 15.6, -32.2, -.38, '#6b6a5c'); g(4.8, 17, 12.6, 14.6, -32, .3, '#6b6a5c'); g(3, 11, 19.6, 11, -31.8, -.47);
    // two presses either side of the pit
    for (const s of [-1, 1]) { const f = new THREE.Group(); f.position.set(s * 20.5, -2.4, -9); f.rotation.y = -s * .35; this.g.add(f); put(f, merge([...[-1, 1].flatMap(k => [[G.box(1.1, 15, 1.6, .02), RUST, at(k * 2.9, 7.5, 0)], [G.box(1.5, .5, 2, .02), DARK, at(k * 2.9, 5, 0)]]), [G.box(8, 2.4, 2.6, .02), '#6a5a3a', at(0, 14.6, 0)], [G.box(7, 2.2, 3, .02), '#55524a', at(0, 1.1, 0)], [G.cyl(1.1, 1.1, 3, 8), STEEL, at(0, 13, 0)]]), vc()); put(f, hazard(7, .5, 3.1, 10), vc(), 0, 2, 0); const h = this.run(new THREE.Group(), (o, t) => { const u = (t * .32 + (s > 0 ? .5 : 0)) % 1; o.position.y = f.position.y + (u < .12 ? lerp(9, 3.6, (u / .12) ** 2) : u < .3 ? 3.6 : lerp(3.6, 9, smooth(.3, .9, u))); }); h.position.copy(f.position); h.rotation.copy(f.rotation); put(h, merge([[G.box(4.6, 1.9, 2.4, .02), '#6d6f66'], [G.cyl(.7, .7, 7, 8), '#a5a898', at(0, 4, 0)], [G.box(4.7, .3, 2.5, .01), '#5e1510', at(0, -.95, 0)]]), vc({ metalness: .5 })); }
    // a belt over everybody's heads, carrying whatever is left
    put(this.g, merge([[G.box(120, .4, 2.6, .02), DARK, at(0, 9.6, -27.4)], [G.box(120, .5, .2, .01), RUST, at(0, 10, -26.1)], ...Array.from({ length: 13 }, (_, i) => [G.box(.5, 13, .5, .01), '#4a3a2a', at(-54 + i * 9, 3.2, -27.4)])]), vc()).castShadow = false;
    const kinds = [crate(), barrel('#5c6b45'), merge([[G.ball(.8, 7), '#a03a2c', at(0, 0, 0, 0, 0, 0, 1.4, .8, .8)], [G.cyl(.16, .16, 1.8, 6), '#cfc3a0', at(1.5, 0, 0, 0, 0, 1.57)], [G.ball(.28, 6), '#cfc3a0', at(2.4, .16, 0)], [G.ball(.28, 6), '#cfc3a0', at(2.4, -.16, 0)]])], bm = mat(vc()); for (let i = 0; i < 9; i++) { const o = mesh(kinds[[0, 2, 1][i % 3]], bm, false); o.position.set(0, i % 3 === 1 ? 10.6 : i % 3 ? 9.8 : 10.7, -27.4); o.rotation.y = i; this.run(o, (q, t) => { q.position.x = (i * 9 + t * 2.1) % 81 - 40.5; }); }
    // hooks
    for (const [x, z, l] of [[-9.5, -14, 9], [10.8, -15, 11], [-25, -6, 8], [25.5, -4, 10]]) { const o = new THREE.Group(); o.position.set(x, 23, z); put(o, merge([...Array.from({ length: Math.round(l / .5) }, (_, i) => [G.box(.16, .42, i % 2 ? .3 : .1, .01), '#8a8778', at(0, -i * .5, 0)]), [G.torus(.7, .16, 4.4), '#9a9686', at(0, -l - .7, 0, 0, 0, 2.5)]]), vc({ metalness: .5 })); this.run(o, (q, t) => { q.rotation.z = Math.sin(t * .9 + x) * .05; q.rotation.x = Math.sin(t * .7 + z) * .03; }); }
  }
  sign() {
    const t = this.signTex = canvasTex(512, 210, (g, w, h) => { g.fillStyle = '#4a4438'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { g.fillStyle = ['#7a3d1c55', '#2b2a2566', '#8f8a7433'][i % 3]; const x = i * 131 % w, y = i * 71 % h; g.fillRect(x, y, 6 + i % 26, 2 + i % 9); } for (let i = 0; i < 20; i++) { g.fillStyle = i % 2 ? '#e3a81b' : '#14110d'; g.beginPath(); const x = i * 28 - 20; g.moveTo(x, h); g.lineTo(x + 28, h); g.lineTo(x + 46, h - 22); g.lineTo(x + 18, h - 22); g.fill(); } g.strokeStyle = '#14110d'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); for (const [x, y] of [[20, 20], [w - 20, 20]]) { g.fillStyle = '#14110d'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } text(g, 'RuckUs', w / 2, 92, 128, '#d9cdae', { stroke: '#14110d', w: .1, max: 430 }); text(g, 'INDUSTRIAL', w / 2, 163, 30, '#e3a81b'); });
    const m = this.signM = new THREE.Mesh(new THREE.PlaneGeometry(17, 7), new THREE.MeshBasicMaterial({ map: t, color: new THREE.Color(.95, .95, .9) })); m.position.set(0, 15.4, -25.6); this.g.add(m);
    const cv = this.tallyC = document.createElement('canvas'); cv.width = 384; cv.height = 96; const tx = this.tallyT = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const b = this.tally = new THREE.Mesh(new THREE.PlaneGeometry(11, 2.75), new THREE.MeshBasicMaterial({ map: tx })); m.add(b); b.position.set(0, -4.9, .1); this.count(0);
  }
  /** The accident board. It only goes up. */
  count(n) { this.accidents = n; const g = this.tallyC.getContext('2d'); g.fillStyle = '#d9cdae'; g.fillRect(0, 0, 384, 96); g.fillStyle = '#7a3d1c44'; for (let i = 0; i < 40; i++) g.fillRect(i * 97 % 384, i * 31 % 96, 9, 3 + i % 6); g.fillStyle = '#14110d'; g.fillRect(286, 8, 90, 80); text(g, n ? 'ACCIDENTS TODAY' : 'DAYS WITHOUT ACCIDENT', 146, 50, 40, '#14110d', { max: 262 }); text(g, String(n), 331, 52, 62, n ? '#e0402a' : '#9fbf4a', { max: 80 }); this.tallyT.needsUpdate = true; }
  lights() { // strip lights. One of them is not well
    this.tubes = []; const box = []; for (const [x, z, r] of [[-11, -13, .1], [0, -17, 0], [11, -13, -.1], [-24, -20, .3], [24, -20, -.3]]) { box.push([G.box(6.6, .3, .9, .01), '#4d4a40', at(x, 17.3, z, 0, r)], [G.box(.08, 6, .08, .01), DARK, at(x - 2.6, 20.2, z)], [G.box(.08, 6, .08, .01), DARK, at(x + 2.6, 20.2, z)]); const m = put(this.g, G.box(6, .2, .3, .01), new THREE.MeshBasicMaterial({ color: '#fff' }), x, 17.05, z, 0, r); m.castShadow = false; this.tubes.push(m); } put(this.g, merge(box), vc()).castShadow = false;
    const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: 2, uniforms: { uTime: shared.uTime, k: this.shaftK = { value: 1 } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u; uniform float uTime,k; void main(){ float a=smoothstep(0.,.35,u.x)*smoothstep(1.,.65,u.x)*smoothstep(0.,.5,u.y)*(1.-u.y*.3); a*=.65+.35*sin(u.x*21.+uTime*.35); gl_FragColor=vec4(vec3(.8,.85,.55)*a*.085*k,1.);}' });
    for (const [x, z, r, w] of [[-13, -17, 0.42, 9], [-2, -20, 0.36, 12], [12, -18, 0.46, 8]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, 46), sm); o.position.set(x, 15, z); o.rotation.z = -r; o.renderOrder = 5; this.g.add(o); (this.shafts ||= []).push(o); }
  }
  dust() { /* ash, and the odd spark */ const n = 160, p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([(rnd() - 0.5) * 44, rnd() * 16, (rnd() - 0.5) * 34 - 2], i * 3); s[i] = rnd(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1)); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: shared.uTime }, vertexShader: 'attribute float s; uniform float uTime; varying float a,h; void main(){ vec3 q=position; q.y=mod(q.y+uTime*(.12+s*.5),16.); q.x+=sin(uTime*.3+s*50.)*1.2; vec4 v=modelViewMatrix*vec4(q,1.); gl_PointSize=max(1.,(10.+16.*s)/-v.z); a=.35+.35*sin(uTime*1.3+s*90.); h=step(.86,s); gl_Position=projectionMatrix*v; }', fragmentShader: 'varying float a,h; void main(){ gl_FragColor=vec4(mix(vec3(.5,.5,.4)*.5,vec3(2.,.7,.12),h)*a,1.); }' }); const o = new THREE.Points(g, m); o.frustumCulled = false; this.g.add(o); }
  /** Somewhere else in the building: everything but the far end of the hall goes away. */
  solo(on) { if (!!this.away === !!on) return; if (on) { this.away = this.g.children.filter(o => o !== this.skyM && o.visible); for (const o of this.away) o.visible = false; } else { for (const o of this.away) o.visible = true; this.away = null; } }
  setMood(n) { this.moodN = n; }
  update(dt) {
    this.t += dt; this.hype = lerp(this.hype, this.hypeG, 1 - Math.exp(-dt * 3)); this.hypeU.value = this.hype; const sv = this.seatU, sd = this.seats - sv.value; sv.value += Math.sign(sd) * Math.min(Math.abs(sd), dt * (sd < 0 ? 400 : 26 + Math.abs(sd) * 1.6));
    const L = { day: ['#0f1411', '#39463a', '#7d6d44', '#33372d', '#f0f0c2', 1], gold: ['#140d08', '#4a3420', '#b5642a', '#40301f', '#ffd9a0', 1], storm: ['#120807', '#3c1c16', '#a02a1a', '#33201b', '#ffb49a', .9], night: ['#090c0f', '#222f33', '#5d5f48', '#1f2729', '#cfe0d0', .85] }[this.moodN || 'day']; const k = 1 - Math.exp(-dt * 2.2); this.e.u.tint.value.lerp(C.set({ day: '#fbffe9', gold: '#ffe9c9', storm: '#ffd9c9', night: '#dcefe9' }[this.moodN || 'day']), k);
    this.skyU.a.value.lerp(C.set(L[0]), k); this.skyU.b.value.lerp(C.set(L[1]), k); this.skyU.c.value.lerp(C.set(L[2]), k); this.e.scene.fog.color.lerp(C.set(L[3]), k); this.e.sun.color.lerp(C.set(L[4]), k); this.e.sunK = lerp(this.e.sunK ?? 1, L[5], k); this.shaftK.value = this.e.dim > 0.5 ? 0.3 : 1;
    this.bulbM.color.set('#ff8a1e').multiplyScalar(1 + 1.1 * Math.sin(this.t * 5) ** 2 * this.hype); if (this.away) return;
    const t = Math.floor(this.t * POSES) / POSES; if (t !== this.pt) { this.pt = t; for (const m of this.moving) m.f(m.o, t); this.tubes.forEach((m, i) => m.material.color.set('#e9efc0').multiplyScalar(1.7 * (i === 2 ? .55 + .45 * Math.sin(t * 2.1) * Math.sin(t * .83) : this.e.fk ?? 1))); this.signM.rotation.z = Math.sin(t * .8) * .008; }
  }
}
