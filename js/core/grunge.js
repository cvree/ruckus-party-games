// The look: a first-generation console found in a flooded factory. Numbers and shader pieces every other file shares.
import * as THREE from 'three';
/** Lines in the picture, poses a second, and how much coarser everything is modelled than it was drawn. */
export const LINES = 320, POSES = 12, COARSE = 1.55;
/** The colours of the place. Anything drawn on a canvas is not dirtied by the shaders, so it should use these. */
export const C = { ink: '#14110d', paper: '#d9cdae', hazard: '#e3a81b', blood: '#8e1410', red: '#b3261a', rust: '#7a3d1c', steel: '#6d746f', dark: '#2b2a25', moss: '#5c6b45', bone: '#cfc3a0' };
export const ps1 = { uSnap: { value: new THREE.Vector2(280, 160) }, uMute: { value: 1 }, uSm: { value: 0 } }; // uSm 1 is the title screen: no chunks, no trembling, round things look round (Engine.sharp)
/** Corners land on whole pixels, so things tremble when the camera moves. */
export const SNAP = '\nif(uSm<.5){ float sw=max(gl_Position.w,1e-4); gl_Position.xy=floor(gl_Position.xy/sw*uSnap+.5)/uSnap*sw; }';
/** Chunky texels, flat faces, dirt, rust, and colours that have been left outside. tx: texels per unit, m: how much of that applies. */
export const texel = (tx, p = 'vP') => `mix(floor(${p}*${tx.toFixed(1)}+.37)/${tx.toFixed(1)},${p},uSm)`;
export const GRUNGE = `vec3 grunge(vec3 c,vec3 p,float m){ float l=dot(c,vec3(.2126,.7152,.0722)), hi=max(c.r,max(c.g,c.b))+1e-4; float w=clamp((c.r-c.b)/hi*1.25,0.,1.);
 vec3 cold=mix(l*vec3(.86,1.,.9),c,.3), warm=mix(l*vec3(1.35,.95,.55),c,.72); vec3 k=mix(c,mix(cold,warm,w)*.62,m);
 float a=ns(p*.9+3.),b=ns(p*2.7),d=ns(p*vec3(3.1,.55,3.1)+7.); float dirt=smoothstep(.35,.85,a*.55+b*.45), rust=smoothstep(.62,.8,d*.65+a*.35);
 k*=mix(1.,.5+.62*(1.-dirt),.35+.6*m); k=mix(k,(l*.5+.05)*vec3(.62,.24,.08),rust*(.1+.55*m)); return k*(.93+.14*ns(p*9.)); }`;
/** A sliver of a triangle has no facing. Without the guard it is not a number, and the bloom smears one bad pixel over the whole picture. */
export const FACET = '\n{ vec3 fN=cross(dFdx(vViewPosition)*1e3,dFdy(vViewPosition)*1e3); float fL=dot(fN,fN); if(uSm<.5) normal=fL>1e-12?fN*inversesqrt(fL):vec3(0.,0.,1.); }';
/** Fewer sides on everything round. */
export const sides = (n, most = 10) => Math.max(3, Math.min(n, most));
