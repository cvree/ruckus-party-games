// DON'T DROP GERALD. Everyone tips their own tray. Most bells wins.
import * as THREE from 'three';
import { mat } from '../core/materials.js';
import { sculpt, clamp, lerp, S as D } from '../core/sdf.js';
import { merge, at } from '../core/geo.js';
import { pick, shuffle } from '../show.js';

const R = 5.3, BR = .84, HR = .92, SEC = 45, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), HOLES = [[-2.5, 1.5], [2.7, .9], [.3, -2.6], [-.3, 3.9]]; let G;
// next bell is always a proper journey away
const far = a => { a = shuffle(a); const o = [a.shift()]; while (a.length) { const l = o[o.length - 1]; a.sort((p, q) => Math.hypot(q[0] - l[0], q[1] - l[1]) - Math.hypot(p[0] - l[0], p[1] - l[1])); o.push(a.splice(Math.random() * Math.min(2, a.length) | 0, 1)[0]); } return o; };
const geos = () => G ||= (() => {
  const lathe = (a, n) => new THREE.LatheGeometry(a.map(p => new THREE.Vector2(...p)), n);
  const rim = merge([[lathe([[0, -.3], [R - .1, -.3], [R + .35, -.1], [R + .52, .42], [R + .34, .5], [R + .12, .08], [R - .05, 0]], 56), '#ffffff'], ...HOLES.map(([x, z]) => [new THREE.TorusGeometry(HR + .04, .13, 8, 28).rotateX(Math.PI / 2), '#8a4dff', at(x, .04, z)])]);
  const holes = merge(HOLES.map(([x, z]) => [new THREE.CircleGeometry(HR, 28).rotateX(-Math.PI / 2), '#12052e', at(x, .02, z)]));
  const ball = sculpt((x, y, z, c) => { const r = Math.hypot(x, y, z); c.add(r - BR - .05 * Math.sin(x * 5 + 1) * Math.sin(y * 5) * Math.sin(z * 5 + 2), 0, '#b5522b'); c.paint(Math.max(0, Math.sin(x * 7) * Math.sin(y * 6 + 1) * Math.sin(z * 7)) * 1.4, '#6d2a14'); c.paint(y > .3 + .12 * Math.sin(Math.atan2(x, z) * 5) ? 1 : 0, '#ee3a22'); for (const s of [-1, 1]) { c.add(D.sphere(x - s * .28, y - .18, z - .7, .25), .01, '#ffffff'); c.paint(Math.hypot(x - s * .27, y - .17, z - .95) < .14 ? 1 : 0, '#160a22'); } c.paint(Math.hypot(x, (y + .24) * 1.2, z - .85) < .2 ? 1 : 0, '#160a22'); }, [-1.02, -1.02, -1.02, 1.02, 1.02, 1.12], .072);
  const bell = merge([[lathe([[0, 1.1], [.26, 1.07], [.45, .83], [.56, .43], [.8, .1], [.83, 0], [.66, .03]], 28), '#ffffff'], [new THREE.SphereGeometry(.17, 12, 8), '#ffffff', at(0, 1.2, 0)]]);
  const cloth = mat({ color: '#fff4dc', roughness: .85, rim: .1 }), ob = cloth.onBeforeCompile; cloth.onBeforeCompile = s => { ob(s); s.fragmentShader = s.fragmentShader.replace('diffuseColor.rgb=pat(vP,diffuseColor.rgb,ph);', 'vec2 q=vP.xz*.5; vec2 e=fwidth(q); vec2 k=smoothstep(.25-e,.25+e,abs(fract(q)-.5)); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.13,.08),k.x*.5+k.y*.42-k.x*k.y*.1); float r=length(vP.xz); diffuseColor.rgb*=1.-.3*smoothstep(4.5,5.3,r);'); }; cloth.customProgramCacheKey = () => 'cloth2';
  return { rim, holes, ball, bell, disc: new THREE.CircleGeometry(R, 56).rotateX(-Math.PI / 2), cloth, beam: new THREE.CylinderGeometry(.95, .95, 5, 24, 1, true), spot: new THREE.RingGeometry(.85, 1.15, 28).rotateX(-Math.PI / 2) };
})();

