"""Twelve frames across the piece, with timecodes, as one PNG.
python3 tools/contact.py out/rimal-reel-master.mp4 out/contact-sheet.png"""
import subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

SRC, DST = sys.argv[1], sys.argv[2]
FR = [0, 45, 90, 120, 165, 195, 225, 255, 285, 330, 375, 449]
TW, TH = 270, 480


def grab(n):
    vf = (f'select=eq(n\\,{n}),scale=in_color_matrix=bt709:in_range=tv:'
          f'out_range=pc,scale={TW}:{TH}:flags=lanczos')
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', SRC, '-vf', vf,
                          '-vframes', '1', '-pix_fmt', 'rgb24', '-f',
                          'rawvideo', '-'], capture_output=True).stdout
    return Image.fromarray(np.frombuffer(raw, np.uint8).reshape(TH, TW, 3))


def tc(n):
    return f'00:{n // 30 // 60:02d}:{n // 30 % 60:02d}:{n % 30:02d}  f{n}'


sheet = Image.new('RGB', (6 * (TW + 10) + 10, 2 * (TH + 40) + 10),
                  (60, 60, 60))
d = ImageDraw.Draw(sheet)
for i, n in enumerate(FR):
    x, y = 10 + (i % 6) * (TW + 10), 10 + (i // 6) * (TH + 40)
    sheet.paste(grab(n), (x, y))
    d.text((x, y + TH + 8), tc(n), fill=(235, 235, 235))
sheet.save(DST)
