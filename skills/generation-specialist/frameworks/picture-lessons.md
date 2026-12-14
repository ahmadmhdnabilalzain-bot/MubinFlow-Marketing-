# Picture lessons from the repository studies

Verified: 2026-12-11

Use with [picture prompt anatomy](picture-prompt-anatomy.md) when a
brief asks for a set of stills, a still that will become a clip, a
word-bearing picture, a mascot loop or a one-page build brief. Ideas
only, in our words, from the owner's repositories (`LEDGER.md` 4dp).
Sources: `docs/benchmarks/repos/summary-rp3.md`, `summary-rp4.md` and
the per-repository notes beside them, read 2026-12-11. Every line
below is `[judgment]` or "to test" until we run it on our own samples.
No maker page was read for these; model facts stay "not found" here
and live in [model facts](model-facts.md).

Ledger rules win over any line here: no draft, Flash, Lite, Mini or
480p pass on client work (4db); no 4K unless the client asks in
writing (4dc). A repository's draft-then-final route is not adopted.

## 1. Campaign style lock for still sets

Use when two or more pictures must read as one campaign. Write the
lock once, then paste it unchanged at the start of every picture's
prompt. Source: buluslan note in RP3.

Ten fields:

1. Visual direction: the look in one plain sentence.
2. Palette: named colours with hex values.
3. Colour temperature: warm, neutral or cool, and how far.
4. Type system: the faces, weights and where each sits.
5. Background system: the ground, its brightness, what may appear on it.
6. Light system: direction, softness, shadow strength.
7. Layout system: grid, margins, where the empty space for words sits.
8. Icon system: line or fill, weight, corner shape, count per picture.
9. Product presentation: angle, scale, how much of the frame it takes.
10. Never-drift list: the things that must not change from picture to
    picture (a logo position, a skin tone, a pack colour).

Rules for the set:

- One picture may change only its purpose, the subject's action, its
  local framing and its short copy. Anything else is a lock change and
  goes back to the planner.
- A colour or material variant keeps the same anchor picture and
  changes the subject only.
- Say what the look is, not what it is not. Keep exclusions for the
  constraints line.
- Keep the lock in one file the whole set reads, so two prompts cannot
  disagree about it [judgment].
- For a brand with a written guide, the lock is built from the guide,
  never the other way round.

To test: whether a pasted lock holds across eight pictures on our
chosen picture model better than a one-line lock. Record the result
here with the date.

## 2. Approve the still before paying for motion

Source: Evolink and wuyoscar notes in RP3.

1. Make the still the clip will start from. Look at it at full size.
2. Check spelling of any word, shape, count of objects, framing and
   size against the shot list. Fix by one change per round.
3. Only an approved still goes into a motion call as the first frame.
4. A regenerated clip is a new paid job. It needs the same approval
   as the first: why the first failed, and the one change.
5. "Accepted is not finished". A job id means queued. The clip still
   needs a visual check (see [accept rows](accept-rows.md)) and the
   input limits of the next step (size, length, frame count) checked
   before the next paid call.

This agrees with 4db: choose by stills and shot list, render once.

## 3. A paid call is never repeated or switched on its own

Source: Evolink note in RP3. Our rule, stated for the agent:

- No automatic retry of a paid call. A timeout can hide a job that
  was accepted. Look for the first job before sending a second.
- Keep one receipt per paid job: job id, model, prompt reference,
  inputs, cost estimate and date. A second submission with the same
  receipt is refused until the first is read.
- Resume by polling the same job id, not by submitting again.
- After a failure, change neither the model nor the prompt without
  the lead's say. No silent model switch, ever: a cheaper or
  different model is a different product and a different bill.
- On repeated failure, stop and report the job id, the error text
  and what was tried. The lead decides.

The release side of this sits in
[automation and release gate](automation-and-release-gate.md).

## 4. Text contracts for pictures that carry words

Source: wuyoscar and buluslan notes in RP3. The picture model draws
words; it does not typeset. Write the words as a contract.

1. Name the artifact: "a shelf talker", "a poster", "a menu board".
2. Fix its zones: "headline top third, price bottom right".
3. Quote every string exactly, in the case it must appear in. Write
   the exact words, never a description of them.
