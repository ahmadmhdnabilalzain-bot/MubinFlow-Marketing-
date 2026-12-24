# Pattern, texture and Islamic geometry

Verified: 2026-12-13

When you need X, read from the line of Y:
- Constructing an eight-fold or six-fold pattern: "Construction".
- Making it tile: "Tiling and repeat".
- Using it on a brand without cliche: "Choosing".
- Texture and print: "Texture and grain".

## When to use

Use when a brand, pack, wall, sign or page needs a repeat pattern or an
ornament with Gulf or wider Islamic geometric roots. The tone of heritage
motifs is in `../../../uae-market/SKILL.md`; flat shapes in
`visual-language.md`; the clichés to avoid are in the `taste` pack
(`gulf-cliches.md`).

A pattern with pictures or ornament is made by the picture models; code
makes only plain geometric repeats of the logo's own lettering. The
construction below is for reading and checking a pattern, and for a
client's own vector file.

## The families

- Square and eight-fold: built on a square grid; the eight-point star
  (khatam, two squares turned 45 degrees) is the base unit.
- Six-fold: built on a triangular grid; stars and hexagons.
- Five-fold and ten-fold: pentagon based; need exact angles of 72 and
  36 degrees; harder to repeat on a flat tile.
- Arabesque (vegetal, curving) and calligraphic bands: freehand
  curves on a geometric frame; not constructed the same way.
- Gulf heritage forms: the barjeel (wind tower) screen, mashrabiya
  lattice, palm frond weave (sadu is a woven stripe language, not
  geometry) [judgment]. Credit the source craft; do not call a
  generic star "Emirati".

## Construction

Rule: build with compass-and-straightedge logic so the lines meet
exactly; never trace and nudge. A pattern is a grid, a set of
construction circles, and a rule for which intersections become lines.

Method (eight-fold star on a square):
1. Draw a square of side s and its two diagonals and two midlines.
2. Draw a circle on the centre with radius s/2.
3. Join every second point of eight equally spaced points on the
   circle: two squares, one turned 45 degrees: an eight-point star.
4. Offset the star's edges inward to give a line width (an interlace
   of over and under reads as woven).
Method (polygons in contact): place regular polygons edge to edge,
mark the midpoint of every edge, and draw lines from each midpoint at
a chosen angle until they meet; the angle sets how pointed the star
is [unverified, a published method of the Hankin family; check the
source before teaching it to a client].

Not for client work (5bc): a pattern drawn by code is a drawn
decoration. A design that needs one takes it from a made picture or the
client's own artwork.

Ran here: a short Node script wrote an eight-point star as 16
alternating-radius points, tiled it 3 by 3 in SVG, and Inkscape 1.2.2
rendered it to PNG [S5126]. Nine stars, repeat unit one square.

## Tiling and repeat

- Rule: pick the repeat unit (the smallest piece that tiles by
  translation only): a square or a hexagon. Design inside the unit,
  with lines crossing the unit edge exactly at its midpoint.
- Test: place the unit 3 by 3 and look for joins; a visible seam
  is a mismatched edge. Repeat at 25% zoom for the whole look.
- Scale: pattern line width at least 1 px at the smallest shown size;
  on a printed label at least 0.25 pt [judgment]; on engraving or
  laser cut at the machine's minimum feature.
- Trap: a pattern drawn as a bitmap; scale it as vector or at 2x.

## Choosing

- Heritage hospitality or a government event: geometry that is
  constructed and quiet, a restrained palette. Not a generic star
  as wallpaper under every page.
- A luxury perfume or a gold box: a fine line pattern, spot foil or
  emboss, used as one border. Not a full-bleed repeat.
- A tech or fintech brand with Gulf roots: a single modular motif,
  used as a mask or a divider. Not decoration on every card.
- A seasonal (Ramadan) band: lanterns and stars are common; use a
  fresh geometric unit, not the stock lantern.
- Religious text on a pattern: do not place Quran verses or divine
  names on a repeating pattern, a cut or a floor (`../../../uae-market`).

## Texture and grain

- Grain, paper and fabric textures add warmth to flat vector; use at
  3% to 8% opacity [judgment] and one texture per piece.
- Keep a texture as a separate layer so it can be removed for
  print (it can band at 8 bit; add noise).
- Trap: a texture from a stock site; none is used (`licensing.md`).
