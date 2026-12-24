# Standard: the quality bar

Version 2, 2026-12-06. It adds to `docs/standards/hand-offs.md` and
holds the area checklist for finished media. The packs hold the craft;
this file holds where each part is measured and who scores. The one
scorecard, its weights and its pass mark are in
`skills/creative-director/checklists/review-bar.md` (from
`org/cd-rubric.json`); this file has none of its own.
Paths are under `skills/` unless they start `docs/`.

## 1. What the bar is for

A piece passes only if the five leading companies of the client's field
in the world would put it on their own page (`LEDGER.md` 4ab, 4ad;
owner directions 28 and 30). Everything
measured below (legibility, safe zones, loudness, file format, reading
time) is the floor under that question, never the answer to it. The
standard also sits above the leading Dubai agencies (direction 21) and
meets the creator specification (direction 27, the blueprint).

The test: a reviewer who did not make the piece scores it at or above
the pass mark of the review bar, finds no critical failure, and holds
evidence for every area, so two reviewers agree. The score is a gate,
not a release.

## 2. The area checklist

There is one scorecard: the six scores of the creative director's
review bar (hook, arc, brand, copy, proof, restraint), their weights,
the deductions and the pass mark of 90 (LEDGER 4uc). The ten areas
below are a checklist that feeds those six scores. They carry no
weights and no total of their own, and no second pass mark.

### How an area is checked

Each area is fed by named pack lines, its feeders, each 0 to 10:

- A pack line scored 1 to 10 gives that score. Anchors sit at 2, 5 and
  8; between them take the lower unless the evidence reaches the higher.
