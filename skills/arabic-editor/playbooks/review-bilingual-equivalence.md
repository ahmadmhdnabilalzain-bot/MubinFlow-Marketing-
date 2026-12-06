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
5. **Test the tone.** The same intent: promise, warmth, urgency. A
   shift is allowed only where the label says transcreated, with the
   reason; otherwise it is a finding.
6. **Test the fit.** Arabic runs longer in some strings and shorter in
   others; check the limit the placement states. [S10]
7. **Rank and write**, adding for each unit the verdict same,
   shifted or different.

## Decisions

- Different on purpose: the field is labelled transcreated and the
  brief says the idea changes. Pass, with the gloss on record.
- Different by accident: finding, level by what changed.
- The English is the weak side (ambiguous or wrong): do not align
  the Arabic to it; raise it with the copywriter, who owns the English.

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

## Effort

About 20 minutes per 100 words per language pair.
