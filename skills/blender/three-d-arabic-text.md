# Arabic and right-to-left text in 3D: shaping, fonts, limits

Verified: 2026-12-10 (bpy 5.3.1; uharfbuzz 0.57.0, arabic-reshaper 3.1.0,
fontTools; test font Amiri, licence OFL per its package record).

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: Arabic or other right-to-left words that must exist as 3D
objects, extruded, beveled or animated. For flat Arabic on a film,
the rule in arabic-and-uae.md still holds: make it outside Blender
and bring it in as a picture. Fonts and rights go through
[compliance](../compliance/SKILL.md); Arabic review is the Arabic
editor's job.

## What Blender's text object does with Arabic

Test text: مرحبا بكم في دبي ("welcome to Dubai"), Amiri font, a Blender
text object [S40].
- The raw string is drawn as **isolated letters, left to right**: the
  words read back to front and no letter joins its neighbour. That
  confirms the forum and issue record for earlier versions [S21][S22]
  on 5.3.1 [S40].
- A text object offers only horizontal alignment and vertical
  alignment for layout; there is no direction or language setting
  [S40].
- No error is raised. The object looks like Arabic in a thumbnail;
  the fault shows on reading it. This is a silent failure.

## Three ways to get correct 3D Arabic

Compare them on the same words; the agent sees pixels and glyph
names, OCR read-back and the reader panel judge the lettering.

1. **Outlines from a shaping engine (use this for marketing).** HarfBuzz
   picks each letter's form (initial, medial, final), applies ligatures
   and kerning, and places the marks; the script turns the glyph outlines
   into Bezier curves; Blender extrudes them [S56][S40]. The
   render joined the letters and read right to left, with the marks
   present.
2. **Presentation forms in a native text object.** arabic-reshaper
   swaps each letter for its joined form (code points in U+FE70 to
   U+FEFF) and python-bidi reorders the string for left-to-right
   drawing; Blender then draws it [S57][S58][S40]. For مرحبا بكم في دبي
   it joined and read correctly. With marks (the greeting السَّلَامُ
   عَلَيْكُمْ) the default **removes the marks** (`delete_harakat` is
   True); turning that off brings the marks back but they sit on the
   wrong letters, as the package's own notes warn [S57][S40]. Use
   it for plain words in a draft only.
3. **A picture** made outside Blender (arabic-and-uae.md): no depth, but
   the safest; keep it as the default when depth is not needed.

Do not use the raw string, and do not hide the defect with a chrome
material or a blur.

## Script 1: shaped outlines to curves

Results when run on the two test phrases [S40]:
- 16 characters gave 16 glyphs; direction `rtl`, script `Arab`.
  Glyph names showed contextual forms such as `beh-ar.init`,
  `beh-ar.medi`, `alef-ar.fina`, `dal-ar` and the isolated-pair forms
  `beh-ar.init.BaaYaaIsol`.
- The greeting with marks gave 21 glyphs including `damma-ar`,
  `fatha-ar` and the lam-alef final form `alef-ar.fina.LamAlfFina`.
- In the render, the joined letters read right to left and the marks
  sat above and below their letters; a few marks sat close to the
  letter above them, so the shaping check and the reader panel must
  check mark clearance (`viewer-or-check`).

```python
# pip install uharfbuzz fonttools    (third-party; not part of bpy)
import bpy, sys, os
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
FONT = sys.argv[-2]            # an Arabic font file you may embed
TEXT = sys.argv[-1]            # e.g. the client's Arabic line

class Outline(BasePen):
    """Contours as ('M'|'L'|'C', points...), scaled to ems, offset."""
    def __init__(self, gs, k, dx, dy):
        super().__init__(gs)
        self.k, self.dx, self.dy, self.contours = k, dx, dy, []
    def P(self, p):
        return (p[0] * self.k + self.dx, p[1] * self.k + self.dy)
    def _moveTo(self, p):
        self.contours.append([('M', self.P(p))])
        self.last = p
    def _lineTo(self, p):
        self.contours[-1].append(('L', self.P(p)))
        self.last = p
    def _curveToOne(self, a, b, c):
        self.contours[-1].append(('C', self.P(a), self.P(b), self.P(c)))
        self.last = c
    def _qCurveToOne(self, a, b):          # TrueType quadratic -> cubic
        l = self.last
        self._curveToOne(
            (l[0] + 2 / 3 * (a[0] - l[0]), l[1] + 2 / 3 * (a[1] - l[1])),
            (b[0] + 2 / 3 * (a[0] - b[0]), b[1] + 2 / 3 * (a[1] - b[1])), b)
    def _closePath(self): pass
    def _endPath(self): pass

def add_contour(curve, cont):
    start = cont[0][1]
    nodes = [[start, start, start]]        # point, left handle, right
    for seg in cont[1:]:
        if seg[0] == 'L':
            nodes.append([seg[1], seg[1], seg[1]])
        else:
            nodes[-1][2] = seg[1]
            nodes.append([seg[3], seg[2], seg[3]])
    f, e = nodes[0][0], nodes[-1][0]
    if abs(f[0] - e[0]) < 1e-9 and abs(f[1] - e[1]) < 1e-9:
        nodes[0][1] = nodes[-1][1]         # contour closed itself
        nodes.pop()
    sp = curve.splines.new('BEZIER')
    sp.bezier_points.add(len(nodes) - 1)
    for bp, (co, hl, hr) in zip(sp.bezier_points, nodes):
        bp.handle_left_type = bp.handle_right_type = 'FREE'
        bp.co, bp.handle_left, bp.handle_right = (*co, 0), (*hl, 0), (*hr, 0)
    sp.use_cyclic_u = True

def shaped_text(text, font_path, extrude=.02):
    tt = TTFont(font_path)
    gs, order = tt.getGlyphSet(), tt.getGlyphOrder()
    k = 1 / tt['head'].unitsPerEm
    buf = hb.Buffer()
    buf.add_str(text)
    buf.guess_segment_properties()         # finds RTL and the Arabic script
    hb.shape(hb.Font(hb.Face(hb.Blob.from_file_path(font_path))), buf,
             {'kern': True, 'liga': True})
    curve = bpy.data.curves.new('shaped', 'CURVE')
    curve.dimensions = '2D'
    x = 0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        pen = Outline(gs, k, (x + pos.x_offset) * k, pos.y_offset * k)
        gs[order[info.codepoint]].draw(pen)
        for cont in pen.contours:
            add_contour(curve, cont)
        x += pos.x_advance
    curve.extrude, curve.fill_mode = extrude, 'BOTH'
    names = [order[i.codepoint] for i in buf.glyph_infos]
    return bpy.data.objects.new('shaped', curve), buf.direction, names

if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    ob, direction, glyphs = shaped_text(TEXT, FONT)
    bpy.context.scene.collection.objects.link(ob)
    print('direction', direction, 'glyphs', len(glyphs), 'chars', len(TEXT))
    print('forms used:', sorted(set(glyphs))[:5])
```

