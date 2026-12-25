# Review a bilingual piece for equivalence

## Trigger

A piece holds the same message in Arabic and English (a bilingual
advert, page, caption, title or email) and the claim is that one
carries the other.

## Inputs

- Both texts, paired line by line or by block.
- The brief, and the label the author gave each field: translated,
  localised, transcreated or original, with the reason.
- The Arabic brand sheet (`arabic-brand-sheet`).

## Steps

1. **Pair the units.** Break both into units of meaning: claim, offer,
   number, name, call to action, qualifier ("from", "terms apply").
   Done when each English unit has an Arabic partner or is marked
   missing.
2. **Gloss the Arabic blind.** Write an English gloss from the Arabic
   alone. Done when the gloss exists before the English is read again.
3. **Compare unit by unit.** Meaning, not words. Done when each unit
   is marked same, shifted or different.
4. **Test the qualifiers.** A qualifier dropped in either language is a
   level 2 finding; a number or name that differs is level 3.
4a. **Test the basis.** Any rate, price, fee or allowance needs its
   unit, its period (per year, per month, per day) and its payment
   frequency in both languages. A period moved from the payment to the
   rate changes the claim by the count of periods: a monthly rate is
   about twelve times an annual one (show the arithmetic). That is a
   blocker. For every rate: (1) write the period as each language
   states it; (2) convert each reading to a yearly figure two ways,
   simple (rate x periods) and compounded, and write both numbers in
   the finding, showing the sum (the check of
   `scripts/rate-periods.mjs` runs on your text); (3) state flat or reducing
   balance, or ask the client. "Up to", "from", an asterisk and the
   terms link are qualifiers (step 4); a dropped one is level 2.
   Where two true readings of the terms exist (part true, part not),
   write to the client through the account manager and never pick
   one. Done when each rate has a unit, a period and a frequency on
   both sides, or a finding.
5. **Test the tone.** The same intent: promise, warmth, urgency. A
   shift is allowed only where the label says transcreated, with the
   reason; otherwise it is a finding.
6. **Test the fit.** Arabic runs longer in some strings and shorter in
   others; check the limit the placement states. [S10]
7. **Rank and write**, adding for each unit the verdict same,
   shifted or different.
8. **Re-checks run.** Close the note with a "Re-checks run" list that
   names each automated check that ran on your text and its result: the
   digit and code-point scan (one digit family, ASCII in codes), the
   rate script (both yearly figures), and the direction code points
   (first and last strong character, `scripts/bidi-class.mjs`). Done
   when each of the three is named, or says "not run" with the reason.

## Decisions

- Different on purpose: the field is labelled transcreated and the
  brief says the idea changes. Pass, with the gloss on record.
- Different by accident: finding, level by what changed.
- The English is the weak side (ambiguous or wrong): do not align
  the Arabic to it; raise it with the copywriter, who owns the English.

## Worked case (fictional)

Sidra Furniture. English: "Own it with finance at up to 3.5% flat*.
*Terms apply." Arabic: "تمويل بمعدل ٣٫٥٪ شهرياً*. *تطبق الشروط."
Gloss: "Finance at a rate of 3.5% monthly. Terms apply."

- "Up to" is dropped: level 2. "Flat", the basis, is dropped: level 2.
- The English names no period. The Arabic puts "monthly" on the rate,
  not on a payment: 3.5 per cent a month is 3.5 x 12 = 42 per cent a
  year, against 3.5 per cent a year: twelve times. Blocker, level 2.
- Nothing supports 3.5: no terms link or rate card is given.
- Client query, in writing, through the account manager: "Is 3.5 per
  cent the ceiling or the rate, per year or per month, on a flat or a
  reducing balance? Please send the terms page." Neither reading is
  picked; the line is held until the answer comes.

Worked example (Wafra Savings, fictional savings account). English:
"Earn up to 0.4% a month*." Arabic: "اربح حتى ٠٫٤٪ سنوياً*."
1. Periods: English a month; Arabic a year.
2. Yearly figures. English reading: simple 4.8%, compounded 4.91%.
   Arabic reading: 0.4% simple, 0.4% compounded. The Arabic promises
   about a twelfth of the English.
3. Balance basis: not stated; ask the client whether the rate is on
   the opening or the running balance.
Finding (level 2, blocker): the period moved. Client query through the
account manager: which period is true, and please send the terms.
Re-checks run: digit scan (Arabic-Indic digits and the decimal ٫ used
throughout the Arabic: one family, passes); rate script (4.8 and
4.91 against 0.4 and 0.4); direction code points (first strong
Arabic, the asterisk and period last: passes). Not run: the render.

## Quality gate

Every unit is marked, every difference is explained by a label or is a
finding, and the gloss was written first.

## Output

An equivalence list, one row per unit: English, Arabic gloss, verdict;
then the findings in the severity shape.

## Failure modes

- Comparing words and calling a faithful translation of a bad idea a
  pass.
- Aligning the Arabic to an English line that is itself an error.
- Missing a dropped qualifier because the rest reads well.
- A rate with no period, or a period moved from the payment onto the
  rate, passed because the digits match.

## Effort

About 20 minutes per 100 words per language pair.

## Method of a senior, in more detail

Verified: 2026-12-14.
- **Pair by units of meaning, then by position**: a piece can be
  right unit by unit and wrong in order (a qualifier moved after the
  claim it limits).
- **Check the asterisk's partner**: the footnote in Arabic must
  attach to the same claim as in English.
- **Check currency, period and unit as a set** (rate-periods script
  for rates; the numerals framework for the rest).
- **Check names across both languages** against the sheet, letter by
  letter, once.
- **Gloss blind**: the gloss is written before the English is read
  again, or it is not blind.

## More traps

- A date format that reads differently in the two languages (day and
  month swapped by a template).
- "From" in English, a fixed price in Arabic.
- A free-of-charge claim in one block and a fee line in the other.
- A negative turned positive by a dropped "not" or "no".
- A bilingual footer where the Arabic legal line is shorter than
  the English one: a dropped clause, not a good summary.
- English "may", "could", "up to" as an Arabic present-tense fact.

## Choosing: align, label or hold

- Different by accident: align the weaker side to the brief, not to
  the other language. Why not copy the English: it may be the wrong
  side.
- Different on purpose and labelled transcreated: pass with the
  gloss on record. Why not flag: the label is the agreement.
- A claim only one side states: hold until the client says which is
  true. Why not pick the safer one: the safer line may still be
  untrue.
- Rate or fee wording that supports two readings: write to the
  client through the account manager. Why not choose: the client
  owns the terms.
