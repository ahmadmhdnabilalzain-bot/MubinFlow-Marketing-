# Particles leaving a real picture

Verified: 2026-12-24

Refused for client work (5bc): particle clouds are pictures drawn in
code. Use a generated film or picture from the client's own idea, the
client's own material, or a plain ground.

When a picture should shed or gather a little movement, read from
"Technique". Parent recipe: [GPU particles](cap-gpgpu.md). The picture is
a real one (the client's, generated or rendered) and is always on screen.
Particles never form it (5bc): no hand-over from points to image.

## Technique

Keep the real `<img>` visible from the first paint. Lay a transparent
canvas over it. Seed each particle on a point of the picture, take its
colour from that point, and let scroll or the pointer carry it away from
there, fading as it goes. At rest the canvas draws nothing.

This recipe has no built demo: build it on the starter's particle system
and capture it before use.

## Settings that matter

Start small [judgment]: a few thousand points, short travel, opacity to
zero by the end of the move. Cap by device tier as in the parent recipe.

## Phone version, reduced motion, poster

Reduced motion and no WebGL: no canvas at all; the picture is the content
and nothing is lost.

## Test

Block the script and look: the picture and the words are still there.
Capture at rest, mid-move and after at 390 and 1440 with `site_look`.

## Failure it prevents

A page whose picture is made of dots; text or pictures that a crawler or
a reader cannot see until a script runs.
