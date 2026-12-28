// Renderer, lighting, post-processing and the camera operator.
import * as THREE from 'three';
import { EffectComposer } from '../../vendor/post/EffectComposer.js';
import { RenderPass } from '../../vendor/post/RenderPass.js';
import { UnrealBloomPass } from '../../vendor/post/UnrealBloomPass.js';
import { ShaderPass } from '../../vendor/post/ShaderPass.js';
import { shared } from './materials.js';
import { LITE } from './device.js';
import { LiteView, Pace } from './lite.js';
import { clamp, lerp } from './sdf.js';
import { LINES, ps1 } from './grunge.js';

const Grade = {
  uniforms: { tDiffuse: { value: null }, exposure: { value: 1 }, vig: { value: 0.42 }, sat: { value: .95 }, grit: { value: 1 }, flash: { value: 0 }, focus: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, uTime: shared.uTime, asp: { value: 1.78 }, fade: { value: 0 }, sm: ps1.uSm },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 vUv; uniform sampler2D tDiffuse; uniform float exposure,vig,sat,grit,flash,focus,uTime,asp,fade,sm; uniform vec3 tint;
  vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  float bayer(vec2 p){ vec2 a=mod(floor(p),2.), b=mod(floor(p*.5),2.); float i=mod(a.x*2.+a.y*3.,4.), j=mod(b.x*2.+b.y*3.,4.); return (i*4.+j+.5)/16.; }
  float hs(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
  void main(){ vec2 d=vUv-.5; vec3 c;
    if(focus>.01){ c=vec3(0.); for(int i=0;i<8;i++){ float s=1.-focus*.045*float(i)/7.; c+=texture2D(tDiffuse,.5+d*s).rgb; } c/=8.; } else c=texture2D(tDiffuse,vUv).rgb;
    c*=exposure*tint*.66; vec3 a=aces(c); float m=max(c.r,max(c.g,c.b)); vec3 hue=c/max(m,1e-4)*aces(vec3(m)); c=mix(a,hue,.45);
    float l=dot(c,vec3(.2126,.7152,.0722)); c=max(mix(vec3(l),c,sat),0.); c=mix(c,c*c*(3.-2.*c),.22);
    float v=length(d*vec2(asp*.62,1.)); c*=1.-vig*smoothstep(.35,.95,v)*1.3;
    if(focus>.01){ float an=atan(d.y,d.x*asp); float ln=hs(vec2(floor(an*46.),floor(uTime*18.))); float r=length(d*vec2(asp,1.)); c+=vec3(1.,.97,.9)*step(.86,ln)*smoothstep(.52,.95,r)*focus*.5; }
    c=mix(c,c*vec3(1.05,1.,.84)+vec3(.0,.0035,.001),grit); c=mix(c,vec3(1.,.95,.82),flash); c*=1.-fade;
    c=mix(c*12.92,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); c+=(hs(floor(gl_FragCoord.xy)+floor(uTime*12.))-.5)*.035*grit*(1.-sm);
    float lv=mix(31.,255.,sm); c=floor(clamp(c,0.,1.)*lv+bayer(gl_FragCoord.xy))/lv; gl_FragColor=vec4(c,1.); }`,
};

// If the browser takes the graphics away (iPhones do this to a tab left in the
// background), start the page again once it is in view. The party code survives in the tab.
function watch(canvas) {
  let t = 0; const again = () => { clearTimeout(t); t = setTimeout(() => { if (document.hidden) return; let n = []; try { n = JSON.parse(sessionStorage.rk_lost || '[]').filter(x => Date.now() - x < 60000); if (n.length < 3) { sessionStorage.rk_lost = JSON.stringify([...n, Date.now()]); if (LITE) sessionStorage.rk_step = Math.min(5, n.length * 2 + (+sessionStorage.rk_step || 0)); } } catch { /* private mode */ } if (n.length < 3) location.reload(); }, 400); };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); again(); document.addEventListener('visibilitychange', again); });
}

export class Engine {
  constructor(canvas) {
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', ...(LITE && { depth: false, stencil: false }) }); watch(canvas);
    r.shadowMap.enabled = true; r.shadowMap.type = LITE ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap; r.toneMapping = THREE.NoToneMapping; r.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(38, 1.78, 0.3, 260);
    const sun = this.sun = new THREE.DirectionalLight('#f2f0c4', 3.4); sun.castShadow = true; sun.shadow.mapSize.setScalar(1024); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.035; sun.shadow.radius = 5; this.sunDir = new THREE.Vector3(-9, 17, 12); this.shadowSize(12);
    this.hemi = new THREE.HemisphereLight('#9fb0a0', '#5a3a20', 0.85); this.back = new THREE.DirectionalLight('#ff9440', 1.7); this.back.position.set(8, 9, -14);
    this.spot = new THREE.SpotLight('#fff3d0', 0, 40, 0.24, 0.5, 0); this.spot.position.set(0, 18, 9); this.spotGoal = 0;
    if (LITE) { this.scene.add(sun, sun.target, this.hemi); this.lite = new LiteView(this, Grade); this.u = this.lite.u; this.u.uTime = shared.uTime; } else { this.scene.add(sun, sun.target, this.hemi, this.back, this.spot, this.spot.target);
    this.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 }));
    this.composer.addPass(new RenderPass(this.scene, this.cam)); this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.34, 0.6, 1.4); this.composer.addPass(this.bloom); this.grade = new ShaderPass(Grade); this.composer.addPass(this.grade); this.u = this.grade.uniforms; }
    this.u.sm = ps1.uSm; this.sm = 0;
    // camera state
    this.pos = new THREE.Vector3(0, 6, 18); this.tgt = new THREE.Vector3(0, 1.5, 0); this.fov = 38; this.goal = { p: this.pos.clone(), t: this.tgt.clone(), f: 38, k: 3 }; this.trauma = 0; this.time = 0; this.slow = 1; this.slowT = 0; this.flashV = 0; this.focusV = 0; this.focusG = 0; this.dim = 0; this.dimG = 0; this.scale = 1; this.ft = 16; this.acc = 0; this.q = 1; this.drift = 1;
    this.resize(); addEventListener('resize', () => this.resize());
  }
  shadowSize(s) { const c = this.sun.shadow.camera; c.left = c.bottom = -s; c.right = c.top = s; c.near = 1; c.far = 60; c.updateProjectionMatrix(); }
  resize() {
    if (this.sm) return this.fit(); // a few hundred lines, scaled up by a whole number so every pixel stays square
    const w = innerWidth || 1280, h = innerHeight || 720, d = devicePixelRatio || 1, f = Math.max(1, Math.round(Math.min(w, h) * d / (LINES * (this.q < .7 ? .75 : 1)))), W = Math.ceil(w * d / f), H = Math.ceil(h * d / f); this.size(w, h, W, H);
  }
  size(w, h, W, H) {
    if (W !== this.W || H !== this.H) { this.W = W; this.H = H; this.r.setPixelRatio(1); this.r.setSize(W, H, false); ps1.uSnap.value.set(W / 2, H / 2); if (LITE) this.lite.size(W, H); else { this.composer.setPixelRatio(1); this.composer.setSize(W, H); this.bloom.setSize(W / 2, H / 2); } } this.cam.aspect = w / h; this.u.asp.value = w / h; this.cam.updateProjectionMatrix();
  }
  /** The title screen is drawn at the screen's own sharpness, up to 1080 lines (900 on a phone), with soft edges. Games never are: that look is theirs.
   *  Each of the two keeps its own idea of what this device can manage, so a slow title screen does not make the games coarser. */
  sharp(on) {
    on = on ? 1 : 0; if (on === this.sm) return; this.sm = ps1.uSm.value = on; this.r.domElement.style.imageRendering = on ? 'auto' : ''; const o = this.other || { q: 1, settled: false, pace: LITE && new Pace(this.lite.pace.l) }; this.other = { q: this.q, settled: this.settled, pace: LITE && this.lite.pace }; this.q = o.q; this.settled = o.settled; this.acc = this.fr = 0;
    if (LITE) { this.lite.pace = o.pace; o.pace.skip = 30; this.q = o.pace.step[0]; } for (const t of LITE ? [this.lite.rt] : [this.composer.renderTarget1, this.composer.renderTarget2]) { t.samples = on ? 4 : 0; t.dispose(); } this.resize();
  }
  fit() { const w = innerWidth || 1280, h = innerHeight || 720, d = devicePixelRatio || 1, k = Math.min(d, (LITE ? 900 : 1080) / Math.min(w, h)) * this.q; this.size(w, h, Math.round(w * k), Math.round(h * k)); }
  env() { // what shiny things reflect: a dark hall, two strip lights and something burning
    const s = new THREE.Scene(); const add = (w, h, c, i, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 p; void main(){p=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 p; void main(){ vec3 c=mix(vec3(.16,.10,.06),vec3(.34,.33,.26),smoothstep(-.5,.05,p.y)); c=mix(c,vec3(.24,.30,.26),smoothstep(0.,.65,p.y)); gl_FragColor=vec4(c,1.);}' })));
    add(22, 3, '#eef3c8', 9, -10, 22, 14); add(22, 3, '#eef3c8', 6, 12, 24, 2); add(6, 16, '#ff8a34', 4, 26, 4, -10); add(4, 12, '#9fc0a0', 1.6, -26, 6, -8);
    const g = new THREE.PMREMGenerator(this.r); this.scene.environment = g.fromScene(s, 0.03, 0.1, 100, LITE ? { size: 128 } : undefined).texture; if (LITE) g.dispose(); this.scene.environmentIntensity = 0.62;
  }
  mood(m = {}) { this.moodG = m; } // colours lerped in update
  shot(p, t, f = 38, k = 3, cut = false) { this.goal.p.set(...p); this.goal.t.set(...t); this.goal.f = f; this.goal.k = k; if (cut) { this.pos.copy(this.goal.p); this.tgt.copy(this.goal.t); this.fov = f; } }
  shake(a) { this.trauma = Math.min(1, this.trauma + a); }
  slowmo(s, sec) { this.slow = s; this.slowT = sec; }
  flash(v = 0.7) { this.flashV = v; }
  tick(raw) { // returns game dt
    if (this.slowT > 0) { this.slowT -= raw; if (this.slowT <= 0) this.slow = 1; } this.time += raw; shared.uTime.value += raw * (0.3 + 0.7 * this.slow); return raw * this.slow;
  }
  update(raw) {
    const g = this.goal, k = 1 - Math.exp(-raw * g.k); this.pos.lerp(g.p, k); this.tgt.lerp(g.t, k); this.fov = lerp(this.fov, g.f, k); this.trauma = Math.max(0, this.trauma - raw * 1.7); const s = this.trauma ** 2, t = this.time;
    const asp = this.cam.aspect, fv = asp < 1.6 ? 2 * Math.atan(Math.tan(this.fov * Math.PI / 360) * Math.min(1.9, 1.7 / asp)) * 180 / Math.PI : this.fov;
    this.cam.position.copy(this.pos); const dr = 0.12 * this.drift; this.cam.position.x += Math.sin(t * 0.4) * dr + (Math.sin(t * 61) + Math.sin(t * 37)) * 0.25 * s; this.cam.position.y += Math.sin(t * 0.53) * dr * 0.6 + (Math.sin(t * 53) + Math.sin(t * 41)) * 0.25 * s; this.cam.lookAt(this.tgt); this.rollV = lerp(this.rollV || 0, this.roll || 0, 1 - Math.exp(-raw * 5)); this.cam.rotation.z += Math.sin(t * 47) * 0.05 * s + this.rollV; if (Math.abs(this.cam.fov - fv) > 0.01) { this.cam.fov = fv; this.cam.updateProjectionMatrix(); }
    this.flashV *= Math.exp(-raw * 7); this.focusV = lerp(this.focusV, this.focusG, 1 - Math.exp(-raw * 8)); this.dim = lerp(this.dim, this.dimG, 1 - Math.exp(-raw * 4)); this.u.flash.value = this.flashV; this.u.focus.value = this.focusV; const L = 1 - this.dim * 0.82; const N = this.nextFl = (this.nextFl ?? 6) - raw; if (N < 0) { this.nextFl = 5 + Math.random() * 9; this.fl = 1; } this.fl = Math.max(0, (this.fl || 0) - raw * 2.4); const fk = this.steady ? 1 : 1 - .3 * Math.sin(Math.min(1, this.fl * 1.2) * Math.PI); /* the lights are not well: one soft dip now and then, never a strobe */ this.fk = fk; this.u.sat.value = this.pure ? 1.1 : .95; this.u.grit.value = this.pure ? .2 : 1; this.sun.intensity = 3.4 * L * (this.sunK ?? 1) * fk; this.hemi.intensity = 1.05 * L; this.back.intensity = 1.7 * (1 - this.dim * 0.5); this.scene.environmentIntensity = 0.75 * (1 - this.dim * 0.7); this.scene.backgroundIntensity = L; this.u.vig.value = 0.42 + this.dim * 0.5; shared.uRimPow.value = 1 - this.dim * 0.25;
    this.spot.intensity = lerp(this.spot.intensity, this.spotGoal, 1 - Math.exp(-raw * 6)); this.sun.position.copy(this.sun.target.position).add(this.sunDir);
  }
  /** three.js throws a shader away with the last thing that used it, and then has to build it again the next time. That was a hitch
   *  with every shockwave ring. There are about a hundred, so they are all kept. */
  keep() { const l = this.r.info.programs; if (l.length === this.kept) return; for (const p of l) if (!p.kept) { p.kept = true; p.usedTimes++; } this.kept = l.length; }
  /** Get the shaders of everything in the scene ready, hidden things too. Only worth calling while something covers the screen. */
  warm() { if (!LITE) this.r.compile(this.scene, this.cam); this.keep(); }
  render(raw) {
    this.keep();
    if (LITE) { const p = this.lite.pace; if (!this.lockQ && p.tick(raw)) { this.q = p.step[0]; this.resize(); try { if (p.probe === null && !this.sm) sessionStorage.rk_step = p.l; } catch { /* private mode */ } } this.lite.render(); return; }
    // keep it smooth: drop resolution, not frames
    this.acc += raw; this.fr = (this.fr || 0) + 1; if (this.acc > 2.5 && !this.lockQ) { const fps = this.fr / this.acc; if (fps < 40 && this.q > 0.5) { this.q = Math.max(0.5, this.q - 0.15); this.resize(); } else if (fps > 57 && this.q < 1 && !this.settled) { this.q = Math.min(1, this.q + 0.08); this.settled = this.q >= 1 || fps < 59; this.resize(); } this.acc = 0; this.fr = 0; }
    this.composer.render(raw);
  }
}
export const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
