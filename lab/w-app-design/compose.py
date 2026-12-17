# Side-by-side sheets: ours (first screen, desktop 1440) beside the 3
# closest references of the app set. Sheets and reference pictures stay
# untracked (LEDGER 4mg); sha256 lists only.
# Usage: python3 lab/w-app-design/compose.py
import os
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
R, A = os.path.join(HERE, 'refs'), os.path.join(HERE, 'after')
V = os.path.join(HERE, '..', 'w-app-visual-2', 'rivals')
PAIRS = {
 'home': ['linear-home', 'mercury-home', 'notion-home'],
 'waiting': ['@feedbird.com-pricing', 'linear-home', 'vercel-templates'],
 'orders': ['stripe-billing', 'mercury-pricing', 'linear-pricing'],
 'plan-full': ['@feedbird.com-pricing', 'linear-pricing', 'framer-pricing'],
 'plan-empty': ['mercury-pricing', 'linear-pricing', 'stripe-payments'],
 'figures': ['stripe-billing', 'mercury-home', 'vercel-home'],
 'chat': ['notion-product', 'linear-home', 'framer-home'],
 'piece': ['@feedbird.com-pricing', 'vercel-templates', 'framer-home'],
 'setup': ['notion-product', 'stripe-payments', 'arc-home'],
}
W = 640
os.makedirs(os.path.join(HERE, 'side-by-side'), exist_ok=True)
for name, refs in PAIRS.items():
    ours = Image.open(os.path.join(A, f'app-{name}-en-light-desktop.jpg'))
    ours = ours.convert('RGB').crop((0, 0, 1440, 900))
    tiles = [('ours: ' + name, ours)]
    for r in refs:
        d = os.path.join(V, r[1:]) if r[0] == '@' else os.path.join(R, r)
        tiles.append((r.lstrip('@'),
                      Image.open(os.path.join(d, 'desktop-first.png'))
                      .convert('RGB').crop((0, 0, 1440, 900))))
    H = int(900 * W / 1440)
    sheet = Image.new('RGB', (W * 2 + 30, (H + 30) * 2), (110, 110, 110))
    dr = ImageDraw.Draw(sheet)
    for i, (cap, im) in enumerate(tiles):
        x, y = (i % 2) * (W + 30), (i // 2) * (H + 30)
        sheet.paste(im.resize((W, H)), (x, y + 24))
        dr.text((x + 6, y + 6), cap, fill=(255, 255, 255))
    sheet.save(os.path.join(HERE, 'side-by-side', name + '.jpg'),
               quality=82)
    print('wrote', name)
