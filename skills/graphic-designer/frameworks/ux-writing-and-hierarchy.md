# UX writing and content hierarchy with the copywriter

Verified: 2026-12-10

## When to use

Use when words are part of a layout: buttons, labels, errors, empty
states, form hints, headlines in a hero, navigation, cards, banners.
The copywriter owns the words and the tone; you own where they sit,
their size and the room they need. Arabic review belongs to the
Arabic editor. Brand voice rules live in the brand guidelines. This file
says how designer and writer work the same layout.

## Sequence of work

1. Content first. Before drawing, agree the content inventory with the
   copywriter: each text part, its job, its limit in characters in each
   language. Done when each part has a limit that the layout can hold.
2. Content hierarchy: rank the words 1, 2, 3 (headline, support, action
   first). The layout shows that rank by size, weight and place
   (`hierarchy.md`); the copy must fit the rank (a headline over
   about 8 words in Latin or 7 in Arabic at 360 breaks in three
   lines [judgment]).
3. Real copy in the wireframe, both languages. Placeholders hide
   overflow and tone fights.
4. Arabic is written, not translated: ask the copywriter for an
   Arabic line with its own length; Arabic text often runs 15 to 25 per
   cent longer or shorter than English by phrase [judgment]; design
   to the longer.
5. Review together: read the screen aloud; every label and message in
   one pass; fix what the reader stumbles on.
6. Freeze: the final strings go in a table (key, English, Arabic,
   limit, where used) that the developer imports (`dev-handoff.md`).

## Microcopy rules [judgment unless tagged]

- Buttons: a verb and the result ("Book my visit", "Download the
  guide"); 1 to 4 words; the same word for the same action across the
  flow.
- Labels sit above the field and stay when the person types; a
  placeholder is an example, never the label (`usability-check.md`,
  heuristic 6).
- Errors: say what happened and what to do, near the field, without
  blame ("Enter a UAE mobile number, for example 050 123 4567"). Colour
  never carries the message alone [S1].
- Empty and success states: say the next step ("We have your booking.
  A coordinator will message you on WhatsApp").
- Links say where they go; never "Click here".
- Numbers: Western or Arabic-Indic digits follow the client's rule
  (`arabic-type.md`); currency "AED" before or after by language
  convention the Arabic editor confirms; dates written in words where
  the format could confuse.
- Do not shout: no all caps in Latin for more than a label (all caps
  slows reading); Arabic has no capitals and never gets letter
  spacing.
- Honest urgency only: a countdown or "only 2 left" must be real
  (`compliance` consumer protection).

## Layout rules for text

- Measure: 60 to 75 characters a line on screens in Latin; about 60 in
  Arabic at body size [judgment].
- Arabic strings are written by the copywriter, never machine- or
  word-for-word translated by you; you design the width for the longer
  of the two.
- Room: leave 30 per cent spare width in a button or tag for Arabic
  and for longer strings (German-style growth rules are not enough
  for Arabic, which changes height more than width [judgment]).
- Truncation: truncate only decorative or repeated text, never a price,
  a warning or a name; show the full text on demand.
- Hierarchy in a card: one title, one line of support, one action; a
  card with two actions needs a stated primary.
- Alt text and captions are part of the writing (`accessibility.md`).

## Working with the copywriter

- Give them the frame (size, limit, language) and the job of the part,
  not a request to "fill the space".
- Ask for two versions of a headline when it fails to fit; do not cut
  words yourself; if you must trim, send the trimmed line back to them.
- When copy and layout clash, the brief decides which gives way; send
  the clash to the Creative Director with both options drawn.
- Claims in copy go to `compliance` before they are drawn large.

## Tools and how the agent gets the same result

- The strings table is the agent's tool; Figma text styles and
  variables hold the types [S101]; the client or its developer builds
  the file.
- Counting: the agent counts characters and checks width by method
  (`text-in-images.md`) rather than seeing the render.

## Worked example (Rimal Roastery subscription card)

Hierarchy: 1 "Fresh beans every two weeks" (headline, 7 words in
English, 5 in Arabic), 2 "Pick your roast. Skip any time." (support),
3 "Start my subscription" (button, 3 words). Limits: headline 32
characters, support 40, button 22. Arabic strings by the copywriter:
"قهوة طازجة كل أسبوعين", "اختر التحميص. وأوقف متى شئت." and "ابدأ اشتراكي".
Button width designed for the longer of the two with 30 per cent
spare. Strings table delivered with the spec.

## Failure modes

- Dummy text until the last day.
- Arabic strings pasted in a button sized for English.
- A "Submit" button and an error "Invalid input".
- Cutting copy to fit and changing its meaning or the claim.
- A placeholder used as a label; it disappears.

## If results are bad, check first

Read the screen without the images: do the words alone tell a person
what to do next? If not, the hierarchy is wrong before the design is.

## Choosing

- Button copy: the result in the visitor's words. Not "Submit".
- Error message: say what happened and how to fix it. Not a code.
- Content inventory with limits in both languages first. Not copy
  pasted after layout.
- A bilingual form: labels fit the longer language. Not the English
  length.
- Near alternative: placeholder text as the label; it costs
  accessibility and disappears on input.

## Traps

- A headline that only fits at the English character count.
- A hint that repeats the label.
- A destructive button styled like the primary action.
