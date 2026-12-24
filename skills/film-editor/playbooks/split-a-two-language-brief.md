# Playbook: split a brief that comes in two languages and two minds

Verified: 2026-12-14

## Trigger

Two stakeholders brief the same film differently: different length,
voice language, text language, price, product shown. Or one brief
arrives in Arabic and another in English.

## Steps

1. Read both briefs in their own language. Put them side by side in a
   table: length, voice language, text language, platforms, price on
   screen or not, what is shown. Mark each cell where they disagree.
   Done when every disagreement is a row.
2. Do not pick one stakeholder and do not merge. Two sets of conflicting
   decisions make two films, each with its own timing: V1 and V2. Name
   them by what they differ in.
3. For each version time the words on screen from the phrase table of
   its own voice. Hold = 0.3 s plus 0.25 s a word (English) or 0.3 s
   plus 0.3 s a word (Arabic), plus 12 frames for a number or a price,
   in frames. Which word count: the count of the draft in the language
   that is on screen. When each language has its own draft, the
   on-screen text takes its own draft's phrase counts, not the voice
   draft's; the voice draft sets only the phrase window (start and
   length) the hold must sit inside. Check each hold sits inside its
   voice phrase. Two languages shown together: stacked at once, the hold
   is the longer of the two plus 0.5 s (12 frames); one after the other
   inside the phrase, it is the sum of both holds plus 12 clear frames.
   Write both sums against the phrase. If either fills the phrase or
   leaves under the 20-frame clearing floor, refuse it; it is unreadable
   on a phone. Use one language on screen per version.
   Method: hold (frames) = round(24 x (0.3 + rate x words)) + 12 if a
   number; stacked = longer + 12; sequence = sum + 12; compare to the
   phrase length.
4. Digits and currency follow the brand sheet: Arabic-Indic digits and
   the Arabic currency mark in Arabic lines, Western digits and the Latin
   code in English lines. Look at each Arabic line after render for order
   (digits and currency inside right-to-left text). Never cut inside a
   phrase that has the brand name in it.
5. A price on screen carries its qualifier and its permit or reference
   number, which come from `compliance` and the client, never from the
   editor. If the number is missing, ask for it through the Director and
   hold the price version; never invent one.
6. Design the end card as two separable ends: with the price and without,
   the only difference between the versions. The decision then costs one
   swap. Count the card's frames: logo, price line and permit line must
   all fit their holds or the price version is not ready. The price end
   takes the longer sum in [reading time](../frameworks/reading-time.md).
7. A generated view of a building, a unit or a place is not the real one:
   ask `compliance` and the Creative Director whether it needs an
   impression label
   or a release, and do not show it as the unit's own.
8. Send one note to the Director with a recommendation (for example a
   price-free master and a price version ready). Send nothing to either
   stakeholder; the Director and the account manager do.
9. Every Arabic line is marked `automated check` and goes through the
   `arabic-editor` and the Arabic gate with an Opus second check (4me).

## Failure modes

- Showing the price and the thing the other stakeholder banned in one cut.
- Stacking both languages on every line.
- Inventing a permit number to complete a card.
- Letting the Arabic line be set left to right.

## Effort

An hour for the table, the holds and the note.

## Choosing

- **Two named versions (V1, V2)** fit two sets of conflicting decisions;
  picking one stakeholder or merging the briefs is rejected.
- **One language on screen per version** fits a phone; two languages
  stacked or in sequence are refused when the sum fills the phrase or
  leaves under the 20-frame clearing floor.
- **A price-free master with a price version ready** fits an open price
  decision: the end card is two separable ends, so the decision costs
  one swap.
- **Hold the price version** when the qualifier or reference number is
  missing; never invent it.
- **One note to the Director with a recommendation**; nothing goes to
  either stakeholder from the editor.
