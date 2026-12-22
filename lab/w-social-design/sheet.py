# Contact sheet of the samples: python3 sheet.py <dir> <prefix> <out>
import sys, glob, os
from PIL import Image
d, pre, out = sys.argv[1:4]
fs = sorted(glob.glob(os.path.join(d, pre + '*.png')))
cols = min(4, len(fs))
rows = (len(fs) + cols - 1) // cols
W = Image.new('RGB', (cols * 550, rows * 686), (255, 0, 255))
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((540, 675))
    W.paste(im, ((i % cols) * 550, (i // cols) * 686))
W.save(out)
