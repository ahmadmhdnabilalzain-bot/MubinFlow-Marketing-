ROLE: WORKER

# W-CAP-UNIT: build one capability unit from a cap map (LEDGER 4vy)

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Your unit id and its map are in your kickoff message, for example
cm-ss-runs in docs/plan/cap-map/social-static.md.

## The owner's rule (4vy), quoted

"there isn't a single type of video that the biggest content creation
agencies can do and we can't ... the code builds is always first ...
then you start building those and test them. And then only once you're
done and everything is merged and green, that's when you actually
start doing judgment."

## Goal and done-when

Build the unit exactly as its "### <unit>" section in the map says:
files it creates and changes, tests, live proof. Done when:

1. Each test the section names exists, fails without your change and
   passes with it.
2. The live proof runs today through our real code (the real tool, a
   realistic UAE case) and is filed at docs/verification/<unit>.txt,
   with outputs under lab/cap-map/<group>/<unit>/. A model step that
   makes text uses its recorded stand-in (4sm). Picture, video and
   voice steps may call fal through our own planner (planFalOp and
   runFalOp), at most USD 5 for the unit; file every spend line.
3. Tests of every touched package (all files), tsc --noEmit for them,
   `node tools/check-lines.mjs` and `node tools/pool.mjs ingest-check`
   pass. A failure that also fails on the base is named, not fixed.

## Scope

- Only the files the section names, plus the one export line your new
  module needs in its package's src/index.ts (add it at the end of
  the list; the lead resolves neighbouring export lines at merge).
- Do NOT edit org/rival-gaps/*.json or org/rival-gaps/pending/*: name
  the row ids your unit closes in your report; the lead closes them.
- If the section needs a file another unit owns, or a model the
  ledger bars (4pa, 4pc), stop and report.

## Rules quoted for you

No price anywhere (4ro). UAE only (4fq). British spelling. No claim of
compliance. No rival's name, look or assets in our product: learn the
technique, never copy their work. Workers never call a visual good
(4tr): the proof is the file made and the checks passed. No Anthropic
API key (4us). Every line at most 80 characters; files under about
300 lines; functions under about 30.

## Branch, time, report

Merge origin/claude/magical-wright-yhgtbn first. Branch
`claude/w-<unit>`; push there only; no pull request; no
sub-sessions; contact nobody. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: files, tests
(before fail / after pass, counts), the proof path, spend, the row
ids closed, anything left open.
