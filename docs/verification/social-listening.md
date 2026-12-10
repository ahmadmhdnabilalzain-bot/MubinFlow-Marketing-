# Verification note: social-listening pack

Date: 2026-12-10. Branch: `claude/kb-social-listening`.

## What was built

A shared pack at `skills/social-listening/`: a router, 15 topic files,
`sources.md` (33 sources) and 54 questions with expected answers in
`evals/social-listening/questions.md`. Both units of the brief are
covered.

## Coverage map

- Query building: `query-basics.md`, `arabic-query-variants.md`
  (dialect spellings, Franco-Arabic, hashtags, misspelt brands),
  `query-testing.md`
- Sentiment test on 200 hand-labelled Gulf posts: `sentiment-test-design.md`,
  `labelling-guide.md`, `sentiment-pass-line.md` (confusion table, pass
  line, re-test cadence), `record-sheet.md`
- Reading results: `reading-results.md`, `crisis-thresholds.md`
- Arabic news monitoring: `arabic-news-monitoring.md`
- Tools that cannot be trusted: `tool-limits.md`, `platform-access.md`
- Academic Arabic sentiment benchmarks: `arabic-sentiment-research.md`
- Privacy and terms: `privacy-and-terms.md`
- Worked example: `worked-example.md`

## Method

Vendor and platform pages and academic abstracts were read on
2026-12-10 and cited by source id. Four statements rest on pages that
could not be opened (two Meta pages, a Reddit page, and vendor language
counts seen only in search summaries) and carry `[unverified]`. Pass
lines, thresholds and cadences are professional judgment and carry
`[judgment]`.

## Checks

- `node tools/validate-pack.mjs skills/social-listening`: PASS
- `node tools/check-lines.mjs`: PASS.

## What remains to measure

- The 200-post sentiment test on the first real client, for the tool
  chosen and for a language model: to measure in the first real job.
- Query precision and recall for each client query.
- Baselines for the crisis thresholds, after 8 weeks of data.
- Feed addresses for Gulf outlets other than Al Jazeera.
- Vendor claims for Meltwater and Sprinklr sentiment languages.
