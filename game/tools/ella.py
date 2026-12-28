"""Makes Ella's voice: python3 tools/ella.py folder-with-the-model
Nobody was recorded and nobody is imitated. The words do not exist: they are written here as bare sounds, and a free speech model that runs on this computer
(Kokoro-82M, Apache 2.0, huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX: onnx/model.onnx, tokenizer.json, voices/bf_emma.bin, bf_isabella.bin, af_bella.bin)
reads them out in a voice mixed from three of its stock ones, which is then pushed around until it is hers.
Writes public/snd/ella.mp3 and public/js/core/ella.js. WAV=folder also keeps every take. Needs numpy, scipy, onnxruntime and ffmpeg.
How loud and how often is decided in public/js/core/cues.js."""
import sys, os, json, subprocess, wave
import numpy as np, onnxruntime as ort
from scipy.signal import butter, sosfilt, resample_poly
M = sys.argv[1]; SR = 48000; PUB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
MIX = {'bf_emma': .45, 'bf_isabella': .3, 'af_bella': .25}
# what: [(sounds, speed, pitch, how far the pitch travels: list of (place 0..1, semitones))]. A grand hostess: long vowels, rolled syllables, a tut at the end.
LINES = {
  'hi': [('ˈuːluː! flˌɒɹɪbˈɛlə vˈɪntsi!', .92, 1, [(0, 3), (.3, -1), (.8, 2), (1, 5)]), ('dˈɑːblɪŋɡə! mwˈɑː, mwˈɑː!', .9, 1.5, [(0, 0), (.45, 4), (1, 1)]), ('ˈɒːzəlɪ pˈɛmbɹə. zˌuː tˈɪfli!', .9, .5, [(0, 1), (.5, -2), (1, 4)])],
  'win': [('vˌɒləmˈiːnə! ˈɛspɹə dəlˈuːʃənɔː!', .88, 2, [(0, 0), (.4, 5), (.7, 2), (1, 6)]), ('hˈɔː hɔː hɔː! bɹˌɪzəlˈɑːntə!', .92, 1.5, [(0, 4), (.35, 0), (.8, 5), (1, 2)]), ('mwˈɑː! pˌɜːfəlˈɛtsi, nˈɒmblə!', .9, 2, [(0, 2), (.4, 5), (1, 0)])],
  'gloat': [('tˈiːhiːhiː! ʃˈuːvəl.', 1, 2, [(0, 3), (.5, 6), (1, -1)]), ('ˈʌpsɪnə. bˌɪdəlˈuː!', 1, 1.5, [(0, 0), (.5, 2), (1, 7)]), ('mˈɒpsɪ dˈɒpsɪ, ɡˈuːnə!', 1.05, 1, [(0, 0), (.5, 3), (1, 5)])],
  'hurt': [('ˈaʊfɪ!', 1, 4, [(0, 4), (1, -2)]), ('ɪˈiːkə! ʒɹˈuːblə!', 1.1, 3.5, [(0, 5), (1, 0)]), ('ˈuːfəʃ!', 1, 3, [(0, 3), (1, -4)])],
  'fall': [('nˈɒzənə nˈɒzənə nəwˈɑːːː!', .95, 3, [(0, 4), (.5, 5), (1, -9)]), ('pɹˌuːnələ vlˈuːːː!', .85, 3, [(0, 2), (.4, 6), (1, -10)]), ('ˈaɪ jaɪ jˈaɪɪːːː!', .9, 3.5, [(0, 5), (1, -9)])],
  'lose': [('həmf. ɡɹˈʌblɪʃ.', .85, -1, [(0, 1), (1, -4)]), ('ˈəʊlənə. ʒvˈɛlə dˈɒbɹɪʃ.', .82, -.5, [(0, 2), (.6, -1), (1, -4)]), ('tsk, tsk. fˈɔːmɪdʒ.', .85, 0, [(0, 0), (1, -3)])],
  'mutter': [('mˈmː. ʒnˌiːbə dˈɔɪləp.', .88, 0, [(0, 2), (.5, -1), (1, 1)]), ('lˈɑː dɪ dˈuːm, lə lˈuːː.', .8, 2, [(0, 0), (.25, 4), (.5, 2), (.75, 7), (1, 0)]), ('fˈɒstəvə blˈʌsk. ʒˈiːnə ɡlˈɒbɹə, mˈhm.', .95, 0, [(0, 1), (.7, -2), (1, 2)])],
}
sess = ort.InferenceSession(f'{M}/model.onnx'); vocab = json.load(open(f'{M}/tokenizer.json'))['model']['vocab']
short = lambda s: s.replace('dʒ', 'ʤ').replace('tʃ', 'ʧ').replace('aɪ', 'I').replace('eɪ', 'A').replace('ɔɪ', 'Y').replace('aʊ', 'W').replace('əʊ', 'Q') # the model's own spelling
voice = sum(w * np.fromfile(f'{M}/{v}.bin', '<f4').reshape(-1, 1, 256) for v, w in MIX.items())
def speak(s, speed):
  ids = [vocab[c] for c in short(s)]; x = sess.run(None, {'input_ids': np.array([[0, *ids, 0]], 'int64'), 'style': voice[len(ids)].astype('f4'), 'speed': np.array([speed], 'f4')})[0].ravel(); return trim(x, 24000)
