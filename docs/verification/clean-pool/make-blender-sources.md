# Sources and figures: `blender/` and `make-blender-2.md`

24 December. Branch `claude/w-make-blender`. All runs: Blender 5.3.1
(official tarball, sha256 matched `blender-5.3.1.sha256`), this
container, 4 CPU cores, no graphics card. No picture or film model was
called; no machine was rented.

## Sources

| Point | From |
|---|---|
| Install and sum | download.blender.org/release/Blender5.3/ |
| 85-135 mm, soft key | skills/blender/three-d-lighting-camera-choosing.md|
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

## Added after the lead's rulings

| Run | Result |
|---|---|
| Scrub, canvas, 1440 and 390 | frames 0, 12, 23, 12, 0; reduced: 23 |
| Scrub, video (M12), 1440 and 390 | 0, 0.47, 0.95, 0.47, 0 s |
| 24 WebP frames 360 x 450, q82 | 85,798 bytes |
| Photo test, waist 6 mm wide | judge: NOT THE SAME |
| Photo test, first trace | judge: NOT THE SAME (waist, ridges, cap) |
| Photo test, corrected trace | judge: SAME OBJECT, five yes |

Judges were Sonnet sub-agents given only the pair and five questions. The
"photograph" was our own render: no camera photograph was traced.
Untried items are listed in `blender/photo-test.md` and `not-yet.md`, NOT IN
THE POOL YET.

## The older pack

`skills/blender/website-product-hero-scene.md`, line 9: "this is the only
website use of Blender." The clean pool wins (lead's ruling): stills and
film made in advance and a baked shadow are allowed. The old pack is left
unedited.

## The lead's four mends, 24 December

| Mend | Run and seen |
|---|---|
| Facets on shoulder and waist | `round_off` curve; judge: SAME OBJECT; |
| | second look at the edge: EDGE CLEAN (two small glint marks) |
| Pale base on clear ground | floor given the page colour: seen gone |
| Default serif labels | stills 1, 4, 5, 6 set in Fraunces (repo font) |
| One still in its place | `place.py`, still 6 |

Stills 2 and 3 are earlier runs, with default-serif stand-in labels and
polygon outlines: they show liquid, not finish. Pages are split into
`clean-pool/websites/blender/`.

Before and after of each mend, left is before:
`make-blender-stills/before-after-1-facets.jpg` (close crop),
`-2-pale-base.jpg`, `-3-label.jpg`, `-4-place.jpg`. The place still's wall is
now deep green, not beige.

Afterwards `camera.md`, `export.md`, `faults.md`, `from-photo.md`, `when.md`
and `MAP.md` had long lines wrapped and two table rows shortened. No script
or figure changed. `clean-pool-shape.mjs check` run again: ok.

## Still 6, the lead's four faults, 25 December

Run: `place.py` with `place_light.py`, as the pages print them, 960 x 1200,
128 samples. A first mend failed a blind reader on two points (syrup read as
a dark disc; the window as an icon). After the second, a fresh reader given
the still and two crops passed all four: bowl smooth; liquid with depth,
meniscus and gloss (only just: "more like dark tea or oil"); window read in
the shoulder (only just, at thumbnail size); grain not stretched.
Still open in that reader's earlier list: stone, label, cap and clay are
plainer than a photograph's. Stills 2 and 3 are deleted.
