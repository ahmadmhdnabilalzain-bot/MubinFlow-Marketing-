# Side-by-side stills sheets: rival frames on the top row, ours below.
# They hold rival frames, so they go to the private references repository
# (held by hash in side-by-side.sha256), never into this repository.
import hashlib, os, sys
from PIL import Image
root = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
out = os.path.join(root, 'lab/w-effects-fix-4/side-by-side')
os.makedirs(out, exist_ok=True)
# pair dir (judged round) -> sheet name
PAIRS = sys.argv[1:]
lines = []
for p in PAIRS:
    d = os.path.join(root, 'lab/w-effects-beat/pairs', p)
    rows = []
    for who in ('rival', 'ours'):
        ims = [Image.open(os.path.join(d, f'{who}-{i}.png')).convert('RGB')
               for i in (1, 2, 3)]
        rows.append(ims)
    h = 480
    def fit(im):
        return im.resize((round(im.width * h / im.height), h))
    rows = [[fit(i) for i in r] for r in rows]
    w = max(sum(i.width for i in r) for r in rows) + 40
    sheet = Image.new('RGB', (w, 2 * h + 30), (24, 24, 28))
    for ri, r in enumerate(rows):
        x = 10
        for im in r:
            sheet.paste(im, (x, 10 + ri * (h + 10))); x += im.width + 10
    name = p + '.png'
    sheet.save(os.path.join(out, name))
    sha = hashlib.sha256(open(os.path.join(out, name), 'rb').read())
    lines.append(f'{sha.hexdigest()}  side-by-side/{name}')
open(os.path.join(root, 'lab/w-effects-fix-4/side-by-side.sha256'), 'w'
     ).write('\n'.join(lines) + '\n')
print('\n'.join(lines))
