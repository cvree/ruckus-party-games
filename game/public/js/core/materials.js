// Dirty materials: flat faces, chunky texels, muted colour, a sick light on every
// edge, and procedural fabric/metal/crisp detail. The recipe is in grunge.js.
// Options worth knowing: tx is texels per unit, mute 0..1 is how filthy and faded.
import * as THREE from 'three';
import { LITE } from './device.js';
import { ps1, SNAP, GRUNGE, FACET, texel } from './grunge.js';

export const shared = { uTime: { value: 0 }, uRim: { value: new THREE.Color('#b9c49a') }, uRimPow: { value: 1 } };

const PAT = {
  none: 'return c;',
  knit: `float a=atan(p.x,p.z)*uP.x; float v=p.y*uP.y; float fu=fract(a); float w=abs(fu-.5);
    float s=sin(6.2831*(v+w*1.1)); h=(1.-smoothstep(.30,.5,w))*(.62+.38*s); 
    return c*(.74+.34*h);`,
  argyle: `float a=atan(p.x,p.z)/6.2831*uP.x; float v=p.y*uP.y; vec2 q=vec2(a,v); vec2 f=fract(q)-.5; float d=abs(f.x)+abs(f.y);
    float e=(fwidth(d)*1.2+1e-4); vec3 k=mix(uC2,c,smoothstep(.5-e,.5+e,d)); if(p.y<uP.z||p.y>uP.w) k=c;
    float l1=abs(fract(a+v+.5)-.5), l2=abs(fract(a-v+.5)-.5); float ln=min(l1,l2); 
    float dash=step(.35,fract((a-v)*4.))*step(ln,.022); if(p.y>uP.z&&p.y<uP.w) k=mix(k,vec3(1.,.95,.8),dash);
    float r=sin(atan(p.x,p.z)*42.); h=.5+.5*r; return k*(.86+.14*h);`,
  chip: `float n=ns(p*7.)*.6+ns(p*17.)*.4; float r=sin(p.x*22.+ns(p*3.)*2.); h=.5+.35*r+n*.5;
    float sp=smoothstep(.66,.72,ns(p*13.+4.)); c=mix(c,uC2,sp*.85); float br=smoothstep(.55,.8,ns(p*2.3+9.)); 
    return mix(c,c*vec3(.93,.62,.3),br*.45)*(.9+.12*r);`,
  scuff: `float n=ns(p*vec3(3.,30.,3.)); float e=smoothstep(.72,.8,ns(p*5.)*.6+n*.4); h=n*.25-e*.4; return mix(c,c*.72,e*.5);`,
  weave: `vec3 q=p*uP.x; float a=sin(q.x*6.2831)*sin(q.z*6.2831+q.y*6.2831); float b=sin((q.x+q.y)*6.2831); h=.5+.3*a+.2*b; 
    float n=ns(p*uP.y); return c*(.88+.13*h)*(.93+.14*n);`,
  jail: `h=0.; return p.y<uP.z&&fract(p.y*uP.x+uP.y)<.5?uC2*step(.01,dot(c,vec3(1.))):c;`, // stripes up to the neck, uP.z
  sole: `return dot(c,vec3(1.))<.012?uC2:c;`,
  velvet: `float n=ns(p*uP.y)*.6+ns(p*uP.y*2.7)*.4; h=n*.6; return c*(.80+.36*n);`,
  wood: `float g=sin((p.x*uP.x+ns(p*vec3(1.5,1.,9.)*uP.y)*5.)*3.); h=.5+.3*g; return c*(.9+.12*g);`,
  stage: `float r=length(p.xz), a=atan(p.x,p.z); vec2 q=p.xz*1.6; vec2 f=fract(q+.5*floor(q.yx))-.5; float tread=step(abs(f.x+f.y),.13)*step(abs(f.x-f.y),.42);
    vec3 k=c*(.86+.3*tread); float plate=min(abs(fract(p.x/4.6+.5)-.5),abs(fract(p.z/4.6+.5)-.5)); k*=mix(.45,1.,smoothstep(.0,.014,plate));
    float haz=step(.5,fract((a*r*.42+r*.6))); float ring=step(uP.y,r)*step(r,uP.y+.95); k=mix(k,mix(uC3,uC2,haz),ring); k*=1.-.75*step(abs(r-uP.y),.05);
    float drain=1.-step(1.15,r); k=mix(k,vec3(.012)+.09*step(.5,fract(p.x*3.2)),drain); k=mix(k,c*.45,step(1.15,r)*step(r,1.34));
    float st=smoothstep(.55,.75,ns(p*.62+11.)*.7+ns(p*2.1)*.3); h=0.; return mix(k,k*vec3(.5,.36,.3),st*.8);`,
};

