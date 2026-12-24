// Plan B. Some networks will not let two phones talk directly (guest Wi-Fi, mobile data).
// Then the same small states go through public MQTT brokers, encrypted with the party code.
// This is the few bits of MQTT 3.1.1 we need: connect, subscribe, publish, ping.
const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'], GAP = 140;
const enc = new TextEncoder(), dec = new TextDecoder(), join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length; } return o; };
const str = s => { const b = enc.encode(s); return join([b.length >> 8, b.length & 255], b); };
const packet = (type, ...a) => { const b = join(...a), l = []; let n = b.length; do { let d = n % 128; n = n / 128 | 0; if (n) d |= 128; l.push(d); } while (n); return join([type], l, b); };
/** Everyone in a party listens under its topic. on(topic tail, text) */
export async function relay(code, tail, on) {
  const raw = await crypto.subtle.importKey('raw', enc.encode('ruckus ' + code), 'PBKDF2', false, ['deriveBits']), bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: enc.encode('ruckus-party'), iterations: 50000, hash: 'SHA-256' }, raw, 384));
  const key = await crypto.subtle.importKey('raw', bits.slice(0, 32), 'AES-GCM', false, ['encrypt', 'decrypt']), root = 'rk/' + Array.from(bits.slice(32, 48), x => x.toString(16).padStart(2, '0')).join('') + '/';
  let dead = false, urls = BROKERS; try { urls = localStorage.rk_brokers?.split(',') || BROKERS; } catch { /* private mode */ } const socks = new Map();
  const open = (url, wait) => {
    if (dead) return; const ws = new WebSocket(url, 'mqtt'); ws.binaryType = 'arraybuffer'; let buf = new Uint8Array(0), beat; socks.set(url, ws);
    ws.onopen = () => ws.send(packet(0x10, str('MQTT'), [4, 2, 0, 40], str('rk' + Array.from(crypto.getRandomValues(new Uint8Array(9)), x => (x % 36).toString(36)).join(''))));
    ws.onmessage = async e => {
      buf = join(buf, new Uint8Array(e.data)); for (;;) {
        let n = 0, m = 1, i = 1; do { if (i >= buf.length) return; n += (buf[i] & 127) * m; m *= 128; } while (buf[i++] & 128 && i < 5); if (buf.length < i + n) return; const t = buf[0] >> 4, b = buf.slice(i, i + n); buf = buf.slice(i + n);
        if (t === 2 && b[1] === 0) { ws.ok = true; wait = 1000; ws.send(packet(0x82, [0, 1], str(root + tail), [0])); beat = setInterval(() => { if (ws.readyState === 1) ws.send(packet(0xc0)); }, 25000); }
        if (t === 3) { const l = b[0] << 8 | b[1], at = dec.decode(b.slice(2, 2 + l)).slice(root.length), d = b.slice(2 + l); crypto.subtle.decrypt({ name: 'AES-GCM', iv: d.slice(0, 12) }, key, d.slice(12)).then(x => { if (!dead) on(at, dec.decode(x)); }, () => { /* not ours */ }); }
      }
    };
    ws.onclose = () => { clearInterval(beat); ws.ok = false; if (!dead) setTimeout(open, wait, url, Math.min(20000, wait * 2)); };
  };
  for (const u of urls) open(u, 1000);
  const send = async (to, text) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text))), p = packet(0x30, str(root + to), iv, c); for (const ws of socks.values()) if (ws.ok && ws.readyState === 1 && ws.bufferedAmount < 32768) ws.send(p); };
  /** Looks like a data channel to net.js, but never sends more than about seven states a second: the newest one wins. */
  const line = to => { let next = null, timer = 0, at = 0; const go = () => { timer = 0; if (next === null || dead) return; at = Date.now(); send(to, next); next = null; }; return { get readyState() { return [...socks.values()].some(w => w.ok) ? 'open' : 'connecting'; }, bufferedAmount: 0, send(x) { next = x; timer ||= setTimeout(go, Math.max(0, at + GAP - Date.now())); } }; };
  return { line, close: () => { dead = true; for (const w of socks.values()) w.close(); } };
}
