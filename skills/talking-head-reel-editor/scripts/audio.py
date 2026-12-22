#!/usr/bin/env python3
"""audio.py VIDEO sfx.json OUT.wav SECONDS [SFX_VOLUME]: original voice at about -14 LUFS plus small synthesized effects."""
import sys, json, re, wave, subprocess as sp, numpy as np
v, j, o, d = sys.argv[1:5]; vol = float(sys.argv[5]) if len(sys.argv) > 5 else 1; R = 48000; N = int(float(d)*R)
y = np.frombuffer(sp.run(['ffmpeg','-v','error','-i',v,'-vn','-ac','2','-ar',str(R),'-f','f32le','-'],capture_output=True).stdout, np.float32).reshape(-1,2)[:N].copy(); y = np.pad(y, ((0,N-len(y)),(0,0)))
m = re.findall(r'I:\s+(-?[\d.]+) LUFS', sp.run(['ffmpeg','-hide_banner','-i',v,'-af','ebur128=framelog=quiet','-vn','-f','null','-'],capture_output=True,text=True).stderr)
if m and float(m[-1]) > -60: y *= 10**(min(14, -14-float(m[-1]))/20)
g = np.random.default_rng(3); T = lambda s: np.arange(int(s*R))/R
def band(x, a, b): F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1/R); return np.fft.irfft(F/np.sqrt(1+(a/np.maximum(f,1))**4)/np.sqrt(1+(f/b)**4), len(x))
def snd(k):
    if k == 'pop': t = T(.13); return .3*np.sin(2*np.pi*(420*t+2600*t**2))*np.exp(-t*34)*np.minimum(1, t/.004)
    if k == 'tick': t = T(.03); return .22*band(g.standard_normal(len(t)),2500,6000)*np.exp(-t*190)
    if k == 'click': t = T(.05); return .5*band(g.standard_normal(len(t)),1500,7000)*np.exp(-t*160)+.18*np.sin(2*np.pi*900*t)*np.exp(-t*120)
    if k == 'ding': t = T(.55); return .13*(np.sin(2*np.pi*1318*t)+.5*np.sin(2*np.pi*1976*t)+.2*np.sin(2*np.pi*2637*t))*np.exp(-t*8)*np.minimum(1, t/.004)
    s, a = {'whoosh':(.42,.34),'swish':(.24,.2)}[k]; t = T(s); x = g.standard_normal(len(t)); return a*(band(x,300,1500)*(1-t/s)+band(x,1200,5000)*(t/s)*.7)*np.sin(np.pi*(t/s)**.7)**2
f = np.zeros(N+R)
for t, k, a in json.load(open(j)):
    x = snd(k)*a*.75*vol; i = int(t*R)
    if i < N: f[i:i+len(x)] += x
y += f[:N,None]; p = np.abs(y); y = np.where(p > .85, np.sign(y)*(.85+.13*np.tanh((p-.85)/.13)), y); c = int(.12*R); y[-c:] *= np.linspace(1,0,c)[:,None]
with wave.open(o,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(R); w.writeframes((y*32767).astype('<i2').tobytes())
