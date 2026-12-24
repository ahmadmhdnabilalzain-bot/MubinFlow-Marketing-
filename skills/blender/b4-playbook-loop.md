# Playbook: abstract and satisfying loop

Verified: 2026-12-14 (read in full; the worked example is a calculation,
not a render; re-done: 120 BPM at 30 fps is 15 frames a beat, 16 beats
is 240 frames, 8 s; 480 s is 0.133 h, USD 0.145, with 20 per cent
0.17, AED 0.64). FFmpeg 6.1.1 run today: the `ssim` filter on two
identical frames prints All:1.000000, and `-stream_loop 2 -c copy` of
a 1 s clip gave 3.0 s.

Frames of a video: no Claude agent reads them (4ox). Where this page says
to look at a film's frame, read the Gemini watching note and the code
figures instead.

Read for: a silent or music-timed loop for daily posting, from brief
to FFmpeg finish. Methods: `b4-abstract-loops.md`; the line:
`b4-daily-production-line.md`.

Fits: a silent or music-timed loop for daily posting, from brief to finish.

Not for: a logo sting or a product film, which have their own playbooks
(b4-playbook-logo.md, b4-playbook-product.md).

## Trigger

A subject or brand mood, a platform and length, a loop yes or no, and
music if the loop is timed to it.

The reason comes first: whom it is for, what it must change for them and
the scenario and script it comes from. Without these there is no film.

## Steps

1. **Pick the motion**: ripple grid, morphing form, spinning object,
   audio-reactive, soft-body squish. One idea.
2. **Fix the period**: loop length N frames; for music, N = whole
   beats (frames per beat = fps x 60 / BPM).
3. **Build periodic**: every motion a function of frame with integer
   cycles; noise on a circle; linear keys (`b4-abstract-loops.md`
   sections 1 to 2). Done when frame N+1 matches frame 1.
4. **Light and material**: one hero light, an HDRI, a limited palette;
   depth haze and bloom in the compositor.
5. **Draft** at a third of the size; look at frames 1, 2, N and the
   middle.
6. **Estimate** and render (`render-engines-and-cost.md`).
7. **Seam check**: render N+1 and score against frame 1; then finish.

## FFmpeg finish

- Encode the sequence; repeat the clip for length with `-stream_loop`
  on the encoded file, not by re-rendering.
- Music: a loop-friendly bed trimmed to N frames; if the music is
  longer, do not stretch it; fade it on the final repeat.
- Vertical and square versions rendered, not cropped, where the
  subject is centred in the safe area.
- If a seam fails and cannot be fixed, the crossfade fallback
  (`b4-abstract-loops.md` section 8) with a flash hiding it.

## Quality gate

- Seam SSIM score above 0.999 against frame N+1 (fixed seed).
- Nothing pops at the seam; no flicker or shimmer in the phone crop.
- Highlights not clipped on brand colours; palette within five hexes.
- Cost and time logged; machine stopped.

## Worked example (invented business)

Marsa Heights, an invented Dubai developer, wants an 8-second vertical
loop for its feed: a ripple of tower-shaped columns across a grid,
timed to a 120 BPM bed, 1080 x 1920.
- N = 240 frames (16 beats at 15 frames a beat, 30 fps).
- Grid 30 by 50 instances of invented column shapes, phase delay by
  distance from the centre, spiral variant for day 2; period 120 frames
  so the loop holds two ripples.
- Look: dark teal ground, one warm key, an HDRI for gloss, bloom and
  grain, EEVEE.
- Cost: 240 frames at 2 s is 480 s, 0.133 h, USD 0.145 on an L40S;
  plus 20% about USD 0.17, AED 0.6, so AED 1 [S23][judgment].
- Gate: seam 1.000; no real tower shape; no price or claim in frame.
- Why it fits: a grid of towers suits a kinetic grid with periodic phase; noise
  on a circle would blur the geometry, a single hero spin would not carry a
  development.

Reason: for young buyers, to make them ask for a viewing; from the launch
script.

## Failure modes

- A hitch each cycle: Bezier ease or an extra frame rendered.
- Drift: a noise offset that never returns; use the circle.
- Memory blow-up: realised instances; keep instances.
- Beat misaligned: wrong BPM or fps; recompute frames per beat.

## Choosing

Deepened 2026-12-14, read in full.

- A loop for replay or a screen wall: periodic motion, every
  property a function of frame with integer cycles; not keyframes
  with Bezier ease, which hitch at the seam.
- A beat-locked loop: N frames per whole bars at the track's BPM;
  not a loop length chosen first.
- Many loops a week: the daily line (b4-daily-production-line.md)
  with a fixed palette; not a new build each time.
- Near alternative: a shader-only loop in a game engine or web 3D,
  when the client wants it to run live on their site.
