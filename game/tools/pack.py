"""Packs a folder of WAV takes into the TV's sprite and the phone's tiny one: python3 tools/pack.py folder
Reads ruckus_<family>_<take>.wav (48 kHz, mono, 16 bit) and leaves them alone. Only sound goes in: no names, notes or prompts.
Writes public/snd/pack1.mp3, public/snd/touch.mp3 and public/js/core/pack.js. Needs numpy and ffmpeg.
How loud, how often and which take is not decided here but in public/js/core/cues.js."""
import sys, os, re, wave, subprocess, json
import numpy as np
SR = 48000; HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '..', 'public')
# Phones only ever need these: short pieces of the cleanest switches, tickets and tokens. name: take, from, length, loudness (dB, loudest 10 ms)
TOUCH = {
  'tap1': ('tickets_02', .519, .05, -13), 'tap2': ('tickets_01', .556, .05, -13), 'tap3': ('tickets_03', .697, .06, -13),
  'tick1': ('tickets_01', .420, .035, -18), 'tick2': ('tickets_02', .384, .035, -18), 'tick3': ('tickets_03', .588, .03, -18),
  'ok1': ('cabinet_start_02', .032, .19, -10), 'ok2': ('cabinet_start_01', .004, .15, -10), 'lock': ('token_02', .350, .16, -10),
  'coin': ('token_04', .163, .11, -12), 'tear': ('tickets_03', .907, .12, -13), 'no1': ('clang_02', .519, .07, -14), 'no2': ('clang_05', .616, .07, -14),
}
def load(f):
  w = wave.open(f); assert w.getframerate() == SR and w.getnchannels() == 1 and w.getsampwidth() == 2, f
  return np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768
def loud(x, sec):
  h = int(sec * SR); p = np.convolve(x ** 2, np.ones(h) / h, 'same' if len(x) > h else 'full'); return float(10 * np.log10(p.max() + 1e-12))
def sprite(parts, name, rate): # a click first: it shows how much silence each browser's decoder puts in front
  out = [np.zeros(int(.1 * SR)), np.ones(44) * .95, np.zeros(int(.2 * SR))]; n = sum(map(len, out)); where = {}
  for k, x in parts: where[k] = [round(n / SR - .1, 4), round(len(x) / SR, 3)]; gap = np.zeros(int(.07 * SR)); out += [x, gap]; n += len(x) + len(gap)
  y = (np.clip(np.concatenate(out), -1, 1) * 32767).astype('<i2')
  subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, '-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0', os.path.join(PUB, 'snd', name)], input=y.tobytes(), check=True); return where
takes = {m[1]: load(os.path.join(sys.argv[1], f)) for f in sorted(os.listdir(sys.argv[1])) if (m := re.fullmatch(r'ruckus_([a-z_]+_\d\d)\.wav', f))}
pack = sprite(takes.items(), 'pack1.mp3', '128k')
for k, x in takes.items(): pack[k].append(round(loud(x, .1), 1))
bits = []
for k, (t, a, d, db) in TOUCH.items():
  x = takes[t][int(a * SR):int((a + d) * SR)].copy(); x *= 10 ** ((db - loud(x, .01)) / 20); i, o = int(.001 * SR), int(.008 * SR); x[:i] *= np.linspace(0, 1, i); x[-o:] *= np.linspace(1, 0, o); bits.append((k, np.clip(x, -.9, .9)))
touch = sprite(bits, 'touch.mp3', '96k')
with open(os.path.join(PUB, 'js', 'core', 'pack.js'), 'w') as f:
  f.write('// Made by tools/pack.py. Where each take sits, in seconds after the click at the start, how long it is, and (PACK) how loud its loudest tenth of a second is, in dB.\n')
  f.write('export const PACK = ' + json.dumps(pack) + ';\n// Short pieces for a thumb: snd/touch.mp3, the only sounds a phone ever loads from the pack.\nexport const TOUCH = ' + json.dumps(touch) + ';\n')
print(len(pack), 'takes', len(touch), 'touches')
