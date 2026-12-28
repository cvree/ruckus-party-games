"""Makes the battery's and the sock's voices: python3 tools/voices.py folder-with-the-model folder-with-the-owner's-takes
A free speech model that runs on this computer (Kokoro-82M, Apache 2.0, huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX: onnx/model.onnx, tokenizer.json,
voices/*.bin as in CHARS) says words that do not exist. They are taken apart (WORLD vocoder) and put together again with a smaller throat and a pitch drawn by hand,
then mixed with the thing itself: one of the owner's recordings (ruckus_<take>.wav), given the shape of the mouth. Nobody was recorded or imitated.
Writes public/snd/voices.mp3 and public/js/core/voices.js. Lefty's voice is not made here, it is in the pack. Needs numpy, scipy, onnxruntime, pyworld, librosa and ffmpeg.
How often anybody talks is decided in public/js/core/cues.js. Only the sock, the battery and Lefty have a voice (owner, 2026-12-28)."""
import sys, os, json, subprocess, wave
import numpy as np, onnxruntime as ort, pyworld as pw, librosa
from scipy.signal import butter, sosfilt, resample_poly
from scipy.ndimage import gaussian_filter1d as smooth
M, TAKES = sys.argv[1:3]; SR = 24000; OUT = 48000; PUB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
# mix: stock voices. hz: middle of the pitch. throat: above 1 is smaller. breath, vib (times a second, semitones), low (nothing above this, Hz)
# thing: takes that sound like the material, how much of them. knock: take, semitones, loudness, at the start of a line
CHARS = {
  'argyle': dict(mix={'af_nicole': .35, 'jf_alpha': .4, 'am_puck': .25}, hz=300, throat=1.16, breath=.28, vib=(5, .25), low=5200, thing=(['steam_01', 'steam_02'], .55), knock=('tickets_01', -20, .12)),
  'doublea': dict(mix={'am_puck': .6, 'jf_nezumi': .4}, hz=430, throat=1.34, breath=.02, vib=(11, .35), low=11000, thing=(['grind_01', 'cabinet_start_01'], 1.1), knock=('token_02', 7, .1)),
}
# who_what_take: sounds, seconds, pitch as (place 0..1, semitones). Only wins are heard, so only wins are made.
LINES = {
  'argyle_win_01': ('wˈʌbə wˈʌbə wˈiː!', .95, [(0, -2), (.3, 3), (.6, 1), (.75, 8), (1, 10)]),
  'doublea_win_01': ('bˈɪzə bˈɪzə bzˈɑː!', .8, [(0, 0), (.35, 4), (.65, 7), (.8, 11), (1, 9)]),
}
sess = ort.InferenceSession(f'{M}/model.onnx'); vocab = json.load(open(f'{M}/tokenizer.json'))['model']['vocab']
def trim(x, floor=.03):
  h = 240; e = np.sqrt(np.convolve(x ** 2, np.ones(h) / h, 'same')); on = np.where(e > e.max() * floor)[0]; return x[max(0, on[0] - h):on[-1] + 2 * h]
def speak(s, mix):
  ids = [vocab[c] for c in s]; voice = sum(w * np.fromfile(f'{M}/{v}.bin', '<f4').reshape(-1, 1, 256) for v, w in mix.items())
  return trim(sess.run(None, {'input_ids': np.array([[0, *ids, 0]], 'int64'), 'style': voice[len(ids)].astype('f4'), 'speed': np.array([1], 'f4')})[0].ravel())
def rebuild(x, c, sec, curve):
  x = x.astype('f8'); f0, t = pw.harvest(x, SR, f0_floor=60, f0_ceil=600, frame_period=5); sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR)
  n = int(sec * 200); at = np.linspace(0, len(f0) - 1, n); near = np.arange(len(f0)); voiced = f0[at.astype(int)] > 0
  sp = np.exp(np.array([np.interp(at, near, k) for k in np.log(sp + 1e-16).T]).T); ap = np.array([np.interp(at, near, k) for k in ap.T]).T
  k = np.arange(sp.shape[1]); sp = np.array([np.interp(k / c['throat'], k, r) for r in sp]); ap = np.clip(np.array([np.interp(k / c['throat'], k, r) for r in ap]), 1e-6, 1 - 1e-6) # a smaller throat, the same pitch
  p = np.linspace(0, 1, n); s = smooth(np.interp(p, *zip(*curve)), 3); e = smooth(np.sqrt(sp.sum(1)), 3); s = s + 2.2 * (e / e.max() - .5) # every syllable hops
  rate, deep = c['vib']; s = s + deep * np.sin(2 * np.pi * rate * np.arange(n) / 200) * np.clip(p * 3 - .6, 0, 1); f = np.where(voiced, c['hz'] * 2 ** (s / 12), 0.)
  return pw.synthesize(f, sp, np.clip(ap + c['breath'] * np.linspace(0, 1, ap.shape[1]) ** .6, 1e-6, 1 - 1e-6), SR, 5)[:int(sec * SR)]
