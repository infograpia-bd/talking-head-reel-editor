#!/usr/bin/env python3
"""transcribe.py VIDEO --lang bn [--cache DIR]   Prints words (or phrases) with start seconds.
Bengali: a streaming model with word times. Other languages: faster-whisper, or Whisper turbo through sherpa-onnx when its host is blocked."""
import argparse, subprocess as sp, sys, os, glob, tarfile, urllib.request, numpy as np
a = argparse.ArgumentParser(); a.add_argument('video'); a.add_argument('--lang', default='bn'); a.add_argument('--cache', default=os.path.expanduser('~/.cache/reel-asr')); a = a.parse_args()
y = np.frombuffer(sp.run(['ffmpeg','-v','error','-i',a.video,'-vn','-ac','1','-ar','16000','-f','f32le','-'],capture_output=True,check=True).stdout, np.float32)
def need(m, pip=None):
    try: __import__(m)
    except ImportError:
        c = [sys.executable,'-m','pip','install','-q',pip or m]
        if sp.run(c, capture_output=True).returncode: sp.run(c+['--break-system-packages'], check=True)
def model(n):
    d = os.path.join(a.cache, n)
    if not os.path.isdir(d):
        os.makedirs(a.cache, exist_ok=True); t = d+'.tar.bz2'; print('downloading', n, file=sys.stderr)
        urllib.request.urlretrieve(f'https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/{n}.tar.bz2', t)
        with tarfile.open(t) as f: f.extractall(a.cache, filter='data')
        os.remove(t)
    return d
def pick(d, p, small=True):
    f = sorted(glob.glob(os.path.join(d, p))); return next((x for x in f if ('int8' in x) == small), f[0])
if a.lang == 'bn':
    need('sherpa_onnx','sherpa-onnx'); import sherpa_onnx as s
    d = model('sherpa-onnx-streaming-zipformer-bn-vosk-2026-02-09')
    r = s.OnlineRecognizer.from_transducer(tokens=d+'/tokens.txt', encoder=pick(d,'*encoder*.onnx',False), decoder=pick(d,'*decoder*.onnx',False), joiner=pick(d,'*joiner*.onnx',False), num_threads=2, decoding_method='modified_beam_search')
    PAD = .5   # lead-in silence, or the model drops the first words
    st = r.create_stream(); st.accept_waveform(16000, np.zeros(int(PAD*16000), np.float32)); st.accept_waveform(16000, y); st.accept_waveform(16000, np.zeros(16000, np.float32)); st.input_finished()
    while r.is_ready(st): r.decode_stream(st)
    o = []
    for k, t in zip(r.tokens(st), r.timestamps(st)):
        if not o or k[:1] in '▁ ': o.append([max(0, t-PAD), k.strip('▁ ')])
        else: o[-1][1] += k
    print(' '.join(f'[{t:.2f}]{w}' for t, w in o)); sys.exit()
try:
    need('faster_whisper','faster-whisper'); from faster_whisper import WhisperModel
    g, _ = WhisperModel('large-v3-turbo', compute_type='int8').transcribe(y, language=a.lang, word_timestamps=True)
    print(' '.join(f'[{w.start:.2f}]{w.word.strip()}' for x in g for w in x.words)); sys.exit()
except Exception as e: print('faster-whisper unavailable, using sherpa-onnx (phrase times only)', file=sys.stderr)
need('sherpa_onnx','sherpa-onnx'); import sherpa_onnx as s
d = model('sherpa-onnx-whisper-turbo')
r = s.OfflineRecognizer.from_whisper(encoder=pick(d,'*encoder*.onnx'), decoder=pick(d,'*decoder*.onnx'), tokens=glob.glob(d+'/*tokens.txt')[0], language=a.lang, num_threads=2)
e = np.sqrt(np.convolve(y**2, np.ones(3200)/3200, 'same')); i = 0   # split at the quietest point every 4 to 9 seconds
while i < len(y):
    j = len(y) if len(y)-i < 9*16000 else i+4*16000+int(np.argmin(e[i+4*16000:i+9*16000]))
    st = r.create_stream(); st.set_option('max_tokens_per_second', '30'); st.accept_waveform(16000, y[i:j]); r.decode_stream(st); print(f'[{i/16000:.2f}-{j/16000:.2f}]', st.result.text.strip(), flush=True); i = j
