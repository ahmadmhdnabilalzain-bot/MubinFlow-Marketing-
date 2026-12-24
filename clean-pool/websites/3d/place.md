# 3D: Give the object a real place

Never an object on an empty dark ground, unless a case shows why (oryzo
does it for one chapter, between full table scenes). One object, one flat
ground and a bold line at the lower left reads as a demo.

Ran at 1440 and 390: `docs/verification/clean-pool/make-3d-live/`
`room.html` (lines marked GOOD 1-8), `compare.html` puts bad beside good,
pictures in `seen/room.jpg`, `room-phone.jpg`, `before-after.jpg`.

## D27. What makes the place (same lantern, bad and good)
| Bad | Good | Line |
|---|---|---|
| floats on a flat colour | stands on a worn chest, to scale | 1 |
| nothing behind | plaster wall and wood floor, scanned maps | 2 |
| alone | vase, goblets: they give size and depth | 3 |
| flat light; brass black | its own flame lights and casts shadows | 4 |
| even light | low sun through window panes on the wall | 5 |
| dead air | a little dust in the beam | 6 |
| all sharp | the lens focuses on the object | 7 |
| words on top | words pinned to the wall, one at a time | 8 |

## D28. Real scale
- Keep the model's own metres; do not rescale a to-scale model. Lantern
  .38, chest 1.72 x 1.09.
- Texture repeat = surface size / metres the scan covers: plaster 1.6,
  wood 1.2. `anisotropy` at its maximum.
- Scanned CC0 pieces (Poly Haven) carry the wear you cannot invent:
  colour, normal and roughness maps. Fetch at build time and check each
  by sha256 (`assets.cjs`, `assets.sha256`); keep the licence.
- Remove what makes no sense there: a hanging chain on a standing lamp
  (`getObjectByName(...).visible = false`).

## D29. The camera reveals
Three keyed views, eased between by scroll: close on the flame, the whole
place, then the side with the drawers sliding. Each view shows something
new. A tall screen stands further back (x 1.08 rising to 1.38) and turns
the eye toward the object. Words are placed from a wall point each frame,
scaled by distance, held inside the screen.

## D30. Where live 3D stops: send these to film or stills
Draping or soft cloth, poured or moving liquid, smoke, skin, food, hair.
Our linen shade read as plastic and our bottled water as tinted glass,
with more settings tried than a page is worth. Make them as film or
stills (`how-to-build.md` H6 and the Blender and picture pages).

## D31. Where this scene still loses to a case
Judged against the oryzo and dior-dioriviera sheets:
- No large type played against the object (oryzo's words behind it).
- One warm colour throughout; no second palette or second place.
- Flat contact under the vases: no ambient occlusion.
- Wood is smooth up close; few props; the flame does not move.
- Frame rate on a real phone is unproven.
