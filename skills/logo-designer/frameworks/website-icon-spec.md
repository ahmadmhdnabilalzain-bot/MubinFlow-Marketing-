# Framework: a website's own icons, mask preview and check

Verified: 2026-12-14

## When to use

Use it when we build a website, before any icon file is drawn or
promised. We make no app-store icons. The spec is the table below; the
check is the numbered list after it. The file set is in
[file matrix](file-matrix.md) and [marks that scale](marks-that-scale.md)
(Icons).

## The numbers

| Target | Canvas | Art inside | Source |
|---|---|---|---|
| Square icon (kit) | 1024 x 1024 px | 60% to 70% of the side | logo-bans 109 |
| Maskable, any size | opaque square | circle, radius 40% | [S38200] |
| Maskable 512 px | 512 x 512 px | circle 409.6 px across | [S38201] |
| Maskable 192 px | 192 x 192 px | circle 153.6 px across | [S38201] |

- Two separate outputs, never one file. The square icon holds the mark
  at 60% to 70% of the canvas (the owner's edge padding rule, item
  109). The maskable web icon keeps its own safe zone, the circle of
  radius 40%; it is not widened to the 60% to 70% band.
- The outer 10% of a maskable icon may be cropped [S38201].
- The maskable safe zone is a circle, not a square. A square mark of
  side s fits a circle of diameter d when s is at most d / 1.414. At
  512 px: d = 409.6, so s is at most 289 px.
- A maskable file has no transparent edge: fill the whole canvas with
  the ground colour, or the system adds its own colour.

## The check, in order

1. Draw the maskable file on the full canvas, ground to the edge, the
   mark centred, scaled by the diameter rule above. Done when the
   mark's furthest point is inside the circle.
2. Make the mask preview before you ship: the file under a circle at
   the safe radius, a rounded square, a squircle and the bare square,
   on one sheet at 192 px and at 48 px. Done when the mark reads whole
   in all four.
3. In Chrome DevTools, Application, Icons, tick "Show only the minimum
   safe area for maskable icons" and screenshot it [S38201]. Done when
   nothing of the mark is trimmed.
4. Record the result as rows in the [check plan](check-plan.md). Never
   write "tested on devices" for a row not run; write "mask preview
   made; device check open".

## Worked case

Najma Tea (fictional): the mark is a square tile 300 px wide on a
512 px canvas. Its corners sit 212 px from the centre, outside the
204.8 px radius, so the corners are cut. Scale to 280 px: corners at
198 px, inside. Preview under the circle: the mark is whole. No device
row is run yet, so the hand-over says "device check open, owner:
client's developer".

## Failure modes

- A mark that touches the canvas edge, called "maskable".
- One file tagged `any maskable`; draw two files.
- A transparent maskable file: the system's colour shows.
- "Safe zone 80%" read as a square 80% wide; it is a circle.
