// The phone tier. When an iPhone draws the game (and AirPlays it to the TV) the
// same scene goes through here: one draw per hero, scenery baked together,
// repeated props instanced, a small bloom and a picture that adapts quickly.
// Nothing in this file runs on a laptop.
import * as THREE from 'three';
import { FullScreenQuad } from '../../vendor/post/Pass.js';
import { mat, lite, uber } from './materials.js';
import { clamp, lerp } from './sdf.js';

const Mt = new THREE.Matrix4(), Mu = new THREE.Matrix4(), N3 = new THREE.Matrix3(), V = new THREE.Vector3(), W = new THREE.Vector3(), C = new THREE.Color();
const DUMMY = new THREE.MeshBasicMaterial(), hush = o => { o.material = DUMMY; o.layers.disableAll(); };

// ---------------------------------------------------------------- baking
class Clump { // grows one big geometry; per-vertex aM = roughness, metalness, rim, glow; aP = part, kind
  constructor() { this.p = []; this.n = []; this.c = []; this.m = []; this.k = []; this.i = []; }
  get count() { return this.p.length / 3; }
  add(geo, M, look, part = 0, kind = 0, idx = this.i) {
    const { position: p, normal: n, color: c } = geo.attributes, base = this.count, flip = M && M.determinant() < 0; if (M) N3.getNormalMatrix(M);
    for (let i = 0; i < p.count; i++) {
      V.fromBufferAttribute(p, i); W.fromBufferAttribute(n, i); if (M) { V.applyMatrix4(M); W.applyMatrix3(N3).normalize(); } this.p.push(V.x, V.y, V.z); this.n.push(W.x, W.y, W.z);
      const q = look.vc && c, s = look.sole; if (s) { const t = c.getX(i); this.c.push(lerp(s.r, look.c.r, t), lerp(s.g, look.c.g, t), lerp(s.b, look.c.b, t)); } else this.c.push(look.c.r * (q ? c.getX(i) : 1), look.c.g * (q ? c.getY(i) : 1), look.c.b * (q ? c.getZ(i) : 1)); this.m.push(look.r, look.m, look.rim, look.e); this.k.push(part, kind);
    }
    const ix = geo.index, t = ix ? ix.count : p.count; for (let i = 0; i < t; i += 3) { const a = base + (ix ? ix.getX(i) : i), b = base + (ix ? ix.getX(i + 1) : i + 1), d = base + (ix ? ix.getX(i + 2) : i + 2); flip ? idx.push(a, d, b) : idx.push(a, b, d); }
    if (look.two) { // seen from both sides: a second skin facing the other way
      const back = geo.clone(), bn = back.attributes.normal; for (let i = 0; i < bn.count * 3; i++) bn.array[i] *= -1; const at = idx.length; this.add(back, M, { ...look, two: false }, part, kind, idx); for (let i = at; i < idx.length; i += 3) { const q = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = q; }
    }
  }
  geo(parts) { // small number types: a third of the memory
    const g = new THREE.BufferGeometry(), n = this.count, f = (k, a, s, norm) => g.setAttribute(k, new THREE.BufferAttribute(a, s, norm)); f('position', new Float32Array(this.p), 3); f('color', new Float32Array(this.c), 3);
    const nr = new Int8Array(n * 4), m = new Uint8Array(n * 4), k = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { for (let j = 0; j < 3; j++) nr[i * 4 + j] = Math.round(this.n[i * 3 + j] * 127); for (let j = 0; j < 4; j++) m[i * 4 + j] = Math.round(clamp(this.m[i * 4 + j] / [1, 1, 2, 4][j]) * 255); k[i * 4] = this.k[i * 2]; k[i * 4 + 1] = this.k[i * 2 + 1]; }
    f('normal', nr, 4, true); f('aM', m, 4, true); if (parts) f('aP', k, 4); g.setIndex(this.i); return g;
  }
}
const look = m => { const o = m.userData.o; return o ? { c: m.color, vc: m.vertexColors, r: m.roughness, m: m.metalness, rim: m.userData.u.uRimK.value, e: m.emissiveIntensity && m.emissive.getHex() ? m.emissiveIntensity * .8 : 0 } : { c: m.color, vc: false, r: 1, m: 0, rim: 0, e: 1 }; };
const plain = m => m.userData.o ? !m.map && !m.transparent && !m.flatShading : m.isMeshBasicMaterial && !m.map && !m.transparent;

