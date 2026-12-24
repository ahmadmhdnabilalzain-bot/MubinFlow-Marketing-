# Sources and figures: `make-blender.md` and `make-blender-2.md`

24 December. Branch `claude/w-make-blender`. All runs: Blender 5.3.1
(official tarball, sha256 matched `blender-5.3.1.sha256`), this
container, 4 CPU cores, no graphics card. No picture or film model was
called; no machine was rented.

## Sources

| Point | From |
|---|---|
| Install and sum | download.blender.org/release/Blender5.3/ |
| EEVEE and compositor die, exit 134 | skills/blender/headless-troubleshooting.md |
| Failed script may exit 0 | same; `b`, `c`, `s` logs were searched |
| Denoise first, samples after | skills/blender/cycles-settings-measured.md |
| 85-135 mm, soft key | skills/blender/three-d-lighting-camera-choosing.md |
| Cheap tells | skills/blender/judging-a-finish.md and own renders |
| Product file from client, scan or generated | decisions 4kp, 5bd |
| No 4K; 1080p or 720p | blacklist B22 |
| Cases named | clean-pool/websites/cases/ (read: kombu, springs, oryzo, |
| | m2-clinic, lightship) |

Left out of the packs as not fitting a website seat: EEVEE, the
sequencer, the compositor, city, grease pencil and sound material.

## Seen and measured

| Run | Result |
|---|---|
| Hero 640 x 800, 96 samples | 55 s; photographic; shoulder faceted, fixed |
| Move, 24 frames 360 x 450, 32 | 155 s; first try cut base and name, fixed |
| Clear loop, 12 frames 270 x 338 | 40 s; webm 7,734 bytes, alpha kept |
| MP4 all key / every 6; WebP frames | 75,495 / 26,461 / 80,040 bytes |
| GLB plain / Draco + WebP | 145,832 / 26,452 bytes; decoder 250,876 |
| clean.py on a 37x, moved OBJ | 74.8 x 74.4 x 190.0 mm; label lost |
| AO shadow bake, three 0.187.0 | square edge seen, fixed; hairline left |
| Wide grouped tins | framed and turns; 9 degrees read cheap, now 28 |
| Honey jar, opaque / see-through | ceramic look / photographed look |
| See-through honey in three | flat and pinkish: said so on the page |

Estimates, not run: 1080 x 1350 still about 3 min; 72 frames at 720 x 900
about 30 min (from pixel counts).

## Fresh reader, run 1

A Sonnet sub-agent with only the two pages, invented business "Hajar
Honey" (Ras Al Khaimah), asked nothing: made `hero.png` (480 x 600, 64
samples, about 25 s) and `jar.glb` (153 KB). Its verdict: a clean mock-up,
not a photograph (square highlights, honey like ceramic). Its points and
the fix: label picture shape (script prints it); 0.4 mm radius rule; the
lines to change are now one block; see-through liquid added; script names
given; "level" corrected; doubled table row removed; warnings explained.
The same jar after the fixes read as a photographed honey jar.

## Fresh reader, run 2

A second Sonnet sub-agent with the fixed pages, "Liwa Olive Press" (Abu
Dhabi), asked nothing: `hero.png` (480 x 600, 17 s) and a 167 KB GLB.
Verdict: a plausible studio photograph at a glance. Its open tells: no
fill line or air gap, plain cap, label with no paper texture. Its page
points (label size over 2048, one dashed line, width over the label, oil
colour, ground colour, stand-in shapes) are mended.

## Not tried

Scanning from photos, generated 3D models, clear empty glass, CAD import
of a real client file, FBX and STL input, scroll scrubbing in a browser,
Safari, a phone's frame rate, a rented machine.

## Disagreement with an older pack

`skills/blender/website-product-hero-scene.md` says the client's product
scene is the ONLY website use of Blender. The new pages also allow stills
and film made in advance and a baked shadow, as the lead asked. One of the
two should be changed.
