# The picked picture and the built first screen, side by side at one width.
# usage: python3 lab/w-site-build/beside.py <picture> <shot> <out.jpg>
import sys
from PIL import Image

picture, shot, out = sys.argv[1:4]
width = 1440
parts = [Image.open(p).convert('RGB') for p in (picture, shot)]
parts = [i.resize((width, round(i.height * width / i.width)))
         for i in parts]
sheet = Image.new('RGB', (width * 2 + 16, max(i.height for i in parts)),
                  (255, 255, 255))
for n, part in enumerate(parts):
    sheet.paste(part, (n * (width + 16), 0))
sheet.save(out, quality=82)
