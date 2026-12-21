ROLE: WORKER

# W-CAP-MAP: reverse-engineer one rival group, technique by technique

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Your group is named in your kickoff message: an id such as web-a and
its rivals or subject.

## The owner's rule (LEDGER 4vy), quoted

"there is no single design of a website, for example, that Horizon X
can do and we can't ... They use whatever elements, whatever tools,
whatever 3D ... Still we can do that and even better ... there isn't
a single type of video that the biggest content creation agencies can
do and we can't ... reverse engineer what they do, how they do it,
what tools they have ... then you start building those and test them.
And then only once you're done and everything is merged and green,
that's when you actually start doing judgment."

So: capability first, judging later. "They make reels, we make reels"
closes nothing; each technique they use must exist in our code.

## Work

1. Read each rival's public pages and showcase (tools/web.mjs read,
   map, crawl; tools/render-text.mjs; tools/capture.mjs for motion;
   view-source and their public JS/CSS where served). Nothing bought,
   no sign-up, no bypass of a bot check (say "not seen").
2. List every distinct technique they show, at the level a builder
   needs: for example "fragment-shader gradient mesh reacting to the
   pointer", "scroll-scrubbed 3D camera path over a glTF scene",
   "character-consistent AI shot sequence with lip-sync", "kinetic
   type with per-letter spring". Name the likely tools (Three.js,
   GSAP ScrollTrigger, OGL, Spline, Rive, Lottie, Remotion, video
   models, voice models) and the evidence for each.
3. For each technique, find whether our code can produce it today:
   name the file (packages/studio, site-runtime, page-templates,
   scene families, asset-pipe, motion tools, fal tools). "Can" means
   a path exists that a maker can call from an order, not an idea.
   Where unsure, make the smallest real output through our code to
   prove it (a rendered frame, a page, a short clip), with fal spend
   at most USD 10 for this unit, and file it.
4. For each technique we lack: a build unit spec in the style of
   docs/plan/rival-units.md (Creates, Changes, Tests, Live proof,
   Needs, about how many hours), small enough for one worker in 2-3
   hours, with file sets that do not overlap other units in your map.

## Output (only these files)

- docs/plan/cap-map/<group>.md: the technique table (technique,
  rivals, evidence, likely tools, ours: file or MISSING, proof path)
  and the build unit specs.
- org/rival-gaps/pending/<group>.json: one new row per MISSING
  technique, shaped like the rows in org/rival-gaps/<service>.json,
  status "open", unit the new unit id. The lead merges them.
- Proof outputs under lab/cap-map/<group>/.

## Rules quoted for you

UAE only (4fq). No rival names, looks or assets in our product: learn
the technique, never copy their work. No price (4ro). British
spelling. No Anthropic API key (4us). Workers never call a visual
good (4tr). No compliance claims.

## Done when

The table covers every technique you saw on every rival in your
group; every MISSING has a unit spec; check-lines passes. No
sub-sessions; contact nobody. Merge origin/claude/magical-wright-
yhgtbn first. Branch `claude/w-cap-<group>`; push there only; no pull
request. Time limit 120 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: counts (seen,
have, missing), the unit ids, spend.
