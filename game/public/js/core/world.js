// Down the back of the couch: a sporting nation built from lost things.
import * as THREE from 'three';
import { sculpt, S, smooth, clamp, lerp } from './sdf.js';
import { mat, glow, shared, canvasTex } from './materials.js';
import { LITE } from './device.js';
import { bake, gather, roundBox } from './lite.js';
const L = (full, lite) => LITE ? lite : full;

const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(4242);
const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), C = new THREE.Color(), SC = new THREE.Vector3();
const place = (o, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.setScalar(s); return o; };
const mesh = (g, m, cast = true, recv = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; return o; };

export function cushionGeo(w, h, d, puff = 0.35, cell = 0.14, trim = '#ffffff', body = '#ffffff') {
  return sculpt((x, y, z, c) => {
    const k = Math.min(1, (1 - (x / w) ** 4) * (1 - (z / d) ** 4) * 1.4), hh = h * (0.45 + 0.55 * Math.sqrt(Math.max(k, 0)));
    c.add(S.box(x, y, z, w, hh + 0.02, d, Math.min(hh, 0.9 * puff + 0.1)) * 0.75, 0, body);
    const ax = Math.abs(x) - w + 0.5, az = Math.abs(z) - d + 0.5, l = Math.hypot(Math.max(ax, 0), Math.max(az, 0)) + Math.min(Math.max(ax, az), 0) - 0.5; c.add(Math.hypot(l + 0.06, y) - 0.13, 0.05, trim);
  }, [-w - 0.3, -h - 0.3, -d - 0.3, w + 0.3, h + 0.3, d + 0.3], cell);
}

// phone tier: covers and spine as three soft-edged boxes in one geometry
function book() {
  const l = [[1, .12, 1.15, 0, .6, 0], [1, .12, 1.15, 0, -.6, 0], [1, .7, .12, 0, 0, 1.08]].map(([a, b, c, x, y, z]) => roundBox(a, b, c, .08).translate(x, y, z)), g = new THREE.BufferGeometry(), ix = []; let n = 0; for (const q of l) { for (const i of q.index.array) ix.push(i + n); n += q.attributes.position.count; }
  for (const k of ['position', 'normal']) g.setAttribute(k, new THREE.Float32BufferAttribute(l.flatMap(q => [...q.attributes[k].array]), 3)); g.setIndex(ix); return g;
}

