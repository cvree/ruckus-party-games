// Plays whole games without a TV, as fast as the computer can, and measures what comes out of the loudspeaker.
//   node test/sound.mjs                 every game, four at a time: loudness, peaks, how many sounds at once, what was dropped
//   node test/sound.mjs hugs flinch     only these. WAV=folder keeps the recordings, LOG=folder everything the director decided
//   P=4 node test/sound.mjs hugs        with 4 simulated people instead of one and robots. FULL=1: with music. SEED=7: another evening
// Needs Playwright and ffmpeg. Everything here is simulated: nobody has listened to it, and a TV loudspeaker is not in it.
import { createRequire } from 'node:module'; import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const pw = createRequire(import.meta.url)('playwright');
export const ROOT = path.resolve(import.meta.dirname, '../public'), TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.mp3': 'audio/mpeg', '.wasm': 'application/wasm', '.json': 'application/json', '.webp': 'image/webp', '.woff2': 'font/woff2' };
export const serve = () => new Promise(ok => { const s = http.createServer((q, r) => { const u = q.url.split('?')[0]; fs.readFile(path.join(ROOT, u === '/' ? 'index.html' : u), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TYPES[path.extname(u) || '.html'] || 'application/octet-stream' }); r.end(d); }); }).listen(0, () => ok(s)); });
export const browser = () => pw.chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost', '--autoplay-policy=no-user-gesture-required'] });
/** A page with the game stopped, and window.lab to run it by hand into a recording. */
export async function open(b, port, { seed = 1, size = { width: 640, height: 360 } } = {}) {
  const p = await b.newPage({ viewport: size }); p.errors = []; p.on('pageerror', e => p.errors.push(e.stack.slice(0, 500)));
  await p.addInitScript(n => { window.TEST = 1; let a = n >>> 0; Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }, seed);
  await p.goto(`http://localhost:${port}/`); await p.waitForFunction(() => window.S && S.go, null, { timeout: 120000 });
  await p.evaluate(async () => {
    S.paused = true; const A = S.A; await A.load(); A.start = () => {}; let F = 30;
    /** f(i, seconds) runs before every frame and says 'stop' when it is over. The sound is made while the game runs, as on a TV. */
    window.lab = async (max, f, draw) => {
      const x = new OfflineAudioContext(2, 44100 * max, 44100), V = [], state = Object.defineProperty(x, 'state', { value: 'running' }), vis = window.FILM; A.vac = null; A.setup(x); A.on = true; A.cv = -1; A.seen = {}; A.next = .05; A.rate = 1; A.D.clear(); A.D.seed(9); A.D.log = []; let i = 0, over = 0, hard = 0;
      const step = async () => { if (over) return; if (f(i, i / F) === 'stop' || i > (max - 1) * F) { over = i / F; A.master.disconnect(); A.D.cut(); } else { S.frame(1 / F, draw?.(i) ?? false); V.push(A.D.front().length); if (A.lm.reduction < -3) hard++; if (vis) await vis(i); await null; i++; x.suspend(i / F + .001).then(step); } x.resume(); };
      x.suspend(0).then(step); const R = await x.startRendering(), n = over * 44100 | 0; window.PCM = [R.getChannelData(0).slice(0, n), R.getChannelData(1).slice(0, n)]; V.sort((a, b) => a - b);
      window.DLOG = A.D.log; A.D.log = null; let pk = 0; for (const c of PCM) for (const v of c) pk = Math.max(pk, Math.abs(v)); const names = {}; for (const [, w, k] of DLOG) if (w === 'played') names[k] = (names[k] || 0) + 1;
      return { sec: Math.round(over), peak: +(20 * Math.log10(pk + 1e-9)).toFixed(1), hard: +(100 * hard / i).toFixed(1), voices: [V[V.length >> 1], V[V.length * .95 | 0], A.D.stats.most], ...A.D.stats, lost: Object.entries(DLOG.filter(q => q[1] === 'full' || q[1] === 'stolen').reduce((o, q) => (o[q[2]] = (o[q[2]] || 0) + 1, o), {})).map(q => q.join(':')).join(' '), names };
    };
    window.wav = () => { const o = new Int16Array(PCM[0].length * 2); for (let i = 0; i < PCM[0].length; i++) for (let c = 0; c < 2; c++) o[i * 2 + c] = Math.max(-1, Math.min(1, PCM[c][i])) * 32767; const u = new Uint8Array(o.buffer); let t = ''; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); };
    /** Simulated people: phones that are not there. They run about, press and answer everything. */
    window.people = n => { for (let i = 1; i < n; i++) S.add({ name: ['Ana', 'Bo', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hal', 'Ivy', 'Jo', 'Kit'][i - 1], tok: 'sim' + i }); };
    window.fidget = i => { const g = S.game; for (const p of S.humans) { const k = i + p.no * 7; if (k % 22 === 0) p.to = p.want = [Math.random() * 2 - 1, Math.random() * 2 - 1]; if (p.to) { p.axis.x = p.to[0]; p.axis.y = p.to[1]; } if (g && !S.held && k % 13 === 0) { try { g.act?.(p, 'btn'); } catch (e) { console.log(e.stack); } } if (g && k % 13 === 7) g.act?.(p, 'up'); } };
  }); return p;
}
export async function keep(p, file) { const raw = file + '.pcm'; fs.writeFileSync(raw, Buffer.from(await p.evaluate(() => wav()), 'base64')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '44100', '-ac', '2', '-i', raw, file + '.wav']); fs.unlinkSync(raw); return file + '.wav'; }
/** Loudness over the whole recording and the real peak between the samples. */
export function loud(file) { const o = execFileSync('sh', ['-c', 'ffmpeg -hide_banner -i "$1" -af ebur128=peak=true -f null - 2>&1 | tail -14', 'sh', file]).toString(), n = r => +(r.exec(o)?.[1] ?? NaN); return { lufs: n(/I:\s+(-?[\d.]+) LUFS/), range: n(/LRA:\s+([\d.]+)/), true: n(/Peak:\s+(-?[\d.]+)/) }; }
if (process.argv[1] === import.meta.filename) {
  const all = fs.readdirSync(ROOT + '/js/games').map(f => f.slice(0, -3)), list = process.argv.slice(2).length ? process.argv.slice(2) : all, s = await serve(), b = await browser(), { P = 1, WAV, LOG, SEED = 1, MUSIC = 1, FX = 1 } = process.env, tmp = WAV || fs.mkdtempSync('/tmp/ruckus-'); let bad = 0; fs.mkdirSync(tmp, { recursive: true });
  const one = async g => { const p = await open(b, s.address().port, { seed: +SEED }); const r = await p.evaluate(async ([g, n, m, x]) => { if (n > 1) people(n); S.A.level('music', m); S.A.level('fx', x); S.A.level('crowd', x); S.go(g); return lab(200, i => { fidget(i); return i > 60 && !S.game && S.local.ask ? 'stop' : 0; }); }, [g, +P, +MUSIC, +FX]); const f = await keep(p, `${tmp}/${g}`), l = loud(f), { names, ...q } = r; bad += p.errors.length;
    console.log(g.padEnd(9), `${r.sec}s ${l.lufs} LUFS range ${l.range} peak ${l.true} dBTP, limiter working ${r.hard}% | at once ${r.voices.join('/')} | played ${r.played} merged ${r.merged} rested ${r.rested} full ${r.full} stolen ${r.stolen} late ${r.late} | lost ${r.lost || 'none'}\n   `, Object.entries(names).sort((a, b) => b[1] - a[1]).map(q => q.join(':')).join(' '), p.errors.join('\n')); if (LOG) fs.writeFileSync(`${LOG}/${g}.json`, JSON.stringify(await p.evaluate(() => DLOG))); await p.close(); };
  const q = [...list]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) { const g = q.shift(); try { await one(g); } catch (e) { bad++; console.log(g, 'FAILED', e.message.slice(0, 400)); } } })); console.log(bad ? `${bad} problems` : 'no errors'); await b.close(); s.close(); process.exit(bad ? 1 : 0);
}
