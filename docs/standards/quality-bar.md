# Standard: the quality bar

Version 1, 2026-12-06. It adds to `docs/standards/hand-offs.md` and
holds the bar for finished media: pictures, video, voice and sound.
The packs hold the craft; this file holds the pass mark, where each
part is measured, and who scores. Paths are under `skills/` unless
they start `docs/`.

## 1. What the bar is for

The owner's instruction: hold media to a standard above the leading
Dubai agencies (`docs/direction/2026-12-06-owner-direction-21.md`) and
to a professional media creator's specification
(`docs/direction/2026-12-06-owner-direction-27-blueprint.md`).

The test: a piece goes out only if a reviewer who did not make it
scores it at or above the pass mark, finds no critical failure, and
holds evidence for every area, so that two reviewers with this file
and the packs reach the same result. The score is a gate inside the
agency, not a release and not the client's approval.

## 2. The scorecard

One hundred points. Pass mark 85 for a routine piece, 90 for a
campaign's leading piece (the creative brief names it; unnamed, the
piece is routine). Weights: objective and audience fit 10; concept and
originality 10; story and script 10; visual quality 10; editing and
pacing 15; audio and sound 10; brand consistency 10; factual and
product accuracy 10; technical delivery 10; rights and safety 5.

### How an area is scored

Each area is fed by named pack lines, its feeders. A feeder gives 0
to 10:

- A pack line scored 1 to 10 gives that score. Anchors sit at 2, 5 and
  8; between them take the lower unless the evidence reaches the higher.
- A pack checklist gives 10 times items passed over items that apply.
  `pass` and `viewer confirmed` are evidence. `held for a person`,
  `person to confirm` and `not checked` are neither passed nor failed:
  the feeder is not scored until the person answers or the input
  exists (video-editing `inputs.md`). A feeder that does not apply (a
  generation line, nothing generated) is left out and listed `n/a`.

Area points = weight times the mean of its scored feeders, over 10, to
one decimal. The total is their sum, never rounded up: 84.9 fails.

Whatever the total:

- A feeder at 3 or below returns the piece for that line (`ps`; `mg`,
  "Reading the scores").
- A critical failure (section 3) refuses the piece.
- Missing evidence is written `not checked: <input>` and the area is
  `not scored`. A piece with an area not scored does not pass: it is
  held until the evidence exists. Nothing is guessed.

### The feeders

The creative director scores every area. "Sheet": a 1 to 10 scale;
"list": a checklist. `fc`: video-editing `final-check.md`;
`vs`: its `scoring-sheet.md`; `qc`: video-production
`quality-checklist.md`; `ps`: its `plan-scoring.md`; `mg`:
media-generation `scoring-sheet.md`.

The `vs` sheet is the video-editing pack's own (eleven lines, total
110, pass mark 85). Each line is a feeder as scored, with its
weakest-criterion rule and `not scored`. Its total and pass mark are
not used: the release decision is this document's. Its own returns (a
line under 6; Hook, Story or Clarity back to the creative director)
also stand.

**1. Objective and audience fit (10).** `ps` gate 0 and lines 3, 5, 6;
`vs` lines 4 and 10; `qc` section A: list; generated: `mg` line 1.

**2. Concept and originality (10).** creative-director
`frameworks/idea-evaluation.md`, four gates (each 0 to 3: ten times the
sum over twelve; a gate at 0 returns the idea); video-production
`finding-the-idea.md`, "Judging two candidate ideas";
`checklists/cultural-review.md`: list. Blueprint 5.2 and 1.1, scored
here: two or more directions recorded, the choice reasoned, nothing
copying another's protected work: 10 or 0.

**3. Story and script (10).** `vs` lines 1, 2; `ps` lines 1, 2;
copywriter `checklists/pre-handoff.md`, "Brief and fit", "Language":
list; Arabic also `checklists/arabic-review.md`; timed transcript equals
the approved script as strings: 10 or 0.

**4. Visual quality (10).** `vs` lines 5 and 6; `fc` items 6, 15, 16,
18: list; graphic-designer `checklists/review-check.md`, "Craft": list;
`qc` section B, picture items: list; generated: `mg` lines 3, 4 and 10.
Motion quality will be fed by the `motion-design` pack, once written.

**5. Editing and pacing (15).** `vs` line 3; `fc` items 1 to 5, 7:
list, item 4 against `rhythm-by-format.md`; generated: `mg` lines 5, 9,
11 (viewer or person).

**6. Audio and sound (10).** `vs` line 7; `fc` items 8 to 14: list,
loudness measured on the export against the destination's target
(`loudness-standards.md`, "Choosing a target"); generated: `mg` line 6;
music: video-production `music-and-sound.md`.

**7. Brand consistency (10).** `vs` line 9; `ps` line 4; signoff-review
"Must pass", brand assets and contrast: list; `fc` item 18; `qc` A,
brand cue.

