"""Contact sheet: python3 tools/sheet.py out.jpg img1 img2 ... (2 columns)."""
import sys
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f) for f in files]
h = 450 if ims[0].width > ims[0].height else 600
ims = [i.resize((int(i.width * h / i.height), h)) for i in ims]
cols = 2 if ims[0].width > 400 else 4
w = ims[0].width
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (w * cols, h * rows), 'white')
for n, im in enumerate(ims):
    sheet.paste(im, ((n % cols) * w, (n // cols) * h))
sheet.save(out, quality=85)