/** Everything under `root` that never moves becomes one mesh. */
export function bake(root, keep = [], cast = false) {
  root.updateMatrixWorld(true); Mu.copy(root.matrixWorld).invert(); const cl = new Clump(), dead = []; const skip = new Set(keep);
  const walk = o => { if (skip.has(o)) return; if (o.isMesh && !o.isInstancedMesh && (plain(o.material) || o.material.flatShading)) { let g = o.geometry; if (o.material.flatShading) { g = g.toNonIndexed(); g.computeVertexNormals(); } cl.add(g, Mt.multiplyMatrices(Mu, o.matrixWorld), { ...look(o.material), two: o.material.side === 2 }); dead.push(o); } for (const c of o.children) walk(c); };
  walk(root); for (const o of dead) o.removeFromParent(); const m = new THREE.Mesh(cl.geo(), uber({ pat: 'velvet', p: [0, .8, 0, 0] })); m.castShadow = cast; m.receiveShadow = true; root.add(m); return m;
}
/** Meshes that share a shape and differ in colour and place, drawn together. */
export function gather(list, o) {
  const m = new THREE.InstancedMesh(list[0].geometry, mat(o), list.length); list.forEach((q, i) => { q.updateMatrixWorld(true); m.setMatrixAt(i, q.matrixWorld); m.setColorAt(i, q.material.color); q.removeFromParent(); }); m.receiveShadow = true; return m;
}
/** A box with softly rolled edges for a hundred triangles. */
export function roundBox(a, b, c, r) {
  const g = new THREE.BoxGeometry(2, 2, 2, 3, 3, 3), p = g.attributes.position, n = g.attributes.normal, h = [a, b, c];
  for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)].map((q, k) => { const s = Math.sign(q); return Math.abs(q) > .9 ? s * h[k] : s * (h[k] - r); }), q = v.map((x, k) => clamp(x, r - h[k], h[k] - r)); W.set(v[0] - q[0], v[1] - q[1], v[2] - q[2]).normalize(); p.setXYZ(i, q[0] + W.x * r, q[1] + W.y * r, q[2] + W.z * r); n.setXYZ(i, W.x, W.y, W.z); }
  return g;
}

