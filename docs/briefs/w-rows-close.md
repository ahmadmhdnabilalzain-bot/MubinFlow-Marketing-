ROLE: WORKER

# W-ROWS-CLOSE: close the rows whose work is merged

Read `docs/briefs/attachments/lean-rules.md` first and follow it.

Your file is named in your kickoff message: one of
org/rival-gaps/{website,social-content,social-campaigns,logo}.json,
or org/workflow-gaps.json.

## Goal

Every open or building row in your file whose cause is now gone is
closed with proof. A row is closed only with evidence you have
checked yourself today: a test that passes, a filed live run, or a
record. Never close a row on a claim.

Causes that are now gone (check each on the integration branch):

- `owner:4me` and the *-AR rows: org/client-arabic/gated.json now
  lists the gated groups (W-ARABIC-GATE). A row closes when every
  client line it covers is in a gated group; run the journey or test
  that shows real Arabic served.
- `owner:4tr`: the making pause is lifted (org/pre-make.json paused
  false, LEDGER 4vp). A row closes only if a filed run shows the
  step now runs past the gate.
- Units merged: rv-front-walk, rv-ads-listen, rv-ads-crisis,
  rv-scene-chat, rv-seo-fixes, gu-ads-replies, gu-ads-run,
  gu-ads-wire, gu-profile-study (their docs/verification/*.txt). A
  row closes when that proof covers it.
- `owner:by-design` and `owner:human-call`: set status `exception`
  with the ruling quoted from docs/plan/rival-units.md ("owner:by-
  design", "owner:human-call"), never closed-with-proof.

Leave untouched, and list in your report, rows held by `owner:4sm`
(judging), `owner:4ro` (prices), `owner:4uo` (live accounts) and
`owner:4so`. Those wait for the owner or for judged runs.

## Done when

Your file's rows are updated with proof paths; `node tools/
workflow-gaps.mjs --check` (or the rival-gaps check in npm run check)
passes; check-lines passes. Report counts before and after, by cause.

Only your one file. Never LEDGER.md, HANDOVER.md, docs/briefs. No
sub-sessions. Merge origin/claude/magical-wright-yhgtbn first and
before you push. Branch `claude/rows-<file stem>`; push there only;
no pull request. Time limit 75 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message.
