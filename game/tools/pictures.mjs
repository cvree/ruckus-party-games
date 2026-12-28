// Takes every picture the game shows of itself, from the game itself. Start the server first (npm start), then:
//   node tools/pictures.mjs            everything
//   node tools/pictures.mjs title      the four sharp game pictures on the title screen (t-<id>.webp)
//   node tools/pictures.mjs trust icon only the ones named (a hero, a game, "icon", or "faces" for the flat heads Face Value puts on the phones)
// Needs Playwright with Chromium. The browser draws and writes the files, so nothing else is needed.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
let pw; try { pw = await import('playwright'); } catch { pw = createRequire(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/')('playwright'); }
const { chromium } = pw.default || pw, OUT = path.join(import.meta.dirname, '../public/img'), URL_ = process.env.URL || 'http://localhost:4321/', only = process.argv.slice(2);
const HEROES = ['ella', 'lefty', 'keith', 'queenie', 'argyle', 'bunn', 'doublea', 'crisp', 'tuppence', 'val'];
// game: [seconds in, seed]. Change the seconds if a picture caught a dull moment
const CARDS = { finders: 21, trust: 12, flinch: 12, enemy: 15, fetch: 15, slope: 13, face: 8, cushion: 10, champs: 30, damage: 12, fragile: 15, hugs: 13, menu: 13.5, cereal: 9.5, claw: 12, sick: 17, build: 11, loaded: 9 };
// everybody's everyday face: [pose, face, turned, seconds in, how wide the lens is, height it looks at, where the eyes go]
const TALL = { ella: [11.4, 1.98] }; // who does not fit the ordinary frame: [lens, height it looks at]
const LOOKS = {
  ella: ['idle', 'neutral', .12, 1.4, 11.4, 1.98],
  lefty: ['wave', 'happy', .05, 1, 14.2, 1.22], keith: ['flex', 'joy', -.12, 1, 14, 1.12], queenie: ['point', 'angry', .25, 1, 13.6, 1.2], argyle: ['idle', 'smug'], bunn: ['panic', 'scared', 0, 1, 14.2, 1.24],
  doublea: ['float', 'joy', .1, 1.1, 15.2, 1.35], crisp: ['wail', 'wail', 0, 1, 14.2, 1.16], tuppence: ['smug', 'joy', -.3, 1, 14, 1.22, [5, 1.4, 4]], val: ['idle', 'smug'],
};
const want = id => !only.length || only.includes(id), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async (width, height) => { const p = await b.newPage({ viewport: { width, height } }); await p.addInitScript(() => { window.TEST = 1; }); await p.goto(URL_); await p.waitForFunction(() => window.S?.go, null, { timeout: 90000 }); await p.evaluate(() => { const S = window.S; window.adv = async s => { for (let t = 0; t < s; t += .05) { S.frame(.05, false); await new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }); } }; document.getElementById('hud').style.display = 'none'; S.E.steady = 1; }); return p; };
const save = (name, url) => { fs.writeFileSync(path.join(OUT, name), Buffer.from(url.split(',')[1], 'base64')); console.log(name); };

