// RuckUs local server: serves the game and passes messages between the TV and the phones.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url'; import { WebSocketServer } from 'ws';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public'), PORT = +process.env.PORT || 4321;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.wasm': 'application/wasm', '.mp3': 'audio/mpeg' };
const lan = () => { const all = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address); return all.find(a => a.startsWith('192.168.')) || all.find(a => a.startsWith('10.')) || all[0] || 'localhost'; };
const base = () => process.env.PUBLIC_URL?.replace(/\/$/, '') || `http://${lan()}:${PORT}`;
const server = http.createServer((req, res) => {
  let url; try { url = decodeURIComponent((req.url || '/').split('?')[0]); } catch { url = '\0'; } if (url.includes('\0')) { res.writeHead(400); return res.end(); } if (url === '/net.json') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(JSON.stringify({ ws: true, base: base() })); }
  const file = path.normalize(path.join(ROOT, url === '/' ? 'index.html' : url)); if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => { if (err) { res.writeHead(404); return res.end('Not found'); } res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(data); });
});
// One room per party code: { host, key, last: the host's newest state, phones, idle: when it was last in use }
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 }), rooms = new Map(), NOHOST = '{"nohost":1}', isUp = ws => ws?.readyState === 1, tell = (ws, m) => { if (isUp(ws) && ws.bufferedAmount < 65536) ws.send(m); };
wss.on('connection', (ws, req) => {
  ws.alive = true; ws.on('pong', () => { ws.alive = true; }); ws.on('error', () => {}); const q = new URL(req.url, 'http://x').searchParams, code = q.get('code') || '', key = q.get('key') || '', host = q.get('role') === 'host';
  if (!/^[A-Z]{4}$/.test(code)) { if (!host) ws.send(NOHOST); return ws.close(4004, 'bad code'); }
  let r = rooms.get(code); if (!r) rooms.set(code, r = { host: null, key: '', last: null, phones: new Set(), idle: Date.now() }); const on = f => ws.on('message', m => { m = m.toString(); if (m === 'ping') tell(ws, 'pong'); else f(m); });
  if (host) {
    if (isUp(r.host)) { if (r.key !== key) return ws.close(4009, 'code in use'); r.host.close(4000, 'replaced'); } r.host = ws; r.key = key; r.last = null; for (const p of r.phones) if (p.last) ws.send(p.last);
    on(m => { if (r.host !== ws) return; r.last = m; for (const p of r.phones) tell(p, m); }); ws.on('close', () => { if (r.host !== ws) return; r.host = r.last = null; r.idle = Date.now(); setTimeout(() => { if (!r.host) for (const p of r.phones) tell(p, NOHOST); }, 1500); }); // a quick reload goes unnoticed
  } else {
    r.phones.add(ws); if (r.last || !isUp(r.host)) ws.send(r.last || NOHOST); on(m => { let d; try { d = JSON.parse(m); } catch { return; } if (typeof d?.tok !== 'string' || d.host || d.bye) return; ws.tok = d.tok; ws.last = m; if (isUp(r.host)) r.host.send(m); });
    ws.on('close', () => { r.phones.delete(ws); r.idle = Date.now(); if (ws.tok && ![...r.phones].some(p => p.tok === ws.tok)) tell(r.host, JSON.stringify({ tok: ws.tok, bye: 1 })); });
  }
});
setInterval(() => { for (const [c, r] of rooms) if (!r.host && !r.phones.size && Date.now() - r.idle > 60000) rooms.delete(c); }, 15000);
setInterval(() => { for (const c of wss.clients) { if (!c.alive) { c.terminate(); continue; } c.alive = false; c.ping(); } }, 8000);
server.listen(PORT, () => console.log(`\n  RuckUs is running.\n\n  On a phone, on this Wi-Fi:  open ${base()}  and mirror it to the TV\n  On a laptop:                open http://localhost:${PORT}  and plug it into the TV\n\n  Friends scan the code on the TV.\n`));
