# Playbook: test a keyword filter before it goes live

> Part of the ads management service (LEDGER 4uo), not content creation.

## Trigger

A new or changed Hidden Words list, blocked-word list, AutoMod rule or
"hide by keyword" order; a filter that hid an honest comment or missed
a scam; the weekly review of what the filters caught.

## Inputs

The rule numbers in `community-rules`, the word list with its rule
numbers, 90 days of real comments (hidden and kept), the platform's own
matching rules: [Instagram controls][ig] and [settings by platform][ms].

[ig]: ../frameworks/instagram-controls-and-spam-folder.md
[ms]: ../library/j5/moderation-settings-by-platform.md

## What each platform matches (read 2026-12-14)

- Discord AutoMod, custom keyword: up to 1,000 terms, 60 characters
  each; a multi-word term matches that exact phrase only; `*` at the
  start or end gives suffix or prefix matching, both gives anywhere.
  The same help page says a keyword is caught "anywhere in the message,
  including between words" and that matching is exact by default: the
  two lines disagree, so test on the live rule. An exempt-words list
  exists for the ready-made lists. [S32407]
- Instagram Hidden Words and YouTube blocked words also hit close
  matches or misspellings of a listed word ([S15], [S12006]): a short
  word can catch longer ones.
- Plurals, suffixes, Arabic letter variants: no platform page says
  these are matched for you. List them, or test and see.

## Steps (numbered checks)

1. Write the list from past comments: each term has a rule number.
   Done when a term without a number is removed.
2. Make a test sheet of four groups: must catch (the scam lines and
   abuse the rule names), must keep (honest questions and complaints
   with the same word), plural and suffix forms, and wrong-hit traps
   (a longer word that contains the term). Done when each group has at
   least 5 lines and each is Arabic, English and Arabizi where the
   audience writes them.
3. Plural and suffix check: for every term test singular, plural,
   possessive and one suffix (English "-s", "-ing"; Arabic with the
   definite article "ال", the plural and a prefixed preposition).
   Done when each form is marked caught or not and the gap is either
   added or accepted with a reason.
4. Exception check: list the honest uses of the word ("free" in "gluten
   free", "bio" in "biodegradable"). Done when each has a result: the
   term is made exact (no `*`), moved to hold-for-review, or dropped.
5. Exact-match check: terms that must be exact (a short word, a name)
   are entered without wildcards, and a test line holding the term
   inside a longer word proves it is not caught. Done when it passes
   on the live rule, not only on paper.
6. Run the sheet on one low-traffic post or a test channel, never on
   the main post first. Done when caught and kept both match the sheet.
7. Review the first day's held or hidden items one by one; restore the
   wrong ones; change the list; rerun steps 3 to 5 for each change.
   Done when no honest comment was lost in 24 hours.
8. Log the list version, test date and result. A list is retested
   after each platform change and every quarter.

## Worked case

A bakery rule says hide "free" comments that sell followers. The list
has `free`. Step 4: "sugar free", "free delivery?" and "gluten free"
are honest. Step 3: "freebie", "freebies" and "freelance" contain
the term; on a prefix rule they are caught too. Result: drop `free`;
add the scam phrases "free followers" and "free likes" as exact phrases
(each is a multi-word term, so it matches that phrase only). Step 6:
"sugar free cake" and "free delivery?" are kept; "free followers dm
me" is caught. Test passes; version 2 is logged.

## Decision points

- A filter catches an honest complaint: it is a rule failure, restore
  it and remove the term; criticism is never a rule.
- A scam spelled with spaces or symbols: add the spelled form; do not
  widen to a wildcard that catches words.
- A list near the platform cap: drop low-yield terms first.

## Quality gate

Every term has a rule number, a tested must-catch and must-keep line,
and a result for plural and suffix forms. No term goes live untested.

## Failure modes

- Testing only the words that should be caught.
- A wildcard on a short word.
- A list never retested after a platform change.

## Effort

Thirty minutes for a list of 40 terms, plus a day's review.
