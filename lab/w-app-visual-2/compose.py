# Side-by-side sheets: ours | the like-for-like rival screen. The sheets
# and the rival pictures stay untracked (LEDGER 4mg); sha256 lists only.
# Usage: python3 lab/w-app-visual-2/compose.py <our-shots-dir>
import sys, os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
OURS = sys.argv[1]
R = os.path.join(HERE, 'rivals')
PAIRS = [
 ('plan-vs-feedbird-builder', 'app-plan-full-en-light-desktop.jpg', 1300,
  'feedbird/sections/desktop-04-band.png', 'Ours: plan | Feedbird: plan builder'),
 ('plan-vs-99dollar-plans', 'app-plan-full-en-light-desktop.jpg', 1300,
  '99dollarsocial.com/sections/desktop-22-band.png', 'Ours: plan | 99dollarsocial: plans'),
 ('piece-vs-feedbird-posts', 'app-piece-en-light-desktop.jpg', 1400,
  'feedbird/sections/desktop-03-band.png', 'Ours: piece review | Feedbird: post cards'),
]
os.makedirs(os.path.join(HERE, 'side-by-side'), exist_ok=True)
for name, ours, h, rival, cap in PAIRS:
    a = Image.open(os.path.join(OURS, ours)).convert('RGB')
    a = a.crop((0, 0, a.width, min(a.height, h)))
    p = os.path.join(R, rival)
    if not os.path.exists(p):
        print('missing', p); continue
    b = Image.open(p).convert('RGB')
    s = a.height / b.height
    b = b.resize((int(b.width * s), a.height)) if s < 1.6 else b
    sheet = Image.new('RGB', (a.width + b.width + 30, max(a.height, b.height) + 40), (110, 110, 110))
    sheet.paste(a, (0, 40)); sheet.paste(b, (a.width + 30, 40))
    ImageDraw.Draw(sheet).text((10, 12), cap, fill=(255, 255, 255))
    sheet.save(os.path.join(HERE, 'side-by-side', name + '.jpg'), quality=80)
    print('wrote', name)
