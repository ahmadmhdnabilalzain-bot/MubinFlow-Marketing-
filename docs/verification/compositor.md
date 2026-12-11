# Verification note: compositor

A role pack for the Compositor, `skills/compositor/`, with its evals in
`evals/compositor/`. Brought up to date in round 58.

## What the pack holds

- `SKILL.md`: router, principles, definition of done, acting alone and
  escalation. Every file below is linked from it.
- 17 playbooks, 10 frameworks, the `composite-pass` template, two
  worked passes and one worked refusal, 2 checklists, `uae.md`,
  `tools.md`, `sources.md` (41 sources, S1 to S41, all cited).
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

Run in round 58: `node tools/validate-pack.mjs skills/compositor`
passes; `node tools/check-lines.mjs` and `node --test tools/*.test.mjs`
are reported to the lead. The pack's reads were done by automated
readers; no person has checked it.

## What remains

- The matrix (`docs/standards/skill-matrix-compositor.md`) now names
  where each row is taught. Row K17 (where a cut-out runs and what it
  costs) is taught in no pack file, and K16 (3D and motion jobs) only
  in `tools.md`; the pack needs a playbook for each.
- Lines that say a person looks, held for a person or checks (left as
  written, reported to the lead): `examples/rimal-composite-pass.md`
  lines 31 and 76; `examples/daleel-composite-pass.md` lines 26, 53, 77;
  `templates/composite-pass.md` line 33;
  `playbooks/cut-out-a-subject.md` line 21;
  `playbooks/brief-enlarge-and-repair.md` lines 37, 40;
  `playbooks/accept-returned-work.md` lines 11, 29, 67;
  `playbooks/clean-up-and-remove.md` line 58.
- Prices for enlargement services are not read from the providers'
  pages and are marked unverified.