The script takes the font file and the text, in an environment with
`uharfbuzz` and `fonttools` installed; neither ships inside the `bpy`
wheel [S56]. Vendor the wheels for a machine without internet.

## Script 2: the reshaper route (drafts only)

```python
# pip install arabic-reshaper python-bidi   (third-party; not part of bpy)
import bpy, sys
import arabic_reshaper
from bidi.algorithm import get_display
FONT = sys.argv[-2]
TEXT = sys.argv[-1]
bpy.ops.wm.read_factory_settings(use_empty=True)
font = bpy.data.fonts.load(FONT)
cfg = {'delete_harakat': False}            # the default strips the marks
shaped = get_display(arabic_reshaper.ArabicReshaper(configuration=cfg)
                     .reshape(TEXT))
for name, body in (('raw', TEXT), ('reshaped', shaped)):
    cu = bpy.data.curves.new(name, 'FONT')
    cu.body, cu.font = body, font
    bpy.context.scene.collection.objects.link(
        bpy.data.objects.new(name, cu))
    print(name, 'first codepoints',
          [hex(ord(c)) for c in body[:4]])
```

Result: the raw string began with U+0645 U+0631 (isolated base letters);
the reshaped string began with U+FE8E U+FE92 (presentation forms)
[S40]. That difference is the whole technique, and also its limit:
presentation forms give a fixed form per letter and no mark
positioning.

## Making the lettering look right in 3D

- **Weight**: extrude bold or semibold weights; a light Naskh joins
  are hairlines that vanish when extruded and bevelled. Check the
  thinnest stroke in pixels at the render size: under 2 pixels it
  breaks up. [judgment]
- **Bevel** at no more than a quarter of the thinnest stroke, or the
  bevel eats the letter. [judgment]
- **Extrude depth** of 5 to 15% of the letter height reads as
  signage; deeper looks like a block. [judgment]
- **Fill rule**: the curve's fill mode BOTH with a 2D curve fills
  counters (the holes in letters like waw and meem) correctly [S40].
- **Never stretch or letter-space**: it breaks joins
  (arabic-and-uae.md); change size only, uniformly.
- **Digits**: ask whether the client wants Western or Arabic-Indic
  numerals; the font must carry the glyphs you pick [judgment].
- **Mixed Arabic and Latin in one line**: HarfBuzz shapes one direction
  per call; split the line into runs, shape each and place them in
  order, or set the Latin on its own layer. A bilingual title is two
  layers anyway (arabic-and-uae.md). [judgment]
- **Animation**: animate the object, not the glyphs. Splitting a word
  into per-letter objects must keep each letter's joined form; build a
  separate curve per **shaped glyph** from the script, never from raw
  letters.

## Fonts

- Use the brand's Arabic typeface; the film licence and the right to
  turn glyphs into outlines are in the licence record
  (compliance pack). Do not assume a free font is free for every use;
  read its licence file.
- The test font Amiri carries the OFL in its package record; that
  licence says nothing about a client's brand rules [judgment].
- Record the font file name and version in the job note, with the text,
  its gloss and the script's glyph names (arabic-and-uae.md).

## What cannot be confirmed by a program

- That the words are right, natural and appropriate: Arabic editor.
- That marks, joins and kerning look right to a reader: Arabic
  editor, on the final frame.
- That the typeface suits the brand: creative director.
Until then the quality bar holds the area `not scored`.

## Failure modes

- Letters unjoined and backwards: raw string into a text object.
- Joined but marks missing: the reshaper's default removed them.
- Marks on the wrong letters: marks kept with the reshaper route.
- Words in the wrong order: a mixed line shaped as one run.
- A letter's hole (the loop of meem or waw) filled in: fill mode or
  contour direction wrong; re-check the fill mode. [judgment]

## Checks the agent can run

- Glyph count against characters, and the forms present (a word of two
  or more letters shows an initial and a final form).
- Direction reported `rtl` for an Arabic-first line.
- A render with the raw-string object beside it, to show the
  difference to the Arabic editor.
- Arabic correctness itself is `viewer-or-check`.

## Choosing

Deepened 2026-12-14.

- Arabic in a final film: shaped outlines to curves (script 1);
  not Blender's text object, which does not join letters.
- A draft for internal review only: the reshaper route (script 2);
  not for delivery.
- A brand lockup supplied as vector artwork: import it as curves;
  not retype it.
- Every Arabic line: held for the Arabic editor before it
  ships; not cleared on a machine's reading.
