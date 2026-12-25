# Blender: light, lens and material that look photographed

`studio.py` (`blender/camera.md` adds movement) does these, and each matters:
- A sweep: floor curving into the wall, so no horizon line cuts the thing.
- One large warm key high on one side, a thin tall strip on the other for
  the long glint on glass and metal, a weak cool fill in front.
- A dim warm world, so shadows are not black.
- Round light shapes (ELLIPSE): square ones left four-sided highlights.
- A 100 mm lens, far back, 9 degrees down (no wide-angle lean); f/5.6,
  focus on the front face. Flat things (wider than tall) are seen from 28
  degrees: at 9 degrees two tins read as a row of pucks.
- View transform AgX, medium high contrast; Cycles with denoising.
- Materials differ in roughness: paper 0.55, brushed metal 0.32, gloss
  0.06. One roughness for all reads as plastic.

- Label words: the client's real label artwork. With none yet, set it
  in the faces picked for the site, never a default serif or sans.
- Outlines are drawn as smooth curves (`round_off` in `product.py`);
  straight facets on a shoulder or waist read as computer-made.
