# G06. Edit craft on the beat (whip, ramp, glitch, split, match cut)

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used.

Dated 2026-12-10. Free reads only; nothing was generated.

## Route

- Tool and model: film-editor and compositing in the Blender
  sequencer and compositing, or a scripted ffmpeg chain; colour-grading
  for grade. No generation model is involved.
- Settings: 1080x1920 at 25 or 30 fps, beat grid measured from the
  bed (see G03), constant frame rate, proxies for speed.
- Inputs from the client: supplied or generated clips, a music bed
  or permission to make one.
- Steps:
  1. Put cut points on grid frames.
  2. Whip and glitch by recipe; speed ramp by retimed strips; split
     screen by film editor masks; light leak as an overlay clip; match
     cut by aligning shape and motion at the cut.
  3. Render, check frame drops, check cut times against the grid.

## Evidence

- Recipes for each effect exist in `skills/blender/strip-reference.md`,
  `vse-cutting.md`, `effect-and-modifier-reference.md` and
  `skills/film-editor/`. None has been run on a clip in this study.
- Blender's sequencer is documented at https://docs.blender.org.

## Own proof render (2026-12-10, BG2)

Made free with `packages/studio` on three stand-in clips made with
ffmpeg, each with its source frame number burned in so speed can be
read back. Bed: a 120 BPM kick we made (a beat every 15 frames at 30
fps). Not committed.

- Piece: 1080x1920, 20 s, 600 frames. Clip A with a speed ramp (1.4 times
  down to 0.35 and back to 1; source frame numbers read 50 at output
  frame 40, 57 at 60, 64 at 80, 89 at 110, 119 at 140). A 9-frame whip
  push from A to B ending on beat 12 (frame 180). Hard cut to a 4-tile
  split screen on beat 24 (frame 360, the grid settles from 104 per
  cent), and a hard cut to clip C on beat 32 (frame 480).
- Cuts against the grid, measured with `beatReport`
  (`packages/edit/src/beat-check.ts`): both hard cuts at 0 ms, 2 of 2
  within 40 ms. The whip is a run of frames and lands on its beat by
  construction; it is not counted by the scene score.
- Gemini 3.8 Flash on the whole film (about 6,000 tokens) found the
  ramp and the 2x2 split screen and said the cuts sit on the kick, but
  it sampled too coarsely to see the 0.3 s whip (called it absent, then
  a slide with a thin leftover strip of the old picture) and gave cut
  times about 0.5 s early. Frame-by-frame checks by us show the blurred
  push and a clean landing. Gemini is not a trustworthy judge of a whip
  or of exact cut times; our frame readouts are.
- Not run: glitch, light leak, match cut (components exist, were not
  part of this proof).
- Faults found in our code and fixed:
  1. The same blur average dimmed the last frame of each clip and
     blended the first frame of the next with black at every hard cut;
     fixed in `scene.ts` with a test. Before the fix the cut to the
     split screen showed as a dip through near-black.
  2. New cut-against-beat checker (`beat-check.ts`, tested).

## Verdict: Route with a limit

Whip, speed ramp, split screen and beat-exact hard cuts are proven on
stand-in clips. The limit: glitch, light leak and match cut were not
rendered; the ramp was tested on 30 fps clips (slowing below about 40
per cent of real speed needs footage shot at a high frame rate).

## Proof still needed

- Test: the same 20 s edit on three real generated 5 s clips with a
  real 120 BPM bed (G03), plus one light leak and one match cut.
- Model: Seedance 2.5, 720p, 5 s clips in reference mode; bed from G03.
- Length: 3 clips of 5 s, edit of 20 s.
- Cost, dated 2026-12-10: 35 credits a clip, USD 1.72 (USD 0.049 a
  credit), three clips USD 5.15. Needs the owner's word (4cy).

## Cost per piece (2026-12-10)

- Local render: no model cost. If rendered on a RunPod L40S at
  USD 1.09 an hour, a 30 s reel is well under USD 1.