export function mat(o = {}) {
  if (LITE) return liteMat(o);
  const { pat = 'none', p = [6, 6, 0, 1], c2 = '#ffffff', c3 = '#ffffff', rim = 0.55, sat, bump, clearcoat, clearcoatRoughness, sheen, sheenColor, sheenRoughness, tx = 9, mute = 1, ...rest } = o;
  const M = new THREE.MeshStandardMaterial({ metalness: 0, ...rest, roughness: Math.max(.45, rest.roughness ?? .6) });
  M.userData.u = { uP: { value: new THREE.Vector4(...p) }, uC2: { value: new THREE.Color(c2) }, uC3: { value: new THREE.Color(c3) }, uRimK: { value: rim * .4 }, uFlash: { value: 0 } };
  M.onBeforeCompile = s => {
    Object.assign(s.uniforms, M.userData.u, shared, ps1);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP; uniform vec2 uSnap; uniform float uSm;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;').replace('#include <project_vertex>', '#include <project_vertex>' + SNAP);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vP; uniform vec4 uP; uniform vec3 uC2,uC3,uRim; uniform float uRimK,uFlash,uTime,uRimPow,uSm;
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 pat(vec3 p,vec3 c,inout float h){${PAT[pat]}}
${GRUNGE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat ph=0.; { vec3 tp=${texel(tx)}; diffuseColor.rgb=grunge(pat(tp,diffuseColor.rgb,ph),tp,${mute.toFixed(2)}); }`)
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>' + FACET)
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition); float fr=pow(1.-clamp(dot(normal,V),0.,1.),2.6);
 vec3 wn=inverseTransformDirection(normal,viewMatrix); outgoingLight+=mix(uRim,diffuseColor.rgb*2.,.35)*fr*uRimK*uRimPow*smoothstep(-.35,.7,wn.y);
 outgoingLight+=diffuseColor.rgb*.10*(1.-smoothstep(-.6,.6,wn.y)); outgoingLight=mix(outgoingLight,vec3(1.7,.3,.2),uFlash); }
#include <opaque_fragment>`);
  };
  M.customProgramCacheKey = () => pat + tx + '/' + mute;
  return M;
}

