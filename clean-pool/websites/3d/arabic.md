# 3D: Arabic beside 3D

## D19. Arabic beside 3D
H12 (`../build/arabic.md`) holds. Extra, ran with `IBM Plex Sans Arabic`:
- Never put text in the 3D scene or a canvas texture: shaping breaks.
  All words and labels are HTML (`labels.md`).
- `await document.fonts.load('600 1rem Plex', 'العدسة')` before placing.
- The `dir` rtl and `lang` ar attributes on the section; words move to
  the right and the thing slides left with
  `setViewOffset(w,h,w*.14,0,w,h)`.
- Do not mirror the model: a product is not flipped. Drag stays natural:
  drag right turns right.
