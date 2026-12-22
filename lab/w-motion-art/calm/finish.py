"""Words, grain and vignette over the rendered key frames.
Run: python finish.py <render-dir> <out-dir>"""
import os
import random
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

FONTS = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..',
                     '..', 'packages/studio/assets/fonts')
INK = (240, 238, 232)
WORDS = {
    'strangers': ['Your systems have', 'never been introduced.'],
    'tangled': ['You’re the go-between.'],
    'lock': ['Now they’re one.'],
}
QUIET = {'strangers': 'and many more'}


def font(size, bold=False):
    face = 'Bold' if bold else 'Regular'
    return ImageFont.truetype(
        os.path.join(FONTS, f'IBMPlexSans-{face}.woff2'), size)


def centred(draw, y, text, face, colour=INK):
    draw.text((540, y), text, font=face, fill=colour, anchor='ma')


def words(image, name):
    draw = ImageDraw.Draw(image)
    for i, line in enumerate(WORDS[name]):
        centred(draw, 330 + i * 92, line, font(70))
    if name in QUIET:
        centred(draw, 530, QUIET[name], font(46), (168, 165, 158))


def grain(image, amount=7):
    random.seed(3)
    size = image.size
    noise = Image.frombytes('L', size, random.randbytes(size[0] * size[1]))
    noise = noise.point(lambda v: 128 + (v - 128) * amount // 128)
    plate = Image.merge('RGB', (noise, noise, noise))
    return ImageChops.add(image, plate, scale=1.0, offset=-128)


def main(source, out):
    os.makedirs(out, exist_ok=True)
    for name in WORDS:
        image = Image.open(os.path.join(source, f'{name}.png'))
        image = image.convert('RGB').resize((1080, 1920))
        words(image, name)
        grain(image).save(os.path.join(out, f'{name}.jpg'), quality=90)


if __name__ == '__main__':
    main(*sys.argv[1:])
