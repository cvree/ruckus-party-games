// The puppet: springy squash-and-stretch body, noodle limbs, and a face that
// can go from unreasonable smugness to pure betrayal in a fifth of a second.
import * as THREE from 'three';
import { sculpt, S, frontZ, clamp, lerp, smooth } from './sdf.js';
import { mat as dirty, shared, canvasTex } from './materials.js';
import { POSES as FPS } from './grunge.js';
import { HEROES } from './heroes.js';
import { merge, at } from './geo.js';
import { LITE } from './device.js';
import { HeroSkin } from './lite.js';

const mat = o => dirty({ mute: .22, tx: 13, ...o });
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const LEG = 0.46, once = {}; const G = (k, f) => once[k] || (once[k] = f());

// ---------------------------------------------------------------- hands, feet
const GLOVES = {
  open: c => { for (const [a, l] of [[-0.42, 0.25], [0, 0.3], [0.42, 0.25]]) c.f(a, l); c.thumb(0.19, 0.17); },
  fist: c => { for (const a of [-0.09, 0, 0.09]) c.knuckle(a); c.thumb(0.12, 0.1); },
  thumb: c => { for (const a of [-0.09, 0, 0.09]) c.knuckle(a); c.up(); },
  point: c => { for (const a of [-0.02, 0.09]) c.knuckle(a); c.f(-0.12, 0.34); c.thumb(0.12, 0.1); },
};
const glove = kind => G('glove' + kind, () => sculpt((x, y, z, c) => {
  c.add(S.ell(x, y - 0.16, z, 0.17, 0.17, 0.125), 0, '#ffffff');
  GLOVES[kind]({
    f: (a, l) => c.add(S.cap(x, y, z, Math.sin(a) * 0.1, 0.22, 0, Math.sin(a) * (0.12 + l * 0.75), 0.24 + Math.cos(a) * l * 0.85, 0.02, 0.078, 0.07), 0.05, '#ffffff'),
    knuckle: a => c.add(S.sphere(x - a * 1.1, y - 0.27, z - 0.05, 0.085), 0.04, '#ffffff'),
    thumb: (a, b) => c.add(S.cap(x, y, z, -0.1, 0.12, 0.02, -0.1 - a * 0.75, 0.13 + b, 0.05, 0.07, 0.062), 0.05, '#ffffff'),
    up: () => c.add(S.cap(x, y, z, -0.1, 0.16, 0.02, -0.33, 0.2, 0.03, 0.075, 0.072), 0.05, '#ffffff'),
  });
  c.add(S.torusY(x, y - 0.015, z, 0.105, 0.058), 0.02, '#dfe4f5');
}, [-0.42, -0.12, -0.24, 0.42, 0.68, 0.24], LITE ? 0.038 : 0.03, true));
/** All four hands, as shapes. */
export const gloves = () => Object.keys(GLOVES).map(glove);
const shoe = () => G('shoe', () => sculpt((x, y, z, c) => {
  c.add(S.ell(x, y - 0.11, z - 0.13, 0.17, 0.14, 0.25), 0, '#ffffff').add(S.ell(x, y - 0.17, z + 0.03, 0.135, 0.17, 0.145), 0.08, '#ffffff');
  c.sub(y + 0.005, 0.02); c.add(S.box(x, y - 0.035, z - 0.09, 0.18, 0.05, 0.31, 0.05), 0.012, '#000000');
  c.add(S.torusY(x, y - 0.29, z + 0.03, 0.1, 0.045), 0.03, '#ffffff');
}, [-0.25, -0.06, -0.3, 0.25, 0.4, 0.48], LITE ? 0.037 : 0.034, true));

// ---------------------------------------------------------------- faces
/** Nobody here has slept. */
const bloodshot = g => { g.fillStyle = '#d8cb9c'; g.fillRect(0, 0, 64, 32); g.strokeStyle = '#a03426'; g.lineWidth = 1; for (let i = 0; i < 26; i++) { let x = i * 37 % 64, y = i * 23 % 32; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 3; k++) g.lineTo(x += (i * 7 + k * 5) % 7 - 3, y += (i * 5 + k * 3) % 5 - 2); g.stroke(); } };
// eo: eye open, lt: lid tilt (+ angry, - sad), by/br: brow height/rotation,
// sm: smile, op: mouth open, mw: mouth width, wob: wobble, pu: pupil size, tg: tongue
export const FACES = {
  neutral: { eo: .92, lt: 0, by: 0, br: 0, sm: .35, op: 0, mw: .75, wob: 0, pu: 1, tg: 0 },
  happy: { eo: 1, lt: 0, by: .06, br: -.1, sm: .8, op: .45, mw: 1, wob: 0, pu: 1.1, tg: .6 },
  joy: { eo: 1.12, lt: 0, by: .16, br: -.2, sm: 1, op: 1, mw: 1.15, wob: 0, pu: 1.25, tg: 1 },
  smug: { eo: .5, lt: .1, by: .02, br: .14, sm: .75, op: 0, mw: .85, wob: 0, pu: .95, tg: 0, skew: .5, brow1: .2 },
  angry: { eo: .72, lt: .42, by: -.07, br: .5, sm: -.6, op: .35, mw: .95, wob: 0, pu: .75, tg: 0 },
  effort: { eo: .55, lt: .3, by: -.05, br: .42, sm: -.15, op: .32, mw: 1, wob: .5, pu: .8, tg: 0, grit: 1 },
  scared: { eo: 1.25, lt: -.3, by: .14, br: -.45, sm: -.55, op: .55, mw: .95, wob: 1, pu: .42, tg: 0 },
  shock: { eo: 1.32, lt: 0, by: .22, br: -.1, sm: 0, op: 1.05, mw: .55, wob: 0, pu: .38, tg: .3 },
  sad: { eo: .68, lt: -.5, by: .05, br: -.5, sm: -.8, op: 0, mw: .7, wob: .25, pu: 1.3, tg: 0 },
  wail: { eo: .16, lt: -.45, by: .08, br: -.55, sm: -.7, op: 1.1, mw: 1.1, wob: .5, pu: 1, tg: 1, tears: 1 },
  confused: { eo: .95, lt: 0, by: .05, br: 0, sm: -.15, op: 0, mw: .5, wob: .7, pu: .85, tg: 0, skew: .6, brow1: .28 },
  betrayed: { eo: 1.2, lt: -.12, by: .1, br: -.3, sm: -.35, op: .28, mw: .45, wob: 0, pu: .55, tg: 0 },
  dizzy: { eo: .7, lt: 0, by: .05, br: -.2, sm: -.1, op: .5, mw: .8, wob: 1, pu: .6, tg: 1, spin: 1 },
  asleep: { eo: .02, lt: 0, by: -.02, br: 0, sm: .1, op: .22, mw: .4, wob: 0, pu: 1, tg: 0 },
  sly: { eo: .55, lt: .28, by: -.02, br: .3, sm: .95, op: .22, mw: 1, wob: 0, pu: .8, tg: 0, grit: 1 },
};
const FK = ['eo', 'lt', 'by', 'br', 'sm', 'op', 'mw', 'wob', 'pu', 'tg', 'skew', 'brow1', 'spin', 'grit', 'tears'];

