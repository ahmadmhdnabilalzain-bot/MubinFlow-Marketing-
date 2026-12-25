# Blender: film with a clear ground

`alpha` hides the sweep, keeps the contact shadow on an unseen floor and
writes RGBA PNG. Encode:
```sh
ffmpeg -framerate 12 -i lp/f%04d.png -c:v libvpx-vp9 -pix_fmt yuva420p \
  -b:v 0 -crf 32 -auto-alt-ref 0 loop.webm
```
12 frames of 270 x 338 gave 8 KB and lay cleanly on a dark green ground.

**Fault: a pale base.** The glossy foot mirrors the floor. That floor is
hidden, so with a studio's pale colour the base reads milky on a dark page.
Cure: light it for the ground it will stand on. After `alpha` give that
ground's colour in linear RGB; `studio.py` paints the unseen floor and the
room with it:
```sh
$BL -b --factory-startup -P studio.py -- jar.glb clear.png 960 1200 96 \
  still 1 alpha 0.0137 0.0467 0.0242      # for a #1f3d2b page
```
Seen on that green: the pale base gone. A second page colour is a second
render.