// ---------------------------------------------------------------- phone tier
// The same look with less arithmetic: one specular lobe instead of three, noise
// from a small texture, the soft fill light as six colours, the blue back light
// and the spotlight as a few lines instead of full lights, nine shadow taps.
const v3 = (x, y, z) => `vec3(${x},${y},${z})`;
export const lite = {
  u: { uSpotP: { value: new THREE.Vector3() }, uSpotD: { value: new THREE.Vector3(0, -1, 0) }, uSpotI: { value: 0 }, uBackI: { value: 1.7 }, uN: { value: null } },
  skin: n => `attribute vec4 aM; attribute vec4 aP; uniform mat4 uPart[${n}]; uniform vec4 uL[12]; mat4 skM; vec3 skP,skN;
void sk(){ int i=int(aP.x+.5); if(abs(aP.y-5.)<.5){ i*=3; vec3 a=uL[i].xyz,m=uL[i+1].xyz,b=uL[i+2].xyz; float t=position.x,s=1.-t; vec3 T=normalize(s*(m-a)+t*(b-m)+vec3(0.,1e-5,0.)), N=cross(m-a,b-m);
 if(dot(N,N)<1e-7) N=abs(T.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.); N=normalize(N-T*dot(N,T)); skN=N*position.y+cross(T,N)*position.z; skP=s*s*a+2.*s*t*m+t*t*b+skN*mix(uL[i].w,uL[i+1].w,t); skM=uPart[0]; }
 else { skM=uPart[i]; skP=position; skN=normal; } }
vec3 skNormal(){ vec3 a=skM[0].xyz,b=skM[1].xyz,c=skM[2].xyz; return normalize(a*(skN.x/max(dot(a,a),1e-9))+b*(skN.y/max(dot(b,b),1e-9))+c*(skN.z/max(dot(c,c),1e-9))); }`,
};
if (LITE) {
  const n = 256, r = new Uint8Array(n * n), d = new Uint8Array(n * n * 4); let s = 77; for (let i = 0; i < n * n; i++) r[i] = (s = s * 16807 % 2147483647) >> 8; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = (y * n + x) * 4; d[i] = r[y * n + x]; d[i + 1] = r[(y + 17) % n * n + (x + 37) % n]; d[i + 3] = 255; }
  const t = lite.u.uN.value = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  const K = THREE.ShaderChunk, sub = (k, a, b) => { const q = K[k].replace(a, b); if (q === K[k]) console.warn('phone tier: shader chunk changed', k); K[k] = q; };
  // shadows: 3x3 taps weighted to a smooth edge
  sub('shadowmap_pars_fragment', /#elif defined\( SHADOWMAP_TYPE_PCF_SOFT \)[\s\S]*?#elif defined\( SHADOWMAP_TYPE_VSM \)/, `#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
   vec2 ts=1./shadowMapSize, sp=shadowCoord.xy*shadowMapSize, sf=fract(sp), sb=(floor(sp)+.5)*ts; vec3 wx=vec3(1.-sf.x,1.,sf.x), wy=vec3(1.-sf.y,1.,sf.y); shadow=0.;
   for(int y=0;y<3;y++) shadow+=wy[y]*dot(wx,vec3(texture2DCompare(shadowMap,sb+ts*vec2(-1.,float(y-1)),shadowCoord.z),texture2DCompare(shadowMap,sb+ts*vec2(0.,float(y-1)),shadowCoord.z),texture2DCompare(shadowMap,sb+ts*vec2(1.,float(y-1)),shadowCoord.z))); shadow*=.25;
  #elif defined( SHADOWMAP_TYPE_VSM )`);
  // the studio reflections, averaged over each half of the sky (worked out from Engine.env)
  sub('envmap_physical_pars_fragment', '#ifdef USE_ENVMAP', `#ifdef USE_ENVMAP
   vec3 fill(vec3 n){ vec3 q=n*n; return q.x*(n.x>0.?${v3(.32, .28, .2)}:${v3(.24, .27, .22)})+q.y*(n.y>0.?${v3(.4, .43, .35)}:${v3(.13, .09, .055)})+q.z*(n.z>0.?${v3(.36, .33, .25)}:${v3(.22, .18, .13)}); }`);
  sub('envmap_physical_pars_fragment', 'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );', 'vec3 envMapColor=fill(worldNormal);');
  sub('envmap_physical_pars_fragment', 'PI * envMapColor.rgb', 'PI * envMapColor');
  sub('envmap_physical_pars_fragment', 'vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );', 'if(roughness>.68) return fill(reflectVec)*envMapIntensity; vec4 envMapColor = textureCubeUV( envMap, reflectVec, roughness );');
  sub('cube_uv_reflection_fragment', 'float mipF = fract( mip );', 'mip=floor(mip+.5); float mipF=0.;');
}
function liteMat({ skin = 0, ub = false, ...o } = {}) {
  const { pat = 'none', p = [6, 6, 0, 1], c2 = '#ffffff', c3 = '#ffffff', bump, rim = 0.55, sat, clearcoat, clearcoatRoughness, sheen, sheenColor, sheenRoughness, tx = 9, mute = 1, ...rest } = o;
  const M = new THREE.MeshStandardMaterial({ metalness: 0, ...rest, roughness: Math.max(.45, rest.roughness ?? .6) });
  const u = M.userData.u = { uP: { value: new THREE.Vector4(...p) }, uC2: { value: new THREE.Color(c2) }, uC3: { value: new THREE.Color(c3) }, uRimK: { value: rim * .4 }, uFlash: { value: 0 } }; M.userData.o = o; M.userData.key = JSON.stringify({ ...o, color: 0, emissive: 0, emissiveIntensity: 0 });
  if (skin) Object.assign(u, { uPart: { value: new Float32Array(skin * 16) }, uL: { value: new Float32Array(48) }, uLook: { value: new THREE.Matrix3() }, uPu: { value: 1 } }); if (ub) M.vertexColors = true;
  M.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, shared, lite.u, ps1); const V = (a, b) => { s.vertexShader = s.vertexShader.replace(a, b); }, F = (a, b) => { s.fragmentShader = s.fragmentShader.replace(a, b); };
    const sole = pat === 'sole' && M.vertexColors; V('#include <common>', `#include <common>\nvarying vec3 vP; uniform vec2 uSnap; uniform float uSm;${sole ? ' varying float vS;' : ''}${ub ? (skin ? lite.skin(skin) + ' varying float vK;' : 'attribute vec4 aM;') + ' varying vec4 vM;' : ''}`);
    V('#include <project_vertex>', '#include <project_vertex>' + SNAP); F('#include <normal_fragment_begin>', '#include <normal_fragment_begin>' + FACET);
    if (skin) { V('#include <beginnormal_vertex>', 'sk(); vec3 objectNormal=skNormal();'); V('#include <begin_vertex>', 'vec3 transformed=(skM*vec4(skP,1.)).xyz; vP=position; vM=aM*vec4(1.,1.,2.,4.); vK=aP.y;'); } else V('#include <begin_vertex>', `#include <begin_vertex>\nvP=position;${ub ? ' vM=aM*vec4(1.,1.,2.,4.);' : ''}${sole ? ' vS=color.r;' : ''}`);
    F('#include <common>', `#include <common>
varying vec3 vP; uniform vec4 uP; uniform vec3 uC2,uC3,uRim,uSpotP,uSpotD; uniform float uRimK,uFlash,uTime,uRimPow,uSpotI,uBackI,uSm; uniform sampler2D uN;${sole ? ' varying float vS;' : ''}${ub ? ' varying vec4 vM;' : ''}${skin ? ' varying float vK; uniform mat3 uLook; uniform float uPu;' : ''}
float ns(vec3 x){ vec3 i=floor(x),f=fract(x); f=f*f*(3.-2.*f); vec2 r=textureLod(uN,(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.,0.).rg; return mix(r.x,r.y,f.z); }
vec3 pat(vec3 p,vec3 c,inout float h){${sole ? 'return mix(uC2,c/max(vS,.2),smoothstep(.3,.6,vS));' : PAT[pat]}}
${GRUNGE}`);
    if (skin) F('#include <color_fragment>', `#include <color_fragment>
float ph=0.; vec3 tp=${texel(tx)}, gE=vec3(0.), lk=normalize(vP)*uLook; float lr=length(lk.xy), lw=fwidth(lr)+.004;
if(vK>.5&&vK<1.5) diffuseColor.rgb=pat(tp,diffuseColor.rgb,ph); if(vK<2.5||vK>3.5) diffuseColor.rgb=grunge(diffuseColor.rgb,tp,${mute.toFixed(2)});
if(vK>2.5&&vK<3.5){ float e=lk.z>0.?1.-smoothstep(.59*uPu-lw,.59*uPu+lw,lr):0.; float vein=smoothstep(.62,.7,ns(lk*vec3(7.,7.,3.)))*smoothstep(.6,.95,lr); diffuseColor.rgb=mix(mix(vec3(.72,.66,.44),vec3(.5,.05,.03),vein),vec3(.004,.002,.002),e); gE=vec3(.05,.045,.025)*(1.-e);
 float g=min(length(lk-vec3(.2571,.2855,.9233))-.17,length(lk-vec3(-.2184,-.2697,.9379))-.09); gE+=1.-smoothstep(-lw,lw,g); }
else if(vK>5.5){ vec3 q=vP*9.; float n=ns(vP*6.); diffuseColor.rgb*=(.94+.05*sin(q.x*6.2831)*sin((q.y+q.z)*6.2831)+.03*sin((q.x+q.y)*6.2831))*(.93+.14*n); }`);
    else F('#include <color_fragment>', `#include <color_fragment>\nfloat ph=0.; { vec3 tp=${texel(tx)}; diffuseColor.rgb=grunge(pat(tp,diffuseColor.rgb,ph),tp,${mute.toFixed(2)}); }`);
    if (ub) { F('#include <roughnessmap_fragment>', 'float roughnessFactor=vM.x;'); F('#include <metalnessmap_fragment>', 'float metalnessFactor=vM.y;'); F('#include <emissivemap_fragment>', `totalEmissiveRadiance+=diffuseColor.rgb*vM.w${skin ? '+gE' : ''};`); }
    F('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition); float fr=1.-clamp(dot(normal,V),0.,1.); fr=pow(fr,2.6); vec3 wn=inverseTransformDirection(normal,viewMatrix), wv=(vec4(vViewPosition,0.)*viewMatrix).xyz, kd=diffuseColor.rgb*(1.-metalnessFactor);
 const vec3 BL=${v3(.4332, .4873, -.7581)}; float nb=max(dot(wn,BL),0.), nh=max(dot(wn,normalize(BL+normalize(wv))),0.), a4=max(roughnessFactor*roughnessFactor,.05); a4*=a4; float dd=nh*nh*(a4-1.)+1.; vec3 f0=mix(vec3(.04),diffuseColor.rgb,metalnessFactor);
 outgoingLight+=vec3(1.,.3,.07)*uBackI*nb*(kd*.3183+f0*min(a4/(dd*dd)*.08,4.));
 if(uSpotI>.01){ vec3 tl=normalize(uSpotP-cameraPosition+wv); outgoingLight+=vec3(1.,.896,.631)*uSpotI*smoothstep(.9713,.9928,dot(-tl,uSpotD))*max(dot(wn,tl),0.)*(kd*.3183+f0*.12); }
 outgoingLight+=mix(uRim,diffuseColor.rgb*2.,.35)*fr*${ub ? 'vM.z' : 'uRimK'}*uRimPow*smoothstep(-.35,.7,wn.y);
 outgoingLight+=diffuseColor.rgb*.10*(1.-smoothstep(-.6,.6,wn.y)); outgoingLight=mix(outgoingLight,vec3(1.7,.3,.2),uFlash); }
#include <opaque_fragment>`);
  };
  M.customProgramCacheKey = () => 'L' + pat + tx + '/' + mute + (ub ? 'u' : '') + skin; return M;
}
/** A phone-tier material whose colour, shine and glow come from the geometry. */
export const uber = o => { const { color, emissive, emissiveIntensity, metalness, roughness, clearcoat, sheen, ...q } = o; return liteMat({ ...q, ub: true }); };

export const glow = (color, k = 2.5) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
