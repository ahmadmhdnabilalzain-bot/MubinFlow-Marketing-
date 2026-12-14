# Arabic in pictures and right-to-left layout

Verified: 2026-12-11

Use when a picture, a thumbnail, a frame or a film carries or leaves room
for Arabic. Follows the [Gulf method](gulf-method.md). What the makers
say about Arabic text is kept, dated and checked, in the
[Arabic text playbook](../playbooks/arabic-text-model-test.md); this file
is the method that works whatever that table says on the day.

## Two routes, chosen before any prompt

- **Route A: leave room, composite the words.** The model makes the
  picture with clean areas; the renderer lays the words from the
  `arabic-brand-sheet`. This is the default for every piece [judgment].
- **Route B: ask the model for the words.** Allowed only for a model,
  version and setting that has passed the playbook's test, and only for
  the narrow permission that pass earns. Everything else is route A.

The pack's rule stands: the brand's lettering, prices, claims, legal
lines, religious phrases and names are never asked of a model.

## What a model does with Arabic, and why

Arabic script joins letters, changes each letter's shape by position
(start, middle, end, alone), carries dots and marks that carry meaning,
and runs right to left with numbers and Latin names running left to right
inside it [S1]. A picture model draws marks, not a string, so errors fall
where the script is hardest [judgment]:

- joins broken in the wrong place, or letters that never join forced to;
- dots moved, dropped or doubled (one dot is a different letter);
- letters mirrored or the whole word reversed;
- marks (hamza, shadda, short vowels) smeared into the stroke;
- a believable look with no meaning, which a non-reader passes;
- numbers in the wrong digit family, or reversed.

Because a non-reader cannot see these, every Arabic frame is read by the
machine Arabic check and the reader panel, letter by letter, at full zoom [S1].
A model's own claim about text is a lead, never a result (see the playbook).

## Route A: leave room well

1. **Name the clean area by place and size, not by words.** "The right
   third of the frame is plain, even and light, no objects, no lettering,
   no pattern." A clean area is both a layout and an exclusion.
2. **Put the room where an Arabic reader looks first.** The eye enters at
   the top right and moves left. For a headline-over-picture, keep the
   subject left of centre or low, and the plain area top right or right
   [judgment] [unverified]: an untested convention, tested by the
   [direction procedure](../uae.md). For an English cut, mirror it.
3. **One plain area per script.** If one picture serves both, leave a
   plain band top or bottom wide enough for either direction rather than
   a side block that favours one.
4. **Keep the area plain at crop.** Portrait, square and wide crops all
   keep the area (see `platform-specs`). The accept row checks each
   crop, not only the master.
5. **Light and contrast.** Say the plain area is lighter or darker than
   the type will be, evenly, with no gradient banding that the renderer
   would have to fight (see the colourist for the grade).
6. **No faux lettering.** End the picture prompt with "no text, no
   signs, no logos, no watermark". Where a street or a shelf is in frame,
   add "any writing is out of focus and unreadable".

## The renderer's side (so the plan is honest)

The renderer, not the model, handles shaping and direction. What the plan
must state for it:

- **Base direction.** The text block is set right to left; a Latin name
  or number inside is an isolated run, not a mixed line (see
  `arabic-editor`, mixed-direction lines).
- **Typeface.** One face with real Arabic joins and both scripts, from
  the brand sheet; no letter-spacing on Arabic, which breaks the joins;
  line height taller than Latin because of the marks above and below
  [judgment].
- **Digits.** The family the brand sheet names (Arabic-Indic or Western
  Arabic); never mixed in one block.
- **Alignment.** Right-aligned, or centred for short lines; never
  left-aligned Arabic.
- **Mirrored marks.** Brackets, quotes and arrows flip with the text;
  logos and photographs do not.
- **Line breaks.** Break between words, never inside one; one short
  phrase per line on a frame; the Arabic length is usually shorter or
  longer than the English, so the area is sized for the longer.

## Mirroring the picture itself

Mirroring a whole frame is not the same as mirroring a layout.

- **Mirror:** the order of a sequence, a progress bar, an arrow, a swipe
  direction, the side a presenter enters from, a "before to after".
- **Do not mirror:** a face (an image flip changes the person), a
  product (its label reads backwards), a logo, a clock, a map, a number,
  any text already in the photograph, a brand's fixed side of a pack.
- To serve both cuts, re-frame or re-generate the area, not the subject.
  A flipped photograph with a real product in it is a fault to catch
  (see [fault catalogue](fault-catalogue.md), product drift).

## Route B, when a model has passed

- Ask for one short phrase only, in quotation marks, spelled as the
  sheet gives it, in the register and digit family stated.
- State the place and the size of the text area and that nothing else in
  the frame is writing [S1].
- Ask for the picture and the words as a pair, then check the words alone
  on a plain background; a pass on a plain background does not carry to a
  busy one (the test names the setting).
- Edit mode: to change one word, say what to keep and name the one word;
  re-read the whole frame, because edits move other marks [S1][judgment].
- If a letter is wrong, the repair is the composite. A second attempt is
  counted against the attempt budget (see `media-generation`).

## Film with Arabic

- Films do not carry reliable on-screen text: the Seedance guide sends
  signs, subtitles and exact figures to prepared material and
  post-production [S7]. The same route: a clean picture, the words from
  the renderer, captions burned in at the edit.
- Prompt the shot "no subtitles, no on-screen text" so a model does not
  caption speech itself [S8].
- Captions are laid after the cut, timed to the audio, set right to
  left, one or two short lines (see `video-editing`, captions).
- A plan needing Arabic inside a shot (a sign the actor passes) names
  one frame or two where it can be composited, and keeps the sign out of
  the camera's focus.

## Accept rows to reuse

- Every Arabic word in the delivered file matches the sheet, letter for
  letter, at full zoom, read by the machine Arabic check and the reader panel.
- Direction: the block is right to left; Latin names and numbers sit
  inside it in order; nothing is reversed.
- No lettering anywhere in the generated picture that was not asked for
  (a street sign, a shirt, a screen, a pack).
- The clean area is plain in every crop shipped.
- No mirrored face, product, logo or number.
- The digit family is one family, the one the sheet names.

Guidance for marketers, not legal advice.

## Choosing

Pick the route before any prompt, by the brief:

- Arabic must be exact (a price, a name, a line): Route A, leave room,
  set live type. Always right; costs a layout step.
- A model has passed the line test (`playbooks/arabic-text-model-test.md`)
  on this exact line, and the line is short: Route B, with accept rows.
- A long paragraph or a legal line: Route A only.
- A mirrored layout for Arabic: mirror the picture's reading order, not
  the faces or products.
- Near alternative: generate then fix letters by hand. Right for one
  hero poster; wrong for a set.

## Decision rule

A pass on one line is not a pass on another. Re-test on the exact
line, same model, same day.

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
