// Stylised physically-based materials: bold colour, soft bevel light, a rim
// glow on every edge, and procedural fabric/metal/crisp detail.
import * as THREE from 'three';

export const shared = { uTime: { value: 0 }, uRim: { value: new THREE.Color('#bfe6ff') }, uRimPow: { value: 1 } };

const PAT = {
  none: 'return c;',
  knit: `float a=atan(p.x,p.z)*uP.x; float v=p.y*uP.y; float fu=fract(a); float w=abs(fu-.5);
    float s=sin(6.2831*(v+w*1.1)); h=(1.-smoothstep(.30,.5,w))*(.62+.38*s); 
    return c*(.74+.34*h);`,
  argyle: `float a=atan(p.x,p.z)/6.2831*uP.x; float v=p.y*uP.y; vec2 q=vec2(a,v); vec2 f=fract(q)-.5; float d=abs(f.x)+abs(f.y);
    float e=fwidth(d)*1.2; vec3 k=mix(uC2,c,smoothstep(.5-e,.5+e,d)); if(p.y<uP.z||p.y>uP.w) k=c;
    float l1=abs(fract(a+v+.5)-.5), l2=abs(fract(a-v+.5)-.5); float ln=min(l1,l2); 
    float dash=step(.35,fract((a-v)*4.))*step(ln,.022); if(p.y>uP.z&&p.y<uP.w) k=mix(k,vec3(1.,.95,.8),dash);
    float r=sin(atan(p.x,p.z)*42.); h=.5+.5*r; return k*(.86+.14*h);`,
  chip: `float n=ns(p*7.)*.6+ns(p*17.)*.4; float r=sin(p.x*22.+ns(p*3.)*2.); h=.5+.35*r+n*.5;
    float sp=smoothstep(.66,.72,ns(p*13.+4.)); c=mix(c,uC2,sp*.85); float br=smoothstep(.55,.8,ns(p*2.3+9.)); 
    return mix(c,c*vec3(.93,.62,.3),br*.45)*(.9+.12*r);`,
  scuff: `float n=ns(p*vec3(3.,30.,3.)); float e=smoothstep(.72,.8,ns(p*5.)*.6+n*.4); h=n*.25-e*.4; return mix(c,c*.72,e*.5);`,
  weave: `vec3 q=p*uP.x; float a=sin(q.x*6.2831)*sin(q.z*6.2831+q.y*6.2831); float b=sin((q.x+q.y)*6.2831); h=.5+.3*a+.2*b; 
    float n=ns(p*uP.y); return c*(.88+.13*h)*(.93+.14*n);`,
  sole: `return dot(c,vec3(1.))<.012?uC2:c;`,
  velvet: `float n=ns(p*uP.y)*.6+ns(p*uP.y*2.7)*.4; h=n*.6; return c*(.80+.36*n);`,
  wood: `float g=sin((p.x*uP.x+ns(p*vec3(1.5,1.,9.)*uP.y)*5.)*3.); h=.5+.3*g; return c*(.9+.12*g);`,
  stage: `float r=length(p.xz); float a=atan(p.x,p.z); float seg=a/6.2831*uP.x; float e=fwidth(seg);
    float st=smoothstep(.25-e,.25+e,abs(fract(seg)-.5)); vec3 k=mix(c,uC2,st);
    float star=cos(a*5.)*.5+.5; float sr=mix(1.05,2.3,pow(star,1.4)); float fe=fwidth(r)*1.5;
    float ring=smoothstep(uP.y-fe,uP.y,r)-smoothstep(uP.y+.22,uP.y+.22+fe,r); k=mix(k,uC3,ring);
    float disc=1.-smoothstep(3.0-fe,3.0,r); k=mix(k,uC3,disc); float dd=1.-smoothstep(2.78-fe,2.78,r); k=mix(k,c*.8,dd); k=mix(k,uC3,1.-smoothstep(sr-fe,sr,r));
    float n=ns(p*2.3)*.5+ns(p*7.)*.5; float w=sin(p.x*70.)*sin(p.z*70.); h=.5+.25*w; 
    float sti=smoothstep(.06,.03,abs(r-(uP.y-.18)))*step(.4,fract(a*22.)); k=mix(k,vec3(1.,.97,.85),sti*.9);
    return k*(.88+.2*n);`,
};

export function mat(o = {}) {
  const { pat = 'none', p = [6, 6, 0, 1], c2 = '#ffffff', c3 = '#ffffff', bump = 0, rim = 0.55, sat = 1, ...rest } = o;
  const M = new THREE.MeshPhysicalMaterial({ roughness: 0.6, metalness: 0, ...rest });
  M.userData.u = { uP: { value: new THREE.Vector4(...p) }, uC2: { value: new THREE.Color(c2) }, uC3: { value: new THREE.Color(c3) }, uRimK: { value: rim }, uFlash: { value: 0 } };
  M.onBeforeCompile = s => {
    Object.assign(s.uniforms, M.userData.u, shared);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vP; uniform vec4 uP; uniform vec3 uC2,uC3,uRim; uniform float uRimK,uFlash,uTime,uRimPow;
float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 pat(vec3 p,vec3 c,inout float h){${PAT[pat]}}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat ph=0.; diffuseColor.rgb=pat(vP,diffuseColor.rgb,ph);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
${bump ? `{ vec3 sp=-vViewPosition; vec3 sx=dFdx(sp), sy=dFdy(sp); vec2 dh=vec2(dFdx(ph),dFdy(ph))*${bump.toFixed(4)}; float fade=1.-smoothstep(.2,.9,fwidth(ph));
 vec3 r1=cross(sy,normal), r2=cross(normal,sx); float dt=dot(sx,r1); vec3 gr=sign(dt)*(dh.x*r1+dh.y*r2)*fade; normal=normalize(abs(dt)*normal-gr); }` : ''}`)
      .replace('#include <opaque_fragment>', `{ vec3 V=normalize(vViewPosition); float fr=pow(1.-clamp(dot(normal,V),0.,1.),2.6);
 vec3 wn=inverseTransformDirection(normal,viewMatrix); outgoingLight+=mix(uRim,diffuseColor.rgb*2.,.35)*fr*uRimK*uRimPow*smoothstep(-.35,.7,wn.y);
 outgoingLight+=diffuseColor.rgb*.10*(1.-smoothstep(-.6,.6,wn.y)); outgoingLight=mix(outgoingLight,vec3(2.2),uFlash); }
#include <opaque_fragment>`);
  };
  M.customProgramCacheKey = () => pat + bump;
  return M;
}

export const glow = (color, k = 2.5) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