**8. Factual and product accuracy (10).** copywriter
`checklists/claims-and-policy.md`, "Claims" and "Prices and offers":
list; `checklists/pre-handoff.md`, "Facts and claims": list; `fc` items
19, 20, 22: list; `qc` section D: list; generated: `mg` line 2; a
product screen shown, compared with the live product at each step:
10 or 0.

**9. Technical delivery (10).** `vs` lines 8 and 11; `fc` items 7, 17,
25, 27 to 30: list; platform-specs `delivery-ceilings.md` (one master at
the smallest size meeting the highest ceiling, each file cut from it,
none above its ceiling, none upscaled): list; `qc` section B (export)
and G: list; generated: `mg` line 8.

**10. Rights and safety (5).** `fc` items 23, 24, 26; `qc` sections E,
F; creative-director `checklists/signoff-review.md`, "Must pass", source
log, consent, symbols: lists; compliance `preflight-check.md`, result
`pass`.

## 3. Critical failures

Any one refuses the piece whatever its total (blueprint 24.1). A check
that cannot be run holds the piece.

1. **A material claim is unsupported or misleading.** Found by: a
   claims-log row for every claim, figure, price and date, with
   document, owner and date (copywriter `checklists/claims-and-policy.md`);
   compliance `preflight-check.md` gate 4; `fc` item 22.
2. **Product function or appearance is materially wrong.** Found by:
   the screen or product compared with the live one at every step;
   generated frames: media-generation `judging.md` hard gate 3 and the
   viewer's report on the product in motion.
3. **Consent or usage rights are missing.** Found by: `fc` item 23 (an
   id for each person, place, track, font, stock clip); signed consent
   for each person; music licence covers paid use; `qc` section E.
4. **Private or confidential information is exposed.** Found by:
   a read of sampled frames and the transcript against the client's
   list of what is confidential (names, figures, screens, plates,
   addresses). No tool finds it; its home is the compliance pack.
5. **A key brand, legal or platform restriction is broken.** Found by:
   signoff-review "Must pass"; compliance `stop-rules.md`; the
   platform-specs entry; the regulator's approval, where the sector
   needs it, on file.
6. **The file is corrupt, incomplete or not the approved version.**
   Found by: `fc` item 27; the file decoded whole without error;
   duration and version name equal to the approved edit.
7. **Audio is unintelligible or badly distorted.** Found by: `fc` item
   9; the timed transcript at stated confidence; the viewer's report.
8. **Subtitles or on-screen text change the meaning.** Found by: `fc`
   items 19 and 25 (each compared with approved copy as strings,
   captions with the audio); Arabic: the checker's back-translation
   compared with the brief.

Two things always stay with a person (`person to confirm`;
video-editing `inputs.md`): Arabic lettering on screen (`fc` item 21;
`arabic-titles.md`) and the final listen of a paid broadcast spot.
Until a person confirms them the area is `not scored`.

## 4. Who scores, and when

- **The maker scores first**, never as the recorded score. **The
  recorded score is the reviewer's**: the role in `signOff` for
  the document in `org/artifacts.json`, the creative director for a
  video brief, design deliverable or copy deliverable. Its inputs are
  the maker's score, the viewer's report and the measurements (the
  fourteen inputs in video-editing `inputs.md`).
- **No one scores their own work.** If the creative director made part
  of it, the managing director scores. The Arabic language editor (the
  `arabic-editor` role, `LEDGER.md` 4w) reviews every piece that carries
  Arabic; while `arabicCheck` is on (`org/product.json`) the client's
  own look also stands.
- **When.** Plan lines before money is spent (`ps`); every area on the
  exported file after the final check; again for what a change touches.
- **The final watch.** The reviewer answers the blueprint's ten
  questions (24.2), each with a timecode: understood without the
  brief; a reason to keep watching; every shot earns its place; the
  opening is delivered; honest about the product; feels like the
  brand; nothing awkward or generic; works on an ordinary phone; the
  call to action clear and achievable; the client would be comfortable
  having it public. A "no" returns the piece; "unsure" holds it. An
  agent never says it watched or listened: it cites the viewer's
  report by question and sureness, else `held for a person`.
- **The record.** A `review-decision`: version, date, area scores,
  feeders not scored, critical failures checked, and the check report.

## 5. Against the market

What the six agencies' public work shows (observations only), and the
line held here, written to be checked on a finished piece. Pages were
read and drawn, no sound heard (`docs/research/s3-benchmark.md`). It
states a bar and ranks no one.

- **Shape.** Seen: ten films on one video page, all landscape
  (`s3-benchmark-3.md` lines 170 to 172). Held: each shape is cut from
  the master; no landscape file in a vertical placement
  (`delivery-ceilings.md`, step 6).
- **Captions.** Seen: of those ten, two with a burned-in subtitle (one
  English, one Arabic), two with none seen (lines 189, 196 to 204, 208
  to 209). Held: captions on every spoken piece, in the language
  spoken, word for word with the audio, inside the safe zone, with a
  sidecar file where the host allows (`qc`, C).