export class World {
  constructor(engine) {
    this.e = engine; const sc = this.g = new THREE.Group(); engine.scene.add(sc); sc.userData.world = 1; this.t = 0; this.hype = 0.25; this.hypeG = 0.25; this.spinners = [];
    this.sky(); this.couch(); this.stage(); this.stands(); this.props(); this.lights(); this.dust(); if (LITE) this.settle();
  }
  settle() { // phone tier: scenery that never moves is baked into two meshes (the clouds stop drifting)
    this.g.updateMatrixWorld(true); this.g.traverse(o => { if (o.isInstancedMesh) o.castShadow = false; });
    const { emissive, color, ...soft } = this.hills[0].material.userData.o; this.g.add(gather(this.hills, soft));
    bake(this.stageG, [this.cap], true); bake(this.g, [this.stageG, this.floor, this.wall, this.signM, this.skyM, ...this.shafts]); this.clouds = []; this.skyM.renderOrder = 10;
  }
  sky() {
    this.skyU = { a: { value: new THREE.Color('#1f7cf2') }, b: { value: new THREE.Color('#7fd6ff') }, c: { value: new THREE.Color('#ffe2b8') }, uTime: shared.uTime };
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.skyU, vertexShader: 'varying vec3 p; void main(){p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 p; uniform vec3 a,b,c; uniform float uTime; void main(){ float h=p.y; vec3 k=mix(c,b,smoothstep(-.02,.2,h)); k=mix(k,a,smoothstep(.15,.75,h));
        vec3 s=normalize(vec3(-.38,.36,-.85)); float d=max(dot(normalize(p),s),0.); k+=vec3(1.,.8,.5)*(pow(d,6.)*.28+pow(d,60.)*.5); 
        float an=atan(p.x-s.x*.9,p.y-s.y*.9); k+=vec3(1.,.9,.7)*pow(d,3.)*.10*smoothstep(.3,1.,sin(an*14.+uTime*.12)); gl_FragColor=vec4(k,1.);}` });
    const sky = new THREE.Mesh(new THREE.SphereGeometry(180, 40, 24), m); sky.renderOrder = -10; this.skyM = sky; this.g.add(sky); this.e.scene.fog = new THREE.Fog('#9fd8ff', 34, 150);
    // clouds of cushion stuffing
    const cg = sculpt((x, y, z, c) => { for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.42 * Math.sqrt(i); c.add(S.sphere(x - Math.cos(a) * r * 1.6, y - 0.28 * Math.sin(i * 1.7) - 0.1, z - Math.sin(a) * r * 0.7, 0.75 - 0.05 * i + 0.12 * Math.sin(i * 4)), 0.12, '#ffffff'); } c.sub(y + 0.55, 0.3); }, [-3, -1, -2, 3, 1.6, 2], 0.14);
    const cm = mat({ color: '#ffffff', roughness: 1, rim: 0.7, emissive: '#bfe0ff', emissiveIntensity: 0.28, pat: 'velvet', p: [0, 2.4, 0, 0] }); this.clouds = [];
    for (const [x, y, z, s] of [[-46, 30, -62, 6], [-14, 40, -80, 8], [28, 34, -70, 7], [58, 25, -52, 6], [-70, 22, -34, 6], [6, 27, -66, 3.4], [74, 38, -80, 9], [-34, 46, -84, 5]]) { const o = place(mesh(cg, cm, false, false), x, y, z, 0, rnd() * 0.8 - 0.4, 0, s); this.g.add(o); this.clouds.push(o); }
  }
  couch() {
    // the seat we are all standing on
    const fl = new THREE.PlaneGeometry(190, 130, L(150, 80), L(100, 54)).rotateX(-Math.PI / 2), p = fl.attributes.position;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); const f = smooth(12, 34, r); p.setY(i, -1.6 + f * (Math.sin(x * 0.11 + z * 0.05) * 1.0 + Math.sin(z * 0.16 - x * 0.04) * 0.8 + Math.sin(x * 0.31 + Math.sin(z * 0.2) * 2) * 0.3) - smooth(11, 7, r) * 0.7); }
    fl.computeVertexNormals(); const floor = mesh(fl, mat({ color: '#7444e8', roughness: 0.95, sheen: 1, sheenColor: '#d9a8ff', sheenRoughness: 0.4, pat: 'velvet', p: [0, 0.9, 0, 0], rim: 0.35 }), false); floor.position.z = -10; this.g.add(floor); this.floor = floor;
    // the back of the couch: a chesterfield cliff
    const W = 130, H = 21, nx = L(260, 190), ny = L(46, 34), wall = new THREE.PlaneGeometry(W, H, nx, ny), wp = wall.attributes.position, col = new Float32Array(wp.count * 3), pts = []; const U = 6.4, Vv = 6.4, a = new THREE.Color('#0a6c86'), b = new THREE.Color('#19b7c4');
    const tuft = (x, y) => { const u = x / U, v = y / Vv, s = u + v, d = u - v; const fs = Math.abs(s - Math.round(s)), fd = Math.abs(d - Math.round(d)); const crease = Math.min(fs, fd); const node = Math.hypot(fs, fd); return Math.pow(clamp(crease * 2), 0.42) * 0.75 + Math.pow(clamp(node * 1.4), 0.5) * 0.45; };
    for (let i = 0; i < wp.count; i++) { const x = wp.getX(i), y = wp.getY(i) + H / 2, k = tuft(x, y), top = smooth(H - 4, H, y); const cur = (x / 60) ** 2 * 9; wp.setXYZ(i, x, y - 3, k * 2.1 - top * top * 5 + cur); C.copy(a).lerp(b, clamp(k * 0.95 - 0.05)); col.set([C.r, C.g, C.b], i * 3); }
    wall.setAttribute('color', new THREE.BufferAttribute(col, 3)); wall.computeVertexNormals(); const wm = mat({ vertexColors: true, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4, pat: 'scuff', rim: 0.5, side: 2 }); const wallM = mesh(wall, wm, false); wallM.position.z = -34; this.wall = wallM; this.g.add(wallM);
    const rp = []; for (let i = -8; i <= 8; i++) { const x = i * 8.5; rp.push(new THREE.Vector3(x, 17.2, -37 + (x / 60) ** 2 * 9)); }
    const roll = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp), L(60, 40), 2.9, L(24, 16)), mat({ color: '#19a7b8', roughness: 0.4, clearcoat: 0.4, pat: 'scuff' }), false); this.g.add(roll);
    const btn = new THREE.InstancedMesh(new THREE.SphereGeometry(0.5, L(16, 10), L(10, 6)).scale(1, 1, 0.5), mat({ color: '#ffc53d', metalness: 0.75, roughness: 0.25 }), 160); let n = 0; for (let j = 0; j < 11; j++) for (let i = -10; i <= 10; i++) { const x = (i + (j % 2) * 0.5) * U, y = j * Vv / 2; if (Math.abs(x) > 62 || y > H - 7 || n >= 160) continue; M4.makeTranslation(x, y - 3, -34 + (x / 60) ** 2 * 9 + 0.55); btn.setMatrixAt(n++, M4); } btn.count = n; this.g.add(btn);
    // arm rests
    const arm = mat({ color: '#0f8f9f', roughness: 0.42, clearcoat: 0.35, pat: 'scuff', rim: 0.6 });
    for (const s of [-1, 1]) { const o = mesh(new THREE.CapsuleGeometry(8, 70, L(12, 8), L(32, 24)).rotateX(Math.PI / 2), arm, false); o.position.set(s * 58, 5, 8); this.g.add(o); }
    // scatter cushions as mountains
    const cg = cushionGeo(4, 1.5, 4, 1, 0.24, '#fff0cf'); const cols = ['#ffb51f', '#ff5a4d', '#ff7fb6', '#2f8bff', '#ffb51f', '#36c98a'];
    [[-31, 5, -20, 1.15, 0.3, 0.5, 1.9], [30, 5.5, -21, 1.2, -0.35, -0.4, 2], [-41, 4, -4, 1.0, 0.9, 0.3, 1.7], [42, 4, -3, 1.0, -0.9, -0.2, 1.75], [-22, 3, -26, 1.3, 0.1, -0.2, 1.4], [21, 3.4, -27, 1.3, -0.1, 0.25, 1.5]].forEach(([x, y, z, rx, ry, rz, s], i) => { const m = mat({ color: cols[i], vertexColors: true, roughness: 0.9, pat: 'weave', p: [1.6, 1.4, 0, 0], bump: 0.05, sheen: 0.6, sheenColor: '#ffffff', rim: 0.6 }); const o = place(mesh(cg, m), x, y, z, rx, ry, rz, s); this.g.add(o); (this.hills ||= []).push(o); });
  }
  stage() {
    const g = this.stageG = new THREE.Group(); this.g.add(g); const R = 9.2, pts = []; const pr = [[0, 0], [R - 0.7, 0], [R - 0.25, -0.08], [R, -0.35], [R + 0.08, -0.7], [R - 0.05, -1.2], [R - 0.35, -1.7], [R - 0.6, -2.4]]; for (const q of pr) pts.push(new THREE.Vector2(...q));
    const top = new THREE.LatheGeometry(new THREE.SplineCurve(pts.slice(1)).getPoints(L(30, 14)), 96); const cap = new THREE.CircleGeometry(R - 0.69, 96).rotateX(-Math.PI / 2);
    this.stageMat = mat({ color: '#ffb629', c2: '#ff9d1c', c3: '#fff0cc', roughness: 0.8, pat: 'stage', p: [16, 7.55, 0, 0], bump: 0, sheen: 0.5, sheenColor: '#fff2c0', rim: 0.35 });
    g.add(this.cap = mesh(cap, this.stageMat, false), mesh(top, mat({ color: '#ff5a3c', roughness: 0.85, side: 2, pat: 'weave', p: [1.6, 2, 0, 0], bump: 0.03, rim: 0.7 })));
    const pipe = (y, r, c) => { const o = mesh(new THREE.TorusGeometry(r, 0.16, L(10, 7), L(120, 80)).rotateX(Math.PI / 2), mat({ color: c, roughness: 0.6, rim: 0.7 })); o.position.y = y; g.add(o); }; pipe(-0.16, R - 0.12, '#fff0cf'); pipe(-1.5, R - 0.1, '#ffc93c');
    const bn = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, L(16, 12), L(10, 8)), mat({ color: '#ffd04a', metalness: 0.75, roughness: 0.22, rim: 0.8 }), 28); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; E.set(0, a, 0); M4.compose(P.set(Math.sin(a) * (R + 0.02), -0.82, Math.cos(a) * (R + 0.02)), Q.setFromEuler(E), SC.set(1, 1, 0.55)); bn.setMatrixAt(i, M4); } bn.castShadow = true; g.add(bn);
    // footlights
    const fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, L(10, 7), L(8, 5)), this.bulbM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffe9a8').multiplyScalar(2.2) }), 56); for (let i = 0; i < 56; i++) { const a = i / 56 * 6.2832; M4.makeTranslation(Math.sin(a) * (R + 0.14), -1.12, Math.cos(a) * (R + 0.14)); fl.setMatrixAt(i, M4); } g.add(fl);
  }
  stands() { // two banks of seats built from books, packed with button folk
    const bk = ['#3b2f9e', '#4a37b8', '#2b4bb0', '#5a2f9f', '#3560c4', '#6a3bb8']; this.standSeats = []; const inst = [];
    const page = mat({ color: '#fff3d8', roughness: 0.9, pat: 'wood', p: [0, 2, 0, 0] });
    for (let row = 0; row < 5; row++) { const R = 14.6 + row * 2.1, y = -0.5 + row * 1.35, n = 9 + row; for (let i = 0; i < n; i++) { const a = Math.PI + (i - (n - 1) / 2) * 0.262 * (15 / R) * 1.25; const w = R * 0.262 * (15 / R) * 1.25 * 0.96; const m = mat({ color: bk[(i * 5 + row * 2) % 6], roughness: 0.55, clearcoat: 0.3, rim: 0.6 }); const bg = new THREE.Group(); const sh = this._bk || (this._bk = LITE ? book() : sculpt((x, y, z, c) => { c.add(S.box(x, y - 0.6, z, 1, 0.12, 1.15, 0.08), 0, '#fff').add(S.box(x, y + 0.6, z, 1, 0.12, 1.15, 0.08), 0, '#fff').add(S.box(x, y, z - 1.08, 1, 0.7, 0.12, 0.1), 0.04, '#fff'); }, [-1.1, -0.85, -1.3, 1.1, 0.85, 1.35], 0.1)); const pg = this._pg || (this._pg = new THREE.BoxGeometry(1.88, 1.05, 2.1));
      const o = mesh(sh, m), q = mesh(pg, page, false); bg.add(o, q); bg.scale.set(w / 2, 1, 1); bg.position.set(Math.sin(a) * R, y, Math.cos(a) * R); bg.rotation.y = a + Math.PI; this.g.add(bg); for (const d of [-0.27, 0.27]) for (const zz of [-0.05]) inst.push([a + d / R * w, R - 0.35 + zz, y + 0.7, row]); } }
    // the crowd
    const fold = sculpt((x, y, z, c) => { c.add(S.cap(x, y, z, 0, 0.3, 0, 0, 0.62, 0, 0.36, 0.33), 0, '#ffffff'); for (const s of [-1, 1]) { c.add(S.ell(x - s * 0.13, y - 0.68, z - 0.29, 0.1, 0.125, 0.07), 0.01, '#fffffe'); c.add(S.cap(x, y, z, s * 0.32, 0.45, 0, s * 0.52, 0.86, 0.06, 0.08, 0.1), 0.05, '#ffffff'); } }, [-0.72, -0.12, -0.5, 0.72, 1.1, 0.5], L(0.052, 0.086), true);
    // whites and mouths must not take the instance tint
    const cm = mat({ vertexColors: true, roughness: 0.65, rim: 0.8 }); const base = cm.onBeforeCompile; this.hypeU = { value: 0.3 }; this.seatU = { value: 0 }; this.seats = this.full = inst.length + 1; cm.onBeforeCompile = s => { base(s); s.uniforms.hype = this.hypeU; s.uniforms.seat = this.seatU; s.uniforms.uTime = shared.uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ph,ix; uniform float hype,uTime,seat;').replace('vP=position;', `vP=position; float sk=clamp(seat-ix,0.,1.); sk=sk<1.?sk*(1.+.9*sin(sk*3.14)):1.; transformed*=sk; float k=abs(sin(uTime*(4.6+ph*1.8)+ph*40.)); float am=smoothstep(ph*.75,ph*.75+.25,hype); transformed.y*=1.+.12*(k-.5)*(.3+am); transformed.y+=k*am*.42; transformed.x+=sin(uTime*2.+ph*30.)*.06*position.y;`).replace('#include <color_vertex>', `#include <color_vertex>
      #ifdef USE_INSTANCING_COLOR
        float kp = color.r>.98&&color.b<.995&&color.b>.98?1.:(color.r<.5?1.:0.); vColor.xyz = kp>.5 ? color : color*instanceColor.xyz;
      #endif`); s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      if (vP.z > .15) { // pupils and mouths drawn per pixel, so they stay round
        float pw = fwidth(vP.x) * 1.5; vec2 q = vec2(abs(vP.x) - .12, vP.y - .69); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.012,.005,.02), 1. - smoothstep(.055 - pw, .055 + pw, length(q)));
        vec2 m = vec2(vP.x, (vP.y - .47) * 1.3); float mo = max(length(m) - .1, m.y); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.09,.004,.02), 1. - smoothstep(-pw, pw, mo)); }`); }; cm.customProgramCacheKey = () => 'crowd';
    const cr = new THREE.InstancedMesh(fold, cm, inst.length), ph = new Float32Array(inst.length), ix = Float32Array.from(inst, (_, i) => i); for (let i = ix.length - 1; i > 0; i--) { const j = rnd() * (i + 1) | 0; [ix[i], ix[j]] = [ix[j], ix[i]]; } const pal = ['#ff6a5c', '#ffcf3f', '#57c7ff', '#b78bff', '#5fe0a0', '#ff97c6', '#ff9d3a', '#f7f0ff']; inst.forEach(([a, R, y], i) => { E.set(0, a + Math.PI + (rnd() - 0.5) * 0.3, 0); const s = 0.98 + rnd() * 0.42; M4.compose(P.set(Math.sin(a) * R, y - 0.12, Math.cos(a) * R), Q.setFromEuler(E), SC.set(s, s * (0.9 + rnd() * 0.25), s)); cr.setMatrixAt(i, M4); cr.setColorAt(i, C.set(pal[rnd() * 8 | 0])); ph[i] = rnd(); }); fold.setAttribute('ph', new THREE.InstancedBufferAttribute(ph, 1)); fold.setAttribute('ix', new THREE.InstancedBufferAttribute(ix, 1)); cr.frustumCulled = false; this.crowd = cr; this.g.add(cr);
  }
  props() {
    const g = this.g; const std = (c, o = {}) => mat({ color: c, roughness: 0.5, clearcoat: 0.3, rim: 0.65, ...o });
    const pencil = (c, len) => { const G = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(1, 1, len, 6), std(c, { flatShading: true })); b.position.y = len / 2; const w = mesh(new THREE.CylinderGeometry(0.34, 1, 2.2, 18), std('#ffdca8', { pat: 'wood', p: [0, 1, 0, 0] })); w.position.y = len + 1.1; const t = mesh(new THREE.ConeGeometry(0.34, 0.8, 18), std('#33264d')); t.position.y = len + 2.6; const f = mesh(new THREE.CylinderGeometry(1.06, 1.06, 1.1, 18), std('#d9dff0', { metalness: 0.7, roughness: 0.3 })); f.position.y = 0.6; G.add(b, w, t, f); return G; };
    g.add(place(pencil('#ffc22e', 17), -19.5, -2, -11, 0.05, 0.2, 0.06), place(pencil('#ff5a4d', 14.5), 20.2, -2, -11, 0.03, 0.4, -0.07), place(pencil('#2f8bff', 11), 24.5, -2, -7, 0, 0.1, -0.16), place(pencil('#22c18b', 11.5), -24.6, -2, -7, 0, 0.7, 0.13));
    // dice
    const dg = sculpt((x, y, z, c) => { c.add(S.box(x, y, z, 1, 1, 1, 0.24), 0, '#ffffff'); const pip = (a, b, d) => c.sub(S.sphere(a, b, d, 0.23), 0.03, '#2a1450'); for (const [u, v] of [[0, 0], [-.5, -.5], [.5, .5], [-.5, .5], [.5, -.5]]) { pip(x - u, y - v, z - 1.1); } for (const [u, v] of [[-.45, -.45], [0, 0], [.45, .45]]) pip(x - 1.1, y - u, z - v); for (const [u, v] of [[-.45, -.45], [.45, .45]]) { pip(x - u, y - 1.1, z - v); pip(x + 1.1, y - u, z - v); } }, [-1.1, -1.1, -1.1, 1.1, 1.1, 1.1], 0.08); const dm = std('#ff4d6a', { vertexColors: true, clearcoat: 0.9, roughness: 0.18 }), dm2 = std('#ffffff', { vertexColors: true, clearcoat: 0.9, roughness: 0.18 });
    g.add(place(mesh(dg, dm2), -15.8, 0.1, 3.2, 0, 0.6, 0, 1.9), place(mesh(dg, dm), -18.6, -0.3, 6.6, 0, -0.3, 0, 1.35));
    // spool of thread
    const sp = new THREE.Group(), sw = std('#ffd59a', { pat: 'wood', p: [0, 1, 0, 0] }); for (const y of [0.35, 4.4]) { const o = mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.55, 36), sw); o.position.y = y; sp.add(o); } const th = new THREE.Group(); for (let i = 0; i < 13; i++) { const o = mesh(new THREE.TorusGeometry(1.62, 0.17, L(8, 6), L(40, 28)).rotateX(Math.PI / 2), std('#ff5fa8', { roughness: 0.8 })); o.position.y = 0.8 + i * 0.27; th.add(o); } sp.add(th); g.add(place(sp, 16.4, -2.1, 2.6, 0, 0, 0.04, 1.05));
    // popcorn boulders
    const pc = sculpt((x, y, z, c) => { for (let i = 0; i < 8; i++) { const a = i * 2.4, b = Math.sin(i * 1.3); c.add(S.sphere(x - Math.cos(a) * 0.55 * Math.cos(b), y - b * 0.5, z - Math.sin(a) * 0.55 * Math.cos(b), 0.48 + 0.1 * Math.sin(i * 3)), 0.07, i % 4 === 3 ? '#ffce5a' : '#fff4d6'); } }, [-1.2, -1.2, -1.2, 1.2, 1.2, 1.2], L(0.09, 0.11)), pm = std('#ffffff', { vertexColors: true, roughness: 0.75, rim: 0.7, clearcoat: 0 }); const pi = new THREE.InstancedMesh(pc, pm, 20); for (let i = 0; i < 20; i++) { const s = i % 2 ? 1 : -1, x = s * (13.6 + rnd() * 15), z = 7 + rnd() * 9 - Math.abs(x) * 0.3; E.set(rnd() * 6, rnd() * 6, rnd() * 6); M4.compose(P.set(x, -1.2 + rnd() * 0.4, z), Q.setFromEuler(E), SC.setScalar(0.7 + rnd() * 0.9)); pi.setMatrixAt(i, M4); } pi.castShadow = pi.receiveShadow = true; g.add(pi);
    // coins, buttons
    const coin = mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.32, 40), std('#ffbe30', { metalness: 0.85, roughness: 0.22 })); for (let i = 0; i < 6; i++) g.add(place(coin.clone(), -13.4 + Math.sin(i * 9) * 0.25, -2 + i * 0.34, 9 + Math.cos(i * 7) * 0.2, 0, i, 0)); g.add(place(coin.clone(), -12, -1.2, 11.3, 1.1, 0.4, 0.3));
    const bt = sculpt((x, y, z, c) => { c.add(S.cyl(x, y, z, 1.4, 0.22, 0.14), 0, '#fff').sub(S.cyl(x, y - 0.2, z, 1.0, 0.12, 0.08), 0.08); for (const [a, b] of [[.3, .3], [-.3, .3], [.3, -.3], [-.3, -.3]]) c.sub(S.cyl(x - a, y, z - b, 0.15, 0.6), 0.04); }, [-1.6, -0.35, -1.6, 1.6, 0.35, 1.6], 0.09); [['#22c18b', 13.6, -1.5, 8.4, 0.5, 1.25], ['#ff6fa3', 16.2, -1.4, 9.4, -0.45, 1.1], ['#2f8bff', -10.8, -1.9, 13.5, 0.1, 0.9], ['#ff9d1c', 11.4, -1.8, 13, 0.2, 0.95]].forEach(([c, x, y, z, r, s]) => g.add(place(mesh(bt, std(c, { clearcoat: 0.9, roughness: 0.2 })), x, y, z, r, 0.4, r * 0.6, s)));
    // crayons leaning on the wall
    const cy = (c, x, z, h, rz) => { const G = new THREE.Group(); const b = mesh(new THREE.CylinderGeometry(1.1, 1.1, h, 28), std(c, { roughness: 0.7, clearcoat: 0 })), t = mesh(new THREE.CylinderGeometry(0.45, 0.95, 1.8, 28), std(c, { roughness: 0.6 })); const k = mesh(new THREE.CylinderGeometry(1.13, 1.13, h * 0.72, 28), std('#fff1d2', { roughness: 0.8 })); b.position.y = h / 2; k.position.y = h * 0.42; t.position.y = h + 0.9; G.add(b, k, t); g.add(place(G, x, -2.4, z, -0.16, 0, rz)); }; cy('#ff7fb6', -15.5, -26, 17, 0.05); cy('#ffb51f', 16.2, -26, 16, -0.06); cy('#ff7a1a', 35, -18, 14, -0.22); cy('#ff5a4d', -36, -17, 14, 0.2);
    // Big sign: RuckUs
    this.sign();
  }
  sign() {
    const t = canvasTex(1024, 420, (g, w, h) => { g.clearRect(0, 0, w, h); g.textBaseline = 'alphabetic'; const word = (s, x, y, size, rot, fill) => { g.save(); g.translate(x, y); g.rotate(rot); g.font = `${size}px Bowl`; g.lineJoin = 'round'; g.strokeStyle = '#2a0f63'; g.lineWidth = 58; g.strokeText(s, 0, 10); g.strokeStyle = '#ffffff'; g.lineWidth = 24; g.strokeText(s, 0, 0); g.fillStyle = fill; g.fillText(s, 0, 0); g.restore(); }; word('Ruck', 48, 300, 250, -0.03, '#ff4a35'); word('Us', 690, 268, 250, -0.13, '#ffb61f'); }); this.signTex = t;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(19, 7.8), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.set(0, 14.6, -27); this.g.add(m); this.signM = m;
  }
  lights() { // fairy lights and bunting between the pencils
    const A = [new THREE.Vector3(-20.4, 17.5, -11), new THREE.Vector3(20.9, 15.6, -11)]; const curve = (a, b, sag) => new THREE.QuadraticBezierCurve3(a, a.clone().lerp(b, 0.5).add(new THREE.Vector3(0, -sag, 0)), b); this.strings = [];
    const mk = (a, b, sag, n, flags) => { const c = curve(a, b, sag); const w = mesh(new THREE.TubeGeometry(c, 50, 0.05, 5), new THREE.MeshBasicMaterial({ color: '#3a1d6e' }), false, false); this.g.add(w); if (!flags) { const pal = ['#ffd45a', '#ff7a5c', '#6fe3ff', '#ff9ad0', '#b6ff6a'], b = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 12, 10), new THREE.MeshBasicMaterial(), n); for (let i = 0; i < n; i++) { const p = c.getPoint((i + 0.5) / n); M4.makeTranslation(p.x, p.y - 0.25, p.z); b.setMatrixAt(i, M4); b.setColorAt(i, C.set(pal[i % 5]).multiplyScalar(2)); } this.g.add(b); this.strings.push(b); } else { const tri = new THREE.Shape([new THREE.Vector2(-0.62, 0), new THREE.Vector2(0.62, 0), new THREE.Vector2(0, -1.5)]), fg = new THREE.ShapeGeometry(tri); const pal = ['#ff5a4d', '#ffc53d', '#2f8bff', '#ffffff', '#22c18b', '#ff7fb6']; const f = new THREE.InstancedMesh(fg, mat({ color: '#ffffff', side: 2, roughness: 0.8 }), n); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, p = c.getPoint(t), d = c.getTangent(t); E.set(0.1, -Math.atan2(d.z, d.x), Math.atan2(d.y, Math.hypot(d.x, d.z))); M4.compose(p, Q.setFromEuler(E), SC.setScalar(1)); f.setMatrixAt(i, M4); f.setColorAt(i, C.set(pal[i % 6])); } f.castShadow = true; this.g.add(f); } };
    mk(A[0], A[1], 5.5, 34); mk(A[0], new THREE.Vector3(-25.6, 10.5, -7), 2, 7, true); mk(A[1], new THREE.Vector3(26, 10, -7), 2, 7, true); mk(new THREE.Vector3(-26, 11, -7), new THREE.Vector3(-15.8, 2.2, 3.2), 2.5, 13, true); mk(new THREE.Vector3(26.3, 10.5, -7), new THREE.Vector3(16.4, 3.2, 2.6), 2.5, 13, true);
    // light shafts from the gap above
    const sm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: 2, uniforms: { uTime: shared.uTime, k: this.shaftK = { value: 1 } }, vertexShader: 'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u; uniform float uTime,k; void main(){ float a=smoothstep(0.,.35,u.x)*smoothstep(1.,.65,u.x)*smoothstep(0.,.5,u.y)*(1.-u.y*.3); a*=.65+.35*sin(u.x*21.+uTime*.35); gl_FragColor=vec4(vec3(1.,.88,.62)*a*.115*k,1.);}' });
    for (const [x, z, r, w] of [[-13, -17, 0.42, 9], [-2, -20, 0.36, 12], [12, -18, 0.46, 8]]) { const o = new THREE.Mesh(new THREE.PlaneGeometry(w, 46), sm); o.position.set(x, 15, z); o.rotation.z = -r; o.renderOrder = 5; this.g.add(o); (this.shafts ||= []).push(o); }
  }
  dust() { const n = 160, p = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { p.set([(rnd() - 0.5) * 44, rnd() * 16, (rnd() - 0.5) * 34 - 2], i * 3); s[i] = rnd(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('s', new THREE.BufferAttribute(s, 1)); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uTime: shared.uTime }, vertexShader: 'attribute float s; uniform float uTime; varying float a; void main(){ vec3 q=position; q.y=mod(q.y+uTime*(.12+s*.2),16.); q.x+=sin(uTime*.3+s*50.)*1.2; vec4 v=modelViewMatrix*vec4(q,1.); gl_PointSize=(50.+90.*s)/-v.z; a=.35+.35*sin(uTime*1.3+s*90.); gl_Position=projectionMatrix*v; }', fragmentShader: 'varying float a; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(1.,.9,.7)*a*smoothstep(.5,.1,d)*.55,1.); }' }); const o = new THREE.Points(g, m); o.frustumCulled = false; this.g.add(o); }
  /** Somewhere else entirely: everything but the sky goes away. */
  solo(on) { if (!!this.away === !!on) return; if (on) { this.away = this.g.children.filter(o => o !== this.skyM && o.visible); for (const o of this.away) o.visible = false; } else { for (const o of this.away) o.visible = true; this.away = null; } }
  setMood(n) { this.moodN = n; }
  update(dt) {
    this.t += dt; this.hype = lerp(this.hype, this.hypeG, 1 - Math.exp(-dt * 3)); this.hypeU.value = this.hype; const sv = this.seatU, sd = this.seats - sv.value; sv.value += Math.sign(sd) * Math.min(Math.abs(sd), dt * (sd < 0 ? 400 : 26 + Math.abs(sd) * 1.6)); for (let i = 0; i < this.clouds.length; i++) this.clouds[i].position.x += Math.sin(this.t * 0.05 + i) * dt * 0.4;
    const L = { day: ['#1f7cf2', '#7fd6ff', '#ffe2b8', '#9fd8ff', '#fff0cf', 1], gold: ['#5a45e0', '#ff8f7a', '#ffd98a', '#ffb39a', '#ffd9a0', 1], storm: ['#1a0f52', '#5b2fb8', '#ff5f8f', '#6b3fc0', '#c9b0ff', 0.8], night: ['#140a45', '#3a2394', '#9a4fd0', '#3a2394', '#ffe0b0', 0.8] }[this.moodN || 'day']; const k = 1 - Math.exp(-dt * 2.2); this.e.u.tint.value.lerp(C.set({ day: '#ffffff', gold: '#ffe9d2', storm: '#d8ccff', night: '#cfc4ff' }[this.moodN || 'day']), k);
    this.skyU.a.value.lerp(C.set(L[0]), k); this.skyU.b.value.lerp(C.set(L[1]), k); this.skyU.c.value.lerp(C.set(L[2]), k); this.e.scene.fog.color.lerp(C.set(L[3]), k); this.e.sun.color.lerp(C.set(L[4]), k); this.e.sunK = lerp(this.e.sunK ?? 1, L[5], k); this.shaftK.value = this.e.dim > 0.5 ? 0.3 : 1;
    this.bulbM.color.set('#ffe9a8').multiplyScalar(1.6 + 0.9 * Math.sin(this.t * 5) ** 2 * this.hype); if (this.signM) { this.signM.position.y = 14.6 + Math.sin(this.t * 1.1) * 0.25; this.signM.rotation.z = Math.sin(this.t * 0.8) * 0.012; }
  }
}
