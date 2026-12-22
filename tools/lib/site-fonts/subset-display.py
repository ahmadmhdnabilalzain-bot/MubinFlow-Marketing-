"""Cuts the display faces (site-fonts.mjs DISPLAY) to the same letters as
the text faces, one weight each.

usage: python3 subset-display.py <folder holding the four source files>
(needs fonttools and brotli). Sources: @fontsource/fraunces latin 600,
@fontsource/amiri arabic 700, the variable Noto Kufi Arabic of
@fontsource-variable, and Bricolage Grotesque variable from
packages/social-templates/fonts.
"""
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

here = os.path.dirname(os.path.abspath(__file__))
LATIN = ('U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,'
         'U+02DC,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,'
         'U+FEFF,U+FFFD')
# the KEEP list of subset.py, the Arabic text face's own
ARABIC = ('U+0020,U+00A0,U+060C,U+0610-061B,U+061F,U+0621-065F,'
          'U+0660-066D,U+0670-0671,U+067E,U+0686,U+0698,U+06A4,U+06A9,'
          'U+06AF,U+06CC,U+06D4,U+06F0-06F9,U+200C-200F,U+2010-2011,'
          'U+FD3E-FD3F,U+FDF2,U+FDF4,U+FDFA-FDFD')
FACES = [('fraunces.woff2', 'fraunces-latin-600', LATIN, None),
         ('amiri.woff2', 'amiri-arabic-700', ARABIC, None),
         ('bricolage.woff2', 'bricolage-latin-700', LATIN,
          {'wght': 700, 'opsz': 72, 'wdth': 100}),
         ('kufi.woff2', 'kufi-arabic-700', ARABIC, {'wght': 700})]

for source, out, keep, at in FACES:
    font = TTFont(os.path.join(sys.argv[1], source))
    if at:
        font = instancer.instantiateVariableFont(font, at)
    options = subset.Options()
    options.layout_features = ['*']
    options.name_IDs = ['*']
    options.notdef_outline = True
    cutter = subset.Subsetter(options)
    cutter.populate(unicodes=subset.parse_unicodes(keep))
    cutter.subset(font)
    font.flavor = 'woff2'
    font.save(os.path.join(here, f'{out}.woff2'))
