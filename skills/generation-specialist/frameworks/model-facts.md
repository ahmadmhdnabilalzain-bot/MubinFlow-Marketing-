# Model facts: the dated table

Verified: 2026-12-20

The only models this pack plans with (`LEDGER.md` 4zm, 4pa): three
for pictures (the facts below are Nano Banana 3's; take Flux 3.1 and
Muse Image 2 fields from the model list in code), two for film. A plan names a
field that exists in the row below. Source: the model list in code,
`org/gen-models.json` and `packages/media-gen` [S31]. Prices are not here: the
code holds costs and returns an estimate per exact request.

## Pictures: Nano Banana 3, through fal [S31][S3]

- One route: fal (`LEDGER.md` 4qi). Eight functions: generate,
  edit, upsample, layers, segment, dense perception, SVG layering and
  video to image.
- Sizes 1K to 8K; png, jpg, webp, svg; transparent background; up to 14
  references with an optional hard mask (white edits, black keeps); ratios
  from 4:1 to 1:8 ([facts](makers-picture-nano-banana.md)).

## Film: Muse Video 2.0 and Happy Wan (held now) [S31]

- Muse Video 2.0: text to video, references, native sound, edit and
  extend; 4 to 30 s; 720p only; no start or end frame field (a picture can be
  named in the prompt as the opening keyframe); up to 20 pictures, 5 videos and
  5 audio files as references. The cheaper per second, so the starting point
  for live action, UGC and cinematic work; move a shot to Happy Wan when a kept
  result or the need says so.
- Happy Wan: text and image to video, first and last frame, references,
  native sound, edit, extend and 1080p; 2 to 45 s; up to 50 pictures, 10
  videos and 10 audio files as references. Chosen when a shot needs a
  start or end frame, 1080p, or a clip over 30 s.
- Film is held for now (`LEDGER.md` 4so); the plan still names the model
  so it is ready when the hold lifts.

## How to re-read it (monthly)

1. Read the model list in code for each model a plan used. Done when
   every used model has a date.
2. Compare the modes, the duration range, the resolutions and the
   reference caps. A change in any is a new contract: re-test the prompt
   on one asset before the next plan uses it.
3. Write the date and what changed under "Change log".

## Change log

- 2026-12-20: table cut to the three models the owner allows.

## Choosing

- A field a plan will name: this table, if the row's date is within a
  month; otherwise re-read the model list first.
- Which model for a job: [choose the model](../playbooks/choose-the-model.md).
- A price: never this table; the code estimate decides.
- Near alternative: remember a field. Wrong; fields change by model
  update and a plan that names a removed field fails at submit.

## Traps

- Updating the date for rows you did not re-read.
- Planning a start frame on Muse Video 2.0, which has none.
- Planning a four-reference shot on a model that caps below it.

## Decision rule

No plan is signed on a row older than a month. If a field the plan needs
is not in the row, the plan changes, or the lead is asked.
