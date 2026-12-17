"""Before | after sheets of our own pictures, into the ignored
side-by-side/ folder. Rival pictures are never tracked (4mg): fetch
like-for-like references with tools/capture.mjs into ref/ (ignored)
and this script adds them as a third panel when ref/<name>-<size>.jpg
exists. Run: python3 lab/w-app-visual/compose.py"""
import os, sys
from PIL import Image
root = os.path.dirname(os.path.abspath(__file__))
before = os.path.join(root, '..', 'w-visual-audit', 'shots')
after = os.path.join(root, 'after')
ref = os.path.join(root, 'ref')
OUT = os.path.join(root, 'side-by-side'); os.makedirs(OUT, exist_ok=True)
OUTPUTS = ['sign-in', 'sign-up', 'client-home', 'client-home-arabic',
  'client-orders', 'client-chat', 'client-figures', 'client-setup',
  'client-waiting', 'checkout', 'invoices', 'client-plan',
  'client-questions']
H = {'phone': 1400, 'desktop': 900}
def load(p, size):
    im = Image.open(p).convert('RGB')
    w = int(im.width * min(1, H[size] / im.height)) if False else im.width
    return im.crop((0, 0, im.width, min(im.height, H[size] * (2 if size == 'phone' else 1))))
for o in OUTPUTS:
    for size in ('phone', 'desktop'):
        f = f'app-{o}-{size}.jpg'
        a, b = os.path.join(before, f), os.path.join(after, f)
        if not (os.path.exists(a) and os.path.exists(b)): continue
        ims = [load(a, size), load(b, size)]
        r = os.path.join(ref, f'{o}-{size}.jpg')
        if os.path.exists(r): ims.append(load(r, size))
        hh = max(i.height for i in ims)
        sc = [i.resize((int(i.width * 900 / i.height), 900)) if size == 'desktop' and False else i for i in ims]
        W = sum(i.width for i in sc) + 40 * (len(sc) - 1)
        sheet = Image.new('RGB', (W, hh), (200, 200, 200))
        x = 0
        for i in sc: sheet.paste(i, (x, 0)); x += i.width + 40
        sheet.thumbnail((2600, 2000))
        sheet.save(os.path.join(OUT, f'{o}-{size}.jpg'), quality=72)
print(len(os.listdir(OUT)), 'sheets')