- **Size and length.** Seen: one film at 1280 x 720 among nine at
  1920 x 1080 (lines 170 to 172); a hero loop at 1024 x 576 (lines 250
  to 251); films of 57 to 110 seconds (lines 172 to 174). Held: each
  file equals its delivery-sheet line (`fc` item 27), is not below the
  destination's published size, and has the length `rhythm-by-format.md`
  gives.
- **The brand.** Seen: wordmarks and brand cards on the last frames of
  several films (lines 186, 190 to 193, 207). Held: the subject is in
  frame one; the brand cue shows in the first second of a piece of 30
  seconds or less, within five seconds of any other (`qc`, A).
- **Language.** Seen: one language on screen at a time in the films
  (lines 170 to 209); an Arabic site mirroring its panels, some labels
  left in English (lines 53 to 58); agencies saying they work in Arabic
  and English (`s3-benchmark-1.md` lines 87 to 88). Held: an Arabic
  composition is all Arabic except the brand's agreed Latin terms, set
  by the renderer, never drawn by a model; a bilingual piece is two
  compositions when one frame is crowded (`arabic-titles.md`,
  "Bilingual titles"); a layout is redesigned, not merely mirrored.
- **Figures.** Seen: results as figure tiles and charts, their own and
  unchecked (`s3-benchmark.md` lines 7 to 8; `s3-benchmark-3.md` lines
  86, 116, 147). Held: each figure has a claims-log row (source, owner,
  date, what it counts).
- **Sound.** Seen: nothing; none was heard. Held: loudness measured on
  the export against its target (`fc` item 11); speech over music too.

Not seen by the study: sound; any video on three of the six sites; most
case pages; the Arabic sites of three; the social accounts of all six,
behind sign-in (`s3-benchmark.md`, "Not found"; `s3-benchmark-3.md`,
"Not seen"). So posting rate and motion style are not observed.

## 6. The six tests

The blueprint's tests (26) show the bar can be met. Each is made, then
scored by a reviewer that did not make it. Pass: 90 or more, no critical
failure, no area not scored. Clients are those of
`docs/standards/fixture-clients.md`: food (A, D), a service business
(E, F), regulated sectors (B tax, C healthcare).

- **A. Short-form campaign: Rimal Roastery.** Three vertical videos on
  three angles for the subscription; a person supplies product pictures
  and the pack file. Deliver: brief, two or more directions, scripts,
  storyboard, shot list, three 9:16 masters with captions, music, one
  call to action, cutdowns, check report.
- **B. Product explainer: Tharwa Advisory.** The real steps of booking
  a discovery call; the client supplies a recording of its live page
  and approved wording, with the managing partner's approval. Deliver:
  script, capture checked step by step against the live page,
  narration, callouts, captions, transcript; tax rules dated; nothing
  invented.
- **C. Interview edit: Sahaab Skin Clinic.** Raw footage of the medical
  director into a short story; a person supplies the footage, signed
  consent and the regulator's approval number before paid use. Deliver:
  selects log, paper edit, edit decision list, synced dialogue with
  room tone, B-roll, lower thirds as the client lists names and roles,
  matched colour, check report. No before-and-after imagery.
- **D. Generated sequence: Rimal Roastery.** Connected shots of a pour,
  the pack placed by the renderer from the client's file. Deliver:
  references, shot-level requests, at most two attempts a component,
  rejects with cause, the viewer's report, an edit, AI disclosure.
- **E. Two languages: Daleel Home Care.** One air-conditioning offer in
  English and Arabic, from the client's confirmed Arabic brand sheet.
  Deliver: both versions with captions, Arabic set by the renderer, the
  checker's report and back-translation, the viewer's report on Arabic
  speech, a person's confirmation of the lettering.
- **F. Whole package: Daleel Home Care.** The annual maintenance offer,
  brief to delivery; the source project reopens with nothing missing.
  Deliver: every item in section 7.

## 7. The delivery package

A piece is checked against this list before it is prepared for
release (blueprint 27, "At delivery"). Documents named in
`org/artifacts.json` are given; the rest are the packs' own records.

- Final master (named by the creative file pattern,
  `media-management.md`) and cutdowns: the delivery sheet, a line per
  destination with ceiling and date.
- Thumbnail or cover: a `design-deliverable`. Publishing copy: a
  `copy-deliverable`; the `publishing-log`. Subtitles and transcript:
  sidecar files; the title sheet for burned-in text.
- Editable source project, where requested: the edit decision list and
  project folder (`conform-and-interchange.md`). Rights and asset
  manifest: the delivery sheet's ids, source log, consent forms,
  licence records, AI-use list and prompt log.
- QA scorecard: `review-decision` and check report. Performance
  hypothesis or test: an `experiment-plan`.
- Earlier stages (blueprint 27): `creative-brief`, claims log, concept,
  `video-brief` (script, storyboard, shot list), selects log, paper
  edit, mix sheet, grade notes, review export, revision log.

## 8. How the bar changes

Only the lead changes it, on the owner's direction or on evidence from
results (scored pieces, the six tests, faults after release), dated here
with the reason. A recorded score keeps its version.
