# Verification note: film-editor

A role pack for the Film Editor, `skills/compositing/`, with its evals in
`evals/compositing/`. Brought up to date in round 58.

## What the pack holds

- `SKILL.md`: router, principles, definition of done, acting alone and
  escalation. Every file below is linked from it.
- 19 playbooks, 10 frameworks, the `composite-pass` template, two
  worked passes and one worked refusal, 2 checklists, `uae.md`,
  `tools.md`, `sources.md` (45 sources, S1 to S45, all cited).
- Evals: 14 scenarios and a rubric, and a second set of 9 scenarios
  with questions and a rubric (the `-bar` files).

## Coverage map

- Opening the job and deciding: `playbooks/open-the-job.md`,
  `playbooks/when-not-to-composite.md`, `frameworks/who-does-the-work.md`
- Mattes and cut-outs: `playbooks/cut-out-a-subject.md`,
  `frameworks/matte-quality.md`
- Relighting: `playbooks/relight-a-shot.md`,
  `frameworks/light-shadow-reflection.md`
- Real product in a scene: `playbooks/put-a-product-in-a-scene.md`,
  `frameworks/perspective-scale-and-lens.md`,
  `frameworks/grain-sharpness-and-colour-match.md`
- Clean-up and removal: `playbooks/clean-up-and-remove.md`
- Tracking and graphics: `playbooks/track-and-attach.md`,
  `playbooks/graphics-over-film.md`
- Repair, enlargement, added frames: `playbooks/repair-generated-faults.md`,
  `playbooks/enlarge-and-add-frames.md`,
  `playbooks/brief-enlarge-and-repair.md`,
  `frameworks/enlargement-and-added-frames.md`
- Files between tools: `frameworks/alpha-colour-and-bit-depth.md`,
  `playbooks/hand-off-to-nuke-and-after-effects.md`,
  `playbooks/stills-pass.md`
- Briefing and accepting desk work: `playbooks/brief-the-desk.md`,
  `playbooks/accept-returned-work.md`, `playbooks/client-in-the-room.md`
- Truth, labels, encode: `frameworks/product-truth-and-honest-edits.md`,
  `frameworks/content-credentials-handback.md`,
  `frameworks/phone-and-encode-test.md`
- The document and checks: `templates/composite-pass.md`, `examples/`,
  `checklists/`

## Checks

Run in round 58: `node tools/validate-pack.mjs skills/compositing`
passes; `node tools/check-lines.mjs` and `node --test tools/*.test.mjs`
are reported to the lead. The pack's reads were done by automated
readers; no person has checked it.

## Round 59

- Two playbooks added: `playbooks/turntable-and-3d-jobs.md` (K16) and
  `playbooks/where-a-cut-out-runs.md` (K17), with sources S42 to S45
  and four new eval questions (Q16 to Q19 in `questions-bar.md`).
- The lines that had a person look, hold or sign off now name the
  blind viewers (`viewer-frames`) or the reader panel
  (`reader-panel`); the pass says "held for machine check" and
  results read "checked by automated readers" (`LEDGER.md` 4er).
- The pack now holds 19 playbooks, 10 frameworks, S1 to S45.

## What remains

- Prices for enlargement services are not read from the providers'
  pages and are marked unverified. The RunPod figure is the dated one
  of 2026-12-10 and is read again before any quote.
- No Blender render has been made in this repository's tests; K16
  stays `partly built`.
