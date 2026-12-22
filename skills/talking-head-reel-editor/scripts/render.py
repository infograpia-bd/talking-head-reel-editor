#!/usr/bin/env python3
"""render.py PROJECT.json --check            lint only (fast)
render.py PROJECT.json --stills 1.2,5,9.4   stills.jpg contact sheet
render.py PROJECT.json --out reel.mp4       full video"""
import argparse, json, os, sys, glob, shutil, subprocess as sp, asyncio, io
import numpy as np
from PIL import Image, ImageDraw
def chrome():
    c = [os.environ.get('CHROME','')] + [shutil.which(n) or '' for n in ('google-chrome','google-chrome-stable','chromium','chromium-browser','chrome')] + ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', r'C:\Program Files\Google\Chrome\Application\chrome.exe']
    for x in c:
        if x and os.path.exists(x): return x
    try:
        from playwright.sync_api import sync_playwright
        with sync_playwright() as p:
            if os.path.exists(p.chromium.executable_path): return p.chromium.executable_path
    except Exception: pass
if '--find-chrome' in sys.argv: c = chrome(); print(c or 'no Chrome'); sys.exit(0 if c else 1)
A = argparse.ArgumentParser(); A.add_argument('project'); A.add_argument('--check', action='store_true'); A.add_argument('--stills'); A.add_argument('--out'); A.add_argument('--range'); A.add_argument('--crf', default='17'); A.add_argument('--preset', default='medium'); A = A.parse_args()
A.project = os.path.abspath(A.project); W = os.path.dirname(A.project); P = json.load(open(A.project, encoding='utf-8')); FPS = P.get('fps', 30)
END = P['segments'][-1]['end']; N = int(END*FPS + 1e-6); SRC = os.path.join(W, P['video'])
def frames_of(g): return range(int(np.ceil(g['start']*FPS - 1e-6)), min(N, int(np.ceil(g['end']*FPS - 1e-6))))
def footage(g, only=None):
    """Crop the speaker shot to 1080x1920. zoom 1 = fills the frame; cx, cy = point of the source (0-1) placed at the middle."""
    d = os.path.join(W, 'frames_src'); os.makedirs(d, exist_ok=True)
    png = sp.run(['ffmpeg','-v','error','-ss',str(g['start']),'-i',SRC,'-frames:v','1','-f','image2pipe','-c:v','png','-'],capture_output=True).stdout; w, h = Image.open(io.BytesIO(png)).size
    s = max(1080/w, 1920/h)*g.get('zoom', 1.15); sw, sh = round(w*s/2)*2, round(h*s/2)*2
    x = int(min(max(sw*g.get('cx', .5)-540, 0), sw-1080)); y = int(min(max(sh*g.get('cy', .5)-960, 0), sh-1920))
    tr = sp.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=color_transfer','-of','csv=p=0',SRC],capture_output=True,text=True).stdout.strip(' ,\n')
    hdr = 'zscale=t=linear:npl=100,format=gbrpf32le,zscale=p=bt709,tonemap=hable:desat=0,zscale=t=bt709:m=bt709:r=tv,format=yuv420p,' if tr in ('arib-std-b67','smpte2084') else ''
    vf = f'fps={FPS},{hdr}scale={sw}:{sh}:flags=lanczos,crop=1080:1920:{x}:{y},eq=saturation={g.get("saturation", P.get("saturation", 1))},format=yuvj444p'
    if only is None:
        F = frames_of(g); sp.run(['ffmpeg','-v','error','-y','-ss',f'{F[0]/FPS:.6f}','-i',SRC,'-frames:v',str(len(F)),'-vf',vf,'-q:v','2','-start_number',str(F[0]),d+'/%06d.jpg'],check=True)
        have = [f for f in F if os.path.exists(f'{d}/{f:06d}.jpg')]
        for f in F[len(have):]: shutil.copy(f'{d}/{have[-1]:06d}.jpg', f'{d}/{f:06d}.jpg')   # source ended a frame early
    else: sp.run(['ffmpeg','-v','error','-y','-ss',f'{only/FPS:.6f}','-i',SRC,'-frames:v','1','-vf',vf,'-q:v','2',f'{d}/{only:06d}.jpg'],check=True)
async def page(fn):
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=chrome(), args=['--allow-file-access-from-files','--force-color-profile=srgb'])
        g = await b.new_page(viewport={'width':1080,'height':1920}); g.on('pageerror', lambda e: print('PAGE ERROR', e, file=sys.stderr))
        await g.goto('file://'+W+'/engine/index.html'); info = await g.evaluate('p=>boot(p)', P); r = await fn(g, info); await b.close(); return r
async def info(g, i): return i
def shoot(fr, d, wait=0):
    os.makedirs(d, exist_ok=True)
    async def go(g, i):
        for s in P['segments']:   # warm up backgrounds and pictures
            if s['type'] != 'talk': await g.evaluate(f'seek({frames_of(s)[0]})'); await g.wait_for_timeout(60)
        for f in fr:
            await g.evaluate(f'seek({f})')
            if wait: await g.wait_for_timeout(wait)
            await g.screenshot(path=f'{d}/{f:06d}.jpg', type='jpeg', quality=96)
    asyncio.run(page(go))
def seg(f): return next((g for g in P['segments'] if f in frames_of(g)), P['segments'][-1])
if A.range: a, b = map(int, A.range.split('-')); shoot(range(a, b), W+'/frames'); sys.exit()
I = asyncio.run(page(info)); json.dump(I['sfx'], open(W+'/sfx.json','w'))
print('warnings:', *(I['warnings'] or ['none']), sep='\n  ')
if A.stills:
    fr = sorted({min(N-1, round(float(t)*FPS)) for t in A.stills.split(',')}); shutil.rmtree(W+'/stills', ignore_errors=True)
    for f in fr:
        if seg(f)['type'] == 'talk': footage(seg(f), f)
    shoot(fr, W+'/stills', 40); c = min(6, len(fr)); S = Image.new('RGB', (360*c, 640*-(-len(fr)//c)))
    for i, f in enumerate(fr):
        im = Image.open(f'{W}/stills/{f:06d}.jpg').resize((360,640), 1); ImageDraw.Draw(im).text((8,4), f'{f/FPS:.2f}', fill='red', font_size=26, stroke_width=2, stroke_fill='white'); S.paste(im, (i%c*360, i//c*640))
    S.save(W+'/stills.jpg', quality=90); print(W+'/stills.jpg')
if A.out:
    for d in ('/frames','/frames_src'): shutil.rmtree(W+d, ignore_errors=True)
    for g in P['segments']:
        if g['type'] == 'talk': footage(g)
    k = min(4, (os.cpu_count() or 2)+1); e = [round(N*i/k) for i in range(k+1)]
    ps = [sp.Popen([sys.executable, os.path.abspath(__file__), A.project, '--range', f'{e[i]}-{e[i+1]}']) for i in range(k)]
    if any([p.wait() for p in ps]) or len(glob.glob(W+'/frames/*.jpg')) != N: sys.exit('some frames did not render')
    sp.run([sys.executable, os.path.join(os.path.dirname(os.path.abspath(__file__)),'audio.py'), SRC, W+'/sfx.json', W+'/mix.wav', str(N/FPS), str(P.get('sfxVolume', 1))], check=True)
    sp.run(['ffmpeg','-v','error','-y','-framerate',str(FPS),'-i',W+'/frames/%06d.jpg','-i',W+'/mix.wav','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-c:v','libx264','-preset',A.preset,'-crf',A.crf,'-c:a','aac','-b:a','256k','-shortest','-movflags','+faststart',A.out],check=True); print(A.out)