// ---------------------------------------------------------------- one draw per hero
const skins = new Set(), PARTS = 18;
export class HeroSkin {
  constructor(h, gloves, coarse) {
    this.h = h; const nodes = this.nodes = [h.inner, h.body, ...h.hands, ...h.feet]; for (const e of h.eyes) nodes.push(e.e, e.lid, e.l2, e.br); for (const d of h.dangles) nodes.push(d.o); const at = new Map(nodes.map((n, i) => [n, i]));
    const cl = new Clump(), fine = [], both = [], low = []; h.root.updateMatrixWorld(true); const seen = [];
    const put = (m, idx, kind, geo = m.geometry, lk = look(m.material)) => { let q = m; while (!at.has(q)) q = q.parent; Mt.copy(q.matrixWorld).invert().multiply(m.matrixWorld); cl.add(geo, q === m ? null : Mt, lk, at.get(q), kind, idx); };
    const walk = o => {
      if (o === h.capeMesh || o.userData.fur || o === h.mouth) return; if (h.hands.includes(o) || h.feet.includes(o)) return;
      if (o.isMesh) { const k = h.eyes.some(e => e.w === o) ? 3 : o === h.bodyMesh ? 1 : o.material.userData.o?.pat === 'weave' ? 6 : 0; put(o, k === 3 || o === h.bodyMesh || o.geometry.index?.count < 600 ? fine : both, k, o.geometry, k === 3 ? { c: C.set('#ffffff').clone(), vc: false, r: .12, m: 0, rim: 0, e: 0 } : undefined); if (o === h.bodyMesh) put(o, low, 1, coarse); seen.push(o); }
      for (const c of o.children) walk(c);
    };
    walk(h.body); h.feet.forEach(f => { put(f, both, 2, f.geometry, { ...look(f.material), sole: f.material.userData.u.uC2.value }); seen.push(f); });
    // limbs: t, cos, sin; bent in the vertex shader
    const lg = new THREE.BufferGeometry(), lp = [], li = [], R = 5, own = h.arms[0].ts, L = own ? own.length - 1 : 5; for (let i = 0; i <= L; i++) for (let j = 0; j <= R; j++) { const a = j / R * 6.28318; lp.push(own ? own[i] : i / L, Math.cos(a), Math.sin(a)); if (i < L && j < R) { const q = i * (R + 1) + j; li.push(q, q + 1, q + R + 1, q + R + 1, q + 1, q + R + 2); } } lg.setAttribute('position', new THREE.Float32BufferAttribute(lp, 3)); lg.setAttribute('normal', new THREE.Float32BufferAttribute(lp, 3)); lg.setIndex(li); if (own) lg.setAttribute('color', h.arms[0].g.attributes.color); // striped sleeves
    this.limbs = [...h.arms, ...h.legs]; this.limbs.forEach((l, i) => { cl.add(lg, null, look(l.mesh.material), i, 5, both); seen.push(l.mesh); });
    // hands: every glove shape is in the buffer, the index picks one
    this.gi = h.hands.map((hd, i) => { const m = hd.userData.m, o = new Map(); for (const g of gloves) { const ix = []; put(m, ix, 0, g); o.set(g, ix); } seen.push(m); return o; }); const max = this.gmax = Math.max(...gloves.map(g => g.index.count));
    cl.i = []; for (const a of [fine, both]) for (const q of a) cl.i.push(q); this.gAt = cl.i.length; for (let i = 0; i < max * 2; i++) cl.i.push(0); const lowAt = cl.i.length; for (const q of low) cl.i.push(q); this.g = cl.geo(true); this.g.index.setUsage(THREE.DynamicDrawUsage); this.cur = [null, null];
    const o = h.bodyMat.userData.o; this.m = uber({ ...o, skin: PARTS }); const u = this.u = this.m.userData.u; u.uFlash = h.bodyMat.userData.u.uFlash; this.pa = u.uPart.value; this.la = u.uL.value;
    const mesh = this.mesh = new THREE.Mesh(this.g, this.m); mesh.castShadow = mesh.receiveShadow = true; mesh.matrixWorldAutoUpdate = false; mesh.customDepthMaterial = depthMat(u); mesh.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 2.6); const g = this.g;
    mesh.onBeforeShadow = () => g.setDrawRange(fine.length, lowAt - fine.length + low.length); mesh.onAfterShadow = () => g.setDrawRange(0, lowAt); g.setDrawRange(0, lowAt);
    for (const s of seen) hush(s); h.root.add(mesh); skins.add(this);
  }
  sync() {
    const h = this.h; let any = 0; for (let i = 0; i < 2; i++) { const g = h.hands[i].userData.m.geometry; if (g === this.cur[i]) continue; this.cur[i] = g; const a = this.g.index.array, ix = this.gi[i].get(g), s = this.gAt + i * this.gmax; a.fill(0, s, s + this.gmax); a.set(ix, s); this.g.index.addUpdateRange(s, this.gmax); any = 1; } if (any) this.g.index.needsUpdate = true;
    this.nodes.forEach((n, i) => n.matrixWorld.toArray(this.pa, i * 16)); this.limbs.forEach((l, i) => { const c = l.ctl; this.la.set(c, i * 12); });
    const e = h.eyes[0]; this.u.uLook.value.setFromMatrix4(Mt.makeRotationFromEuler(e.look.rotation)); this.u.uPu.value = e.pu ?? 1; this.mesh.boundingSphere.center.setFromMatrixPosition(h.root.matrixWorld).y += 1;
  }
}
function depthMat(u) {
  const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = s => { s.uniforms.uPart = u.uPart; s.uniforms.uL = u.uL; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + lite.skin(PARTS)).replace('#include <begin_vertex>', 'sk(); vec3 transformed=(skM*vec4(skP,1.)).xyz;'); }; d.customProgramCacheKey = () => 'skd'; return d;
}

