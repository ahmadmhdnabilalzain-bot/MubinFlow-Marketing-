# 03. Marks that scale: favicon to billboard

Read 2026-12-11. Existing: playbook steps 2 and 5 (check at 16 px and
1 m; minimums print 20 mm, screen 80 px, icon 24 px [judgment]);
the package checks strokes and counters against one pixel at the
smallest stated size (`packages/brand-kit/src/legible.ts`).

## A set of marks, not one

A mark that scales is a small family [judgment]:

| Use | Form | Rule |
|---|---|---|
| Favicon, 16 and 32 px | mark alone, simplified | no thin strokes, no text |
| App icon | mark alone on ground | art inside safe zone |
| Avatar (round crop) | mark alone | centred, fits a circle |
| Full lockup | mark and wordmark | 80 px wide minimum |
| Compact | wordmark or mark | when the name is over about 14 characters |
| Signage, billboard | full lockup, flat | no gradients, no fine detail |
| Embroidery, engraving | one colour, thicker | minimum line set by maker |

An optical size drawn for small use (heavier, more open spacing)
beats a scaled copy. The build can store a "small" mark shape in the
decision; today the package has one mark shape [judgment: add a
second shape for sizes under 24 px].

## Favicon and web icons (what current guidance converges on)

Developer sources agree on a small set: an SVG icon, an ICO fallback,
a 180 px Apple touch icon, and 192 and 512 px manifest icons, with a
maskable icon for Android; sources differ on ICO contents (one 32 px
or 16, 32 and 48) and are blogs, not specifications
[S3]
(re-read). Dark mode for an SVG favicon is done with a CSS media
query inside the SVG (same search, re-read).
Compare with what we write: ICO 16, 32, 48, PNGs 16, 32, 48, 180,
192, 512, maskable 512. Missing: SVG favicon, `site.webmanifest`
and the HTML link lines. Add them (own code, no licence cost).

## App icons

- **Android adaptive.** Each layer 108 by 108 dp; background fully
  opaque, foreground may be transparent; the mask shows at most 72 by
  72 dp; keep the mark inside a 66 by 66 dp safe zone; a monochrome
  layer supports themed icons from Android 13
  [S4]
  (re-read; the 72 dp figure came from a Google Design article
  [S5]).
  We write only a flat maskable PNG; the build should write the
  foreground, background and monochrome layers as separate files.
- **Apple.** Icons are a background layer plus foreground layers
  assembled in Icon Composer (ships with Xcode, needs a recent macOS);
  supply square unmasked layers, SVG preferred, PNG for effects SVG
  cannot express; the system adds the rounded corners
  [S6]
  (re-read). The pixel size of the layer canvas was not confirmed:
  check Apple's current Icon Composer page before building. We can
  hand over the layers as SVG; assembling the final icon is done by the
  client's developer in Xcode (needs their Mac). Say so.
- **Windows tile, macOS ICNS:** ICNS has an MIT writer package
  (`icns-lib`, MIT, read via npm 2026-12-11); only needed if the
  client ships a desktop app. Not part of the default set.

## Billboard and large format

- Deliver vector, never a raster, for anything over A3.
- Flat colour with a spot colour reference if the printer asks; large
  format printers often work in RGB or from PDF, so ask the printer for
  its profile before converting [judgment].
- Vinyl and paint use RAL or Pantone references; see `05`.
- Check the mark at distance: simplest test is the mark shown at 1 m
  wide, viewed at 10 m on a screen [judgment].
- Minimum line weights come from the maker (embroiderer, engraver,
  sign shop); ask, and record in the guidelines.

## Clear space and minimum size, as data

The package takes clear space as `x` (a fraction of mark height) and
minimums as print mm, screen px and icon px, and refuses an artboard
with less clear space. Keep that; add the optical-size note above and
the signage minimum (a viewing-distance rule) to the guidelines.

## Failure modes

- Gradient mark on a favicon: muddy at 16 px; supply a flat version
  (existing rule).
- Maskable icon with art outside the safe zone: cropped by a circle.
- Square icon with transparent corners on iOS: looks broken (a
  favicon source says so; re-read).
