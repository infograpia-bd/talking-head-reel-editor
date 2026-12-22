#!/usr/bin/env python3
"""verify.py PROJECT.json REEL.mp4: length, loudness, lip sync, and cuts.jpg (frames around every cut). Run after a full render."""
import sys, json, os, re, io, subprocess as sp, numpy as np
from PIL import Image
p, v = map(os.path.abspath, sys.argv[1:3]); W = os.path.dirname(p); P = json.load(open(p, encoding='utf-8')); F = P.get('fps',30); G = P['segments']; N = int(G[-1]['end']*F+1e-6)
print(sp.run(['ffprobe','-v','error','-show_entries','stream=codec_name,width,height,duration','-of','csv=p=0',v],capture_output=True,text=True).stdout.strip())
r = sp.run(['ffmpeg','-hide_banner','-i',v,'-af','ebur128=peak=true:framelog=quiet','-vn','-f','null','-'],capture_output=True,text=True).stderr
print('loudness', re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1:], 'peak', re.findall(r'Peak:\s+(-?[\d.]+)', r)[-1:])
def corr(a, b):   # lag of the voice in the reel against the source, in milliseconds
    w = lambda f: np.abs(np.frombuffer(sp.run(['ffmpeg','-v','error','-i',f,'-vn','-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout, np.float32))
    x, y = w(a), w(b); n = min(len(x), len(y)); x = x[:n]-x[:n].mean(); y = y[:n]-y[:n].mean(); c = np.fft.irfft(np.fft.rfft(x,2*n)*np.conj(np.fft.rfft(y,2*n))); k = int(np.argmax(c)); return (k if k < n else k-2*n)/8
print('audio lag ms (want within 40):', corr(v, os.path.join(W, P['video'])))
gr = lambda im: np.asarray(im.convert('L').resize((270,480)), float)
for g in G:   # picture lag: does reel frame n show source frame n?
    if g['type'] != 'talk' or g['end']-g['start'] < 1.2: continue
    n = round((g['start']+g['end'])/2*F); a = gr(Image.open(io.BytesIO(sp.run(['ffmpeg','-v','error','-ss',f'{n/F:.6f}','-i',v,'-frames:v','1','-f','image2pipe','-c:v','png','-'],capture_output=True).stdout)))[40:250]; e = [(np.abs(a-gr(Image.open(f'{W}/frames_src/{k:06d}.jpg'))[40:250]).mean(), k-n) for k in range(n-4, n+5) if os.path.exists(f'{W}/frames_src/{k:06d}.jpg')]
    print(f"picture lag at {n/F:.1f}s (want 0):", min(e)[1])
D = [-9,-4,-1,0,1,3,6,10,16,24]; C = [int(np.ceil(g['start']*F-1e-6)) for g in G[1:]]
S = Image.new('RGB', (150*len(D), 267*max(1,len(C))))
for i, c in enumerate(C):
    for j, k in enumerate(D):
        if 0 <= c+k < N: S.paste(Image.open(f'{W}/frames/{c+k:06d}.jpg').resize((150,267)), (150*j, 267*i))
S.save(W+'/cuts.jpg', quality=88); print(W+'/cuts.jpg')