// ---------------------------------------------------------------- repeated props
// Games make a separate mesh and material per tile, coil or pie. Three or more
// that differ only in colour and position are drawn together.
class Batcher {
  constructor(scene) { this.s = scene; this.g = new Map(); this.f = 0; }
  sync() {
    this.f++; for (const b of this.g.values()) b.n = 0; for (const o of this.s.children) if (!o.userData.world && o.visible) this.walk(o.userData.hero ? null : o, o.userData.hero);
    for (const [k, b] of this.g) {
      const on = b.n >= 3; if (on) { if (!b.m || b.m.instanceMatrix.count < b.n) this.make(b); const im = b.m.instanceMatrix.array, ic = b.m.instanceColor.array; for (let i = 0; i < b.n; i++) { const o = b.l[i], m = o.material, e = m.emissive, q = m.emissiveIntensity * .9; o.matrixWorld.toArray(im, i * 16); ic[i * 3] = m.color.r + e.r * q; ic[i * 3 + 1] = m.color.g + e.g * q; ic[i * 3 + 2] = m.color.b + e.b * q; } b.m.count = b.n; b.m.instanceMatrix.needsUpdate = b.m.instanceColor.needsUpdate = true; b.t = this.f; }
      for (let i = 0; i < b.n; i++) b.l[i].layers.mask = on ? 0 : 1; b.l.length = b.n; if (b.m) b.m.visible = on; if (this.f - (b.t || 0) > 900 && !b.n) { this.drop(b); this.g.delete(k); }
    }
  }
  walk(o, hero) {
    if (hero) { for (const m of hero.creamed) this.add(m); return; } if (!o.visible) return; if (o.isMesh) this.add(o); for (const c of o.children) this.walk(c);
  }
  add(o) {
    const m = o.material, q = m.userData; if (!q?.o || o.isInstancedMesh || o.userData.noBatch || m.transparent || m.map) return; const w = o.matrixWorld.determinant() < 0; if (w) return;
    const k = o.geometry.id + q.key + (o.castShadow ? 1 : 0) + (o.receiveShadow ? 1 : 0); let b = this.g.get(k); if (!b) this.g.set(k, b = { l: [], n: 0, t: this.f }); b.l[b.n++] = o;
  }
  make(b) {
    const o = b.l[0], was = b.m; if (was) this.drop(b); const n = Math.max(8, Math.ceil(b.n * 1.5)); const { emissive, emissiveIntensity, ...q } = o.material.userData.o, m = b.m = new THREE.InstancedMesh(o.geometry, mat({ ...q, color: '#ffffff' }), n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.frustumCulled = false; m.userData.world = 1; this.s.add(m);
  }
  drop(b) { if (!b.m) return; this.s.remove(b.m); b.m.material.dispose(); b.m.dispose(); b.m = null; }
}

// ---------------------------------------------------------------- bloom
const VS = 'varying vec2 u; void main(){u=uv; gl_Position=vec4(position.xy,0.,1.);}';
class Bloom { // bright parts at quarter size, five steps down and back up. Added in the final grade.
  constructor() {
    this.t = []; for (let i = 0; i < 5; i++) { const o = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); this.t.push([o(), i < 4 ? o() : null]); }
    const M = f => new THREE.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, d: { value: new THREE.Vector2() } }, vertexShader: VS, fragmentShader: 'varying vec2 u; uniform sampler2D a,b; uniform vec2 d;\n' + f, depthTest: false, depthWrite: false });
    this.hi = M('vec3 s(vec2 o){ vec3 c=min(texture2D(a,u+o*d).rgb,vec3(24.)); return c*smoothstep(1.55,1.56,dot(c,vec3(.299,.587,.114))); } void main(){ gl_FragColor=vec4((s(vec2(-1.,-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.,1.)))*.25,1.); }');
    this.dn = M('void main(){ vec3 c=texture2D(a,u).rgb*4.; for(int i=0;i<4;i++){ vec2 q=vec2(i<2?-1.:1.,i%2==0?-1.:1.); c+=texture2D(a,u+q*d).rgb; } gl_FragColor=vec4(c/8.,1.); }');
    this.up = M('void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 q=vec2(i<2?-1.:1.,i%2==0?-1.:1.); c+=texture2D(b,u+q*d*.75).rgb*.17; } c+=(texture2D(b,u+vec2(d.x*1.5,0.)).rgb+texture2D(b,u-vec2(d.x*1.5,0.)).rgb+texture2D(b,u+vec2(0.,d.y*1.5)).rgb+texture2D(b,u-vec2(0.,d.y*1.5)).rgb)*.08; gl_FragColor=vec4(texture2D(a,u).rgb+c,1.); }');
    this.q = new FullScreenQuad(this.hi);
  }
  size(w, h) { this.w = w; this.h = h; this.t.forEach((p, i) => { const k = 4 << i; for (const t of p) t?.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); }); }
  go(r, src) {
    const run = (m, a, b, x, y, to) => { m.uniforms.a.value = a; m.uniforms.b.value = b; m.uniforms.d.value.set(x, y); this.q.material = m; r.setRenderTarget(to); this.q.render(r); }; const t = this.t;
    run(this.hi, src, null, 1 / this.w, 1 / this.h, t[0][0]); for (let i = 1; i < 5; i++) run(this.dn, t[i - 1][0].texture, null, 1 / t[i - 1][0].width, 1 / t[i - 1][0].height, t[i][0]);
    let b = t[4][0]; for (let i = 3; i >= 0; i--) { run(this.up, t[i][0].texture, b.texture, 1 / b.width, 1 / b.height, t[i][1]); b = t[i][1]; } return b.texture;
  }
}

