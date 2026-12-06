# Match types, negatives and search terms

Verified: 2026-12-06

Use when choosing keywords, cleaning waste, or reading the search
terms report.

## Match types

- Notation: exact `[keyword]`, phrase `"keyword"`, broad with no
  punctuation. Exact matches close variants of the same meaning;
  phrase matches searches that contain the meaning of the phrase;
  broad matches wider variations. A search term's match type can differ
  from its keyword's.
- With Smart Bidding, Google can prioritise the best searches whatever
  the match type [unverified]. This is why broad match with a target
  and clean conversions can work, and broad match without them wastes
  money.

## Choosing

1. New account, no conversion history: phrase and exact on the core
   terms, tight negatives, Maximise conversions [judgment].
2. 30 or more conversions a month on the campaign: test broad match
   in a separate experiment against the phrase and exact campaign
   ([testing](../playbooks/testing.md)); keep it only if cost per
   qualified result is within 15% of the control [judgment].
3. Never run broad match with Maximise clicks or with a poor
   conversion signal (page views counted as conversions).
4. Keep exact match for terms with proven value and brand terms.

## Negative keywords

- A broad negative blocks a search only if all its words appear, in
  any order; a phrase negative needs the words in order, extra words
  allowed; an exact negative blocks only that query [S23].
- Negatives do not match close variants: add plurals, synonyms and
  Arabic forms separately [S23].
- Limits: 10,000 negatives per campaign; lists of 5,000 keywords,
  20 lists per account; 1,000 account-level negatives, which also
  apply to Performance Max [S24][S25].
- A negative placed after the sixteenth word of a query may not block
  it [S23].

## Reading search terms

1. Export the search terms for the last 30 days (or 90 on low volume).
2. Sort by cost. For the top terms that cost over 3 times target CPA
   with no conversion, decide: add as a negative, or fix the page
   [judgment].
3. Tag each term by intent: buy, compare, learn, job, free, wrong
   service, wrong place, competitor, brand.
4. Add job, free, learn and wrong-place terms as negatives at account
   level; add wrong-service terms at campaign level.
5. Move converting terms to exact in their own ad group.
6. Done when terms covering 90% of spend have a tag and a decision.

## Starting negative themes for UAE service accounts [judgment]

- Jobs: "jobs", "vacancy", "hiring", "salary", "وظائف".
- Free and DIY: "free", "diy", "how to", "course", "مجانا".
- Wrong place: emirates the client does not serve.
- Wrong buyer: "wholesale", "used", "second hand" when irrelevant.

## Failure modes

- Over-blocking: a negative that kills good traffic. Detect by a
  fall in impressions on the core term after a list change; keep the
  change log.
- Arabic and transliterated Arabic ("sayana", "takeef") both appear;
  review terms in both scripts.
- Search terms report hides low-volume terms; do not assume what you
  cannot see is clean.