def trim(x, sr):
  h = sr // 100; e = np.sqrt(np.convolve(x ** 2, np.ones(h) / h, 'same')); on = np.where(e > e.max() * .025)[0]; return x[max(0, on[0] - h):on[-1] + 3 * h]
def bend(x, semis, curve, sr):
  """Pitch that moves, at the same length: short grains are taken from where they belong and played faster or slower, lined up so they do not flutter."""
  n = len(x); w = int(.032 * sr); hop = w // 4; win = np.hanning(w); seek = int(.009 * sr); out = np.zeros(n + 2 * w); norm = np.zeros(n + 2 * w); pad = np.pad(x, (w * 3, w * 3)); px, py = zip(*curve); prev = None
  for o in range(0, n, hop):
    k = 2 ** ((semis + np.interp(o / n, px, py)) / 12); base = o + 3 * w - w * k / 2; at = np.arange(w) * k
    grab = lambda d: np.interp(base + d + at, np.arange(len(pad)), pad)
    if prev is None: g = grab(0)
    else: ref = prev[hop:]; g = max((grab(d) for d in range(-seek, seek, 6)), key=lambda q: float(q[:w - hop] @ ref) / (np.linalg.norm(q[:w - hop]) + 1e-3))
    prev = g; out[o:o + w] += g * win; norm[o:o + w] += win
  return out[w // 2:w // 2 + n] / np.maximum(norm[w // 2:w // 2 + n], .2)
def finish(x): # a small loudspeaker has to carry her: no rumble, a little bite, evened out
  x = resample_poly(x, SR, 24000); x = sosfilt(butter(2, 170, 'high', fs=SR, output='sos'), x); x = x + .45 * sosfilt(butter(2, [2200, 5200], 'band', fs=SR, output='sos'), x)
  h = int(.02 * SR); e = np.sqrt(np.convolve(x ** 2, np.ones(h) / h, 'same')) + 1e-4; x = x * (e / e.max()) ** -.35; x = np.tanh(1.3 * x / np.abs(x).max()) * .82; f = int(.006 * SR); x[:f] *= np.linspace(0, 1, f); x[-4 * f:] *= np.linspace(1, 0, 4 * f); return x
def loud(x, sec=.1): h = int(sec * SR); return float(10 * np.log10(np.convolve(x ** 2, np.ones(h) / h, 'same').max() + 1e-12))
takes = {f'ella_{k}_0{i + 1}': finish(bend(speak(s, v), p, c, 24000)) for k, l in LINES.items() for i, (s, v, p, c) in enumerate(l)}
out = [np.zeros(int(.1 * SR)), np.ones(44) * .95, np.zeros(int(.2 * SR))]; n = sum(map(len, out)); where = {} # the click first, like tools/pack.py
for k, x in takes.items(): where[k] = [round(n / SR - .1, 4), round(len(x) / SR, 3), round(loud(x), 1)]; gap = np.zeros(int(.07 * SR)); out += [x, gap]; n += len(x) + len(gap)
pcm = lambda x: (np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', '80k', '-map_metadata', '-1', '-id3v2_version', '0', '-write_id3v1', '0', f'{PUB}/snd/ella.mp3'], input=pcm(np.concatenate(out)), check=True)
with open(f'{PUB}/js/core/ella.js', 'w') as f: f.write("// Made by tools/ella.py. Ella's voice, snd/ella.mp3: where each take sits, in seconds after the click at the start, how long it is, and how loud its loudest tenth of a second is, in dB.\nexport const ELLA = " + json.dumps(where) + ';\n')
if os.environ.get('WAV'):
  os.makedirs(os.environ['WAV'], exist_ok=True)
  for k, x in takes.items():
    with wave.open(f"{os.environ['WAV']}/{k}.wav", 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm(x))
for k, v in where.items(): print(k, v[1:])
