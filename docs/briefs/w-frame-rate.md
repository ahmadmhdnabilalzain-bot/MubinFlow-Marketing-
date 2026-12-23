ROLE: WORKER

# W-FRAME-RATE: animation at 30 to 60, cinematic films at 24

Read `docs/briefs/attachments/lean-rules.md` first and follow it. Do the
work yourself, start no sub-sessions, skip any plugin set-up prompt.
Never read `HANDOVER.md` or `LEDGER.md`.

## Goal (rule 5ai)

The owner: "all animation in general must be 30 fps at least with max at
60 fps"; "films follow current instagram limits"; "cinematic movies are
at 24". So three classes, and every maker names the one it is in:

- **animation**: logo and graphic motion, website clips and loops,
  real-time scenes, scroll and interface motion, the app: 30 to 60 NEW
  frames a second;
- **cinematic film** (filmed or generated scenes told as a film, a
  trailer, a brand film): 24, exactly and constant, graphics laid over
  it included;
- **any other film** (a reel, an ad, a talking piece): 30 by default,
  inside Instagram's range.

Every film keeps inside Instagram's limits as Meta publishes them, read
on 23 December 2026 on Meta's page "IG User Media" (reel: 23 to 60
frames a second, at most 1920 wide, 9:16 advised, H.264 or HEVC, 25 Mbps,
AAC 128 kbps, 3 seconds to 15 minutes, 300 MB; story: 60 seconds, 100
MB). `packages/delivery-profiles/src/data-instagram.ts` says at least 30
today, from a help page for the app: we publish by the interface, so its
range counts; mend the figure and its source. For ads Meta's ads guide
asks 9:16 at 1440 x 2560, a fixed rate, at most 4 GB. The limits carry
the date they were read; a delivery warns the team when that is over 30
days old.

## Build

1. One home for the two numbers and one measure, used everywhere; no
   other file states its own limit. The measure counts frames that
   really differ over moving parts (a 24 clip padded to 30 by repeats
   must fail), and reads variable rates. A shot that is meant to stand
   still is not a fault: judge only spans where something moves.
2. Find every maker, template, default, schema, exporter, bake, player,
   preview and loop under `tools`, `packages`, `engines` and `apps`
   that can give a rate outside its class, and bring it in. Default 30
   for graphic motion and plain films, 60 for interface motion and
   real-time scenes where the device holds it. Loops stay within their
   file size by
   length, size or quality, never by rate.
3. Clips from a generator at another rate than the piece needs (many
   give 24, which suits a cinematic film as it is): ask it for the right
   rate where it can; else make true in-between frames (a motion
   model on our graphics worker, or the best the toolbox has), look at
   the result for torn hands, faces, letters and fast edges, and refuse
   a take that shows them. Never repeat or blend frames, never speed a
   clip up to hide it. Sound stays in step to within one frame.
4. Real-time scenes and page motion: measured on a desktop and a phone
   profile while scrolling and moving. Under 30 the scene steps down
   (pixels, shadows, particles, models) until it holds; nothing renders
   over 60 on faster screens. A visitor who asks for less motion still
   gets the still version.
5. The delivery gate of every service refuses a file or page outside its
   class, naming the span, and a film outside Instagram's limits. Planted
   faults: animation at 24, 24 padded to 30, 120, a scene that drops to
   20, a cinematic film at 30, a reel of 301 MB.
6. The pool: correct at the source every pack line, card, playbook,
   recipe, figure table and exam item that teaches a delivery rate
   against the three classes (graphic motion at 24, a film at 25, 12 or
   "on twos", loops at 15; 24 for a cinematic film is right), recompute
   the numbers that hang on it (frames, beats, cost, time), and
   regenerate. A rate a
   camera records at for slow motion is not a delivery rate and stays.
   A test fails when such a line comes back.

Reading a client's own footage at any rate stays allowed; what we
deliver from it follows the rule.

## Rules and checks

No visual is designed here and nothing for social media is made: test
with plain test patterns and existing files. Prove it live once for each
kind of maker (film assembly, website clip, real-time scene, loop) and
file the measured output under `docs/verification/`. Lines at most 80
characters, files about 300, functions about 30, British spelling. The
repository is public. Never skip or loosen a test, never delete a
folder, do not edit `LEDGER.md`, `HANDOVER.md` or the ledger files in
`org/`. Run the tests of every package touched, `npm run gen:check` and
`node tools/check-lines.mjs`.

## Report

Branch `claude/w-frame-rate`, based on
`claude/dazzling-meitner-68qe52`: push there only, no pull request, at
least every 30 minutes. Do not stop to ask: decide and say so. Your last
message is the report: what was outside its class and is mended, what
each kind of maker measured, and what cannot reach it yet and why.
