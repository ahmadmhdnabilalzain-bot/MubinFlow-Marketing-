# Playbook: case studies and the evidence rules

Trigger: a delivered engagement is ready to become a public case
page, or a pitch asks "show me results". Inputs: the signed-off
`ranking-report` rows, the measurement plan, the client's written
consent. Output: a case page from the
[case-study template](case-study-template.md).

Verified: 2026-12-20.

## Why the rules come before the page

A case page is a claim made in public under our brand. A number with
no source, a client who never agreed, or a result another cause
explains costs more trust than having no case page. The rules below
are checked by `tools/case-study.mjs` before a page is published.

## The evidence rules

1. **Consent first.** The client agrees in writing to the page, to
   each figure on it and to being named or not. No consent file, no
   page. Until the repository is private, no client is named in it:
   the page is built outside it from the signed file [judgment].
2. **Every figure has a source.** Name the system (Search Console,
   analytics, a rank tracker, an answer-engine sample), the date
   range and who read it (agent or client). A figure with none is deleted.
3. **Before and after on the same basis.** Same property, same
   dates length, same filters, same country (UAE) and language. A
   change of tracking in the window voids the comparison.
4. **State what else moved.** A launch, a season, Ramadan, a
   price change or a paid push in the window is written beside the
   result. A result with a larger rival cause is not published.
5. **Say what we did, not only what happened.** The change set
   items, with dates. No cause is claimed where we only saw a
   correlation: the page says "followed", not "caused".
6. **Time window.** At least 90 days after the last change for a
   ranking or traffic claim; 8 weeks for a local profile claim
   [judgment].
7. **Small numbers stay small.** A rise from 12 to 30 clicks is
   shown as that, with the counts, not as "150%" alone.
8. **Answer-engine claims** show the prompts, the engines, the date
   and the number of runs; a single answer is an example, not a rate.
9. **No promise.** The page never says a future result is assured, and
   never claims an approval, certification or ranking guarantee.
10. **Shelf life.** A case page carries its date and is reviewed
    every 6 months; an old figure is dated or removed.

## Steps

1. Pull the signed-off report rows and the change log for the
   engagement. Done when each candidate figure has a source line.
2. Ask for consent in writing, naming the figures. Done when the
   consent file is dated and held with the engagement.
3. Fill the template. Done when `tools/case-study.mjs` passes the page
   (an agent with no shell hands it to the performance-lead for that
   run): every figure sourced, consent recorded, dates present, other
   causes stated.
4. Have the performance-lead read it against the report. A page under
   our brand is public only when the owner approves it. Done when both
   have.
5. Publish with the structured data of the
   [reviews and proof spec](reviews-capture-display.md): the page is
   an `Article`, never a `Review`.

## Mistakes to avoid

- Rounding a decline away. Show the whole table, the bad rows too.
- Using a rival's or a platform's average as our client's result.
- A before figure taken in a different month of the year.