4. Spell any odd name letter by letter in the same prompt.
5. Add "no extra words" so the model adds no invented labels.
6. Number each reference picture in an edit and list what must not
   change.
7. Check the output against the quoted strings, character by
   character, before it goes on. Arabic is checked by an Arabic
   reader: joining, direction and dots.
8. Fall-back: if the words fail after two honest rounds, generate the
   picture with the space empty and set the type outside the model in
   a design tool. This is the route for Arabic headlines, logos and
   prices that must be exact [judgment]. The words are then ours, not
   the model's, and the client approves the typeset result.

The model-side tips for each picture model sit in
[model families](model-families.md) and the maker files.

## 5. Phase-grid sheet for a mascot loop

Source: sprite-sheet-creator note in RP4 (no licence: method only,
nothing copied). A cheap stills route to a short loop for a mascot in
stickers, animated posts or a seasonal character, without a film
model. Not tested by us yet: plan it free (the sheet and a storyboard) and make
it once at delivery size on the client's own character.

1. Start from the approved character picture. Pass it as the
   reference on every call, with any earlier sheet.
2. Ask for one picture holding a fixed grid, two by two, with each
   cell named by its pose: for a walk, stride, passing, opposite
   stride, passing; for a wave, rest, rise, peak, return.
3. Write facing in the viewer's terms: "faces and steps toward the
   right edge of the picture". A model can flip a profile without it.
4. Choose the ratio per sheet type, in the plan block and not in the
   prompt (see [prompt method](prompt-method.md)).
5. Add a closing line "no text, no grid lines, no borders" if a model
   draws them. Keep one such line per model, only where that model
   fails [judgment].
6. Cut the cells and remove the ground after, with a cut-out tool
   (see [cut-out](makers-finish-cutout.md)), not by asking for a
   transparent picture.
7. Check that the four cells are the same character, same scale and
   same colour; a sheet is a layout, not proof of a smooth loop.
   Test the loop in motion before it goes to a client.

Record any model fault found (a flipped profile, added text) in
[fault causes](fault-causes-pictures.md) once we reproduce it.

## 6. The one-page brief and the numbered review

Source: dioramas note in RP4 (code MIT, assets CC BY: ideas only).
Use for a landing-page hero or any piece a coding agent will build.

The brief is one page with the same five parts every time:

1. The goal: who the page is for and what they should do.
2. The sections, in order.
3. The art direction: palette, type pair, motion mood.
4. The objects needed: images, models, copy, each with an owner.
5. One "must be true" line a reviewer can test by looking (for
   example: "the hero reads as a photograph of the real product on
   a real counter").

The review is a numbered list. Each line is answered yes or no, with
the evidence beside it (a screenshot, a measure, a quote). A "no"
sends the piece back. Review at the scroll stops that matter and at
phone size, and for Arabic pages in right-to-left as well. A line
nobody can answer yes or no to is rewritten until someone can.

To test: the list length that reviewers will actually finish. Start
with ten lines and cut those never failing after five pieces.

## What is not adopted

- Draft-then-final routes and any low-resolution pass: against 4db.
- Marketplace image thresholds from the repositories: unproven; read
  each marketplace's own image page, with a date, first.
- The "AI look" word and tell lists as rules: kept as to-test until
  they are tried on our samples (RP4 gives no proof they help).
- Any prompt text, code or gallery entry from the repositories.

## Choosing

Pick the lesson by the brief:

- A set of stills that must look like one campaign: the style lock
  (lesson 1), written once and pasted unchanged.
- A still that will become film: approve the still first (lesson 2);
  paying for motion on an unapproved still pays twice.
- A picture with words: the text contract (lesson 4), and live type
  where the model cannot hold the line.
- A mascot loop: the phase-grid sheet (lesson 5).
- A repeat of a paid call: lesson 3; never repeat or switch a paid
  call on your own.
- Near alternative: treat the list as the pack's method. It is a set
  of ideas; the method is in the prompt-method files.

## Decision rule

If a set has more than three stills, write the style lock before the
first call. If a still will move, approve it first.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
- Runway's page lists Nano Banana 3 at 4 credits for 1K, 6 for 2K, 12 for 4K
  and 35 for 8K, a credit costing $0.01; a second vendor's price for
  comparison, not the product's [S16408].
