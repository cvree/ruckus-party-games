// Films the short demo every game shows before it starts, from the game itself. Start the server first (npm start), then:
//   node tools/demos.mjs film [game...]   plays each game with robots and keeps every frame in RAW (default /tmp/ruckus-demos)
//   node tools/demos.mjs sheet [game...]  one picture per game with a frame a second, to choose the moments from
//   node tools/demos.mjs cut [game...]    joins the moments in CUTS into public/img/d-<game>.webp
// Three moments per game, one for each line of its rules (js/guide.js), and they have to match them. An animated picture and not a video,
// because an iPhone in Low Power Mode refuses to play a video by itself, and one that is on a TV may try to take the whole TV over.
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { execFileSync } from 'node:child_process';
let pw; try { pw = await import('playwright'); } catch { pw = createRequire(process.env.PLAYWRIGHT || '/opt/node-tools/node_modules/')('playwright'); }
const { chromium } = pw.default || pw, OUT = path.join(import.meta.dirname, '../public/img'), RAW = process.env.RAW || '/tmp/ruckus-demos', URL_ = process.env.URL || 'http://localhost:4321/', FPS = 10, [cmd, ...only] = process.argv.slice(2);
const SEC = +process.env.SEC || 42;
/** Where each of the three moments starts, in seconds of the film, or [start, zoom, x, y] to go closer to a point of the picture (0 to 1). */
const CUTS = {
  finders: [[9.6, 1.5, .8, .5], [15.4, 1.4, .3, .5], 18.4], fragile: [[12.4, 1.6, .7, .5], [26.4, 1.6, .4, .5], [18.6, 1.7, .5, .2]], hugs: [[10.2, 1.5, .3, .6], [12.6, 1.6, .6, .5], [36.6, 1.5, .7, .4]],
  menu: [17, 18.8, 20.4], cereal: [[24.3, 1.3, .5, .5], [27, 1.3, .5, .6], [32, 1.3, .5, .5]], sick: [[7.7, 1.5, .7, .6], [12.8, 1.6, .2, .6], [30, 1.4, .7, .6]],
  damage: [[35.5, 1.3, .5, .5], [36.8, 1.5, .4, .5], 28], slope: [[7.6, 1.3, .5, .6], [9.6, 1.2, .5, .6], 39], cushion: [[11.3, 1.2, .5, .5], [13.9, 1.3, .5, .5], 27.4],
  claw: [11.7, [15.2, 1.4, .55, .5], 18.9], enemy: [[11.8, 1.7, .5, .2], [7, 1.2, .5, .7], [10.2, 1.2, .5, .6]], loaded: [4.4, 18.6, 29],
  trust: [3, 5.9, 35.5], flinch: [23, 34.9, 39.3], build: [[6.4, 1.6, .3, .4], [8.4, 1.6, .7, .4], [9.6, 1.4, .5, .4]], champs: [[8, 1.4, .5, .5], [13.4, 1.2, .5, .4], 18.6], fetch: [26, 33, 39.3], face: [[21, 1.2, .5, .5], [23, 1.2, .7, .5], 33],
};
const LEN = 2.6, ids = only.length ? only : Object.keys(CUTS);
if (cmd === 'film') {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const g of ids) {
    const dir = path.join(RAW, g), t0 = Date.now(); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const p = await b.newPage({ viewport: { width: 800, height: 450 } }); p.on('pageerror', e => console.log(g, 'ERROR', e.message)); await p.addInitScript(() => { window.TEST = 1; }); await p.goto(URL_); await p.waitForFunction(() => window.S?.go, null, { timeout: 90000 });
    await p.addStyleTag({ content: '#chips,#panel,#help,#val,#ask,#title,#notes,.lens,#wipe,#ph,#awards{display:none!important}#tags{--u:1.35vw}#tags .tag{font-size:calc(1.35*1.5vw)}' });
    await p.evaluate(async g => { const S = window.S; window.adv = async (s, d = .05) => { for (let t = 0; t < s - .001; t += d) { S.frame(d, false); await new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }); } }; await adv(2); if (!S.gore) S.setGore(true); S.go(g); await adv(.5); S.players.forEach(p => { p.bot = true; }); }, g);
    for (let i = 0; i < SEC * FPS; i++) { await p.evaluate(async d => { await adv(d - .05); window.S.frame(.05, true); }, 1 / FPS); await p.screenshot({ path: path.join(dir, String(i).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: 88 }); }
    console.log(g, ((Date.now() - t0) / 1000).toFixed(0) + 's'); await p.close();
  } await b.close();
}
if (cmd === 'sheet') for (const g of ids) execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(RAW, g, '%04d.jpg'), '-vf', `fps=1:round=down,scale=320:-1,drawtext=text='%{eif\\:t\\:d}':x=6:y=6:fontsize=26:fontcolor=yellow:box=1:boxcolor=black,tile=7x6`, '-frames:v', '1', '-q:v', '4', path.join(RAW, g + '.jpg')]);
if (cmd === 'cut') for (const g of ids) {
  const out = path.join(OUT, `d-${g}.webp`), n = Math.round(LEN * FPS), clips = CUTS[g].map(c => [].concat(c)), clamp = (v, z) => Math.min(1 - 1 / z, Math.max(0, v - .5 / z)).toFixed(4);
  execFileSync('ffmpeg', ['-v', 'error', '-y', ...clips.flatMap(([at]) => ['-framerate', String(FPS), '-start_number', String(Math.round(at * FPS)), '-i', path.join(RAW, g, '%04d.jpg')]), '-filter_complex',
    clips.map(([, z = 1, x = .5, y = .5], i) => `[${i}]trim=end_frame=${n},crop=iw/${z}:ih/${z}:iw*${clamp(x, z)}:ih*${clamp(y, z)},scale=512:288:flags=area,setsar=1[c${i}]`).join(';') + `;[c0][c1][c2]concat=n=3`, '-c:v', 'libwebp_anim', '-quality', '46', '-compression_level', '3', '-loop', '0', out]); console.log(g, (fs.statSync(out).size / 1024).toFixed(0) + ' KB');
}