- A pack checklist gives 10 times items passed over items that apply.
  `pass` and `viewer confirmed` are evidence. `held for machine check`,
  `automated check` and `not checked` are neither passed nor failed:
  the feeder is not scored until answered (video-editing `inputs.md`).
  An item that does not apply to the kind of piece (`fc`, "Which items
  apply") is `not applicable: <reason>`: left out, not a failure.

An area's result is the mean of its scored feeders, to one decimal. The
reviewer reads it as evidence for the review-bar scores it feeds:

- hook: areas 1, 2.
- arc: areas 3, 5.
- brand: areas 2, 4, 7.
- copy: areas 3, 6 (the spoken voice).
- proof: areas 8, 10.
- restraint: areas 4, 5, 6, 9.

An area with no scored feeder is `not scored`, and so is every score it
feeds. The recorded total is the review bar's, never rounded up: 89.9
fails.

Whatever the total: a feeder at 3 or below returns the piece for that
line (`ps`; `mg`, "Reading the scores"); a critical failure (section 3)
refuses it; missing evidence is `not checked: <input>`, the area is
`not scored` and the piece is held. Nothing is guessed.

### The feeders

The creative director scores every area; craft is critical failure 1.
`fc`: video-editing `final-check.md`; `vs`: its `scoring-sheet.md`;
`qc`: video-production `quality-checklist.md`; `ps`: its
`plan-scoring.md`; `mg`: media-generation `scoring-sheet.md`; `md`:
motion-design `scoring-sheet.md` (motion pieces); `ae`: arabic-editor
`checklists/` (Arabic); `sr`: creative-director
`checklists/signoff-review.md`; `cw`: copywriter `checklists/`.

`vs` and `md` are the packs' own sheets: each line is a feeder as
scored. Their totals and pass marks are not used; the release decision
is the review bar's. Their own returns (a line under 6) also stand.

**1. Objective and audience fit.** `ps` gate 0, lines 3, 5, 6; `vs`
4, 10; `qc` A; generated: `mg` 1; motion: `md` 12.

**2. Concept and originality.** creative-director
`frameworks/idea-evaluation.md`, four gates (each 0 to 3: ten times the
sum over twelve; a gate at 0 returns the idea), `cultural-review.md`;
video-production `finding-the-idea.md`, "Judging two candidate ideas".
Blueprint 5.2: two or more directions, the choice reasoned, no copying
of protected work: 10 or 0.

**3. Story and script.** `vs` lines 1, 2; `ps` lines 1, 2; `cw`
`pre-handoff.md`, "Brief and fit", "Language"; timed transcript equals
the approved script as strings: 10 or 0; motion: `md` 12; Arabic: `ae`
`review-written-copy.md`, `-voice-script.md`, `-bilingual.md`,
`-generated-speech.md`.

**4. Visual quality.** `vs` lines 5, 6; `fc` items 6, 15, 16, 18;
graphic-designer `checklists/review-check.md`, "Craft"; `qc` B, picture
items; generated: `mg` 3, 4, 10; motion: `md` lines 2, 4, 6, 11, with
motion-design tests `vertical-composition.md`, `type-led-pieces.md`,
`product-and-hook-frame.md`, `end-cards.md`; Arabic titles: `ae`
`review-titles-and-graphics.md`.

**5. Editing and pacing.** `vs` line 3; `fc` items 1 to 5, 7, item
4 against `rhythm-by-format.md`; generated: `mg` 5, 9, 11 (viewer or
person); motion: `md` lines 3, 9, with motion-design
`holds-and-ambient-motion.md`.

**6. Audio and sound.** `vs` line 7; `fc` items 8 to 14, loudness
measured on the export against the destination's target
(`loudness-standards.md`, "Choosing a target"); generated: `mg` 6;
music: video-production `music-and-sound.md`.

**7. Brand consistency.** `vs` line 9; `ps` line 4; `sr` "Must
pass", brand assets and contrast; `fc` item 18; `qc` A, brand cue;
motion: `md` line 5.

**8. Factual and product accuracy.** `cw` `claims-and-policy.md`,
"Claims", "Prices and offers", and `pre-handoff.md`, "Facts and claims";
`fc` items 19, 20, 22, 31, 33; `qc` D; generated: `mg` 2; motion: `md`
7. A product screen, compared with the live one at each step: 10 or 0.

**9. Technical delivery.** `vs` lines 8, 11; `fc` items 7, 17, 25,
27 to 30; platform-specs `delivery-ceilings.md` (one master, files cut
from it, none above its ceiling, none upscaled), `encoding-settings.md`;
`qc` B (export), G; generated: `mg` 8; motion: `md` lines 8, 10.

**10. Rights and safety.** `fc` items 23, 24, 26, 32; `qc` E, F;
`sr` "Must pass", source log, consent, symbols; compliance
`preflight-check.md` (result `pass`), `people-consent-in-media.md`,
`licence-record.md`, `private-data-in-media.md`,
`content-types-and-disclosure.md`.

## 3. Critical failures

Any one refuses the piece whatever its total (blueprint 24.1). A check
that cannot be run holds the piece.

1. **The piece would not go on the page of the field's top five.** Found
   by: a reference sheet made before the piece is planned: three to five
   named pieces by the leading companies of the client's field and of the
   UAE market, each with what was seen in it (how the product is shown;
   light; texture; movement; people; pace; sound; lettering); after the
   render, a side-by-side of frames of the piece
   and of each reference at the same moments (first frame, product
   moment, end card). A viewer (a model reader) that did not make the
   piece answers one question per axis (product reality, light and texture,
   movement, sound, finish): "at the level of the references", "below"
   or "not judged". Any "below" refuses the piece; any "not judged"
   holds it. With no viewer there is no score for craft,
   whatever the measures say.
2. **A material claim is unsupported or misleading.** Found by: a
   claims-log row for every claim, figure, price and date, with
   document, owner and date (`cw` `claims-and-policy.md`); compliance
   `preflight-check.md` gate 4, `free-delivery-and-dated-claims.md`;
   `fc` 22, 33.
3. **Product function or appearance is materially wrong.** Found by:
   `fc` item 31; the screen compared with the live one at every step;
   generated frames: media-generation `judging.md` hard gate 3 and the
   viewer's report on the product in motion.
4. **Consent or usage rights are missing.** Found by: `fc` item 23 (an
   id per person, place, track, font, clip); compliance
   `people-consent-in-media.md`, `licence-record.md`; `qc` E.
5. **Private or confidential information is exposed.** Found by: `fc`
   item 32, a read of sampled frames and the transcript against the
   client's confidential list; compliance `private-data-in-media.md`.
6. **A key brand, legal or platform restriction is broken.** Found by:
   `sr` "Must pass"; compliance `stop-rules.md`,
   `content-types-and-disclosure.md`; platform-specs; the regulator's
   approval, where the sector needs it, on file.
7. **The file is corrupt, incomplete or not the approved version.**
   Found by: `fc` item 27; the file decoded whole without error.
8. **Audio is unintelligible or badly distorted.** Found by: `fc` item
   9; the timed transcript at stated confidence; the viewer's report.
9. **Subtitles or on-screen text change the meaning.** Found by: `fc`
   items 19, 25; Arabic: the checker's back-translation.

**The route is the agent's choice for the job** (`LEDGER.md` 4ae).
Filmed or photographed material and generating services carry every
picture and object. Code (the studio, HTML5 Canvas, SVG, Three.js, WebGL
and GLSL, HyperFrames, Blender) draws lettering only, with plain colour
fields, gradients, wipes and bars of real figures as layout, and shows a
website's 3D scene from real models (5bd, 5bb). No route is the answer to
everything and none is a sketch by nature. What is judged is the
result beside its references, whatever the route. A piece is cheap or
finished by its craft: movement that obeys weight and physics; light,
shadow and material; depth of field; motion blur; pacing and easing;
clean edges; colour and finish. A piece that lacks these is not
finished, and until a viewer has laid it beside its
references it has no score for craft. A client's own product, place or
person is shown as it is (compliance; `product-fidelity.md`).

Arabic lettering on screen (`fc` item 21) is confirmed by the machine
Arabic check and the reader panel, not a person
([automated review](automated-review.md)). A paid broadcast spot is
confirmed by the speech-to-text read-back and loudness measure. Both
are `automated check`. Until they have run the area is `not scored`.

## 4. Who scores, and when

- **The maker's sheet reports measures only** and never scores craft;
  a maker's total is never the piece's score. **The recorded score is
  the reviewer's**: the role in `signOff` for the document in
  `org/artifacts.json`, the creative director for a video brief, design
  deliverable or copy deliverable, with the viewer's report and the
  measurements (the fourteen inputs in video-editing `inputs.md`).
  Critical failure 1 is judged by a viewer that did not
  make the piece, never by the maker or the lead's eye alone.
- **No one scores their own work.** If the creative director made any
  of it, the managing director scores. The Arabic language editor
  (`arabic-editor`, `skills/arabic-editor/`) reviews every piece with
  Arabic; while `arabicCheck` is on (`org/product.json`) so does the
  client.
- **When.** Plan lines before spend (`ps`); every area on the export
  after the final check, and again after a change.
- **The final watch.** The reviewer answers the ten questions of `fc`
  "The final review" (blueprint 24.2), each with its basis; any answer
  that is not a clear yes returns the cut. An agent never says it
  watched or listened: it cites the viewer's report by question and
  sureness, else `held for machine check`. Question 10 is answered by the viewer
  and the measures.
- **The record.** The review decision's scorecard: version, date, the
  six review-bar scores, the area results behind them, feeders not
  scored, critical failures checked, check report.

## 5. Against the market

What the six agencies' public work shows (observations only), and the
line held here, to be checked on a finished piece. The study read and
drew pages and saw no sound (`docs/research/s3-benchmark.md`): it sets
no ceiling and ranks no one. The ceiling is critical failure 1.

- **Shape and size.** Seen: ten films on one video page, all landscape,
  one at 1280 x 720 among nine at 1920 x 1080, lengths 57 to 110 s
  (`s3-benchmark-3.md` lines 170 to 174); a hero loop at 1024 x 576
  (lines 250 to 251). Held: each shape is cut from the master (no
  landscape file in a vertical placement, `delivery-ceilings.md` step
  6); each file equals its delivery-sheet line (`fc` item 27), is not
  below the destination's published size, and has the length
  `rhythm-by-format.md` gives; loudness is measured on the export against
  the destination's target (`fc` item 11; no sound was heard).
- **Captions.** Seen: of those ten, two with a burned-in subtitle (one
  English, one Arabic), two with none seen (lines 189, 196 to 204, 208
  to 209). Held: captions on every spoken piece, in the language
  spoken, word for word, in the safe zone, with a sidecar file (`qc`, C).
- **The brand.** Seen: wordmarks and brand cards on the last frames of
  several films (lines 186, 190 to 193, 207). Held: the subject is in
  frame one; the brand cue shows in the first second of a piece of 30
  seconds or less, else within five (`qc`, A).
- **Language.** Seen: one language on screen at a time in the films
  (lines 170 to 209); an Arabic site mirroring its panels, some labels
  left in English (lines 53 to 58); Arabic and English named in words
  (`s3-benchmark-1.md` lines 87 to 88). Held: Arabic compositions are
  all Arabic bar the brand's agreed Latin terms, set by the renderer,
  never drawn by a model; a bilingual piece is two compositions when one
  frame is crowded (`arabic-titles.md`); layouts are redesigned.
- **Figures.** Seen: results as figure tiles and charts, unchecked
  (`s3-benchmark.md` lines 7 to 8; `s3-benchmark-3.md` lines 86, 116,
  147). Held: each figure has a claims-log row (source, owner, date).

Not seen: sound; any video on three sites; most case pages; three Arabic
sites; the social accounts of all six, behind sign-in (`s3-benchmark.md`,
"Not found"; `s3-benchmark-3.md`).

## 6. The six tests

The blueprint's tests (26) show the bar can be met. Each begins with its
reference sheet (critical failure 1), made before planning, and ends
with the side-by-side judged by a viewer that did not make
it; a test with no reference sheet is not a test. Pass: the review bar's
90 or more, no critical failure, no area not scored. Clients
(`fixture-clients.md`): food (A, D), service (E, F), regulated (B tax,
C healthcare).

- **A. Short-form campaign: Rimal Roastery.** Sheet: leading coffee
  brands. Three vertical videos for the subscription; the client supplies
  product pictures. Deliver: brief, two directions, scripts, storyboard,
  shot list, three 9:16 masters, captions, cutdowns.
- **B. Product explainer: Tharwa Advisory.** Sheet: leading advisory
  and software explainers. The steps of booking a discovery call; the
  client supplies a recording of its live page and approved wording.
  Deliver: script, capture checked step by step, narration, captions,
  transcript; tax rules dated.
- **C. Interview edit: Sahaab Skin Clinic.** Sheet: leading clinic
  brands. Raw footage of the medical director into a short story; the client
  supplies footage, signed consent and the regulator's approval
  number. Deliver: selects log, paper edit, edit list, synced dialogue
  with room tone, B-roll, lower thirds, matched colour.
- **D. Generated sequence: Rimal Roastery.** Sheet: leading coffee
  brands. Connected shots of a pour built on the client's product
  pictures. Deliver: requests, two attempts a component at most, rejects
  with cause, the viewer's report, an edit, designed sound.
- **E. Two languages: Daleel Home Care.** Sheet: leading UAE home-
  service brands. One offer in English and Arabic from the client's
  Arabic brand sheet. Deliver: both versions, captions, the Arabic
  editor's review, the viewer's report, the machine Arabic check of lettering.
- **F. Whole package: Daleel Home Care.** Same sheet. The annual offer:
  every item of section 7; source project reopens.

## 7. The delivery package

Checked before release (blueprint 27, "At delivery"). Documents in
`org/artifacts.json` are named; the video deliverable, production plan
and learning log in words; the rest are the packs' own records.

- Final master (creative file pattern, `media-management.md`) and
  cutdowns: the video deliverable's delivery sheet, a line per
  destination with ceiling and date.
- Cover: a `design-deliverable` (graphic-designer
  `frameworks/covers-thumbnails.md`). Copy: a `copy-deliverable`; the
  `publishing-log`. Subtitles, transcript: sidecar files; the title sheet.
- Editable source project: the edit decision list and project folder
  (`conform-and-interchange.md`). Rights and asset manifest: the
  delivery sheet's ids, source log, consent forms, licence records,
  AI-use list, prompt log.
- QA: the review decision's scorecard and the check report. Test or
  hypothesis: an `experiment-plan`; after release: the learning log.
- Earlier: `creative-brief`, production plan, reference sheet, claims
  log, `video-brief`, selects log, paper edit, mix sheet, grade notes,
  review export, revision log.

## 8. The first two samples, and how the bar changes

Both samples drew their subject in code, with no real picture of the
product. They proved the measuring and the Arabic lettering, nothing
about craft; neither was judged against references. Only the lead
changes this bar, on the owner's direction or on results, dated here.
