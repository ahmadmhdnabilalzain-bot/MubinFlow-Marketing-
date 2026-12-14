# python3 pack.py <srcDir> <label>: quantise PNGs into ../screens (size budget).
import sys, os
from PIL import Image
src, label = sys.argv[1:3]
here = os.path.dirname(__file__)
sub = 'hero' if label == 'hero' else ''
out = os.path.join(here, '..', 'screens', sub)
os.makedirs(out, exist_ok=True)
for f in sorted(os.listdir(src)):
    if not f.startswith(label + '-') or not f.endswith('.png'): continue
    fold = f.endswith('-fold.png') or f.endswith('-tour.png')
    w = int(f.split('-')[2])
    if label == 'hero' and not fold: continue
    if not fold and w not in (375, 768, 1440): continue
    im = Image.open(os.path.join(src, f)).convert('RGB')
    if (not fold) and im.width > 1440:
        im = im.resize((1440, int(im.height * 1440 / im.width)))
    if not fold and im.height > 9000:
        im = im.crop((0, 0, im.width, 9000))
    q = im.quantize(colors=48, method=Image.Quantize.MEDIANCUT,
                    dither=Image.Dither.NONE)
    q.save(os.path.join(out, f), optimize=True)
