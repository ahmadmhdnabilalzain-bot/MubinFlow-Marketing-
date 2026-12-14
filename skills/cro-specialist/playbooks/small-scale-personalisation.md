# Playbook: personalisation at small scale

Verified: 2026-12-10.

Trigger: a client or platform proposes showing different content to
different visitors (city, language, source, returning against new,
product interest). Output: a one-page personalisation plan with a
held-out control, filed with the `experiment-plan`. Effort: 1 day.

Scope first: segments by country, or visitors from other countries,
are outside the UAE scope. Run the scope test in [UAE specifics](
../uae.md): one line, no segment logic or copy for them, then plan
the UAE segments.

## When personalisation beats a test, and when it does not

A test answers "which version is better for everyone". Personalisation
answers "is a different version better for this group". Both need a
comparison; personalisation without one is a guess.

- Use it when a segment is clearly different in need and large enough
  to measure: Arabic against English readers, a campaign source with a
  known promise, returning customers against new [judgment].
- Do not use it when the segment has fewer visitors than the sample
  size for the test ([test statistics](../frameworks/test-statistics.md)):
  you cannot prove it works, so apply the change to everyone if the
  evidence supports it, or leave it.
- Prefer rules visible to the visitor (language switch, city page,
  "for returning customers") over inferred profiles; they are easier
  to explain and to defend [judgment].

## Held-out control

Every personalised experience keeps a share of eligible visitors on
the default version, so the effect of the whole programme is measured
against doing nothing.

1. Set the holdout before launch. Vendor guidance is 1 to 2 per cent
   of users, kept for three to six months, with one holdout per
   randomisation unit [S83]; re-read 2026-12-14: Statsig adds that
   changing the percentage later starts a new results period, so pick it
   before launch [S18134]. That size suits large sites. At UAE
   small-business traffic, 1 to 2 per cent is too few to read: size
   it from the sample formula and accept 10 to 20 per cent of the
   eligible segment for a defined period [judgment]. Done when the
   plan states holdout share, unit, start, end and the primary
   metric.
2. Randomise on one stable unit (user or device) and keep it for the
   whole period; a holdout covers only experiments sharing its unit
   [S83].
3. Read the result as: personalised group against held-out group,
   same period, same traffic. Never against last month [S83].
4. Decide at the end date: keep, change or retire. Record the
   learning ([roll-out](rollout-and-learning.md)).
5. Summing the lifts of individual personalisation rules overstates
   the total; the holdout gives the combined effect [S83].

Worked example (fictional). Rimal Roastery shows returning customers
a "reorder your last beans" block on the home page. Returning
visitors: 4,200 a month, order rate 9 per cent. By the pack formula a
+15 per cent relative change needs about 7,500 per arm, which is
over three and a half months at an even split: not readable. A +30
per cent change needs about 2,000 per arm, about 5 weeks at 50 per
cent held out. Plan: hold out 50 per cent of returning visitors for
5 weeks, call it a test of a big effect only, and if the interval
spans zero report "not shown", not a win. Smaller effects go to the
[low-traffic playbook](low-traffic-pages.md).

## Data limits

- Personalising on consented first-party data (language chosen, past
  orders in the customer's account) needs the consent and purpose the
  client already recorded. Personalising on behaviour tracked by
  cookies needs the consent standard in
  [compliance](../../compliance/SKILL.md) (cookies and tracking, data
  protection files); no consent, no inferred profile.
- A visitor's right to object to profiling for marketing and to an
  automated decision that denies a service is in the compliance pack's
  data protection file; never personalise price or eligibility on a
  profile without the client's yes.
- Sensitive categories (health, religion, ethnicity) are never
  inferred. A clinic page may not change by what the visitor viewed
  about a condition [judgment; see compliance].

## Failure modes

- Segments too small: ten rules each seen by 300 visitors, none
  readable. Cap the programme at what traffic can read.
- No control: the "winner" is the seasonal peak.
- Flicker or slow render from client-side swaps: measure the speed
  cost ([page speed](../frameworks/page-speed-and-mobile.md)).
- Different Arabic and English experiences confused with
  personalisation: language is a page, not a segment.

## Acting alone

Draft and size alone. Launch, change of traffic share, and any use of
visitor data wait for the automated gates and the client's release.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
