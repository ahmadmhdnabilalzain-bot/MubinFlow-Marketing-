# Checklist: sign the four outside assessments

For `assessment-search`, `assessment-paid`, site assessment and
follow-up assessment: the team's looks at a new client before any
access. You are the only signer. Items marked (M) must pass; a failed
(M) returns the document with the reason. Each item passes or fails on
evidence in the document.

## Every assessment

- [ ] (M) It states only what the looks, the reads and intake support:
  each `observed` finding names the row of `looked` it rests on, and
  the row's `how` is `seen`, `read` or `given`.
- [ ] (M) No result is guaranteed: no lift, rank, cost per
  result, return, revenue or date is stated as certain, in any field.
  Targets are written only by the targets record, never here.
- [ ] (M) At least three findings; every one graded `observed`,
  `inferred` or `assumed`; a cause of behaviour, traffic or spend
  is never graded `observed`.
- [ ] (M) `notAssessed` is not empty and names, for each line, why and
  what would let it be judged.
- [ ] A load time is written "measured once, in a lab"; it is not
  called field data or a speed verdict.
- [ ] Each opportunity cites finding ids that exist; `needs` names a
  real access, connection or answer; `canStart` matches `needs`
  (nothing marked `now` waits on access).
- [ ] `topThree` holds at most three ids, in an order the client would
  feel: a visible change first, a report last.
- [ ] `doNot` is filled or says "None", and the advice is the maker's.
- [ ] No look went beyond the client's own site or a link the client
  gave at intake; rivals are read as a customer reads them.
- [ ] Sector claims (health, tax) are marked for the client's expert
  and [compliance](../../compliance/SKILL.md), not drafted.
- [ ] (M) `coverage` reads N of M pages for each kind as `site_survey`
  gives them, and every service page was read. An assessment that
  judged the site from fewer than every service page is returned.

## Search (`assessment-search`)

- [ ] (M) No rank, click, traffic, indexed count, crawl budget or link
  claim appears without a connection; a `site:` count is called rough.
- [ ] A `noindex`, a blocked site or a foreign canonical on a money
  page is finding F1 and reached you the same day.
- [ ] Arabic and English are judged as separate pages, or the gap is
  listed in `notAssessed`.

## Paid (`assessment-paid`)

- [ ] (M) No rival spend, share, cost per click, cost per result or
  return is stated; an empty ad library is not read as "no account".
- [ ] (M) The break-even from intake is shown, or its missing figure
  sits in `needs`; no budget is proposed before the landing page is
  judged.
- [ ] An advert seen is dated and timed, as one sample.
- [ ] A tag is not said to be present or missing from a look.

## Decision

Sign when every (M) passes. Otherwise return, one reason per line, and
what a passing version holds. Record date and version in the change
log ([plan sign-off](../playbooks/plan-signoff.md) keeps the log).
