# Playbook: destruction and explosion film, brief to FFmpeg

Verified: 2026-12-14 (read in full; arithmetic re-done; the bake figures
it quotes are the official-binary runs in sim-caches-and-cost.md).

Read for: walls, glass, towers and props breaking; fire, smoke and
blasts; demolition explainers, fire-safety films, game trailers and
action teasers made from invented props.

## Choosing

Kind of brief: what fits, what does not, and why. Say in the job note
why the chosen approach fits this brief and why its near alternatives
do not (LEDGER 4gx).

- Demolition, impact or blast film: this playbook fits.
- Fire only (a flame, a candle): use the fire file alone; the
  rigid-body steps do not apply.
- Game trailer: this plus the shooter playbook.
- Liquid splash: it does not fit; liquids are another unit.
- A film needing exact real structural behaviour: it does not fit; the
  physics is for look, not engineering.

## Trigger and inputs

Trigger: a brief where something breaks, burns or explodes. Inputs:
the brief; the object and its material (concrete, glass, wood);
platform and length; budget in AED; compliance and safety notes
([compliance](../../../compliance/SKILL.md)).

The reason comes first: whom it is for, what it must change for them and
the scenario and script it comes from. Without these there is no film.

## Steps

1. Beat sheet in seconds: build, trigger, break, aftermath. A break
   lasts 1 to 3 s; the aftermath 2 to 4 s. Done when the beat frames
   are fixed.
2. Previz with proxies: boxes and a plane in the rigid body world,
   EEVEE, 10 frames of smoke. Done when timing reads.
3. Fracture the hero model (supplied, scanned or generated, 5bd;
   [destruction.md](destruction.md)): piece count
   30 to 80; apply scale; mass from density; glue as breakable
   constraints. Done when frame 1 is still and stable.
4. Gas: a 10-frame bake test in the full Blender binary
   ([fire-smoke-explosions.md](fire-smoke-explosions.md)). Done when
   the test cache has files and `has_cache_baked_data` is true.
5. Time and price ([sim-caches-and-cost.md](sim-caches-and-cost.md)); get
   the budget approved. Done when bake and render cost fit.
6. Bake rigid bodies and gas; add the secondary layers (dust, sparks,
   flash light, shake delayed by distance). Done when each layer plays
   without pop at the cuts.
7. Render the layers: Cycles, EXR, separate view layers for fire
   and dust if the grade needs them. Done when frame counts match.
8. Composite glow, dust and grade; FFmpeg finish (below).
9. Gate and hand over.

## Decision points

- Pre-fracture and glue (art-directed) versus free collapse: default
  art-directed [S619].
- Resolution: size the cell, 2 to 5 cm for hero fire, 10 to 20 cm for
  distant plumes; bake noise only on approved motion.
- Scale: slow big events (Froude rule) [S627].
- Engine: Cycles for the volumes in hero shots; EEVEE for debris and
  distant smoke.
- Sound: a blast reaches the viewer after the picture (delay
  about 9 frames per 100 m at 30 fps).

## FFmpeg finish

```
ffmpeg -framerate 30 -i frames/%04d.png -c:v libx264 -crf 17 \
  -preset slow -pix_fmt yuv420p -movflags +faststart out.mp4
```
Use 16-bit PNG frames for the MP4: Blender applies the scene's view
transform (AgX or ACES, colour-ocio-aces.md) to PNG. An EXR does not carry
it. Run on 5.3.1 with AgX set: a world of (1.0, 0.5, 0.1) at strength 4
saved in EXR as 4.0, 2.0, 0.4 (scene-linear), and in 8-bit PNG as 0.929,
0.835, 0.725 (viewed). FFmpeg 6.1.1 turned a linear EXR frame with a plain
`-vf format=yuv420p` into 255, 255, 104: the orange clipped to yellow. A
fallback for EXR is `-vf "zscale=t=linear:npl=100,tonemap=hable,
zscale=t=bt709:m=bt709:r=tv,format=yuv420p"`, which gave 224, 168, 85; it
is a generic curve, not AgX, so approve the look from the PNG route. Keep
the EXR for compositing only. FFmpeg 6.1.1 has no `ocio` filter (checked
2026-12-14). Speed ramp for the break:
[speed-cues-and-camera.md](speed-cues-and-camera.md). Glow:
`gblur` plus a screen blend, or the compositor.

## Quality gate

- Frame 1 stable; no jitter or tunnelling; cache saved.
- The break lands on the beat frame.
- Dust covers the break's first frames.
- Fire core is not clipped flat; the shadows hold colour.
- No real building, brand, person or live-event footage; safety:
  the film must not teach how to make a real device. Guidance for
  marketers, not legal advice; confirm with the compliance pack.
- Cost note: bake time, render time, disk.

## Output

MP4, EXR sequence, .blend, cache folder, scripts, job note.

## Failure modes

Pieces explode at frame 1 (overlap); toy-like speed (no scale slowing);
bake from the pip module fails
([fire-smoke-explosions.md](fire-smoke-explosions.md));
cache not saved; fire flat orange (no highlight roll-off).

## Effort

A 12 s film: 2 to 3 days of agent work; bake and render 4 to 10 hours
of machine time. [judgment]

## Worked example (invented client)

Khalij Demolition and Recycling, a fictional Ras Al Khaimah contractor.
Brief: a 12 s vertical film, 1080 x 1920, 30 fps, for LinkedIn and
Instagram: a mechanical demolition of an invented concrete block with
a controlled dust cloud, then a tidy site and the logo.
- Beats: 0 to 3 s build (slow dolly), 3 to 5 s the arm strikes, 5 to 8 s
  wall breaks and dust, 8 to 12 s settled site, logo.
- Fracture: 60 pieces, concrete mass from density (the Concrete preset
  is 2,320 kg a cubic metre; 2,400 is a round figure), friction 0.8,
  glue threshold raised until 40 per cent of links break on the
  strike; a gas dust domain 20 m wide, 128 divisions (15.6 cm cells,
  inside the 10 to 20 cm band for a plume), 5 s. An earlier line said
  10 cm cells: that is 200 divisions, slower than the cost below.
- Cost (example numbers): rigid body bake 3 s; dust bake 6.7 s a frame
  at 128 divisions, 150 frames = 17 min; Cycles 18 s a frame, 360
  frames = 1.8 h; total about 2.1 h, USD 2.3, plus 20% = USD 2.7, about
  AED 10. [judgment]
- Why this fits: the strike must land on a beat, so pre-fracture with
  glue and an animated striker fits; a free collapse could not be timed,
  and a full gas explosion would misstate a mechanical demolition.
- Arabic line: "نهدم بأمان. نبني من جديد." (We demolish safely. We build
  anew.) set in the edit, not in Blender.
- Gate: no real site, plate or worker; "dramatised" note; sound with
  a delayed thud.
