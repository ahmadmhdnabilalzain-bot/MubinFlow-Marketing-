# Playbook: screen a mark for look-alikes, culture and AI risk

Verified: 2026-12-14

## Trigger

Routes are about to be shown or the final mark is about to be handed
over. The output is the "mark screen" sheet. It is not a search of the
register and not advice: it records what we looked at and what we saw.

## Inputs

The mark and name in both scripts, the brief's sector and audience, any
AI-tool record, the classes that fit the business.

## Steps

1. Write the name in Arabic and Latin with every plausible spelling.
2. Run the phonetic screen for each variant against each other and
   against rivals' names from the field study
   (`mark-checks.mjs similar`). Done when every pair has a verdict.
3. Choose the Nice classes (`mark-checks.mjs nice <word>`; the
   edition in force is on WIPO's page [S8302]). Done when the main,
   retail and related classes are written down.
4. Screen the public sources ([trade mark search](trade-mark-search.md))
   by name and image. Done when each hit has a likeness kind (V, P, C)
   and an action.
5. Run the seven lenses ([cultural review](cultural-review.md)) with the
   four-version sheet. Done when each lens has a verdict.
6. Write the AI record (the symbol's picture model and written idea),
   or "no generative tool used" for letters only ([AI marks](ai-marks.md)).
7. Assemble the sheet; write the closing line of the hand-over note
   as the pack already prescribes
   ([hand-over](../../frameworks/trade-mark-hand-over.md)).

## Quality gate

- Both scripts and all spellings screened; none searched alone.
- Every hit triaged; none ignored; "near" hits shown, not hidden.
- The sheet says "we did not search the UAE register" and claims no
  clearance, availability, uniqueness or registrability.
- Seven lens verdicts present; a stop is final for that route.
- The AI record is present, or the line "no generative tool used".
- The sources and the dates of every look are named.

## Worked example (invented)

Dhahab Dates, a date seller in Al Ain (invented). Variants: Dhahab,
Thahab, Zahab and the Arabic ذهب. Run here: `similar Dhahab ذهب` gave
the same skeleton `dhb`; Thahab (`thb`) and Zahab (`zhb`) were each one
letter away and so "near"; Najd was `njd`, distance 3, distinct. The
three near variants are searched as one name. Classes: `nice dates`
suggested 29 and 35; the client's agent adds 31 if raw dates are
sold [judgment]. The word "gold" is descriptive for a sweet: the lens
note says the name is weak on distinctiveness and the device should do
the work. Lens 3 found no cross or crescent; lens 4 does not apply (no
calligraphy). The mark uses brown and cream with no flag arrangement.
The AI record names the symbol's picture model and written idea.
Outcome: pass, with a note to the client's
agent on the three variants and the descriptive word.

## Choosing

- Full screen (variants, classes, public sources, seven lenses): fits
  the final mark and a retail brand; fails a first sketch round.
- Knockout screen (name only, one class): fits routes; fails the final
  mark.
- Lens review only: fits a revision that changes a detail; fails a new
  name.
- Hand the screen to the agent for a register search: fits any mark
  that will be filed; the step is the client's.
Why not the nearest alternative (4gx): a name search with no culture
lens misses double readings; a lens review with no look-alike screen
misses a rival.
Guidance for marketers, not legal advice.

## Traps and what the sources add, read 14 Dec 2026

- A hit on name but not on picture is not a clear: the screen records
  likeness kinds (V, P, C) and the agent decides [S8304].
- Nice classes: the edition in force is on WIPO's page [S8302]; the
  agent names the classes, the screen only writes the starting list.
- The Arabic spelling variants are screened as separate strings; a
  one-dot difference is the same sound written two ways.
- A "no generative tool used" line is a claim; keep the record that
  supports it, or write "not recorded".
- The sheet is dated; a new application after the date is not covered.
- A culture lens passed by a model's read is not a native check: say
  "checked by automated readers" [judgment].
