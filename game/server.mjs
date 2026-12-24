// RuckUs local server: serves the game and passes messages between the TV and the phones.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { fileURLToPath } from 'node:url'; import { WebSocketServer } from 'ws';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'public'), PORT = +process.env.PORT || 4321;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.wasm': 'application/wasm' };
const lan = () => { const all = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address); return all.find(a => a.startsWith('192.168.')) || all.find(a => a.startsWith('10.')) || all[0] || 'localhost'; };
const base = () => process.env.PUBLIC_URL || `http://${lan()}:${PORT}`;
const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || '/').split('?')[0]); if (url === '/net.json') { res.writeHead(200, { 'content-type': 'application/json', 'cache-control': 'no-store' }); return res.end(JSON.stringify({ ws: true, join: base() + '/#phone' })); }
  const file = path.normalize(path.join(ROOT, url === '/' ? 'index.html' : url)); if (!file.startsWith(ROOT + path.sep)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => { if (err) { res.writeHead(404); return res.end('Not found'); } res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-cache' }); res.end(data); });
});
const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 16 * 1024 }); let host = null, last = null; const phones = new Set();
wss.on('connection', (ws, req) => {
  ws.alive = true; ws.on('pong', () => { ws.alive = true; }); const role = new URL(req.url, 'http://x').searchParams.get('role');
  if (role === 'host') { host?.close(4000, 'replaced'); host = ws; ws.on('message', m => { last = m.toString(); for (const p of phones) if (p.readyState === 1 && p.bufferedAmount < 65536) p.send(last); }); ws.on('close', () => { if (host === ws) host = null; }); for (const p of phones) if (p.lastMsg) ws.send(p.lastMsg); }
  else { phones.add(ws); if (last) ws.send(last); ws.on('message', m => { ws.lastMsg = m.toString(); if (host?.readyState === 1) host.send(ws.lastMsg); }); ws.on('close', () => { phones.delete(ws); try { const t = JSON.parse(ws.lastMsg || '{}').tok; if (t && host?.readyState === 1 && ![...phones].some(p => p.lastMsg?.includes(t))) host.send(JSON.stringify({ tok: t, bye: 1 })); } catch { /* never joined */ } }); }
  ws.on('error', () => {});
});
setInterval(() => { for (const c of wss.clients) { if (!c.alive) { c.terminate(); continue; } c.alive = false; c.ping(); } }, 8000);
server.listen(PORT, () => console.log(`\n  RuckUs is running.\n\n  1. On this laptop (plugged into the TV):  http://localhost:${PORT}\n  2. Phones on the same Wi-Fi scan the code on the TV, or open:  ${base()}/#phone\n`));