// ---------------------------------------------------------------- staying smooth
// Steps from best to lightest: picture scale, shadows every n-th frame, bloom.
const STEPS = [[1, 1, 1], [.85, 1, 1], [.72, 2, 1], [.6, 2, 1], [.5, 3, 0]];
export class Pace {
  constructor(level = 0) { this.l = level; this.b = []; this.skip = 30; this.cap = 0; this.good = 0; this.hold = 12; this.jam = 0; this.probe = null; }
  get step() { return STEPS[this.l]; }
  /** Feed one frame time in seconds. Returns true when the step changed. */
  tick(raw) {
    if (raw <= 0) return false; if (raw >= .099) { if (++this.jam < 6) return false; this.jam = 0; return this.set(Math.min(STEPS.length - 1, this.l + 2)); } this.jam = 0; if (this.skip > 0) { this.skip--; return false; } this.b.push(raw * 1000); if (this.b.length < 24) return false;
    const s = this.b.sort((a, b) => a - b), m = s[12], tight = s[19] - s[4] < 5; this.b = [];
    if (this.probe !== null) { // did a much smaller picture help? If not, the phone itself is holding 30 (low-power mode, heat): give the picture back
      const back = this.probe, slow = m > 27; this.probe = null; if (slow && m < 36) { this.cap = 1; this.good = 0; return this.set(back); } if (!slow) { this.good = 0; return this.set(Math.min(STEPS.length - 1, back + 1)); } return false;
    }
    if (this.cap && m < 25) { this.cap = 0; this.good = 0; } const over = this.cap ? m > 38 : m > 20.5;
    if (over) {
      this.good = 0; if (this.rose) { this.hold = Math.min(240, this.hold * 3); this.rose = 0; return this.set(this.l + 1); } // one step too far: go back and wait longer
      if (!this.cap && m > 31 && m < 36 && tight) { if (this.l > 3) { this.cap = 1; return false; } this.probe = this.l; return this.set(4); }
      return this.set(Math.min(STEPS.length - 1, this.l + (m > (this.cap ? 48 : 30) ? 2 : 1)));
    }
    this.good += m * 24 / 1000; if (this.good > this.hold * .5) this.rose = 0; if (this.l && this.good > this.hold) { this.good = 0; this.rose = 1; return this.set(this.l - 1); } return false;
  }
  set(l) { if (l === this.l) return false; this.l = l; this.skip = 6; return true; }
}

// ---------------------------------------------------------------- the renderer side
export class LiteView {
  constructor(e, grade) {
    this.e = e; const r = this.r = e.r; this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 }); this.bloom = new Bloom(); this.black = new THREE.DataTexture(new Uint8Array(4), 1, 1); this.black.needsUpdate = true;
    this.mat = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.clone(grade.uniforms), vertexShader: grade.vertexShader, fragmentShader: grade.fragmentShader.replace('uniform sampler2D tDiffuse;', 'uniform sampler2D tDiffuse,tB;').replace('c*=exposure', 'c+=texture2D(tB,vUv).rgb*.156; c*=exposure'), depthTest: false, depthWrite: false }); this.u = this.mat.uniforms; this.u.tB = { value: this.black }; this.u.tDiffuse.value = this.rt.texture; this.q = new FullScreenQuad(this.mat);
    r.shadowMap.autoUpdate = false; e.scene.matrixWorldAutoUpdate = false; this.batch = new Batcher(e.scene); this.n = 0; let l = 0; try { l = +sessionStorage.rk_step || 0; } catch { /* private mode */ } this.pace = new Pace(clamp(l, 0, STEPS.length - 1));
  }
  size(w, h) { this.rt.setSize(w, h); this.bloom.size(w, h); }
  render() {
    const { r, e } = this, [, every, bloom] = this.pace.step; e.scene.updateMatrixWorld(); this.batch.sync(); for (const s of skins) if (s.h.root.visible) s.sync();
    lite.u.uSpotP.value.copy(e.spot.position); lite.u.uSpotD.value.copy(e.spot.target.position).sub(e.spot.position).normalize(); lite.u.uSpotI.value = e.spot.intensity; lite.u.uBackI.value = e.back.intensity;
    r.shadowMap.needsUpdate = this.n++ % every === 0; r.setRenderTarget(this.rt); r.render(e.scene, e.cam); this.u.tB.value = bloom ? this.bloom.go(r, this.rt.texture) : this.black; r.setRenderTarget(null); this.q.render(r);
  }
}
