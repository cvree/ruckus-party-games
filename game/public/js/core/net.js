// One idea: both sides publish their whole current state, newest wins.
// A phone that sleeps, reloads or changes network just publishes again.
//   host state  { code, s: { token: screen } }
//   phone state { tok, name, hero, ax: [x, y], dn: 0|1, acts: [[seq, kind, value], ...] }
export async function connect(role, code) {
  if (window.claude?.use) { const r = await Promise.race([window.claude.use('room').catch(() => null), new Promise(q => setTimeout(q, 9000, null))]); if (r) return roomNet(r, role, code); }
  try { const h = await (await fetch('net.json', { cache: 'no-store' })).json(); if (h.ws) return wsNet(role, code, h); } catch { /* opened without the RuckUs server: solo play still works */ }
  return null;
}
function wsNet(role, code, info) {
  const n = { info, up: false, on: null, onUp: null }; let ws, last = null, dead = false, wait = 300;
  const go = () => { ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/ws?role=${role}&code=${encodeURIComponent(code || '')}`); ws.onopen = () => { n.up = true; wait = 300; n.onUp?.(true); if (last) ws.send(last); }; ws.onmessage = e => { try { n.on?.(JSON.parse(e.data)); } catch { /* malformed: ignore */ } }; ws.onclose = () => { n.up = false; n.onUp?.(false); if (!dead) setTimeout(go, wait = Math.min(4000, wait * 1.6)); }; };
  n.send = o => { last = JSON.stringify(o); if (ws.readyState === 1) ws.send(last); }; n.close = () => { dead = true; ws.close(); }; go(); return n;
}
function roomNet(room, role, code) {
  const n = { info: { room: true }, up: true, on: null, onUp: null }; const seen = new Map();
  n.send = o => room.presence({ ruckus: { r: role, ...o } }).catch(() => {});
  room.onPeers(c => { for (const p of c.peers) { if (p.sameTab) continue; const d = p.presence?.ruckus; if (!d || d.r === role || seen.get(p.peer) === p.presence) continue; seen.set(p.peer, p.presence); n.on?.(d); } if (role === 'host') for (const p of c.left) { const t = p.presence?.ruckus?.tok; if (t) n.on?.({ tok: t, bye: 1 }); } }, () => { n.up = false; n.onUp?.(false); });
  n.close = () => room.presence({ ruckus: null }); return n;
}
