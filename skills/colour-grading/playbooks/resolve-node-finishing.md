# Playbook: finish in DaVinci Resolve (node tree)

Read when the host passes Resolve, or when you write a build sheet
for the engine that will grade in it. Default today: `film_finish` runs
a Blender engine and Resolve runs only where the host passes it
(tools.md). Without Resolve you cannot press a node: you write the
tree below as a spec, the host builds it, and you judge the numbers
it sends back. Menu names move with versions [unverified]; read the
installed manual.

## Trigger

A rough cut is signed and a grade of record is wanted in Resolve; or a
person asks "how should the nodes sit".

## Inputs

Signed `rough-cut`, the clips' real spaces (probe), `look` v1, shot
list with hero shots, edition of Resolve (free or Studio).

## Steps

1. Name the edition first. The free edition edits and finishes to
   UHD 3840 x 2160 at up to 60 fps; Studio adds temporal and AI noise
   reduction, Dolby Vision and HDR10+ grading, IMF and DCP output
   [S23]. Anything above 60 fps, above UHD, noise reduction or
   Dolby Vision needs Studio; a 10-bit render is not listed as Studio
   only on that page [unverified]. Done when the pass names the
   edition and no step needs a feature it lacks (our films stop at
   1080p, 5ay). Write it as one edition line in the pass:
   "Edition: Resolve free; UHD at 60 fps
   cap; no noise reduction, no Dolby Vision or HDR10+, no IMF or DCP;
   SDR only." For Studio: "Edition: Resolve Studio; seat confirmed by
   <who>." A refused Studio feature goes in the same line.
2. Set colour management once (colour-pipeline): per-clip input
   space, one timeline working space, one output space. Either
   Resolve's colour-managed mode or ACES (steps in "ACES set-up").
   Done when the probe, the input choice and the output tag agree.
3. Order the serial nodes. Each has one job and a name:
   1 `balance` (white point, exposure by slope, floor by offset);
   2 `contrast` (power, then a curve only if power is not enough);
   3 `sat` (global saturation, not a hue move);
   4 `skin` and other secondaries (step 5);
   5 `look` (last, one node, strength by key gain, switchable).
   Done when a node can be turned off without breaking another.
4. Correct and match before the look (match-shots): grade the hero
   shot, then copy its node stack to the rest of the scene and trim
   each shot only by its measure. Done when the strict table holds
   with the `look` node off.
5. Secondaries (secondary-grading): a soft window or a hue-chroma
   qualifier, tracked, on its own node after the primaries. Denoise a
   noisy key matte before use, not the picture. Done when a ten-
   second loop at 100 per cent shows no flicker or edge crawl.
6. Parallel nodes only where two passes must not feed each other: a
   skin pass and a background pass, joined by a parallel mixer; or a
   layer mixer when the look is a separate layer at a set opacity.
   Done when removing one branch changes only its own area.
7. Scopes open, sample box recorded, source frame never a screen
   grab (reading-scopes). Done when every number in the pass came from
   a scope reading with its box.
8. Render with tags set (platform-re-encoding), then probe. Done when
   the probe names BT.709 for all three and range `tv`.
9. Export CDL and `.cube` per shot (version-and-hand-off) and keep
   the project file in the grade folder. Done when the rebuild test
   passes on a second machine or a second engine.

## ACES set-up (when a pipeline is ACES)

ACES is a published system with input transforms (IDT), a working
space (ACEScct is the usual grading space, ACEScc the other) and
output transforms to a display [S26]. In Resolve: choose ACES as the
colour science; set the ACES version and the working space; give
each clip its input transform by camera or file type; set one output
transform for the display (Rec.709 for SDR) [S26][unverified menus].
Generated clips and phone clips have no camera IDT: treat them as
display-referred BT.709 and give them the Rec.709 input transform, then
note it in the pass (colour-pipeline). Never stack an ACES output
transform on a file whose delivery space is already BT.709, and never
grade an ACES timeline while a viewer LUT is also baked in.

Worked example (fixture): Rimal phone clip stated as Rec.709, one
generated clip, a brand `.cube` LUT, SDR delivery.
1. Probe each clip; log the stated space. Phone clip: Rec.709 input
   transform. Generated clip: also Rec.709 (display-referred). If a
   phone clip probes HLG, that clip alone gets the HLG transform;
   a clip stated as Rec.709 gets no HLG branch.
2. One output transform only: Rec.709 for SDR. The master is made
   once, at the end of the ACES chain.
3. The LUT: refuse it unless it is made for the working space. If
   offered, test it on a ramp and a chart with one change only, and
   record the result. A LUT made for display space sits after the
   output transform only if the pass says so; never both.
4. Render, then probe the file: BT.709 tags and range `tv`. Done
   when the probe, the input choice and the output tag agree.

In Blender the same chain is an OpenColorIO config: a scene-linear
working role, a display and a view set explicitly, and input spaces on
each clip [S27]. Check a config validates before trusting it [S27].

## Decision points

- Free edition and a needed noise-reduction pass: refuse the promise,
  or ask for Studio; never fake it with a heavy blur.
- Qualifier flickers after tracking: widen softness, narrow only the
  hue range, then retake the shot; never keyframe by hand to hide it.
- A look that needs a curve or hue rotation: it does not fit a CDL;
  record it as an extra move and a LUT, with the space named.

## Quality gate

Edition named; nodes named and ordered; the look is one switchable
node; spaces consistent across probe, input and output; hand-off files
rebuild the grade.

## Output

A node-tree spec in the build sheet (node names, order, what each
holds, numbers per shot), a `look` entry, the files list.

## Failure modes

- Two conversions: a colour-managed input plus a LUT that also
  converts. Catch: ramp through the tree, one change only.
- A look node buried between correction nodes. Catch: turn it off;
  the strict table must still hold.
- Promising a Studio feature on the free edition.

## Effort

45 to 90 minutes to spec a three-shot tree [judgment].

## Worked example (fixture)

Rimal Roastery, three generated shots plus one client HLG phone clip,
free edition, SDR only. Tree per shot: `balance` (slope 1.10 on the
cup shot to hold peak at 94), `contrast` (power 0.96), `sat` (-3
points), `skin` (none: no face), `look` (CDL plus one `.cube`,
strength 0.8). The HLG clip is converted once at input. The pass
names "free edition; no noise reduction used". Render probed:
BT.709 on all three tags, range `tv`.

## Choosing

- The host passes Resolve: build the tree below. Not a spec only.
- No Resolve: write the tree as a spec and judge the numbers sent back.
  Not a claim of a node you did not press.
- A look that fits a CDL: CDL. A look needing a curve or hue rotation:
  an extra move and a LUT with the space named. Not a CDL pretending.
- Noise reduction needed on the free edition: refuse the promise or
  ask for Studio. Not a heavy blur.
- A key that flickers after tracking: widen softness, narrow only the
  hue range, then retake the shot. Not a hand-keyframed hide.
  Settings are in secondary-grading.md.

Traps: menu names read from memory; a tree with the look under the
corrections.

Reopen if: the Resolve version changes (read the installed manual).
