// One optional sprite. The click aligns decoders that keep MP3 encoder padding.
import { TAKES } from './takes.js';
export const crowd = new Set(['laugh', 'cheer', 'aww', 'gasp']);
const caps = { boing: 3, clang: 2, crowd: 1 };
const clip = x => Math.min(1, Math.max(-1, x));

export async function loadArcade(context) {
  try {
    const response = await fetch('snd/arcade.mp3', { priority: 'low' });
    if (!response.ok) return null;
    const bytes = await response.arrayBuffer();
    const x = context || new OfflineAudioContext(1, 1, 48000);
    const raw = await new Promise((ok, fail) => x.decodeAudioData(bytes, ok, fail));
    const data = raw.getChannelData(0);
    let i = 0;
    while (i < raw.sampleRate * .2 && Math.abs(data[i]) < .3) i++;
    const zero = i / raw.sampleRate;
    if (zero >= .2 || Object.values(TAKES).flat().some(([a,d]) => zero+a+d > raw.duration)) return null;
    return { raw, zero };
  } catch { return null; }
}

export class Bag {
  constructor() { this.pool = []; }
  next(count) {
    if (!this.pool.length) {
      this.pool = Array.from({ length: count }, (_, i) => i);
      for (let i = count-1; i; i--) {
        const j = Math.floor(Math.random()*(i+1));
        [this.pool[i], this.pool[j]] = [this.pool[j], this.pool[i]];
      }
      if (count > 1 && this.pool.at(-1) === this.last) this.pool.unshift(this.pool.pop());
    }
    return this.last = this.pool.pop();
  }
}

export class Arcade {
  constructor() {
    this.bags = new Map();
    this.active = [];
  }
  attach(x, out) {
    this.buses = ['motion','crowd','val','prize'].map(() => {
      const bus = x.createGain(); bus.connect(out); return bus;
    });
  }
  // Leave the winning hit and the prize path clear. Val takes precedence over the audience.
  focus(rank, t, hold) {
    for (let i = 0; i < rank; i++) {
      const bus = this.buses[i], g = bus.gain;
      bus.until = Math.max(bus.until || 0, t + hold);
      g.cancelScheduledValues(t);
      g.setTargetAtTime(i === 0 ? .32 : .48, t, .012);
      g.setTargetAtTime(1, bus.until, .085);
    }
  }
  cut(q, t) {
    q.gain.gain.cancelScheduledValues(t);
    q.gain.gain.setTargetAtTime(0, t, .001);
    q.source?.stop(t + .005);
    this.active.splice(this.active.indexOf(q), 1);
  }
  play(A, name, k, pos, { volume=1, take, duration } = {}) {
    const group = TAKES[name];
    if (!group) return;
    const x = A.x, now = A.t, channel = crowd.has(name) ? 'crowd' : name;
    const isVoice = channel === 'crowd' || /_(hurt|win|fall)$|^(cough|sneeze)$/.test(name);
    const rate = Math.max(.35, Math.min(2.5, k)) * (1 + (Math.random()*2-1)*(isVoice ? .02 : .04));
    const level = volume * 10 ** ((Math.random()*3-1.5)/20);
    this.active = this.active.filter(q => q.end > now);
    const peers = this.active.filter(q => q.channel === channel);
    if (peers.length >= (caps[channel] || 2)) {
      const low = peers.reduce((a,b) => a.level <= b.level ? a : b);
      if (level <= low.level) return false;
      this.cut(low, now);
    }
    const gain = x.createGain(), pan = pos && x.createStereoPanner?.();
    const out = name === 'horn' && A.scene !== 'hugs' ? A.sfx : this.buses[channel === 'crowd' || isVoice ? 1 : 0];
    if (channel === 'crowd') this.focus(1, now, .36);
    if (pan) { pan.pan.value = clip(pos)*.4; gain.connect(pan).connect(out); }
    else gain.connect(out);
    const q = { channel, gain, level, end: now + (channel === 'crowd' ? 2.6 : 1.1) };
    this.active.push(q);
    if (!this.bank) {
      gain.gain.value = volume;
      return gain; // Route the legacy voice through the same cap.
    }
    if (!this.bags.has(name)) this.bags.set(name, new Bag());
    const index = take ?? this.bags.get(name).next(group.length);
    const [offset, length, trim] = group[index];
    const source = q.source = x.createBufferSource();
    // Take 03 has a second laugh from a toy. Keep that tail for safe gaps only.
    const toy = name === 'laugh' && index === 2;
    const S = A.show;
    const safe = S && !S.held && !S.trial && !S.game && !S.verdict && !S.choosing && !S.fuse;
    const odd = safe && (toy || name === 'creak') && now >= (this.nextOdd || 0) && Math.random() < .025;
    if (odd) this.nextOdd = now + 180;
    const seconds = S && toy && !odd ? .66 : length;
    const speed = duration ? seconds/duration : odd && !toy ? rate*.61 : rate;
    source.buffer = this.bank.raw;
    source.playbackRate.value = speed;
    gain.gain.value = level * trim;
    source.connect(gain);
    q.end = now + seconds/speed;
    gain.gain.setValueAtTime(level * trim, q.end - .015);
    gain.gain.linearRampToValueAtTime(0, q.end);
    source.start(now, this.bank.zero + offset, seconds);
    A.trace?.(name, index+1, q.end, this.active);
    return true;
  }
}