export class Tilt {
  static info = { name: 'Don’t Drop Gerald', tag: 'A meatball on a tray. Tip him into the bells.', verb: 'TIP IT' };
  constructor(S) { this.S = S; this.on = false; this.t = 0; this.g = new THREE.Group(); S.E.scene.add(this.g); this.spots = far([[3.7, -2.4], [-3.7, -.9], [1.2, 1.7], [-2.2, -3.4], [3.6, 2.9], [-2.8, 3.4], [.1, -.5]]); }
  tray(p, x, z, s) {
    const q = geos(), t = p.t = { g: new THREE.Group(), s, x: 0, z: 0, vx: 0, vz: 0, y: BR, fall: 0, drop: false, tx: 0, ty: 0, n: 0, falls: 0, i: 0, bk: 0 }; const g = t.g; g.position.set(x, 1.62, z); g.scale.setScalar(s);
    const rim = new THREE.Mesh(q.rim, mat({ color: p.color, vertexColors: true, metalness: .3, roughness: .28, clearcoat: .8, rim: .8 })); rim.castShadow = rim.receiveShadow = true; const cloth = new THREE.Mesh(q.disc, q.cloth); cloth.receiveShadow = true; cloth.userData.noBatch = 1; const holes = new THREE.Mesh(q.holes, this.hm ||= new THREE.MeshBasicMaterial({ color: '#12052e' }));
    t.ball = new THREE.Mesh(q.ball, this.bm ||= mat({ vertexColors: true, roughness: .38, clearcoat: .6, rim: .6 })); t.ball.castShadow = true; t.bell = new THREE.Group(); const b = new THREE.Mesh(q.bell, this.gm ||= mat({ color: '#ffa400', vertexColors: true, metalness: .25, roughness: .22, clearcoat: 1, rim: .9, emissive: '#ff7a00', emissiveIntensity: .3 })); b.castShadow = true;
    const beam = new THREE.Mesh(q.beam, this.xm ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, blending: THREE.AdditiveBlending, vertexShader: 'varying float h; void main(){h=uv.y; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float h; void main(){gl_FragColor=vec4(vec3(1.,.6,.1)*pow(1.-h,2.)*.6,1.);}' })); beam.position.y = 2.5; const spot = new THREE.Mesh(q.spot, this.sm ||= new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb000').multiplyScalar(1.3), transparent: true, opacity: .55, depthWrite: false })); spot.position.y = .03; t.bell.add(b, beam, spot); g.add(rim, cloth, holes, t.ball, t.bell); this.g.add(g); this.bellTo(t);
  }
  bellTo(t) { [t.bx, t.bz] = this.spots[t.i++ % this.spots.length]; t.bk = 0; }
  async play() {
    const { S } = this, P = S.players, n = P.length, two = n > 4, a = two ? Math.ceil(n / 2) : n;
    await S.intro({ name: 'Don’t Drop Gerald', how: 'Tip your tray. Roll him into the bells, not the holes.', song: 'sneak', mood: 'day', set: () => {
      P.forEach((p, i) => { const back = i < a, m = back ? a : n - a, k = back ? i : i - a, s = two ? .385 : .47, w = two ? (back ? 5.1 : 4.85) : 5.9, x = (k - (m - 1) / 2) * w, z = two ? (back ? -2.6 : 3.7) : 2; this.tray(p, x, z, s); S.put(p, x, 0, z - R * s - .92, 0); p.hero.act('carry', 'effort'); S.ui.tag(p, p.name, 0); }); S.E.shadowSize(12); S.E.shot([0, 15.5, 15.5], [0, .4, .3], two ? 38 : 32, 2, true); } });
    S.E.shot([0, 13.6, 14.6], [0, .7, two ? .4 : 0], two ? 38 : 30, 1.4); for (const p of P) S.screen(p, { k: 'move', m: 'tilt', go: 0 });
    S.ui.help(S.local ? '[mouse] or [W] [A] [S] [D] tip your tray' : ''); S.val_(pick(['This is Gerald. He is a meatball, and he trusts you.', 'Every one of you has been issued a Gerald. Do not get attached.'])); const ck = S.ui.clock(); S.ui.panel(ck); ck.set(SEC); this.warm = 1; await S.countdown('TIP IT!'); this.on = true; this.warm = 0; for (const p of P) S.screen(p, { k: 'move', m: 'tilt', go: 1 }); S.W.hypeG = .5;
    await S.until(() => { ck.set(SEC - this.t); if (!this.hot && this.t > SEC - 11) { this.hot = true; S.A.speed(1.18); S.val_('Ten seconds. Panic neatly.'); } return this.t >= SEC; }); this.on = false; S.A.speed(1); S.A.song(null); S.ui.help(''); S.ui.panel(); S.A.play('whistle');
    const r = S.rank(P, p => p.t.n * 100 - p.t.falls), w = r[0]; P.forEach(p => p.hero.feel(w.includes(p) ? 'joy' : r[r.length - 1].includes(p) ? 'wail' : 'neutral')); await S.wait(.7); S.place(r); const c = w[0], X = c.hero.root.position; S.confettiWin(c); S.E.shot([X.x * .8, 3.6, X.z + 8], [X.x, 1.7, X.z], 32, 3); this.g.visible = true; S.ui.untag(); S.ui.slam(w.length > 1 ? 'A DEAD HEAT' : `${c.name.toUpperCase()} WINS`, w.length > 1 ? `${w.map(p => p.name).join(' and ')}, ${c.t.n} bells each` : `${c.t.n} bells. ${c.t.falls ? c.t.falls === 1 ? 'One Gerald lost' : c.t.falls + ' Geralds lost' : 'Not a single Gerald lost'}`, { t: 3, size: 'lo' }); await S.wait(3.2);
  }
  mouseAxis(p, m) { if (!this.on || !p.t) return null; const v = p.t.g.position.clone().project(this.S.E.cam); return [(m.x - v.x) * 4.5, (m.y - v.y) * 4]; }
  bot(p, dt) { // aim for the bell, lean away from holes, wobble according to talent
    const b = p.t; p.bt = (p.bt || 0) - dt; if (p.bt > 0) return; p.bt = .14 + Math.random() * .22; const k = .75 + p.skill * .5; let ax = (b.bx - b.x) * .2 * k - b.vx * .3, az = (b.bz - b.z) * .2 * k - b.vz * .3;
    for (const [hx, hz] of HOLES) { const dx = b.x - hx, dz = b.z - hz, d = Math.hypot(dx, dz) || .1; if (d < 2.3) { const f = (2.3 - d) * .9 * k, gx = b.bx - b.x, gz = b.bz - b.z, side = Math.sign(dx * gz - dz * gx) || 1, into = -(dx * gx + dz * gz) > 0 ? 1.2 : 0; ax += (dx - dz * side * into) / d * f; az += (dz + dx * side * into) / d * f; } }
    const e = 1.5 - p.skill * 1.1; ax += (Math.random() - .5) * e; az += (Math.random() - .5) * e; const l = Math.max(1, Math.hypot(ax, az)); const q = .42 + p.skill * .38; p.axis.x = ax / l * q; p.axis.y = -az / l * q;
  }
  update(dt) {
    const { S } = this; if (this.on) this.t += dt; const st = Math.min(dt, .033);
    for (const p of S.players) {
      const b = p.t; if (!b) continue; if (this.on && p.bot) this.bot(p, dt); const live = (this.on || this.warm) && !p.away, k = 1 - Math.exp(-dt * 11); b.tx = lerp(b.tx, live ? p.axis.x : 0, k); b.ty = lerp(b.ty, live ? p.axis.y : 0, k); const tx = b.tx * .26, tz = -b.ty * .26; b.g.rotation.set(tz, 0, -tx); const X = b.g.position, s = b.s;
      if (this.on) {
        if (b.fall > 0) { b.fall += dt; b.y -= dt * (7 + b.fall * 20); if (b.fall > .85) { b.fall = 0; b.y = 9; b.drop = true; b.x = b.z = 0; b.vx = b.vz = 0; } }
        else if (b.drop) { b.y -= dt * 17; if (b.y <= BR) { b.y = BR; b.drop = false; S.A.play('thud', 1.5); S.fx.puff(X.x, X.y + .2, X.z, 6, 2, '#ffffff', .5); p.hero.squash(.75); } }
        else {
          b.vx += tx * 25 * st; b.vz += tz * 25 * st; const f = Math.exp(-1.5 * st); b.vx *= f; b.vz *= f; b.x += b.vx * st; b.z += b.vz * st; const r = Math.hypot(b.x, b.z), L = R - BR * .9; if (r > L) { const nx = b.x / r, nz = b.z / r, v = b.vx * nx + b.vz * nz; if (v > 0) { b.vx -= nx * v * 1.5; b.vz -= nz * v * 1.5; if (v > 2.5 && p.local) S.A.play('bonk', 1.3); } b.x = nx * L; b.z = nz * L; }
          for (const [hx, hz] of HOLES) { const d = Math.hypot(hx - b.x, hz - b.z); if (d < .9) { b.vx += (hx - b.x) * 4 * st; b.vz += (hz - b.z) * 4 * st; } if (d < .46) { b.fall = .01; b.x = hx; b.z = hz; b.falls++; p.stats.falls++; S.A.play('down', 1.2); S.after(.42, () => { S.A.play('splat'); S.fx.chips(X.x + hx * s, .4, X.z + hz * s, 9, ['#e8321e', '#b5522b', '#ff7a5c'], 4); }); p.hero.feel(pick(['shock', 'betrayed', 'wail']), 1.2); break; } }
          if (!b.fall && Math.hypot(b.bx - b.x, b.bz - b.z) < 1.65) { b.n++; p.stats.bells++; S.ui.tag(p, p.name, b.n); S.A.play('bell', 1 + b.n * .06); const w = b.bell.getWorldPosition(V()); S.fx.stars(w.x, w.y + .4, w.z, 8, '#ffd84a', 4); S.fx.ring(w.x, w.y + .15, w.z, '#ffd45a', 1.7); S.W.hype = Math.min(1, S.W.hype + .25); p.hero.feel('joy', .8); p.hero.squash(.82, 3); this.bellTo(b); }
        }
      }
      const v = Math.hypot(b.vx, b.vz); if (v > .01) b.ball.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V(b.vz / v, 0, -b.vx / v), v * dt / BR)); if (!this.on) b.vx = b.vz = 0; b.ball.position.set(b.x, b.y, b.z);
      b.bk = Math.min(1, b.bk + dt * 4); const e = b.bk < 1 ? 1 + Math.sin(b.bk * 9) * (1 - b.bk) * .6 : 1; b.bell.position.set(b.bx, 0, b.bz); b.bell.scale.set(b.bk * e * 1.3, b.bk / e * 1.3, b.bk * e * 1.3); b.bell.rotation.y += dt;
      p.hero.a.h = clamp(tz * R * s * .9, -.6, .7); p.hero.a.side = -b.tx * .6; p.hero.a.strain = v * .25; p.hero.lookAt = b.look ||= V(); b.ball.getWorldPosition(b.look);
    }
  }
  dispose() { this.S.A.speed(1); this.S.E.scene.remove(this.g); for (const p of this.S.players) { p.t = null; p.hero.lookAt = null; } }
}
