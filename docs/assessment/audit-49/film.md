# Audit 49, group film

Round 49, 2026-12-11. Agents: film-editor, colourist, compositor,
sound-designer, generation-specialist. The matrices are in
`docs/standards/skill-matrix-<agent>.md`; this file ranks what is
missing. Nothing here says a person checked anything, and nothing
claims compliance or mastery the proofs do not show.

## What was run

- Package tests, 2026-12-11: edit 81 passed, 2 skipped (Blender and
  Resolve live); delivery-profiles 125; media-gen 635 passed, 7
  skipped (live key); media-studio 29; finish 20 passed, 1 skipped;
  viewer-av 53; viewer-frames 20; listening 18; edit-remote 12;
  scene-kit 102 passed, 6 skipped; asset-pipe 11; arabic-check 32
  passed, 20 skipped (OCR language data not installed); reader-panel
  15; stranger-test 35; proof-gpu 25.
- `node --test tools/skill-matrix.test.mjs`: 155 passed.
- Four direct runs (scripts kept out of the repository):
  - twenty pieces to feed, story, radio and TV loudness: 20 of 20
    within 1 LU, true peak under -1 dBTP (sound S04);
  - a six-shot film through `lookAt`: gaps 2, 2.5, 2, 1, 3, 2 s, 5
    of 6 in 1.5 to 3 s (editor F03);
  - thirty provider answers through the fault classifier: 30 mapped,
    0 unmapped or wrong (generation G08);
  - four audio files through the audio checker: a good Spotify file
    and a UAE radio file passed, a -7.3 LUFS file and a mono file were
    refused (sound S14).
- Not run, and why: no model call and no key (viewers, reader panel,
  live speech-to-text, any generation); no Blender or Resolve here; no
  OCR language data, so the Arabic read-back skips.

## Counts, before and after

| Agent | Before (B / P / N) | After (B / P / N) | Rows |
|---|---|---|---|
| film-editor | 3 / 8 / 1 | 3 / 15 / 1 | 12 to 19 |
| colourist | 2 / 9 / 1 | 2 / 15 / 1 | 12 to 18 |
| compositor | 1 / 8 / 3 | 2 / 12 / 5 | 12 to 19 |
| sound-designer | 3 / 8 / 1 | 6 / 10 / 3 | 12 to 19 |
| generation-specialist | 3 / 9 / 1 | 6 / 12 / 1 | 13 to 19 |

B built, P partly built, N not built. The old twelve (thirteen) rows
kept their marks: no re-run moved one up, and none was found false.
The wording of 28 gaps was corrected where the code is not what the
gap said. Every new row has the seven fields. Built rose only
through new rows whose proof is a test or a run read today (compositor
K17, sound S13, S14, S18, generation G14, G18, G19). No agent is built: each has
rows at partly or not built, and the owner has not seen a proof.

## The film editor

Today, end to end: it looks at footage (shot changes, measures, a
contact sheet), tries one change with before and after, sets a cut to
a voice receipt and a beat grid, writes captions with a timing check,
ramps, holds and reverses, refuses a render with no lock receipt,
delivers a file to a platform profile and a loudness target, and
writes OTIO, FCPXML and EDL that read back whole. Its finishing engine
is FFmpeg, a draft tier.

Missing, ranked by how far each stops a real client:

1. **No joined, blocking final audit (F18).** The viewer questions,
   caption check, loudness and profile check each pass alone on
   stand-ins; nothing runs them as one gate and stops a film.
   `packages/viewer-av`, `packages/edit/src/render-gate.ts`. M. Live
   viewer calls need the key.
2. **Finishing is draft tier (F19, F11).** No render has run on a
   rented GPU or in Resolve; the Resolve bridge replays a recording.
   `packages/edit-remote`, `packages/edit/engines/resolve`. L.
3. **Arabic words on a finished frame are not read back (F13, F07).**
   `arabic-check` reads text it renders; no step reads a film frame,
   and OCR data is missing in this environment.
   `packages/arabic-check/src/readback.ts` into `packages/edit`. M.
4. **Safe zones are not measured on the picture (F14).** The profile
   checker lists `safeZone` as not measured.
   `packages/delivery-profiles/src/check.ts`. M.
5. **Change after lock is on paper (F08).** No version number, reason
   or cost is written by code. `packages/edit/src/render-gate.ts`. S.
6. **No jump-cut or eyeline finder (F05).** Only a model question.
   `packages/viewer-frames/src/questions.ts`; a frame-difference
   measure in `packages/edit/src/look.ts`. M.
7. **Pace has no verdict (F03).** Gaps are measured; a rule that reads
   90 per cent in 1.5 to 3 s is missing. `packages/edit/src/look.ts`.
   S.
8. **Hold and reverse are tested to 0.5 s, not to the frame (F06).**
   `packages/edit/tests/more.test.ts`. S.
9. **UAE cut rules are knowledge only (F17).** Calendar exists in
   `packages/engine/src/marketing/gulf-calendar-moving.ts`; no code
   reads a cut for the cues. M.
