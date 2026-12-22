#!/usr/bin/env python3
"""analyze.py VIDEO OUTDIR: size, loudness, cuts, and time-stamped contact sheets (2 frames a second)."""
import subprocess as sp, sys, os, re, glob
from PIL import Image, ImageDraw
v, o = sys.argv[1:3]; os.makedirs(o, exist_ok=True)
print(sp.run(['ffprobe','-v','error','-show_entries','format=duration:stream=codec_type,codec_name,width,height,r_frame_rate,color_transfer:stream_side_data=rotation','-of','default=nw=1',v],capture_output=True,text=True).stdout)
r = sp.run(['ffmpeg','-hide_banner','-i',v,'-vf',"scale=320:-2,select='gt(scene,0.12)',showinfo",'-an','-f','null','-'],capture_output=True,text=True).stderr
print('visual cuts (s):', re.findall(r'pts_time:([\d.]+)', r))
r = sp.run(['ffmpeg','-hide_banner','-i',v,'-af','silencedetect=n=-33dB:d=0.35,ebur128=framelog=quiet','-vn','-f','null','-'],capture_output=True,text=True).stderr
print('pauses (end | length):', re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', r)); print('loudness:', re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1:])
for f in glob.glob(o+'/_*.jpg'): os.remove(f)
sp.run(['ffmpeg','-v','error','-y','-i',v,'-vf','fps=2:round=down,scale=270:-2','-q:v','3',o+'/_%05d.jpg'],check=True)
fs = sorted(glob.glob(o+'/_*.jpg'))
for s in range(0, len(fs), 24):
    ims = [Image.open(f) for f in fs[s:s+24]]; w, h = ims[0].size; S = Image.new('RGB', (w*8, h*3))
    for i, im in enumerate(ims):
        ImageDraw.Draw(im).text((6,4), f'{(s+i)/2:.1f}', fill='yellow', font_size=26, stroke_width=3, stroke_fill='black'); S.paste(im, (i%8*w, i//8*h))
    p = f'{o}/sheet_{s//24+1:02d}.jpg'; S.save(p, quality=88); print(p)
for f in fs: os.remove(f)
