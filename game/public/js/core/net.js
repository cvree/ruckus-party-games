import { relay } from './relay.js';
// One idea: both sides publish their whole current state, newest wins.
// A phone that sleeps, reloads or changes network just publishes again.
//   host state  { host: 1, ph, taken, s: { token: screen } }
//   phone state { tok, name, hero, ax: [x, y], dn: 0|1, acts: [[seq, kind, value], ...] }
// Every party has a four-letter code. No vowels, so it can't spell anything your gran would mind.
const ABC = 'BCDFGHJKLMNPQRSTVWXZ', rnd = n => Array.from(crypto.getRandomValues(new Uint8Array(n)), v => ABC[v % ABC.length]).join('');
const mem = { get: k => { try { return sessionStorage['rk_' + k]; } catch { return null; } }, set: (k, v) => { try { sessionStorage['rk_' + k] = v; } catch { /* private mode */ } } };
const here = () => new URL('.', location.href).href; // the page's own folder, so a sub-path such as /ruckus-party-games/ works
// Three ways to meet, best first: a Claude room, our own Node server, or phone to phone with no server at all.
export async function connect(role, code) {
  if (window.claude?.use) { const r = await Promise.race([window.claude.use('room').catch(() => null), new Promise(q => setTimeout(q, 9000, null))]); if (r) return roomNet(r, role); }
  try { const h = await (await fetch('net.json', { cache: 'no-store' })).json(); if (h.ws) return wsNet(role, code, h); } catch { /* no RuckUs server here */ }
  if (window.claude?.use || !navigator.onLine || !window.RTCPeerConnection || !crypto.subtle) return null; // solo play still works
  try { return p2pNet(role, code, await import('../../vendor/p2p.mjs')); } catch { return null; }
}
function wsNet(role, code, info) {
  const host = role === 'host', n = { info, up: false, on: null, onUp: null, onCode: null }; let ws, last = null, dead = false, wait = 300; const key = mem.get('key') || rnd(12); mem.set('key', key);
  n.code = code || (host && mem.get('code')) || (host ? rnd(4) : ''); const url = () => `${info.base ? info.base.replace(/\/$/, '') + '/' : here()}#${n.code}`; n.join = url;
  const go = () => {
    if (dead) return; if (host) mem.set('code', n.code); ws = new WebSocket(`${here().replace(/^http/, 'ws')}ws?role=${role}&code=${n.code}&key=${key}`); ws.onopen = () => { n.up = true; wait = 300; n.onUp?.(true); if (last) ws.send(last); }; ws.onmessage = e => { if (e.data === 'pong') return; try { n.on?.(JSON.parse(e.data)); } catch { /* malformed: ignore */ } };
    ws.onclose = e => { n.up = false; n.onUp?.(false); if (dead || e.code === 4000) return; if (host && e.code === 4009) { n.code = rnd(4); n.onCode?.(); } setTimeout(go, wait = Math.min(4000, wait * 1.6)); };
  };
  n.send = o => { last = JSON.stringify(o); if (ws?.readyState === 1 && ws.bufferedAmount < 65536) ws.send(last); }; const beat = setInterval(() => { if (ws?.readyState === 1) ws.send('ping'); }, 20000); n.close = () => { dead = true; clearInterval(beat); ws?.close(); }; go(); return n;
}
// Phone to phone. Public nostr relays only introduce the two sides (encrypted with the code); after that they talk directly over WebRTC.
// If they can't, relay.js carries the same states (see plan()). State goes over our own lossy, unordered channel so an old stick position never holds up a new one. What makes that safe is
// repetition: every state is numbered, sent again twice while nothing newer exists, then once a second. Receivers keep the newest.
function p2pNet(role, code, { joinRoom, getRelaySockets, star }) {
  const host = role === 'host', n = { info: { p2p: true }, up: false, on: null, onUp: null, onCode: null, code: code || (host && mem.get('code')) || (host ? rnd(4) : '') }, peers = new Map();
  const self = rnd(12); let room, planned = 0, boss = null, last = '', seq = Date.now(), dead = false, busy = false, opened = 0, quiet = 0, slept = 0, mq = null, mqAt = 0, tickAt = Date.now(); const born = tickAt, key = mem.get('key') || rnd(12); mem.set('key', key);
  const emit = d => { try { n.on?.(d); } catch (e) { console.error(e); } }, live = p => p.heard && !p.gone, put = p => { if (p.ch.readyState !== 'open') return; if (p.ch.bufferedAmount > 8192) { p.wait = true; return; } p.wait = false; p.at = Date.now(); try { p.ch.send(seq + '|' + last); } catch { /* closing */ } };
  const up = () => { const u = host ? [...peers.values()].some(live) || Object.values(getRelaySockets()).some(s => s.readyState === 1) : !!boss; if (u !== n.up) { n.up = u; n.onUp?.(u); } };
  const lose = p => { if (!live(p)) return; p.gone = true; p.seq = 0; if (host) { if (p.tok && ![...peers.values()].some(q => live(q) && q.tok === p.tok)) emit({ tok: p.tok, bye: 1 }); } else if (boss === p) { boss = null; quiet = Date.now(); if (!dead) emit({ nohost: 1 }); } up(); };
  const hear = (p, m) => {
    if (peers.get(p.id) !== p) return; if (m === 'bye') { p.bye = Date.now(); return lose(p); } if (Date.now() - p.bye < 500) return; // stragglers
    const first = !live(p); p.heard = Date.now(); if (first) { p.gone = false; put(p); up(); }
    const i = m.indexOf('|'), q = +m.slice(0, i); if (!(q > p.seq)) return; let d; try { d = JSON.parse(m.slice(i + 1)); } catch { return; } if (!d || typeof d !== 'object') return;
    if (host) { if (d.host || typeof d.tok !== 'string') return; p.tok = d.tok; } else { if (!d.host || (boss && boss !== p && !(boss.via && !p.via))) return; if (boss !== p) { boss = p; if (!p.via && mq) unplan(); } up(); } p.seq = q; emit(d);
  };
  const meet = id => { const pc = room.getPeers()[id]?.connection; if (!pc) return; const ch = pc.createDataChannel('state', { negotiated: true, id: 9, ordered: false, maxRetransmits: 0 }), p = { id, ch, seq: 0, left: 0, at: 0, heard: 0, bye: 0 }; peers.set(id, p); ch.bufferedAmountLowThreshold = 2048; ch.onopen = () => put(p); ch.onbufferedamountlow = () => p.wait && put(p); ch.onmessage = e => hear(p, String(e.data)); };
  const part = id => { const p = peers.get(id); if (p) { lose(p); peers.delete(id); } };
  // The host always listens on the relay. A phone goes there when nobody has answered directly for a few seconds, and leaves once somebody does.
  const plan = async () => {
    const mine = ++mqAt, me = 'p/' + self; let q; try { q = await relay(n.code, host ? 'h' : me, (at, m) => { if (mq !== q) return; const i = host ? m.indexOf(' ') : 0, id = host ? m.slice(0, i) : 'h'; if (host && !/^p\/[A-Z]{12}$/.test(id)) return; hear(peers.get('r' + id) || via(id), host ? m.slice(i + 1) : m); }); } catch { return; }
    if (mine !== mqAt || dead) return q.close(); mq = q; if (!host) via('h');
  };
  const via = id => { const l = mq.line(id), p = { id: 'r' + id, via: true, ch: { get readyState() { return l.readyState; }, bufferedAmount: 0, send: m => l.send(host ? m : `p/${self} ${m}`) }, seq: 0, left: 0, at: 0, heard: 0, bye: 0 }; peers.set(p.id, p); return p; };
  const unplan = () => { mqAt++; const q = mq; mq = null; for (const p of [...peers.values()]) if (p.via) { try { p.ch.send('bye'); } catch { /* gone */ } part(p.id); } setTimeout(() => q?.close(), 400); };
  const open = async () => {
    if (busy || dead) return; busy = true; for (const p of [...peers.values()]) if (!p.via) part(p.id); await room?.leave().catch(() => {}); if (dead) return; if (host) { mem.set('code', n.code); if (!mq || mq.code !== n.code) { if (mq) unplan(); plan().then(() => { if (mq) mq.code = n.code; }); } } star.host = host ? { t: born, k: key.slice(0, 6) } : null;
    let urls; try { urls = localStorage.rk_relays?.split(','); } catch { /* private mode */ } // tests point this at a relay of their own
    try { room = joinRoom({ appId: 'ruckus-party', password: 'ruckus ' + n.code, identity: 'none', relayConfig: { warnOnRelayFailure: false, ...(urls ? { urls } : { redundancy: 8 }) } }, n.code); room.onPeerJoin(c => meet(c.peerId)); room.onPeerLeave(c => part(c.peerId)); } catch (e) { console.error(e); } opened = Date.now(); busy = false;
  };
  star.onRival = h => { if (busy || h.k === key.slice(0, 6)) return false; if (!(h.t < born) || [...peers.values()].some(live)) return true; n.code = rnd(4); open(); n.onCode?.(); return false; }; // someone else already had this code: the newer party moves
  const tick = () => {
    const now = Date.now(); if (now - tickAt > 2500) wake(); tickAt = now;
    for (const p of peers.values()) { const w = now - p.at; if (p.left > 0 && w > 60) { p.left--; put(p); } else if (w > 1000) put(p); if (live(p) && now - p.heard > 7000) lose(p); }
    if (slept && now - slept > 1600) { const ok = [...peers.values()].some(p => p.heard > slept); slept = 0; if (!ok) open(); }
    if (!host && !boss && !mq && now - Math.max(born, quiet) > 3500 && now - planned > 3500) { planned = now; plan(); }
    if (!host && !boss) { if (quiet && now - quiet > 12000) { quiet = now; emit({ nohost: 1 }); } if (now - Math.max(opened, quiet - 9000) > 15000) open(); } up();
  };
  const wake = () => { const t = Date.now(); for (const p of peers.values()) if (live(p)) { slept ||= t; p.heard = Math.max(p.heard, t - 4500); } }, seen = () => { if (!document.hidden) wake(); }, away = () => { for (const p of peers.values()) try { p.ch.send('bye'); } catch { /* not open */ } }; // iOS freezes hidden pages: on return, listen for a moment, then start afresh
  document.addEventListener('visibilitychange', seen); addEventListener('pageshow', seen); addEventListener('online', wake); addEventListener('pagehide', away); const timer = setInterval(tick, 70);
  n.join = () => `${here()}#${n.code}`; n.via = () => [...peers.values()].filter(live).map(p => p.via ? 'relay' : 'direct'); n.send = o => { last = JSON.stringify(o); seq++; for (const p of peers.values()) { p.left = 2; put(p); } };
  n.close = () => { dead = true; clearInterval(timer); document.removeEventListener('visibilitychange', seen); removeEventListener('pageshow', seen); removeEventListener('online', wake); removeEventListener('pagehide', away); away(); mq?.close(); room?.leave().catch(() => {}); n.up = false; };
  quiet = Date.now(); open(); return n;
}
function roomNet(room, role) {
  const n = { info: { room: true }, up: true, on: null, onUp: null, code: '' }; const seen = new Map(); n.join = () => window.RUCKUS_URL || '';
  n.send = o => room.presence({ ruckus: { r: role, ...o } }).catch(() => {});
  room.onPeers(c => { for (const p of c.peers) { if (p.sameTab) continue; const d = p.presence?.ruckus; if (!d || d.r === role || seen.get(p.peer) === p.presence) continue; seen.set(p.peer, p.presence); n.on?.(d); } if (role === 'host') for (const p of c.left) { const t = p.presence?.ruckus?.tok; if (t) n.on?.({ tok: t, bye: 1 }); } }, () => { n.up = false; n.onUp?.(false); });
  n.close = () => room.presence({ ruckus: null }); return n;
}