10. **No cutdown check for kept beats (F15); no cinema profile (F16).**
    `packages/delivery-profiles`. M.
11. **No blind take choice, no seeded-fault set (F01, F09).** Needs
    the key and a set of faulty clips. M.

Knowledge is in place: 23 playbooks, 15 frameworks and the UAE note.
The gaps are mostly code and a connection, not knowledge.

## The colourist

Today, end to end: it measures a shot (luma percentiles, clipped and
crushed shares, channel balance, saturation, skin share, sharpness,
grain), matches one shot to another within 6 of 255, writes a grade as
ASC CDL and a 17-point cube, applies a look at a strength, cuts grain
and steadies with a measured proof (`packages/finish`), and produces a
before and after sheet. All on a draft engine; no calibrated display.

Missing, ranked:

1. **Finishing engine is draft tier (C05).** No Resolve here, no patch
   comparison between engines. `packages/edit/src/blender-ocio.ts`,
   `packages/edit/engines/resolve`. L.
2. **No delta E on film frames (C10, C11, C15).** The check exists for
   stills encodes (`packages/finish/src/picture-check.ts`, CIE76); it
   is not applied to film patches, a re-encode or a product
   photograph. S to M, reuse of an existing function.
3. **No scope image or rule that cites a reading (C06).**
   `packages/finish/src/grade-measure.ts`. M.
4. **No cube reader (C03).** `writeCube` exists; reload cannot be
   proved. `packages/edit/src/lut.ts`. S.
5. **No skin-tone or dress test set (C02).** A set of ten shots with
   skin and white or black dress is missing; the measure exists.
   `packages/edit/src/look.ts`. M.
6. **Banding and flicker are not measured (C07).**
   `packages/finish/src/grade-measure.ts`. M.
7. **No store of a client's looks, no version (C16, C17).** New piece
   cannot be checked against the last. `packages/finish/src/grade-look.ts`.
   M.
8. **No legal-range limit (C13) and no check of words after the grade
   (C14).** The shares are measured, not held to a bound.
   `packages/edit/src/stats.ts`, `packages/edit/src/layers-check.ts`. S.
9. **HDR never made (C09); no display or probe (C08).** C08 cannot be
   built by an agent without the owner's device; a model cannot see a
   screen. L.
10. **No joined blocking gate (C18).** The spread across shots is not
    ruled. `packages/edit/src/review.ts`. S.

Finish bound note: the finish denoise proof passes at a 25 per cent
fall in noise; the matrix line says 30 (the edit test asserts 30).

## The compositor

Today, end to end: it tracks a picture onto a plate and keeps the
shot's sound (built), cuts out a still on the CPU or a film on a
rented GPU with the price and the host's yes before a film leaves
(built), steadies and denoises with a proof, matches colour, builds
scripted 3D and Blender scenes (jobs tested, nothing rendered here),
checks the words of a timeline against the frame, and records what was
made. It refuses removal, relight, enlargement and new frames.

Missing, ranked:

1. **Four common jobs are refused (K07 removal, K03 placement and
   relight, K09 enlargement and frame fill, K18 keying and roto).** A
   client brief with a passer-by or a low-resolution still stops
   here. `packages/edit/src/refuse-route.ts`, `packages/media-gen/src/
   matte.ts`. L each; enlargement is the quickest (a GPU route like
   the matte one, M).
2. **The product is not compared with its photograph (K15, K11).**
   `packages/finish/src/picture-check.ts` into a composite check;
   `packages/media-gen/src/provenance.ts` has no signing. M.
3. **No measure of matte quality (K02).** Fringes, holes and chatter
   are not counted. `packages/media-gen/src/matte.ts`. M.
4. **No Blender render made (K16, K04).** Job tests pass without it.
   `packages/edit/src/blender-tpl-*.ts`, `engines/blender-image`. M.
5. **Arabic lockups and safe zones not read on a composited frame
   (K13, K14).** `packages/arabic-check`, `packages/edit/src/
   layers-check.ts`. M.
6. **Alpha mode is not checked (K10).** Layers are straight alpha by
   construction; no check, no EXR or 16-bit path.
   `packages/edit/src/layers-studio.ts`. M.
7. **No joined blocking gate (K19).** S to M.
8. **Decision of composite or not has no trial (K01).** Needs a set
   of ten shots with a reference decision. S.
9. **No desk-tool round trip (K12).** Nuke and After Effects are a
   person's tools. L, owner's decision.

## The sound designer

Today, end to end: it times a script as spoken, gates a voice take
good, soft or bad by drift and refuses a speed change, builds a
pronunciation dictionary, plans effects to picture and a beat grid
(refusing a name outside the kit or a time outside the film), mixes
with a planned duck, sets loudness to a platform target (20 of 20 in
the run), and checks radio and streaming files against a profile.
Voice, music and dub calls are priced and need a ticket.

Missing, ranked:

