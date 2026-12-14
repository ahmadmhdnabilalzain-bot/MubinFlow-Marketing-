# python3 scripts/stitch.py shots/3-screens-1440 -> side-by-side film JPG
import glob, sys, os
from PIL import Image
base = sys.argv[1]
fs = sorted(glob.glob(base + '-f*.png'))
ims = [Image.open(f).convert('RGB') for f in fs]
h = min(i.height for i in ims)
sc = 0.5 if ims[0].width > 800 else 0.8
ims = [i.resize((int(i.width * sc), int(i.height * sc))) for i in ims]
W = sum(i.width for i in ims) + 8 * (len(ims) - 1)
out = Image.new('RGB', (W, ims[0].height), 'white')
x = 0
for i in ims:
    out.paste(i, (x, 0)); x += i.width + 8
out.save(base + '-film.jpg', quality=80)
for f in fs: os.remove(f)
