# Framework: signage, vehicle livery and large-format application

Verified: 2026-12-14

## When to use

Use it when the mark will be read from more than arm's length: a
shopfront, a projecting sign, a van, a hoarding, a window. The drawing
of the sign and its permit are the sign maker's and the landlord's;
the designer's job is the lockup, the weights, the colours and a spec
the maker cannot misread.

## What a UAE sign is bound by (read today)

The Abu Dhabi Department of Municipalities and Transport publishes
Commercial Signage Regulations, version 5.0 [S8307]. They bind Abu Dhabi
only; another emirate, a free zone or a mall has its own rules
and landlord. Ask who approves before drawing: get the fact on the day.
What version 5.0 says that changes a mark:
- Six sign types are permitted: 3D stencil cut, 3D with background, 3D
  without background, internal (a window sign of internally lit 3D
  letters), banner and projecting [S8307].
- Content may be a business logo, a phone number or website (these
  together may cover only 10 per cent of the sign area) and "a second
  language (in Latin letters)" [S8307]. No third-party product may
  appear on it [S8307]. Read the second-language line with the
  authority: it shapes the Arabic and Latin balance.
- Lighting sits inside the sign; only 3D without background and banners
  may be lit from outside [S8307].
- A horizontal sign sits in a zone at most 1 m high; on a fascia of 80
  cm or more the sign goes on the fascia [S8307].
- Projecting signs: at most 0.56 m2 in area (examples given: 75 x 75,
  85 x 65 and 100 x 50 cm), up to 15 cm from the wall and 15 cm thick
  [S8307]. Read 75 x 75 cm (0.5625 m2) with the authority.

## The method

Rule: draw the mark for the zone and the distance, never for the
artboard. Four numbers first: the zone width and height, the longest
viewing distance, the approach speed, the lighting (daylight, lit at
night, both).
1. Zone ratio. Divide the zone width by its height. A shopfront zone 6
   m wide and 0.9 m high is about 6.7 to 1: only a horizontal lockup
   fits; a stacked lockup would be 0.9 m tall and 1.3 m wide in a 6 m
   wall. Choose the lockup from the ratio, then the size.
2. Letter height. Starting point by surface: billboards about 3 mm of letter
   per metre of reading distance; shop, site and vehicle signs 25 mm per 3
   m; Arabic 20 per cent more [judgment]. Run `mark-checks.mjs
   letter 25 --use shop` (a sign: 208 mm; add `--arabic` for Arabic).
   Depart upward for a script
   with fine strokes, for night reading, or for a busy street; downward only
   if the
   maker's own chart says so. The factor differs by maker and by source;
   the sign maker's figure governs.
3. Glance distance. A driver at 60 km/h covers 50 m in the 3 s a sign
   gets (`mark-checks.mjs glance 60`). A roadside mark is then judged at
   50 m: a sign then needs about 417 mm letters [judgment].
4. Weights. The thinnest stroke is a manufacturing limit, not a taste:
   cut vinyl has to weed, routed letters have a bit width, channel
   letters have a return depth. The client asks the maker for the minimum
   stroke and gap; add them to the file before the artwork is final.
5. Contrast in the field. Test the colour pair at the real surface:
   sun on glass, a night wash behind a halo. WCAG's ratio is a screen
   test [S8300]; it exempts logotypes from the text rule [S8300], so a
   logo gets no pass from it. Use it as a screen only: gold on white
   measures 1.96 here, gold on navy 5.85 (`mark-checks.mjs contrast`).
6. Day and night versions. Draw the lit version separately: a halo
   or an internally lit letter shows one colour at night, however
   many the mark has by day.
7. Spec sheet: dimensions in mm, colours as a signed swatch of the
   named material (see [colour and print][cp]),
   minimum strokes, mounting and the lit state.

## Vehicle livery

Rule: a vehicle is a moving, curved, panelled surface; put the mark
where the surface is flat and the eye lands: the doors and the rear
panel, not across the door gaps, handles, rivets or fuel flap.
Starting point: mark and name on both front doors, phone or web on
the rear, one clean flat panel each; the wrap printer supplies the
template for the model.
Depart for a fleet of different models: use a system of three
lockups (door, rear, side panel), not one drawing stretched.
Trap: window perforated film reads from outside and shows the mark
softer; thin strokes and small Arabic marks vanish on it. Test a sample.
Run here: not run (no vehicle or film); the checks above ran.

## Choosing

- Horizontal lockup: fits a zone wider than about 4 to 1 (the ratio
  above); fails a square projecting sign.
- Stacked or emblem-led lockup: fits a projecting or a square sign and
  a door; fails a long fascia because the mark shrinks to the height.
- 3D without background: fits a clean facade the landlord allows and a
  bold mark; fails a mark with fine detail or thin Arabic strokes.
- 3D with background or a lit box: fits a mark that must read at night
  in all weathers; fails when the regulation or landlord bars the
  box.
- Cut vinyl on glass: fits a one-colour mark and a quick job; fails a
  gradient mark or a reversed mark on tinted glass.
Why not the nearest alternative: one lockup for every surface (4gx) saves
drawing time and fails the first zone it was not drawn for.
Guidance for marketers, not legal advice; check the authority and the
landlord and note the date read.

[cp]: ../../frameworks/colour-and-print.md
