ROLE: WORKER

# FIX-FOLLOWUPS-3B: open points from the shader and video reviews

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
For each item: a test that fails before and passes after, then the
fix. Live run where the item is a render (LEDGER 4kg: nothing is done
on unit tests alone), filed in docs/verification/fix-followups-3b.txt.

1. smoothstep with reversed edges (edge0 > edge1) is undefined in GLSL
   ES. Find every use in packages/*/src (the liquid shaders and about
   eight other shader files). Rewrite each as
   `1.0 - smoothstep(e1, e0, x)`. Prove each changed shader renders
   the same picture on SwiftShader (mean pixel difference under 0.5 of
   255) and add a test that fails on any reversed pair written as two
   number literals.
2. packages/shader-library live/browser.ts: pixels() and frame()
   release their WebGL context when done or on error.
3. Shader library runtime: every mount listens for webglcontextlost,
   shows its fallback, and dispose() frees its GL objects. Test with a
   forced context loss in Chromium.
4. motion-checks.ts frameRate and every other check that hands a path
   to ffprobe resolve it to an absolute path first (a name starting
   with "-" is read as an option today; loop-check already fixed).
5. Sparks tail (particles family): the tail stays inside the clamp
   edge; test at the largest particle size.
6. 4K at 120 fps (scene-sequence): rivals deliver 3840x2160 at 120
   fps. packages/scene-sequence/src/limits.ts refuses it
   (maxMegapixelsPerSecond 500). Raise the limit so a 3840x2160 at
   120 fps sequence of up to 10 s is accepted, keep a ceiling above
   it, and prove a 2 s 4K 120 fps render live (ffprobe shows the size,
   the rate and the frame count). Report the render time.
7. lottie-out: validate the written file against the official Lottie
   JSON schema (lottie-spec on GitHub, MIT). Vendor the schema with
   its licence; a file failing it is refused in words.
8. mountAudio is over 30 lines: split it; tests stay green.
9. sdf-solids budgetSize and hero3d basisPath: read the earlier
   reports in docs/verification (grep the names) and fix the two
   points they leave open, each with a test.

Scope: the files these items name and their tests. Not LEDGER.md,
HANDOVER.md, org/rival-gaps, org/judging-hold.json.

Rules quoted for you: UAE only (4fq). British spelling. No claim of
compliance. Workers never call a visual good (4tr). No spend needed:
if an item seems to need a paid call, report it.

Merge origin/claude/magical-wright-yhgtbn first. Branch
`claude/fix-followups-3b`; push there only; no pull request; no
sub-sessions. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: per item the
test, the fix and the result; package test counts.
