# make website-concept: live proof (4kg)

Run on a copy of the real order `mubinflow-ae-site` (job `agency-only`),
`MF_JOBS_ROOT` at the copy, nothing written to the repo `jobs/`.
Models: maker `claude-sonnet-5-5`; bench and review `claude-opus-5-5`.

## What ran

- `next` returned `website-concept` (council recorded, no concept).
- `make website-concept`: blind bench (ours 141, theirs 110, passed), maker
  v1, gate faults, revision v2, all code gates clean offline, then the
  creative director's review through the coded path.
- The review returned `VERDICT: changes-asked`. One revision was sent, the
  second review asked again, so the make was refused (`make-out-of-step`).
  Nothing was filed; `next` still says `website-concept`.

## Honest result

The expected end state (`next` = `owner-go`) was NOT reached live. The
review judges the council's five, which the maker may not change: product
names ("Insurance Brokers", "Marketing"), distinct first screens for
council-3, 4 and 5, suite honesty and footers in the council text, colours
outside the client palette, wordmark file on dark grounds. These need the
council re-sat or corrected, then a fresh make. The offline tests prove
the filed path (owner-go, go, picture steps) with a scripted agent.

Spend: USD 5.411 (allowance about 3). Cause: the first bench call loaded
about 300k tokens of plugins (USD 2.455). `claude-ask.mjs` now passes
`--disable-slash-commands --strict-mcp-config`.

Files: `output.txt` (command output, usage, review), 
`website-concept-text.md` (the five as made, plain text, unfiled).

## Fixes the review led to (am-12)

The review's logo and palette findings came from the fact fill, not the
drafters. `council-facts.ts` now sets the kept logo file by the concept's
ground (dark ground: the paper file; light: ink) and makes the palette
exactly the kept colours. `make website-concept` applies the same rule
to the five (`groundFacts`). The live run above predates this fix and
was not repeated (budget).