1. **No consent code for a voice or a likeness (S12).** A clone with
   no consent is not refused; the check does not exist.
   `packages/media-gen/src/eleven-voice.ts`. M. A legal stopper.
2. **Music rights are not enforced before a render (S07).** Nothing
   reads a licence record. `packages/media-gen/src/eleven-music.ts`
   into the edit render gate. M.
3. **No joined blocking audio gate (S17).** Read-back, loudness,
   profile and the reader panel pass apart on recorded answers; live
   reads need the key. `packages/media-gen/src/stt-compare.ts`,
   `packages/reader-panel`. M.
4. **No repair and no noise floor (S10).** `packages/media-studio/src/
   analyse-audio.ts` measures loudness, mono sum, clipping and
   silence only. M.
5. **No stem exporter or stem check (S11).** M.
6. **Mix depth not read back (S05).** The duck is a plan value; the
   render is not read for the 12 to 18 dB line, and masking has no
   rule. `packages/edit/src/soundplan.ts`. S to M.
7. **Dubbing never heard or fitted by measure (S09).** The helper
   builds the call; the fit of each line to its shot is not read.
   `packages/media-gen/src/eleven-dub.ts`. M.
8. **No cinema profile or multichannel (S19); no sound identity store
   (S16).** `packages/delivery-profiles`. L and M.
9. **UAE radio row is EBU R 128, not a broadcaster page (S14).** The
   row says "confirm with the platform"; a client sheet is needed.
   `packages/delivery-profiles/src/broadcast-data.ts`. S, once a sheet
   is supplied.
10. **No test of Gulf speech by read-back (S02, S01).** Needs the key.

## The generation specialist

Today, end to end: it routes a job to a model by rule, builds a prompt
in the model's dialect and lints it against limits and film faults,
prices before spending, refuses a paid call with no ticket, a 4K size
without the written ask, a cheap row or an unlocked asset, classifies
a provider answer and stops after three paid attempts, plans speech
inside a clip limit, plans a script into waves, and deletes a
provider's copy only after a verified one. No paid generation has been
run.

Missing, ranked:

1. **No live run on the real route (G13, and every first-attempt
   claim, G03).** The first-shot rate of nine in ten is a number in the
   pack, not a measure. `packages/media-gen/tests/higgsfield-live.test.ts`.
   A connection (the key, 4eg); the code is written.
2. **No consent line is checked before a person is shown (G09).**
   `packages/media-gen/src/first-shot.ts`. M.
3. **A product or place lock needs a named person (G05).** The rule in
   `lock-stress.ts` conflicts with 4er; it needs a machine check
   (likeness and label against the photograph). M.
4. **No comparison of a result with the product photograph (G06).**
   Same function as compositor K15. M.
5. **Mouth sync is not measured on a real clip (G10).** The viewer
   rating exists; it needs the key. `packages/media-gen/src/
   lipsync-check.ts`. S once keyed.
6. **No blind judged bench (G01, G15).** Sheets are made; nothing
   ranks them. `packages/media-gen/src/hf-bench.ts`. S once keyed.
7. **No forty-piece batch counted (G11).** `storyboard-batch.ts`
   plans; the 8-of-40 line is not run. M with a key.
8. **Arabic poster read-back not run (G16).** `packages/arabic-check`.
   S.
9. **No reviewer has used a plan alone (G12).** A model reviewer is
   the stand-in. S.
10. **Delivered files are not checked for the record (G17).**
    `packages/media-gen/src/provenance.ts`. S.

## The ten gaps that most stop a real client (group film)

1. Finishing is the draft engine only: no Resolve or Blender render
   made, no GPU final (colourist C05, editor F19, compositor K16). L.
2. Nothing is generated or judged live: no key for the model viewers,
   the reader panel, speech read-back or a generation (G13, G03).
   Connection under 4eg.
3. No consent check for a voice or a person's likeness (S12, G09).
   M, and a legal stopper.
4. Removal, placement and relight, enlargement and keying are refused
   (K07, K03, K09, K18). L.
5. The product is never compared with its photograph (K15, C11, G06).
   M; the delta E function exists for stills.
6. No joined, blocking final check per agent (F18, C18, K19, S17).
   M; every part exists.
7. Arabic words on a finished frame are not read back; OCR data is
   missing here (F13, K13, G16). M.
8. Safe zones are not measured on the picture (F14, K14). M.
9. Music rights and stems: no record check before render, no stem
   export (S07, S11). M.
10. Change after approval is on paper: no version, reason or cost
    record for a cut, a grade or a voice (F08, C17). S to M.

## Notes for the lead

- The matrices' panel language (two editors, a reader, a viewing
  panel) is replaced in each matrix's tool list with the model reader
  under 4er; the per-row pass lines that name a panel are left as
  written because a model viewer cannot yet be run. The lead may want
  those lines reworded when the key arrives.
- `lock-stress.ts` asks a named person to pass a product; this
  conflicts with 4er and is ranked above.
- No file outside the five matrices and this audit was changed.
