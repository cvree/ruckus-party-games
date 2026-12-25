"""Cuts cv's sound reel into the game's sound bank: python3 tools/sounds.py reel.wav (44.1 kHz mono).
Writes public/snd/bank.mp3 and public/js/core/bank.js. Needs numpy, scipy and ffmpeg."""
import sys, os, wave, subprocess, json
import numpy as np
from scipy.signal import butter, sosfilt
SR = 44100; HERE = os.path.dirname(os.path.abspath(__file__)); PUB = os.path.join(HERE, '..', 'public')
# name: start, length, loudness (dB, of the loudest 200 ms), warmth. Warmth adds overtones, so
# sounds that live below 80 Hz are still there on a TV's small speakers.
CUTS = {
  'hit': (.36, .72, -13, .3), 'alarm': (1.6, .8, -18, 0), 'boom': (5.12, 1.5, -13, .9), 'flash': (7.3, 1.12, -17, 0),
  'sw1': (9.02, .65, -14, .2), 'sw2': (10.42, .63, -14, .2), 'sw3': (11.82, .59, -14, .2), 'sw4': (14.62, .58, -14, .2), 'sw5': (19.82, .51, -14, .2),
  'zing': (13.2, .47, -16, 0), 'tumble': (16.25, 2.7, -14, .3), 'blast': (21.23, 5.0, -12, .5), 'ding': (28.03, 1.03, -17, 0), 'rumble': (31.0, 2.56, -14, .6),
  'spray': (34.4, .69, -17, 0), 'radio': (36.88, 1.2, -17, 0), 'impact': (39.04, 4.6, -12, .8), 'riser': (45.0, 2.2, -14, .6), 'drop': (49.05, 1.7, -14, .8),
  'heart': (51.6, .74, -13, 1), 'heart2': (52.93, .74, -13, 1), 'soft': (55.68, .5, -15, .2), 'tick': (56.8, .17, -20, 0),
}
w = wave.open(sys.argv[1]); assert w.getframerate() == SR and w.getnchannels() == 1
x = np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768
hp = butter(3, 38, 'hp', fs=SR, output='sos'); body = butter(2, [90, 900], 'bp', fs=SR, output='sos')
out = [np.zeros(int(.1 * SR)), np.ones(40) * .95, np.zeros(int(.2 * SR))]; at = .1; n = sum(map(len, out)); bank = {}
for k, (a, d, db, warm) in CUTS.items():
  s = sosfilt(hp, x[int(a * SR):int((a + d) * SR)])
  if warm: p = np.abs(s).max(); s = s + warm * p * sosfilt(body, np.tanh(5 * s / p) + .4 * np.tanh(3 * s / p) ** 2)
  h = int(.2 * SR); pw = np.convolve(s ** 2, np.ones(h) / h, 'same' if len(s) > h else 'full'); s = s * 10 ** (db / 20) / np.sqrt(pw.max())
  s = np.where(np.abs(s) > .6, np.sign(s) * (.6 + .35 * np.tanh((np.abs(s) - .6) / .35)), s)
  i, o = int(.002 * SR), int(min(.12, d * .25) * SR); s[:i] *= np.linspace(0, 1, i); s[-o:] *= np.linspace(1, 0, o) ** 1.5
  bank[k] = [round(n / SR - at, 4), round(len(s) / SR, 3), round(a, 1)]; gap = np.zeros(int(.12 * SR)); out += [s, gap]; n += len(s) + len(gap)
y = (np.concatenate(out) * 32767).astype('<i2')
p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '112k', '-map_metadata', '-1', os.path.join(PUB, 'snd', 'bank.mp3')], input=y.tobytes()); p.check_returncode()
open(os.path.join(PUB, 'js', 'core', 'bank.js'), 'w').write('// Made by tools/sounds.py: where each sound sits in snd/bank.mp3, in seconds after the click at the start, how long it is, and where it was in the reel.\nexport const BANK = ' + json.dumps(bank) + ';\n')
print(len(bank), 'sounds', round(n / SR, 1), 's')
