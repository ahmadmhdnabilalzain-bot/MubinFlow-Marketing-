# G06. Edit craft on the beat (whip, ramp, glitch, split, match cut)

Dated 2026-12-10. Free reads only; nothing was generated.

## Route

- Tool and model: film-editor and compositor in the Blender
  sequencer and compositor, or a scripted ffmpeg chain; colourist
  for grade. No generation model is involved.
- Settings: 1080x1920 at 25 or 30 fps, beat grid measured from the
  bed (see G03), constant frame rate, proxies for speed.
- Inputs from the client: supplied or generated clips, a music bed
  or permission to make one.
- Steps:
  1. Put cut points on grid frames.
  2. Whip and glitch by recipe; speed ramp by retimed strips; split
     screen by compositor masks; light leak as an overlay clip; match
     cut by aligning shape and motion at the cut.
  3. Render, check frame drops, check cut times against the grid.

## Evidence

- Recipes for each effect exist in `skills/blender/strip-reference.md`,
  `vse-cutting.md`, `effect-and-modifier-reference.md` and
  `skills/film-editor/`. None has been run on a clip in this study.
- Blender's sequencer is documented at https://docs.blender.org.

## Verdict: No route yet

The candidate route above stands, but no sample of whip, speed ramp, split
screen, light leak and match cut on the beat was viewed, so the evidence rule
(amended brief) gives "No route yet". Earlier reading from documents alone was
"Route with a limit"; its notes:

Every effect is standard editing and has a recipe; the limit is that
none has been rendered here, so taste (pace and polish) rests on the
reviewer's score at the gate (PT10).

What would close it: A viewed dated example of those effects made with the
Blender sequencer, or the gate piece PT10.

Viewing pass: not done. The Gemini relay refused the call ("host not allowed");
cost spent: USD 0.00.

## Cost per piece (2026-12-10)

- Local render: no model cost. If rendered on a RunPod L40S at
  USD 1.09 an hour, a 30 s reel is well under USD 1.