const mouthMat = (lip = '', own = lip ? 1 : 0) => new THREE.ShaderMaterial({
  transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
  uniforms: { sm: { value: 0 }, op: { value: 0 }, mw: { value: 1 }, wob: { value: 0 }, tg: { value: 0 }, skew: { value: 0 }, grit: { value: 0 }, uLip: { value: lip ? new THREE.Color(lip) : new THREE.Color().setRGB(.035, .012, .01) }, own: { value: own }, uTime: shared.uTime, lit: { value: 1 } },
  vertexShader: 'varying vec2 u; void main(){u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec2 u; uniform float sm,op,mw,wob,tg,skew,grit,uTime,lit,own; uniform vec3 uLip;
  void main(){ float w=.78*min(mw,1.2)/1.2; float x=u.x/w; float ax=abs(x); float q=clamp(1.-x*x,0.,1.);
    float wv=sin(u.x*17.+uTime*9.)*.045*wob; float mid=.12*op+ sm*(.42*(x*x)-.21) + skew*x*.22 + wv;
    float up=mid + op*.34*sqrt(q)*(1.-.55*max(sm,0.)); float lo=mid - op*.92*sqrt(q)*(1.-.35*max(-sm,0.));
    float t=mix(.085,.125,own)*(1.-.35*ax); float d=max(u.y-up, lo-u.y); float side=(ax-1.)*w;
    d=max(d,side); float outer=ax<1.? d : length(vec2(side,u.y-(mid)));
    float e=fwidth(outer)+.004; float a=1.-smoothstep(t-e,t+e,outer); if(a<.01) discard;
    float in_=1.-smoothstep(-e,e,d); vec3 lip=uLip; vec3 c=lip;
    vec3 inside=vec3(.10,.008,.008); float ty=lo+op*.5*tg; float tong=1.-smoothstep(-e,e,length(vec2(u.x*.9,(u.y-lo+.02)*1.05))-.42*tg*min(op,1.));
    inside=mix(inside,vec3(.5,.10,.10),tong); float th=mix(.2*min(op*1.6,1.),.9,grit); float teeth=1.-smoothstep(-e,e,up-th-u.y); 
    if(grit>.5){ float g=abs(fract(u.x*4.5)-.5); teeth*=smoothstep(.03,.07,g)*.25+.75; teeth*= .82+.18*smoothstep(.01,.03,abs(u.y-mix(lo,up,.5))); }
    float gap=max(own,step(.09,abs(fract(u.x*3.6+.2)-.5))); inside=mix(inside,mix(mix(vec3(.55,.42,.16),vec3(.74,.64,.36),step(.3,fract(u.x*1.9))),vec3(.86,.83,.72),own),teeth*gap*step(.12,op)); c=mix(lip,inside,in_*step(.03,op));
    gl_FragColor=vec4(c*lit,a); }`,
});

function furMat(h, len) {
  const M = mat({ vertexColors: true, roughness: 1, rim: 0.7 }); const base = M.onBeforeCompile;
  M.onBeforeCompile = s => { base(s); s.uniforms.uTime = shared.uTime;
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>\nvP=position;', `float fk=position.z<0.?1.:clamp((length((position.xy-vec2(0.,.74))*vec2(1.,1.05))-.36)*4.5,.22,1.); vec3 transformed=position+normal*${(h * len).toFixed(4)}*fk+vec3(sin(position.y*5.+position.x*3.)*.35,-1.,0.)*${(h * h * len * 0.55).toFixed(4)}*fk; vP=position;`);
    s.fragmentShader = s.fragmentShader.replace('float ph=0.;', `float ph=0.; float fn=ns(vP*34.)*.75+ns(vP*13.)*.35; if(fn<${(0.18 + h * 0.62).toFixed(3)}) discard; diffuseColor.rgb*=${(0.62 + 0.5 * h).toFixed(3)};`);
  };
  M.customProgramCacheKey = () => 'fur' + h; return M;
}

// phone tier: all the shells in one draw, their height comes from the instance
function liteFur(len) {
  const M = mat({ vertexColors: true, roughness: 1, rim: 0.7 }); const base = M.onBeforeCompile;
  M.onBeforeCompile = s => { base(s);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float fh; varying float vH;').replace('#include <begin_vertex>\nvP=position;', `float fk=position.z<0.?1.:clamp((length((position.xy-vec2(0.,.74))*vec2(1.,1.05))-.36)*4.5,.22,1.); vec3 transformed=position+normal*fh*${len.toFixed(3)}*fk+vec3(sin(position.y*5.+position.x*3.)*.35,-1.,0.)*fh*fh*${(len * 0.55).toFixed(4)}*fk; vP=position; vH=fh;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('float ph=0.;', 'float ph=0.; float fn=ns(vP*34.)*.75+ns(vP*13.)*.35; if(fn<.18+vH*.62) discard; diffuseColor.rgb*=.62+.5*vH;');
  };
  M.customProgramCacheKey = () => 'fur'; return M;
}