// a hero on nothing: the finished picture for colour, a plain render of the same frame for the outline
const shoot = (p, id, mood, k, back) => p.evaluate(async ([id, mood, k, back, look]) => {
  const S = window.S, E = S.E, h = S.heroes[id], THREE = await import('three'); for (const o of E.scene.children) if (!o.isLight) o.visible = false; S.put(h, 0, 0, 0, 0); h.hideBlob = true; const [pose, face, ry = 0, sec = 1.2, fov = 11.9, y = 1.2, eyes] = look; h.root.rotation.y = ry; h.act(pose, face);
  E.dim = E.dimG = 0; E.spot.intensity = E.spotGoal = 0; E.u.vig.value = 0; E.shot([0, y + .3, 7.1], [0, y, 0], back ? 15.5 : fov, 9, true); h.lookAt = eyes ? new THREE.Vector3(...eyes) : null; for (let t = 0; t < sec; t += .05) { h.blink = 9; h.update(.05); E.update(.05); } h.lookAt = null; E.trauma = 0; E.drift = 0; E.update(.016); E.render(.016);
  const c = E.r.domElement, w = c.width, H = c.height, o = document.createElement('canvas'); o.width = w; o.height = H; const g = o.getContext('2d'); g.drawImage(c, 0, 0); const im = g.getImageData(0, 0, w, H), rt = new THREE.WebGLRenderTarget(w, H), px = new Uint8Array(w * H * 4); const cl = E.r.getClearAlpha(), bg = E.scene.background; E.scene.background = null; E.r.setClearAlpha(0); E.r.setRenderTarget(rt); E.r.clear(); E.r.render(E.scene, E.cam); E.r.readRenderTargetPixels(rt, 0, 0, w, H, px); E.r.setRenderTarget(null); E.r.setClearAlpha(cl); E.scene.background = bg;
  for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) im.data[(y * w + x) * 4 + 3] = px[((H - 1 - y) * w + x) * 4 + 3] > 127 ? 255 : 0; g.putImageData(im, 0, 0);
  const z = document.createElement('canvas'); z.width = w * k; z.height = H * k; const q = z.getContext('2d'); q.imageSmoothingEnabled = false; if (back) { q.fillStyle = '#e3a81b'; q.fillRect(0, 0, z.width, z.height); q.fillStyle = '#14110d'; const s = z.width / 4; for (let i = -4; i < 9; i += 2) { q.beginPath(); q.moveTo(i * s, z.height); q.lineTo(i * s + s, z.height); q.lineTo(i * s + s + z.height, 0); q.lineTo(i * s + z.height, 0); q.fill(); } q.fillStyle = '#2b2a25'; q.fillRect(s * .4, s * .4, z.width - s * .8, z.height - s * .8); q.fillStyle = '#7a3d1c66'; q.fillRect(s * .4, z.height * .62, z.width - s * .8, z.height * .38 - s * .4); }
  q.drawImage(o, 0, 0, z.width, z.height); return z.toDataURL(back ? 'image/png' : 'image/webp', .9);
}, [id, mood, k, back, mood ? ['idle', mood === 'joy' ? 'joy' : 'wail', ...(TALL[id] ? [0, 1.2, ...TALL[id]] : [])] : LOOKS[id]]);
const hs = HEROES.filter(want); if (hs.length) { const p = await open(110, 130); for (const id of hs) for (const m of ['', 'joy', 'sad']) save(id + (m && '-' + m) + '.webp', await shoot(p, id, m, 2)); await p.close(); }
// flat heads for Face Value: seen from very far away, 100 pixels to a unit, so a phone knows where every point is (SEEN and LOW in js/pads.js)
if (want('faces')) { const p = await open(260, 260); for (const id of HEROES.slice(0, -1)) save(`face-${id}.webp`, await p.evaluate(async id => {
  const { FaceHead } = await import('./js/core/facehead.js'), THREE = await import('three'), S = window.S, E = S.E; for (const o of E.scene.children) if (!o.isLight) o.visible = false; const h = new FaceHead(id, S.heroes[id]); E.scene.add(h.root);
  E.dim = E.dimG = 0; E.spot.intensity = E.spotGoal = 0; E.u.vig.value = 0; E.drift = E.trauma = 0; const D = 60; E.shot([0, 1, D + .4], [0, 1, 0], 2 * Math.atan(1.3 / D / 1.7) * 180 / Math.PI, 9, true); for (let t = 0; t < 8; t++) E.update(.05); E.render(.016); const c = E.r.domElement, w = c.width, H = c.height, o = document.createElement('canvas'); o.width = w; o.height = H; const g = o.getContext('2d'); g.drawImage(c, 0, 0);
  const im = g.getImageData(0, 0, w, H), rt = new THREE.WebGLRenderTarget(w, H), px = new Uint8Array(w * H * 4), bg = E.scene.background, cl = E.r.getClearAlpha(); E.scene.background = null; E.r.setClearAlpha(0); E.r.setRenderTarget(rt); E.r.clear(); E.r.render(E.scene, E.cam); E.r.readRenderTargetPixels(rt, 0, 0, w, H, px); E.r.setRenderTarget(null); E.r.setClearAlpha(cl); E.scene.background = bg; for (let y = 0; y < H; y++) for (let x = 0; x < w; x++) im.data[(y * w + x) * 4 + 3] = px[((H - 1 - y) * w + x) * 4 + 3] > 127 ? 255 : 0; g.putImageData(im, 0, 0); h.dispose(); return o.toDataURL('image/webp', .9);
}, id)); await p.close(); }
if (want('icon')) for (const [s, k] of [[96, 2], [128, 4]]) { const p = await open(s, s); save(`icon-${s * k}.png`, await shoot(p, 'lefty', 'joy', k, true)); await p.close(); }
const DOORS = ['damage', 'cushion', 'hugs', 'build']; // the title screen is sharp, so its pictures are too. Everywhere else the games look like they do when played
for (const [g, at, t] of [...Object.entries(CARDS).filter(([g]) => want(g)), ...DOORS.filter(() => want('title')).map(g => [g, CARDS[g], 1])]) { const p = await open(...t ? [640, 360] : [400, 225]); const url = await p.evaluate(async ([g, at, t]) => { const S = window.S; await adv(2); if (!S.gore) S.setGore(true); S.go(g); await adv(.4); S.players.forEach(p => { p.bot = true; }); await adv(at); if (t) S.E.sharp(1); S.frame(.016, true); const c = S.E.r.domElement, o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); return o.toDataURL('image/webp', .86); }, [g, at, t]); save(`${t ? 't' : 'g'}-${g}.webp`, url); await p.close(); }
await b.close();