def take(n):
  with wave.open(f'{TAKES}/ruckus_{n}.wav') as w: assert w.getframerate() == OUT and w.getnchannels() == 1; return np.frombuffer(w.readframes(w.getnframes()), '<i2') / 32768
def thing(y, names, much):
  """The recording of the thing, with its own colour flattened and the mouth's put on, moment by moment."""
  x = np.concatenate([trim(resample_poly(take(k), 1, 2), .15) for k in names])
  while len(x) < len(y): x = np.concatenate([x, x[::-1]])
  stft = lambda q: librosa.stft(q, n_fft=1024, hop_length=128); Y = stft(y); X = stft(x[:len(y)]); env = lambda S, w: smooth(np.abs(S), w, axis=0) + 1e-5
  z = librosa.istft(X / env(X, 12) * env(Y, 5), hop_length=128, length=len(y)); return .62 * y + much * z * np.sqrt((y ** 2).mean() / (z ** 2).mean())
def finish(y, low):
  y = resample_poly(y, 2, 1); band = lambda f, kind: butter(2, f, kind, fs=OUT, output='sos'); y = sosfilt(band(min(low, 11500), 'low'), sosfilt(band(150, 'high'), y)); y = y + .35 * sosfilt(band([2000, 4800], 'band'), y); y /= np.abs(y).max()
  h = 720; e = np.sqrt(np.convolve(y ** 2, np.ones(h) / h, 'same')) + 1e-3; y = y * (e / e.max()) ** -.3; y = np.tanh(1.2 * y / np.abs(y).max()); f = int(.004 * OUT); y[:f] *= np.linspace(0, 1, f); y[-6 * f:] *= np.linspace(1, 0, 6 * f); return y
def knock(y, name, semis, much):
  a = trim(take(name), .2); k = 2 ** (semis / 12) if semis > -13 else .7; a = np.interp(np.arange(0, len(a) - 1, k), np.arange(len(a)), a)[:9600]; a = a * np.exp(-np.arange(len(a)) / 2600); a *= much / np.abs(a).max()
  out = np.zeros(max(len(y), len(a))); out[:len(y)] += y; out[:len(a)] += a; return out
def level(y): h = 4800; y = y * .2 / np.sqrt(np.convolve(y ** 2, np.ones(h) / h, 'same').max()); return y * min(1, .9 / np.abs(y).max())
def loud(y): h = 4800; return float(10 * np.log10(np.convolve(y ** 2, np.ones(h) / h, 'same').max() + 1e-12))
takes = {}
for k, (s, sec, curve) in LINES.items(): c = CHARS[k.split('_')[0]]; takes[k] = level(knock(finish(thing(rebuild(speak(s, c['mix']), c, sec, curve), *c['thing']), c['low']), *c['knock']))
out = [np.zeros(int(.1 * OUT)), np.ones(44) * .95, np.zeros(int(.2 * OUT))]; n = sum(map(len, out)); where = {} # the click first, like tools/pack.py
for k, x in takes.items(): where[k] = [round(n / OUT - .1, 4), round(len(x) / OUT, 3), round(loud(x), 1)]; gap = np.zeros(int(.07 * OUT)); out += [x, gap]; n += len(x) + len(gap)
pcm = (np.clip(np.concatenate(out), -1, 1) * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(OUT), '-ac', '1', '-i', '-', '-b:a', '96k', '-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0', f'{PUB}/snd/voices.mp3'], input=pcm, check=True)
with open(f'{PUB}/js/core/voices.js', 'w') as f: f.write("// Made by tools/voices.py. The battery's and the sock's voices, snd/voices.mp3: where each take sits, in seconds after the click at the start, how long it is, and how loud its loudest tenth of a second is, in dB.\nexport const VOICES = " + json.dumps(where) + ';\n')
print(where)
