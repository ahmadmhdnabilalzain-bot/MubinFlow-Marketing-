# Verification: colourist

What was built: the role pack `skills/colourist/` (SKILL.md, twenty
playbooks, thirteen frameworks, the `grade-pass` template, two worked
examples, two checklists, `uae.md`, `tools.md`, `sources.md`) and its
evals in `evals/colourist/` (scenarios, questions and rubrics).

## Coverage map

- Matching exposure and balance shot to shot: `playbooks/match-shots.md`,
  `frameworks/measures-and-tolerances.md`.
- Skin across the Gulf's range, white and black dress:
  `playbooks/skin-and-dress.md`, `frameworks/skin-tone-range.md`.
- A look by sector and brand: `playbooks/build-a-look.md`,
  `frameworks/looks-by-sector.md`.
- Faults of generated footage and cures:
  `playbooks/grade-generated-footage.md`,
  `frameworks/generated-footage-faults.md`.
- CDL and LUT discipline: `frameworks/cdl-and-lut-discipline.md`,
  `playbooks/version-and-hand-off.md`.
- Platform re-encoding and delivery:
  `frameworks/platform-re-encoding.md`,
  `playbooks/deliver-for-platforms.md`.
- Reading scopes: `frameworks/reading-scopes.md`.
- Proving consistency: `playbooks/prove-consistency.md`.
- Two engines: `frameworks/two-engines.md`, `tools.md`.

## Checks

Run with a local copy of `org/packs.json` that holds a row for
`colourist`; the row waits on part R of the roster brief. `validate-pack`
passes every check except the frame check on the `grade-pass`
template, which waits for the artifact in `org/artifacts.json`.
`check-lines` passes.

## What remains

Part R merged: the `colourist` row in `org/packs.json` and the
`grade-pass` artifact. Facts marked `[unverified]` need a person to
confirm against the installed engines.

## Mastery build (2026-12-10)

Unit: HDR delivery.
- Playbook `playbooks/deliver-hdr-or-not.md`: probe, platform
  lookup, the SDR-only rule, tone-mapping failures, two masters.
- Table "What each platform accepts" in
  `frameworks/hdr-and-wide-gamut.md`, with HLG phone footage and
  generated SDR shots.
- Evals: scenarios 16 to 18 and their rubric entries.

Verified on 2026-12-10: the YouTube HDR page (S4); BT.2100 (S17, in
force as BT.2100-3, 02/2025); Meta's engineering posts on HDR Reels and
Dolby Vision on Instagram (S21, S22); the Resolve vendor page (S16).
Not found: an Instagram help page on HDR upload specs (the help search
returned no HDR article), and a TikTok page on HDR (support.tiktok.com
did not load for a search). Those rows keep `[unverified]`.

To measure: Instagram and TikTok HDR behaviour on a private upload; HLG
default on current phones; a phone-clip convert in the installed engine.

Still to open: an Instagram help page on HDR upload and a TikTok page
on HDR, if either exists.

## Finishing pass (round 58, 2026-12-11)

Checked by automated readers; no person has checked this pack.

- Router: every file in the pack is linked from `SKILL.md` and no link
  is dead. No file was removed and no source line was removed.
- Coverage added to the map above: finishing in a node tree
  (`playbooks/resolve-node-finishing.md`), windows and keys
  (`playbooks/secondary-grading.md`), the shoot brief, hook and cover
  frame, variants, brand across media, the client review session,
  rework after a refusal, and the frameworks for tool fluency, masters
  and spec, and Arabic and bilingual colour.
- Matrix: `docs/standards/skill-matrix-colourist.md` is version 3. Every
  row has a "Taught in" field; rows C19 and C20 are new; the word
  "panel" is replaced by automated readers.
- Lines where the pack says a person reads, approves or checks
  something (left as written, for the lead):
  `checklists/pre-handoff.md` lines 13 and 21 (a person per shade and
  phone check); `playbooks/calibration-and-viewing.md` (a person's
  task throughout); `playbooks/deliver-hdr-or-not.md` lines 33, 42, 63
  and 81 (a person views the HDR file and uploads privately);
  `playbooks/prove-consistency.md` line 38 (signed off by anyone who
  relies on it); `playbooks/client-review-session.md` (a person runs
  the room, a client sign-off record); `evals/colourist/rubric.md`
  line 250 (a person checks on an HDR screen).
