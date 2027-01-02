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
  plug: [[10, 1.25, .5, .55], [14.4, 1.25, .5, .5], [38.2, 1.25, .5, .6]],
  hubert: [[23.6, 1.2, .5, .5], [19.2, 1.5, .6, .6], [39.2, 1.1, .5, .5]], rope: [[7.4, 1.3, .5, .5], [15.6, 1.3, .5, .5], [31.4, 1.3, .5, .5]], garden: [[7, 1.4, .4, .5], [17, 1.3, .6, .5], [39, 1.2, .5, .5]], tug: [[6.4, 1.1, .5, .5], [10.6, 1.1, .5, .5], [30, 1.1, .5, .6]], foos: [[6, 1.2, .5, .5], [10, 1.3, .5, .5], [27, 1.1, .5, .5]], count: [[9.5, 1.2, .5, .5], [34, 1.3, .5, .5], [21, 1.3, .5, .6]],
  finders: [[9.5, 1.5, .8, .4], [14.2, 1.4, .3, .4], 19.2], fragile: [[8, 1.6, .3, .5], [23, 1.6, .5, .5], [19, 1.7, .5, .2]], hugs: [[8, 1.4, .5, .5], [22.6, 1.4, .5, .5], [24.6, 1.4, .5, .5]],
  menu: [4.8, 6.4, 8.6], cereal: [[5.4, 1.3, .5, .5], [8, 1.3, .5, .6], [23.8, 1.3, .5, .45]], sick: [[5.8, 1.5, .55, .5], [8, 1.7, .8, .55], [31.8, 1.6, .55, .75]],
  damage: [[6.6, 1.3, .5, .4], [11.4, 1.5, .5, .5], 29.6], slope: [[7, 1.3, .5, .6], [17, 1.2, .5, .6], 38.4], cushion: [[7.5, 1.2, .5, .5], [9.6, 1.3, .5, .5], 28.4],
  claw: [12, [20, 1.4, .55, .5], 7.4], enemy: [[9, 1.7, .5, .2], [6.8, 1.2, .5, .7], [14, 1.2, .5, .6]], loaded: [4.4, 14, 20.2],
  trust: [3, 12.2, 29.7], flinch: [5.4, 14.2, 21.4], build: [[6.4, 1.6, .3, .4], [8.4, 1.6, .7, .4], [14.4, 1.4, .5, .4]], champs: [[14.4, 1.4, .5, .5], [21.8, 1.2, .5, .4], 36.8], fetch: [26, 32, 39.3], face: [[20.4, 1.2, .5, .5], [23.6, 1.2, .7, .5], 33],
};
const LEN = 2.6, ids = only.length ? only : Object.keys(CUTS);
if (cmd === 'film') {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const g of ids) {
    const dir = path.join(RAW, g), t0 = Date.now(); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true }); const p = await b.newPage({ viewport: { width: 800, height: 450 } }); p.on('pageerror', e => console.log(g, 'ERROR', e.message)); await p.addInitScript(() => { window.TEST = 1; }); await p.goto(URL_); await p.waitForFunction(() => window.S?.go, null, { timeout: 90000 });
    await p.addStyleTag({ content: '#chips,#panel,#help,#val,#ask,#title,#notes,.lens,#wipe,#ph,#awards{display:none!important}#tags{--u:1.35vw}#tags .tag{font-size:calc(1.35*1.5vw)}' });
    await p.evaluate(async g => { const S = window.S; window.adv = async (s, d = .05) => { for (let t = 0; t < s - .001; t += d) { S.frame(d, false); await new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); }); } }; await adv(2); if (!S.gore) S.setGore(true); S.seats.bots.n = [7, 7]; S.go(g); await adv(.5); S.players.forEach(p => { p.bot = true; }); }, g);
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
