# Blender for websites (3): the photo test, tracing, not in the pool

Read parts 1 and 2 first.

## 13. The photo test

A model built from the client's photo is modelling, not a picture drawn by
code. It is allowed ONLY when a judge finds it the same object as the
photo. Otherwise the photo itself is used.

1. Render the model LEVEL, as the photo was taken: in a copy of
   `studio.py`, `level.py`, set `flat = False` and `base = 0`; render a
   still at the photo's shape.
2. Lay them side by side, photo left:
```sh
ffmpeg -i photo.png -i render.png -filter_complex \
  "[0]scale=600:-2[a];[1]scale=600:-2[b];[a][b]hstack" pair.png
```
3. Give `pair.png` alone to a judge who did not make it (a fresh
   sub-agent or a colleague) with these five questions, yes or no:
   same outline (every bulge, waist, shoulder)? same proportions? same
   colours and materials? label in the same place, size and words? same
   cap? "A difference in where a glint falls is light, not the object."
4. SAME OBJECT needs five yes. One no: fix and ask a new judge, or use
   the photo.

Seen: a bottle with its waist 6 mm too wide was refused; so was a first
trace with a slightly moved waist and ridges; the corrected trace passed.

## 14. Tracing the outline

For a turned product, photographed level and straight on, on a plain
ground. Run it, then split the printed list where the cap starts: points
below go in `BODY` (end them `(neck, z), (0, z)`), points from there up go
in `CAP` (start them `(0, z)`). Set `LABEL` from the photo, and run the
test above.

It was tried on one RENDERED stand-in photo (1200 x 1500; widest 67.6 mm
against a true 68). Never yet on a camera photograph: expect the test to
refuse some, and use the photo then.

Save as `trace.py`:
```python
# blender -b --factory-startup -P trace.py -- photo.png height_mm
# reads the outline of a turned product from a LEVEL, straight-on photo on
# a plain ground; prints (radius, height) points in mm, label radius taken off
import bpy, sys, numpy as np
src, tall = sys.argv[sys.argv.index("--") + 1:]
img = bpy.data.images.load(src); w, h = img.size
px = np.array(img.pixels, dtype=np.float32).reshape(h, w, 4)[..., :3]
# an outline is a sharp step; a lit ground and a soft shadow change slowly
step = np.abs(px[:, 4:] - px[:, :-4]).sum(2) > 0.09
there = np.zeros((h, w), bool); there[:, 2:-2] = step
# keep a step only where the row above or below has one beside it (no specks)
beside = there.copy()
for k in (-2, -1, 1, 2):
    beside |= np.roll(there, k, axis=1)
there &= np.roll(beside, 1, axis=0) | np.roll(beside, -1, axis=0)
# a turned shape is symmetrical: find the middle column, then take the
# NARROWER side of each row, so a shadow to one side is not read as glass
found = {}
for y in range(h):
    x = np.flatnonzero(there[y])
    if len(x) > 1:
        found[y] = (x[0], x[-1])
if not found:
    raise SystemExit("no outline found: use a plainer, contrasting ground")
mid = np.median([(a + b) / 2 for a, b in found.values()])
half = {y: min(mid - a, b - mid) for y, (a, b) in found.items()}
rows = []                                  # (row from the bottom, width)
for y in sorted(half):
    near = [half[k] for k in range(y - 3, y + 4) if k in half]
    wd = 2 * float(np.median(near))        # median: a glint is not a bulge
    if wd > 3:
        rows.append((y, wd))
# keep the one unbroken block of rows: that is the product
runs = [[rows[0]]] if rows else []
for r in rows[1:]:
    if r[0] - runs[-1][-1][0] <= 3 and abs(r[1] - runs[-1][-1][1]) < w / 8:
        runs[-1].append(r)
    else:
        runs.append([r])
rows = max(runs, key=len)
# smooth pixel stairs, but leave sharp steps (cap, lip) as they are
sm = []
for i, (y, wd) in enumerate(rows):
    near = [v for _, v in rows[max(0, i-6):i+7] if abs(v - wd) < wd * 0.04]
    sm.append((y, sum(near) / len(near)))
rows = sm
low, high = rows[0][0], rows[-1][0]
scale = float(tall) / (high - low + 1)     # mm per pixel
pts = [((y - low) * scale, wd * scale / 2 - 0.4) for y, wd in rows]
def thin(p, tol):                          # keep the corners and curves
    if len(p) < 3:
        return p
    a, b = np.array(p[0]), np.array(p[-1])
    d = b - a
    off = [abs(d[0]*(q[1]-a[1]) - d[1]*(q[0]-a[0])) / np.linalg.norm(d)
           for q in p[1:-1]]
    i = int(np.argmax(off)) + 1
    if off[i-1] <= tol:
        return [p[0], p[-1]]
    return thin(p[:i+1], tol)[:-1] + thin(p[i:], tol)
out = [(round(float(r), 1), round(float(z), 1)) for z, r in thin(pts, 0.2)]
print("WIDEST_MM", round(float(max(r for r, z in out)) * 2 + 0.8, 1))
print("BODY = [(0,0),", ", ".join(f"({r},{z})" for r, z in out),
      f", (0,{out[-1][1]})]")
```

## NOT IN THE POOL YET

Nothing here has been tried. It is not advice; do not promise or sell it.

- Tracing a real camera photograph.
- Boxes, cartons and signs built from their print files.
- Scanning a thing from photos or a phone.
- Generated 3D models.
- FBX, STL and CAD files.
- Clear empty glass; a fill line and air gap in a bottle.
- See-through liquid in live 3D (tried: flat and pinkish).
- Safari, including what it does with a clear-ground film.
- Frame rate on a real phone.
- Rendering on a rented machine (it also spends money: the lead first).
