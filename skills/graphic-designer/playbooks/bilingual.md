# Playbook: bilingual Arabic and English layouts

Verified: 2026-12-14

## Trigger

Any asset where Arabic appears, alone or beside English.

## Inputs

`copy-deliverable` with Arabic and English written by the Copywriter (not
machine translated in the design file), `brand-guidelines`, `creative-brief`,
`platform-specs`.

## Principle

Arabic is its own layout. Mirroring a Latin layout is the failure to
avoid. Start both layouts from the same grid and tokens, then design
each for the reading direction and text length.

## Steps

1. Decide the mode: (a) separate Arabic and English assets (default for
   ads and posts); (b) one bilingual asset with stacked lines;
   (c) side by side (rare: print flyers, signage). Done when the mode is
   written in the deliverable.
2. Get final copy in both languages. Note the length ratio; Arabic
   usually takes a similar or slightly smaller width at a larger size
   [judgment]; set real text, not placeholders.
3. Choose the Arabic face to match the Latin face (Arabic
   typography framework) and set the size and line height rules.
4. Build the Arabic layout: text right-aligned, hierarchy starts at the
   right; the visual weight moves to the right side; faces and
   gestures in images look toward the content or the action in the
   reading direction.
5. What mirrors: layout order, text alignment, directional icons
   (arrows, back and forward), progress bars, list bullets, carousel
   dots order, and anything that shows time, such as a timeline or a
   time axis [S23]. What does not: numbers and phone numbers, the
   values of a chart, maps, clocks, media controls, logos, photos, and
   non-directional icons [S23] [S24]. Charts: see the data-charts file.
6. Numbers: Western digits by default in UAE work [unverified]; keep digit
   order intact [S24]. A price or phone number beside a sign, currency
   or Latin name gets its own isolate and a `tel:` link: see Numerals
   in the Arabic typography framework (bidi classes) [S118]. The note
   names the weak number classes of each digit set in use: European
   (0 to 9) and Eastern Arabic-Indic (۰ to ۹) digits are class EN;
   Arabic-Indic digits (٠ to ٩) are class AN; both are weak. It says
   which set the asset uses and why, and sets each price or phone
   number as one isolate. Done when the note lists set, class, reason
   and each isolate. Example: `../examples/arabic-price-poster.md`.
7. Mixed runs: Latin brand names inside Arabic lines get the isolate
   treatment (Arabic typography framework) [S21] [S22].
8. Bilingual stacked mode: Arabic first when the audience is
   Arabic-first, otherwise English first; same width block, aligned to
   each language's edge; the gap between languages at least 1.5 times
   line height [judgment].
9. Spec how the Arabic is built (live text or outlines, face, size
   ratio, export route, digit set, what mirrors) in the deliverable:
   `../frameworks/print-review.md`. Meta sizes: platform-specs ads;
   UAE formats: uae-market.
10. Check each language: Arabic by OCR read-back, the shaping check and
   the three-reader panel (`packages/arabic-check`,
   `packages/reader-panel`); Latin by the checklist.
11. Export separate files with `ar` and `en` tags, or `bi` for stacked.

## Decision points

- One asset with both languages vs two assets: two assets for paid
  social (language targeting and cleaner reading); one for print.
- Logo: use the Arabic lockup on Arabic assets if the brand has one;
  do not mix a Latin wordmark into an Arabic line unless the brand does.
- Dialect: the Copywriter decides; if the copy is in a local Arabic dialect,
  letterforms stay standard; no phonetic spellings invented by design.

## Quality gate

Arabic reads right to left with correct joins and order; numbers
correct; punctuation on the correct side; contrast met in both; both
files named; alt text in both.

## Output

`design-deliverable` with both language sets.

## Failure modes

- Arabic copy overflowing English-sized boxes; or English much longer
  than Arabic leaving empty space.
- Punctuation (full stops, brackets, question marks) on the wrong side
  in exports.
- Letter-spaced Arabic.
- English-first imagery logic: a product held in the right hand when the
  reading flow expects the eye to start from the right.

## Effort

Add 30 to 50% to a single-language job [judgment].

## Choosing

- A layout used by Arabic readers first: an Arabic-first composition
  with English beside it. Not a mirrored English layout.
- Equal-weight audiences: two sibling files, or one stacked layout with
  equal rank. Not interleaved lines.
- Numbers and prices: the numeral rule in the Arabic type framework.
- A social set: separate sets per language or one stacked set,
  reported by segment when tested.
- Check by the automated chain before release, not the designer's own
  reading alone. An automated read-back is not a listen: write dialect
  tone and anything not seen or heard as "not checked".

## Traps

- Arabic copy machine-translated inside the design file.
- English-length fields that break on Arabic.
- Icons and arrows that should not flip, flipped.
