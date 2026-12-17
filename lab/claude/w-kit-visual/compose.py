# Side-by-side pictures: before | after | best reference, for lead review.
import sys, os
from PIL import Image, ImageDraw
R = '/home/user/MubinFlow-Marketing-/lab/'
SH = R + 'w-visual-audit/shots/'
EV = R + 'w-visual-evidence/shots/'
OUT = R + 'claude/w-kit-visual/side-by-side/'
E = '/tmp/ev3/'
OC = '/tmp/oc/lab/owner-captures/'
H = 620

def load(p):
    im = Image.open(p).convert('RGB')
    return im.resize((max(1, int(im.width * H / im.height)), H))

def panel(name, before, afters, ref, note=''):
    cols = [('BEFORE', [load(before)])] if before else []
    cols.append(('AFTER', [load(a) for a in afters]))
    if ref and os.path.exists(ref[1]):
        cols.append(('REFERENCE ' + ref[0], [load(ref[1])]))
    gap, top = 14, 34
    w = sum(sum(i.width for i in c[1]) + gap * len(c[1]) for c in cols) + gap
    s = Image.new('RGB', (w, H + top + 28), (226, 224, 218))
    d = ImageDraw.Draw(s)
    x = gap
    for label, ims in cols:
        d.text((x, 10), label, fill=(30, 30, 30))
        for im in ims:
            s.paste(im, (x, top)); x += im.width + gap
    d.text((gap, H + top + 8), 'for lead review. ' + note, fill=(60, 60, 60))
    s.thumbnail((3200, 3200)); s.save(OUT + name + '.jpg', quality=72, optimize=True)
    print(name, s.size)

SK = ('skyne.com work', OC + 'skyne/work-desktop-first.webp')
LK = ('looka.com work', OC + 'looka/work-desktop-first.webp')
BC = LK  # rival pictures are fetched, never committed
BQ = LK  # rival pictures are fetched, never committed
HH = LK  # rival pictures are fetched, never committed
BM = LK  # rival pictures are fetched, never committed
# guide: a contact sheet of the 13 pages
def sheet(prefix, cols, scale, out):
    import glob
    fs = sorted(glob.glob(prefix + '-*.png'))
    ims = [Image.open(f).convert('RGB') for f in fs]
    w, h = ims[0].size; tw, th = int(w * scale), int(h * scale)
    rows = (len(ims) + cols - 1) // cols
    s = Image.new('RGB', (tw * cols, th * rows), 'white')
    for i, im in enumerate(ims):
        s.paste(im.resize((tw, th)), ((i % cols) * tw, (i // cols) * th))
    s.save(out, quality=80); return out
sheet(E + 'en', 3, 0.42, E + 'guide-d-sheet.png')
sheet(E + 'p', 7, 1.0, E + 'guide-p-sheet.png')
panel('brand-guide-desktop', SH + 'brand-guide-desktop.jpg', [E + 'guide-d-sheet.png'], SK, 'brand guide, 13 pages')
panel('brand-guide-phone', SH + 'brand-guide-phone.jpg', [E + 'guide-p-sheet.png'], SK, 'brand guide on a phone, same pages scaled')
panel('brand-letterforms', SH + 'brand-logo-colour.jpg', ['/tmp/live-brand/letterform-options.png'], BM, 'six drawn wordmark options per name')
K = '/tmp/live-brand/kit/social/'
panel('brand-social-linkedin', SH + 'brand-social-linkedin-cover.jpg', [K + 'sidra-linkedin-cover-1584x396-light.png', K + 'sidra-linkedin-cover-1584x396-photo.jpg'], BC, 'linkedin cover: device, then picture')
panel('brand-social-youtube', SH + 'brand-social-youtube-banner.jpg', [K + 'sidra-youtube-banner-2560x1440-photo.jpg'], BC, 'youtube banner with picture')
panel('card-print', SH + 'card-front-en.jpg', [E + 'print-card-1-front-en.png', E + 'print-card-1-back-ar.png'], BQ, 'card front and back (print file)')
panel('profile-en', SH + 'profile-en.jpg', [E + 'profile-profile-en.png'], HH, 'company profile, English')
panel('profile-ar', SH + 'profile-ar.jpg', [E + 'profile-profile-ar.png'], HH, 'company profile, Arabic')
panel('letterhead', SH + 'letterhead-en.jpg', [E + 'print-letterhead-en.png', E + 'print-letterhead-ar.png'], BC, 'print letterhead en and ar')
panel('deck-en', SH + 'deck-en.jpg', [E + 'deck-en-01.png', E + 'deck-en-02.png', E + 'deck-en-03.png', E + 'deck-en-05.png', E + 'deck-en-09.png'], BC, 'deck: title, section, text, list, contact')
panel('deck-ar', SH + 'deck-ar.jpg', [E + 'deck-ar-01.png', E + 'deck-ar-02.png', E + 'deck-ar-03.png', E + 'deck-ar-05.png'], BC, 'Arabic deck')
for k in ['quotation', 'invoice', 'certificate']:
    for l in ['en', 'ar']:
        panel('form-' + k + '-' + l, SH + 'form-%s-%s.jpg' % (k, l), [E + 'forms-%s-%s.png' % (k, l)], BC, k + ' ' + l)
for l in ['en', 'ar']:
    panel('form-letterhead-' + l, SH + 'form-letterhead-%s.jpg' % l, [E + 'forms-letterhead-%s.png' % l], BC, 'letter form ' + l)
panel('email-signature-desktop', SH + 'email-signature-desktop.jpg', [E + 'sig-desktop.png'], BQ, 'email signature')
panel('email-signature-phone', SH + 'email-signature-phone.jpg', [E + 'sig-phone.png'], BQ, 'email signature on a phone')

# sha256 of every side-by-side (4mg): the pictures stay untracked.
import hashlib, glob, os
with open(R + 'claude/w-kit-visual/side-by-side.sha256', 'w') as f:
    for p in sorted(glob.glob(OUT + '*.jpg')):
        f.write('%s  lab/claude/w-kit-visual/side-by-side/%s\n' % (
            hashlib.sha256(open(p, 'rb').read()).hexdigest(), os.path.basename(p)))
