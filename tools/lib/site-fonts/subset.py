"""Cuts the Arabic faces to the letters a UAE site writes.

usage: python3 subset.py <folder of the @fontsource/ibm-plex-sans-arabic
woff2 files>   (needs fonttools and brotli)

Kept: Arabic letters, marks, both digit sets, punctuation and the ornate
brackets, the Persian letters used for foreign names, the joiners and the
few ligature signs. Layout
features and hinting stay, so what is drawn is unchanged; a letter left
out is drawn by the system's Arabic font.
"""
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

KEEP = ('U+0020,U+00A0,U+060C,U+0610-061B,U+061F,U+0621-065F,'
        'U+0660-066D,U+0670-0671,U+067E,U+0686,U+0698,U+06A4,U+06A9,'
        'U+06AF,U+06CC,U+06D4,U+06F0-06F9,U+200C-200F,U+2010-2011,'
        'U+FD3E-FD3F,U+FDF2,U+FDF4,U+FDFA-FDFD')

here = os.path.dirname(os.path.abspath(__file__))
for weight in (400, 500, 600):
    name = f'ibm-plex-sans-arabic-arabic-{weight}'
    font = TTFont(os.path.join(sys.argv[1], f'{name}-normal.woff2'))
    options = subset.Options()
    options.layout_features = ['*']
    options.name_IDs = ['*']
    options.notdef_outline = True
    cutter = subset.Subsetter(options)
    cutter.populate(unicodes=subset.parse_unicodes(KEEP))
    cutter.subset(font)
    font.flavor = 'woff2'
    font.save(os.path.join(here, f'{name}.woff2'))