// ---------------------------------------------------------------- noodle limb
/** Where the rings of a striped limb sit: every seam twice, once in each colour, so the stripes have an edge. */
export const STRIPE = { t: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7].map(i => i / 7), c: i => (i >> 1) % 2 };
class Limb {
  constructor(m, r0, r1, bands) {
    this.ts = bands ? STRIPE.t : null; this.n = bands ? this.ts.length : 6; this.k = 5; this.r0 = r0; this.r1 = r1; const g = this.g = new THREE.BufferGeometry(); const c = this.n * (this.k + 1);
    this.p = new Float32Array(c * 3); this.nr = new Float32Array(c * 3); const ix = [];
    for (let i = 0; i < this.n - 1; i++) for (let j = 0; j < this.k; j++) { const a = i * (this.k + 1) + j, b = a + this.k + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nr, 3)); g.setIndex(ix); if (bands) { const q = new Float32Array(c * 3); for (let i = 0; i < this.n; i++) for (let j = 0; j <= this.k; j++) bands[STRIPE.c(i)].toArray(q, (i * (this.k + 1) + j) * 3); g.setAttribute('color', new THREE.BufferAttribute(q, 3)); }
    this.mesh = new THREE.Mesh(g, m); this.mesh.castShadow = true; this.mesh.frustumCulled = false; this.end = V(); this.ctl = new Float32Array([0, 0, 0, r0, 0, 0, 0, r1, 0, 0, 0, 0]);
  }
  set(ax, ay, az, bx, by, bz, L, dx, dy, dz) {
    const d = Math.hypot(bx - ax, by - ay, bz - az); const o = Math.sqrt(Math.max(0, L * L - d * d)) * 0.62 + 0.02;
    const mx = (ax + bx) / 2 + dx * o, my = (ay + by) / 2 + dy * o, mz = (az + bz) / 2 + dz * o; const { p, nr, n, k } = this; let q = 0;
    if (LITE) { const c = this.ctl; c[0] = ax; c[1] = ay; c[2] = az; c[4] = mx; c[5] = my; c[6] = mz; c[8] = bx; c[9] = by; c[10] = bz; this.end.set(bx - mx, by - my, bz - mz).normalize(); return; }
    let ux = 0, uy = 0, uz = 0;
    for (let i = 0; i < n; i++) {
      const t = this.ts ? this.ts[i] : i / (n - 1), s = 1 - t; const x = s * s * ax + 2 * s * t * mx + t * t * bx, y = s * s * ay + 2 * s * t * my + t * t * by, z = s * s * az + 2 * s * t * mz + t * t * bz;
      let tx = s * (mx - ax) + t * (bx - mx), ty = s * (my - ay) + t * (by - my), tz = s * (mz - az) + t * (bz - mz); const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      if (i === 0) { if (Math.abs(ty) < 0.9) { ux = 0; uy = 1; uz = 0; } else { ux = 1; uy = 0; uz = 0; } }
      const dt = ux * tx + uy * ty + uz * tz; ux -= dt * tx; uy -= dt * ty; uz -= dt * tz; const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
      const vx = ty * uz - tz * uy, vy = tz * ux - tx * uz, vz = tx * uy - ty * ux; const r = lerp(this.r0, this.r1, t);
      for (let j = 0; j <= k; j++) { const a = j / k * 6.28318, c = Math.cos(a), e = Math.sin(a); const X = ux * c + vx * e, Y = uy * c + vy * e, Z = uz * c + vz * e; p[q] = x + X * r; nr[q++] = X; p[q] = y + Y * r; nr[q++] = Y; p[q] = z + Z * r; nr[q++] = Z; }
      if (i === n - 1) this.end.set(tx, ty, tz);
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}

// ---------------------------------------------------------------- poses
// Each pose writes targets; springs do the acting.
const T = Math.PI * 2, sin = Math.sin, cos = Math.cos, abs = Math.abs;
// Room Cam: the character's hands go where the player's hands go
const mimic = (P, c) => { const h = c.a.hands; if (h) { P.hl = [h[0][0] * 1.05, .95 + h[0][1], .35]; P.hr = [h[1][0] * 1.05, .95 + h[1][1], .35]; } };
export const POSES = {
  idle(P, c, t) { const b = sin(t * 2.6 + c.seed); P.by = b * .025; P.sq = 1 + b * .018; P.lz = sin(t * 1.3 + c.seed) * .035; },
  run(P, c, t) {
    const f = c.runPhase, s = clamp(c.speed / 6, .25, 1.2); P.by = abs(sin(f)) * .16 * s; P.sq = 1 + .1 * sin(f * 2 + .6) * s; P.lx = .28 * s; P.lz = sin(f) * .1; P.tw = sin(f) * .25 * s;
    P.fl = [-.2, Math.max(0, sin(f)) * .32 * s, cos(f) * .42 * s]; P.fr = [.2, Math.max(0, -sin(f)) * .32 * s, -cos(f) * .42 * s]; P.fpl = -cos(f + .7) * .7 * s; P.fpr = cos(f + .7) * .7 * s;
    P.hl[2] = -cos(f) * .5 * s + .1; P.hl[1] += .28; P.hr[2] = cos(f) * .5 * s + .1; P.hr[1] += .28; P.gl = P.gr = 'fist';
  },
  air(P, c, t) { P.sq = 1.12; P.hl = [-.95, 1.25 + sin(t * 22) * .16, .1]; P.hr = [.95, 1.25 - sin(t * 22) * .16, .1]; P.fl = [-.28, .1, .1 + sin(t * 18) * .22]; P.fr = [.28, .1, .1 - sin(t * 18) * .22]; },
  cheer(P, c, t) { const j = abs(sin(t * 6.4 + c.seed)); P.by = j * .42; P.fl[1] = P.fr[1] = j * .38; P.fpl = P.fpr = j * .6; P.sq = 1 + (j - .35) * .28; P.hl = [-.62, 1.75 + sin(t * 13) * .12, .15]; P.hr = [.62, 1.75 - sin(t * 13) * .12, .15]; P.lz = sin(t * 6.4 + c.seed) * .08; },
  dance(P, c, t) { const b = t * 7.2 + c.seed, s = sin(b / 2); P.by = abs(sin(b)) * .12; P.sq = 1 - .07 * cos(b * 2); P.lz = s * .24; P.tw = s * .45; P.hl = [-.75 - s * .15, .95 + s * .65, .35]; P.hr = [.75 - s * .15, .95 - s * .65, .35]; P.gl = P.gr = 'point'; P.fl[1] = Math.max(0, s) * .22; P.fr[1] = Math.max(0, -s) * .22; },
  floss(P, c, t) { const b = sin(t * 8.4); P.lz = -b * .2; P.hl = [-.55 + b * .55, .42, b > 0 ? .5 : -.35]; P.hr = [.55 + b * .55, .42, b > 0 ? .5 : -.35]; P.gl = P.gr = 'fist'; P.by = abs(b) * -.06; P.sq = 1 - abs(b) * .04; },
  smug(P, c, t) { P.lx = -.2; P.lz = .06; P.hl = [-.2, c.H.face.my - .42, .55]; P.hr = [.22, c.H.face.my - .36 + sin(t * 3) * .02, .55]; P.gl = P.gr = 'fist'; P.sq = 1.05; P.fr[2] = .18; P.fpr = -.35 - abs(sin(t * 5)) * .3; },
  flex(P, c, t) { const k = sin(t * 5) * .06; P.sq = 1.08 + k; P.lx = -.1; P.hl = [-.7, 1.25 + k, .1]; P.hr = [.7, 1.25 + k, .1]; P.gl = P.gr = 'fist'; P.fl[0] = -.36; P.fr[0] = .36; },
  sulk(P, c, t) { P.lx = .42; P.sq = .84; P.by = -.12; P.hl = [-.42, .1, .28 + sin(t * 2) * .05]; P.hr = [.42, .1, .28 - sin(t * 2) * .05]; P.fl[2] = P.fr[2] = -.05; },
  collapse(P, c, t) { P.by = -.36; P.sq = .56 + sin(t * 2) * .02; P.wide = 1.22; P.lx = .1; P.hl = [-.85, -.05, .4]; P.hr = [.85, -.05, .4]; P.fl = [-.42, 0, .4]; P.fr = [.42, 0, .4]; P.fpl = P.fpr = -1; },
  wail(P, c, t) { const k = sin(t * 9); P.lx = -.28; P.sq = 1.02 + k * .05; P.hl = [-.5, 1.15 + k * .1, .45]; P.hr = [.5, 1.15 - k * .1, .45]; P.fl[1] = Math.max(0, k) * .15; P.fr[1] = Math.max(0, -k) * .15; },
  panic(P, c, t) { const k = t * 24; P.by = abs(sin(k / 2)) * .07; P.sq = 1.07; P.lz = sin(k) * .05; P.hl = [-.42, 1.55 + sin(k) * .1, .3]; P.hr = [.42, 1.55 - sin(k) * .1, .3]; P.fl[1] = Math.max(0, sin(k / 2)) * .16; P.fr[1] = Math.max(0, -sin(k / 2)) * .16; },
  point(P, c, t) { P.lx = .14; P.tw = -.3; P.hr = [.35, .95, 1.05 + sin(t * 14) * .05]; P.gr = 'point'; P.hl = [-.5, .35, -.15]; P.gl = 'fist'; P.fr[2] = .22; },
  think(P, c, t) { P.hr = [.24, c.H.face.my - .2, .62]; P.gr = 'point'; P.hl = [-.1, c.H.face.my - .42, .56]; P.gl = 'fist'; P.lz = .09 + sin(t * 1.6) * .03; },
  shrug(P, c, t) { P.hl = [-.88, .85, .4]; P.hr = [.88, .85, .4]; P.sq = .94 + sin(t * 3) * .015; P.lz = .1; },
  wave(P, c, t) { P.hr = [.72 + sin(t * 11) * .2, 1.7, .2]; P.lz = -.09; P.by = abs(sin(t * 5.5)) * .05; },
  thumbs(P, c, t) { P.hr = [.5, .85, .72]; P.gr = 'thumb'; P.lx = -.06; P.lz = -.06; P.by = abs(sin(t * 5)) * .04; },
  clap(P, c, t) { const k = abs(sin(t * 10 + c.seed)); P.hl = [-.08 - k * .3, .75, .62]; P.hr = [.08 + k * .3, .75, .62]; P.by = k * .05; },
  // --- game poses, driven by c.a (amounts) ---
  carry(P, c, t) { const s = c.a.strain || 0; P.hl = [-.62, 1.0 + (c.a.h || 0), .85]; P.hr = [.62, 1.0 + (c.a.h || 0), .85]; P.hroot = true; P.sq = 1 + (c.a.h || 0) * .16; P.lx = -.1 + (c.a.lean || 0) * .3; P.lz = (c.a.side || 0) * .25; P.fl[0] = -.33; P.fr[0] = .33; P.by = sin(t * 20 + c.seed) * .015 * (1 + s * 2); },
  dodge(P, c, t) { const l = c.a.lean || 0, d = c.a.duck || 0; P.lz = -l * .5; P.sq = 1 - d * .46; P.wide = 1 + d * .16; P.by = -d * .3; P.hl = [-.75 - abs(l) * .1, .8 + l * .6, .25]; P.hr = [.75 + abs(l) * .1, .8 - l * .6, .25]; P.fl[0] = -.34; P.fr[0] = .34; if (l > .3) P.fl[1] = .22 * l; if (l < -.3) P.fr[1] = -.22 * l; mimic(P, c); },
  mirror(P, c, t) { POSES.dodge(P, c, t); P.by += sin(t * 5) * .02; },
  hold(P, c, t) { P.hr = [.55, 1.15 + sin(t * 3) * .03, .25]; P.hrUp = true; P.hl = [-.55, .4, .1]; P.lz = -.04; },
  windup(P, c, t) { P.tw = -.65; P.lx = -.26; P.hr = [.75, 1.4, -.55]; P.hrUp = true; P.hl = [-.45, 1.0, .75]; P.gl = 'point'; P.sq = .95; P.fl = [-.2, .2, .35]; },
  throw(P, c, t) { P.tw = .7; P.lx = .5; P.hr = [.05, .75, 1.05]; P.hl = [-.6, .5, -.4]; P.sq = 1.08; P.fr = [.2, .1, -.4]; },
  balance(P, c, t) { const l = c.a.lean || 0; P.lz = -l * .45; P.hl = [-1.0, .95 + l * .55, .1]; P.hr = [1.0, .95 - l * .55, .1]; P.sq = .95; P.tw = 0; const f = t * 13; P.fl[1] = Math.max(0, sin(f)) * .13 * Math.min(1, abs(c.a.vel || 0)); P.fr[1] = Math.max(0, -sin(f)) * .13 * Math.min(1, abs(c.a.vel || 0)); },
  shove(P, c, t) { P.lx = .62; P.hl = [-.22, .7, 1.02]; P.hr = [.22, .7, 1.02]; P.sq = 1.14; P.fl = [-.2, .12, -.45]; P.fr = [.2, 0, .1]; },
  sit(P, c, t) { P.by = -.2; P.fl = [-.2, .12, .5]; P.fr = [.2, .12, .5]; P.fpl = P.fpr = -1.1; const b = sin(t * 3 + c.seed); P.sq = 1 + b * .02; P.hl = [-.55, .15, .35]; P.hr = [.55, .15, .35]; },
  sneeze(P, c, t) { const a = t < .55; P.lx = a ? -.45 : .6; P.sq = a ? 1.15 : .82; P.hl = a ? [-.4, .9, .5] : [-.8, .5, -.4]; P.hr = a ? [.4, .9, .5] : [.8, .5, -.4]; },
  present(P, c, t) { P.hr = [.95, 1.1, .4]; P.lz = -.08; P.hl = [-.3, .5, .5]; P.gl = 'fist'; P.by = abs(sin(t * 4)) * .03; },
  talk(P, c, t) { P.hl = [-.6, .75 + sin(t * 7) * .22, .45]; P.hr = [.6, .75 + sin(t * 8.3 + 1) * .22, .45]; P.by = abs(sin(t * 6)) * .05; P.lz = sin(t * 4.1) * .07; P.sq = 1 + sin(t * 12) * .025; },
  float(P, c, t) { P.hl = [-.35, 1.95, .1]; P.hr = [.35, 1.95, .1]; P.gl = P.gr = 'fist'; P.fl = [-.15, -.05, .05 + sin(t * 5) * .15]; P.fr = [.15, -.05, .05 - sin(t * 5) * .15]; P.lz = sin(t * 3) * .12; P.sq = 1.08; },
};

const spring = (s, i, target, k, d, dt) => { s.v[i] += ((target - s.x[i]) * k - s.v[i] * d) * dt; s.x[i] += s.v[i] * dt; };
const IX = { by: 0, sq: 1, lx: 2, lz: 3, tw: 4, wide: 5, hl: 6, hr: 9, fl: 12, fr: 15, fpl: 18, fpr: 19 };
const X = V(), Y = V(), Z = V(), Q = new THREE.Quaternion(), UP = V(0, 1, 0);

export class Hero {
  constructor(id, { name = '', shadowBlob = true } = {}) {
    const H = this.H = HEROES[id]; this.id = id; this.name = name || H.name; this.seed = Math.random() * 10; this.color = H.color;
    this.root = new THREE.Group(); this.tilt = new THREE.Group(); this.root.add(this.tilt); // tilt = tumbling pivot
    this.pivot = 0.95; this.tilt.position.y = this.pivot; this.inner = new THREE.Group(); this.inner.position.y = -this.pivot; this.tilt.add(this.inner);
    this.body = new THREE.Group(); this.leg = H.leg ?? LEG; this.body.position.y = this.leg; this.inner.add(this.body);
    const geo = G('body' + id, () => sculpt(H.body, H.b, LITE ? 0.056 : 0.05, true)); this.geo = geo;
    this.bodyMat = H.mat(); const bm = this.bodyMesh = new THREE.Mesh(geo, this.bodyMat); bm.castShadow = true; bm.receiveShadow = true; this.body.add(bm);
    if (H.fur && LITE) { const g = G('fur' + id, () => sculpt(H.body, H.b, 0.055)), n = 7, m = new THREE.InstancedMesh(g, liteFur(0.17), n), M = new THREE.Matrix4(); for (let i = 0; i < n; i++) m.setMatrixAt(i, M); g.setAttribute('fh', new THREE.InstancedBufferAttribute(Float32Array.from({ length: n }, (_, i) => (i + 1) / n), 1)); m.userData.fur = 1; m.frustumCulled = false; this.body.add(m); }
    else if (H.fur) for (let i = 1; i <= 11; i++) { const m = new THREE.Mesh(geo, furMat(i / 11, 0.17)); this.body.add(m); }
    this.gear = new THREE.Group(); this.body.add(this.gear); H.gear(this.gear);
    this.dangles = []; this.gear.traverse(o => { if (o.userData.dangle) for (const d of o.userData.dangle) this.dangles.push({ o: d, rx: d.rotation.x, rz: d.rotation.z, x: 0, v: 0, x2: 0, v2: 0 }); });
    this.capeMesh = this.gear.userData.cape;
    // face
    const f = H.face, D = geo.userData.sdf, lid = new THREE.Color((id === 'tuppence' ? '#e59a18' : id === 'queenie' ? '#e9d3a6' : id === 'doublea' ? '#d96f10' : id === 'val' ? '#4a4075' : H.face.lids || H.color));
    this.eyes = [];
    const white = G('mwhite', () => new THREE.MeshStandardMaterial({ map: canvasTex(64, 32, bloodshot), roughness: .35, emissive: '#8a7a40', emissiveIntensity: .1 }));
    const dark = G('mdark', () => new THREE.MeshStandardMaterial({ color: '#0a0705', roughness: .3 })), spark = G('mspark', () => new THREE.MeshBasicMaterial({ color: '#ffffff' }));
    const lidM = mat({ color: lid, roughness: 0.7, rim: 0.4 }), browM = mat({ color: id === 'val' ? '#ffffff' : id === 'doublea' ? '#1a1d2b' : H.face.brow ? new THREE.Color(H.face.brow) : lid.clone().multiplyScalar(0.33), roughness: 0.8 });
    this.lidM = lidM;
    for (const s of [-1, 1]) {
      const x = s * f.gap, y = f.y, z = frontZ(D, x, y) ?? 0.3; const e = new THREE.Group(); e.position.set(x, y, z - f.eye * 0.12 + (H.fur ? 0.05 : 0)); e.scale.set(1, 1.12, 0.62); e.rotation.y = s * 0.1;
      const w = new THREE.Mesh(G('eyew', () => new THREE.SphereGeometry(1, 28, 20)), white); w.scale.setScalar(f.eye); w.castShadow = false; e.add(w);
      const look = new THREE.Group(); const iris = new THREE.Mesh(G('iris', () => new THREE.SphereGeometry(1.015, 24, 8, 0, T, 0, 0.62).rotateX(Math.PI / 2)), dark); iris.scale.setScalar(f.eye);
      const h1 = new THREE.Mesh(G('hl', () => new THREE.SphereGeometry(1.04, 12, 6, 0, T, 0, 0.17).rotateX(Math.PI / 2)), spark); h1.scale.setScalar(f.eye); h1.rotation.set(-0.3, 0.26, 0); const h2 = new THREE.Mesh(G('hl2', () => new THREE.SphereGeometry(1.04, 10, 5, 0, T, 0, 0.09).rotateX(Math.PI / 2)), spark); h2.scale.setScalar(f.eye); h2.rotation.set(0.28, -0.22, 0);
      if (!LITE) look.add(iris, h1, h2); e.add(look);
      const lg = new THREE.Group(); const l = new THREE.Mesh(G('lid', () => new THREE.SphereGeometry(1.1, 24, 12, 0, T, 0, Math.PI / 2)), lidM); l.scale.setScalar(f.eye); lg.add(l); e.add(lg);
      const l2 = new THREE.Mesh(G('lid2', () => new THREE.SphereGeometry(1.085, 24, 12, 0, T, Math.PI / 2, Math.PI / 2)), lidM); l2.scale.setScalar(f.eye); e.add(l2);
      const br = new THREE.Mesh(G('brow', () => sculpt((a, b, c, k) => k.add(S.cap(a, b - 0.02 * (1 - (a / 0.2) ** 2), c, -0.17, 0, 0, 0.17, 0, 0, 0.05, 0.05), 0, '#ffffff'), [-0.26, -0.1, -0.1, 0.26, 0.12, 0.1], 0.03)), browM); br.scale.set(f.eye / 0.21, f.eye / 0.21, 1); br.castShadow = false;
      const bz = frontZ(D, x, y + f.eye * 1.35) ?? z; const bg = new THREE.Group(); bg.position.set(x, y + f.eye * 1.42, Math.max(bz, z) + 0.05 + (H.fur ? 0.1 : 0)); bg.add(br); this.body.add(bg);
      this.body.add(e); this.eyes.push({ s, e, w, look, iris, lid: lg, l2, br, bg, by: bg.position.y });
    }
    const mg = new THREE.PlaneGeometry(2, 2, 16, 12), mp = mg.attributes.position; const mh = f.mw * 0.86;
    for (let i = 0; i < mp.count; i++) { const x = mp.getX(i) * f.mw, y = f.my + mp.getY(i) * mh; mp.setXYZ(i, x, y, (frontZ(D, x, y) ?? frontZ(D, x * 0.8, y) ?? 0.2) + 0.014 + (H.fur ? 0.045 : 0)); }
    this.mouthM = mouthMat(f.lip); this.mouth = new THREE.Mesh(mg, this.mouthM); this.mouth.renderOrder = 2; this.body.add(this.mouth);
    // limbs
    const bands = H.stripes?.map(c => new THREE.Color(c)), lm = mat({ color: bands ? '#ffffff' : H.limb, vertexColors: !!bands, roughness: 0.75, rim: 0.7 }); const gm = this.gloveM = mat({ color: H.glove, vertexColors: true, roughness: 0.6, rim: 0.8 }), sm = this.shoeM = mat({ color: H.shoe, vertexColors: true, pat: 'sole', c2: '#fbf6ff', roughness: 0.42, clearcoat: 0.5, rim: 0.7 });
    this.arms = [new Limb(lm, 0.105, 0.075, bands), new Limb(lm, 0.105, 0.075, bands)]; this.legs = [new Limb(lm, 0.12, 0.095, bands), new Limb(lm, 0.12, 0.095, bands)];
    this.hands = [0, 1].map(i => { const g = new THREE.Group(); const m = new THREE.Mesh(glove('open'), gm); m.castShadow = true; m.scale.set(i ? -1.12 : 1.12, 1.12, 1.12); if (i) m.scale.x = -1.12; g.add(m); g.userData.m = m; return g; });
    this.feet = [0, 1].map(() => { const m = new THREE.Mesh(shoe(), sm); m.castShadow = true; m.scale.setScalar(1.08 * (H.foot ?? 1)); return m; });
    for (const o of [...this.arms, ...this.legs]) this.inner.add(o.mesh); this.inner.add(...this.hands, ...this.feet);
    if (shadowBlob) { this.blob = new THREE.Mesh(G('blobg', () => new THREE.PlaneGeometry(2.1, 2.1).rotateX(-Math.PI / 2)), new THREE.MeshBasicMaterial({ map: G('blobt', () => canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(10,0,40,.62)'); r.addColorStop(.5, 'rgba(10,0,40,.3)'); r.addColorStop(1, 'rgba(10,0,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); })), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); this.blob.position.y = 0.02; this.root.add(this.blob); }
    if (LITE) this.skin = new HeroSkin(this, Object.keys(GLOVES).map(glove), G('low' + id, () => sculpt(H.body, H.b, 0.08)));
    // state
    this.pose = 'idle'; this.poseT = 0; this.a = {}; this.speed = 0; this.runPhase = Math.random() * 6; this.face = { ...FACES.neutral }; this.faceName = 'neutral'; this.ft = 0;
    this.s = { x: new Float32Array(20), v: new Float32Array(20) }; this.s.x[1] = this.s.x[5] = 1; this.stiff = 190; this.damp = 17; this.hop = this.hv = 0; this.hi = null;
    this.blink = 2 + Math.random() * 3; this.lookAt = null; this.sac = [0, 0]; this.sacT = 0; this.talkT = 0; this.wind = 0; this.last = V(); this.creamed = [];
    this.root.userData.hero = this; for (let i = 0; i < 40; i++) this.step(0.016);
  }
  act(pose, face, hold) { if (pose !== this.pose) { this.pose = pose; this.poseT = 0; } if (face) this.feel(face, hold); return this; }
  feel(f, hold = 0) { if (hold) { this.held = { f, t: hold }; } else this.faceName = f; return this; }
  squash(k = 0.6, v = -5) { this.s.x[1] = k; this.s.v[1] = v; return this; }
  /** On the spot, on top of whatever a game is doing with this character, so it works in every one of them. Neither makes a sound. */
  jump() { if (this.hop) return false; this.hv = 6.6; this.hop = .01; this.hi = { pose: 'air', t: 1 }; this.squash(1.3, 3).feel('joy', .6); return true; }
  emote(pose, face) { this.hi = { pose, t: 1.5 }; this.squash(.65).feel(face, 1.5); }
  say(sec) { this.talkT = sec; return this; }
  setName(n) { this.name = n; return this; }
  /** Shot on twelves: the body holds each pose, trembles a little between them, and only the place it stands in is smooth. */
  update(dt) {
    if (this.hop || this.hv) { this.hv -= 23 * dt; this.hop += this.hv * dt; if (this.hop <= 0) { this.hop = this.hv = 0; this.squash(.72); if (this.hi?.pose === 'air') this.hi = null; } this.inner.position.y = this.hop - this.pivot; } if (this.hi && (this.hi.t -= dt) <= 0) this.hi = null;
    this.held12 = (this.held12 || 0) + Math.min(dt, .1); if (this.held12 < 1 / FPS) return; const n = Math.min(3, Math.ceil(this.held12 / .045)), d = this.held12 / n; this.held12 = 0; for (let i = 0; i < n; i++) this.step(d);
    const b = this.pose === 'collapse' ? .4 : 1; this.boil = [(Math.random() - .5) * .035 * b, (Math.random() - .5) * .05 * b, (Math.random() - .5) * .03 * b]; this.body.rotation.x += this.boil[0]; this.body.rotation.z += this.boil[2]; this.body.rotation.y += this.boil[1];
  }
  step(dt) {
    dt = Math.min(dt, 0.05); const H = this.H, h = this.s, P = { by: 0, sq: 1, lx: 0, lz: 0, tw: 0, wide: 1, hl: [-(H.w + .26), H.sh - .34, .16], hr: [H.w + .26, H.sh - .34, .16], fl: [-.21, 0, .02], fr: [.21, 0, .02], fpl: 0, fpr: 0, gl: 'open', gr: 'open' };
    this.poseT += dt; this.runPhase += dt * (6 + this.speed * 1.9); { const q = this.hi?.pose || this.pose; (H.pose?.[q] || POSES[q])(P, this, this.poseT); }
    // body-space reach scales with how wide the character is
    const steps = dt > 0.02 ? 2 : 1, d = dt / steps;
    for (let s = 0; s < steps; s++) { for (const k of ['by', 'sq', 'lx', 'lz', 'tw', 'wide']) spring(h, IX[k], P[k], k === 'sq' ? 260 : this.stiff, k === 'sq' ? 13 : this.damp, d); for (const k of ['hl', 'hr', 'fl', 'fr']) for (let i = 0; i < 3; i++) spring(h, IX[k] + i, P[k][i], 330, 24, d); spring(h, 18, P.fpl, 300, 26, d); spring(h, 19, P.fpr, 300, 26, d); }
    const x = h.x, sq = clamp(x[1], .3, 1.7), wd = clamp(x[5], .6, 1.6) / Math.sqrt(sq); this.body.position.y = this.leg * clamp(.35 + .65 * sq, .3, 1.2) + x[0]; this.body.scale.set(wd, sq, wd); this.body.rotation.set(x[2], x[4], x[3]); this.body.updateMatrix();
    const m = this.body.matrix;
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, k = i ? 9 : 6; X.set(s * H.w * .92, H.sh, 0).applyMatrix4(m); Y.set(x[k], x[k + 1], x[k + 2]); if (!P.hroot) Y.applyMatrix4(m); else Y.y += this.leg;
      const L = 1.02 + Math.max(0, H.w - .45) * .6; const dd = X.distanceTo(Y), R = L * 1.5; if (dd > R) Y.lerp(X, 1 - R / dd);
      this.arms[i].set(X.x, X.y, X.z, Y.x, Y.y, Y.z, L * .5 + dd * .32, s * .75, -.55, -.35);
      const hd = this.hands[i]; hd.position.copy(Y); const e = this.arms[i].end; if ((i && P.hrUp) || P.hroot) Q.setFromUnitVectors(UP, Z.set(0, 1, .12).normalize()); else Q.setFromUnitVectors(UP, e); hd.quaternion.slerp(Q, 1 - Math.exp(-dt * 22));
      const g = glove(i ? P.gr : P.gl); if (hd.userData.m.geometry !== g) hd.userData.m.geometry = g;
      const f = i ? 15 : 12; X.set(s * .2, .02, 0).applyMatrix4(m); const fy = Math.max(0, x[f + 1]) + Math.max(0, x[0] - .25) * .5; const ft = this.feet[i]; ft.position.set(x[f], fy, x[f + 2]); ft.rotation.set(x[18 + i], s * .22, 0);
      this.legs[i].set(X.x, X.y, X.z, x[f], fy + .26, x[f + 2] - .02, this.leg - .18, s * .1, 0, .9);
    }
    // cloth and dangly things follow late
    this.root.getWorldPosition(X); const vy = (X.y - this.last.y) / Math.max(dt, .001), vv = Math.hypot(X.x - this.last.x, X.z - this.last.z) / Math.max(dt, .001); this.last.copy(X); const sp = Math.min(vv, 12);
    for (const q of this.dangles) { q.v += ((-h.v[0] * .05 - h.v[1] * .06 - clamp(vy, -9, 9) * .02 + sp * .03 - q.x) * 120 - q.v * 7) * dt; q.x += q.v * dt; q.v2 += ((-h.v[3] * .12 - h.v[4] * .06 - q.x2) * 120 - q.v2 * 7) * dt; q.x2 += q.v2 * dt; q.o.rotation.x = q.rx + clamp(q.x, -.8, .8); q.o.rotation.z = q.rz + clamp(q.x2, -.8, .8); }
    if (this.capeMesh) { const { base, w } = this.capeMesh.userData.cape, a = this.capeMesh.geometry.attributes.position, t = shared.uTime.value; this.wind += (sp * .13 + clamp(-vy, -2, 8) * .1 - this.wind) * Math.min(1, dt * 6); for (let i = 0; i < a.count; i++) { const bx = base[i * 3], by = base[i * 3 + 1], u = -by / 1.05; const fl = 1 + u * .55; a.setXYZ(i, bx * fl, by * (1 - Math.min(.5, this.wind * .3) * u), -u * u * (.22 + this.wind * .9) + (bx / w) ** 2 * .5 * (1 - u * .5) + sin(u * 5 - t * (4 + this.wind * 9) + bx * 3) * .045 * u * (1 + this.wind * 2)); } a.needsUpdate = true; this.capeMesh.geometry.computeVertexNormals(); }
    this.updateFace(dt);
    if (this.blob) { const y = this.root.position.y - (this.groundY ?? this.root.position.y); this.blob.position.y = .02 - y; this.blob.material.opacity = clamp(1 - y / 5) * (this.hideBlob ? 0 : 1); this.blob.scale.setScalar(clamp(1 - y * .08, .4, 1) * this.root.scale.x ** 0); }
  }
  updateFace(dt) {
    let fn = this.faceName; if (this.held) { fn = this.held.f; if ((this.held.t -= dt) <= 0) this.held = null; } const F = FACES[fn] || FACES.neutral, f = this.face, H = this.H, k = 1 - Math.exp(-dt * 20); for (const q of FK) f[q] = lerp(f[q] || 0, F[q] || 0, k);
    this.blink -= dt; let bl = 1; if (this.blink < .13) bl = abs(this.blink - .065) / .065; if (this.blink < 0) this.blink = 1.6 + Math.random() * 3.6; this.sacT -= dt; if (this.sacT < 0) { this.sacT = .5 + Math.random() * 2; this.sac = [(Math.random() - .5) * .5, (Math.random() - .5) * .25]; }
    let lx = this.sac[0], ly = this.sac[1]; if (this.lookAt) { this.body.worldToLocal(X.copy(this.lookAt)); X.y -= H.face.y; X.normalize(); lx = clamp(Math.atan2(X.x, Math.max(.15, X.z)), -.62, .62); ly = clamp(X.y, -.5, .5); }
    this.lx = lerp(this.lx || 0, lx, 1 - Math.exp(-dt * 16)); this.ly = lerp(this.ly || 0, ly, 1 - Math.exp(-dt * 16)); this.spinA = (this.spinA || 0) + dt * 14 * f.spin;
    const open = clamp(f.eo * (F.eo > 1.1 ? 1 : bl) * (H.face.lid ? 1 - H.face.lid * (f.eo < 1.05 ? 1 : 0) : 1), 0, 1.35);
    for (const e of this.eyes) { e.look.rotation.set(-this.ly + sin(this.spinA) * .35 * f.spin, this.lx + cos(this.spinA) * .35 * f.spin, 0); e.iris.scale.setScalar(H.face.eye); e.look.scale.set(1, 1, 1); const pu = .72 + .28 * f.pu; const pz = Math.sqrt(1 - (.581 * Math.min(pu, 1)) ** 2) / .814 * 1.01; if (LITE) e.pu = pu; else e.look.children.forEach((c, i) => c.scale.set(H.face.eye * (i ? 1 : pu), H.face.eye * (i ? 1 : pu), H.face.eye * pz));
      const cl = 1 - Math.min(open, 1); e.lid.rotation.set(lerp(-.62, 1.5, cl ** 1.6), 0, 0); e.lid.rotation.order = 'ZXY'; e.lid.rotation.z = -e.s * f.lt * .75; e.l2.rotation.x = lerp(.75, .02, clamp(cl * cl * 1.2)) - (f.sm > .7 && f.op > .3 ? .22 : 0); e.e.scale.set(1 + (Math.max(open, 1) - 1) * .5, 1.12 + (Math.max(open, 1) - 1) * .8, .62);
      e.bg.position.y = e.by + f.by + (e.s > 0 ? f.brow1 * .5 : 0); e.br.rotation.z = e.s * f.br * .8 + (e.s > 0 ? f.brow1 * .5 : 0); }
    let op = f.op; if (this.talkT > 0) { this.talkT -= dt; op = Math.max(op * .4, .15 + .75 * abs(sin(this.poseT * 17) * sin(this.poseT * 7.3 + 1))); } const u = this.mouthM.uniforms; u.sm.value = f.sm; u.op.value = op; u.mw.value = f.mw; u.wob.value = f.wob; u.tg.value = Math.max(f.tg, this.talkT > 0 ? .7 : 0); u.skew.value = f.skew; u.grit.value = f.grit;
  }
  flash(v) { this.bodyMat.userData.u.uFlash.value = v; }
  /** Boots, gloves, eyes: what is left when somebody bursts. */
  spares() { const eye = G('spareeye', () => merge([[new THREE.IcosahedronGeometry(1, 1), '#d8cb9c'], [new THREE.SphereGeometry(.6, 7, 4), '#0a0705', at(0, 0, .5)], [new THREE.CylinderGeometry(.16, .1, 1.3, 5), '#8c1a18', at(0, 0, -1.4, Math.PI / 2)]])), em = G('sparem', () => mat({ vertexColors: true, roughness: .45, mute: 0 })); const l = []; for (let i = 0; i < 2; i++) { const e = new THREE.Mesh(eye, em), g = new THREE.Mesh(glove(i ? 'open' : 'point'), this.gloveM), f = new THREE.Mesh(this.feet[i].geometry, this.shoeM); e.scale.setScalar(this.H.face.eye); g.scale.setScalar(1.1); f.scale.setScalar(1.08 * (this.H.foot ?? 1)); l.push(e, g, f); } for (const m of l) m.castShadow = true; return l; }
  // canteen food or blood, applied generously
  cream(n = 1, blood = false) {
    if (this.creamed.length > 9) return () => false;
    const D = this.geo.userData.sdf, H = this.H, M = blood ? G('mblood', () => mat({ color: '#8c0b08', roughness: .45, mute: 0 })) : G('mcream', () => mat({ color: '#8f6f3e', roughness: .5, mute: .2 }));
    const g = G('creamg', () => sculpt((x, y, z, c) => { c.add(S.ell(x, y, z, .42, .36, .14), 0, '#ffffff'); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .28 + .13 * sin(i * 7); c.add(S.sphere(x - cos(a) * r, y - sin(a) * r, z, .11 + .05 * sin(i * 3)), .08, '#ffffff'); } c.add(S.cap(x, y, z, -.18, -.2, 0, -.2, -.58, .01, .075, .05), .06, '#ffffff').add(S.cap(x, y, z, .16, -.2, 0, .17, -.48, .01, .07, .045), .06, '#ffffff').add(S.sphere(x + .05, y - .08, z - .1, .15), .08, '#ffffff'); }, [-.65, -.72, -.22, .65, .6, .3], .045));
    for (let i = 0; i < n; i++) { const x = (Math.random() - .5) * .75, y = H.face.y - .2 + (Math.random() - .5) * .6, m = new THREE.Mesh(g, M); m.position.set(x, y, (frontZ(D, x, y) ?? .3) + .05); m.rotation.z = Math.random() * .8 - .4; m.scale.setScalar(.001); m.userData.s = .62 + Math.random() * .25; m.castShadow = true; this.body.add(m); this.creamed.push(m); }
    let t = 0; const grow = dt => { t += dt; for (const m of this.creamed) { const s = m.userData.s, k = Math.min(1, t * 9); m.scale.setScalar(Math.max(m.scale.x, s * k * (1 + .25 * sin(Math.min(t * 9, 3.14))))); } return t < .5; }; return grow;
  }
  clean() { for (const m of this.creamed) this.body.remove(m); this.creamed = []; }
  handWorld(i, out = V()) { return this.hands[i].localToWorld(out.set(0, .3, 0)); }
  headWorld(out = V()) { return this.body.localToWorld(out.set(0, this.H.top, 0)); }
  faceWorld(out = V()) { return this.body.localToWorld(out.set(0, this.H.face.y, .3)); }
}
