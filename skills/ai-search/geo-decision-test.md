# The one-page GEO decision test

Verified: 2026-12-14

Read when a strategist or client asks "should we invest in AI search
(GEO) for this brand, and how much?". Answer in one page, with the
evidence behind each yes or no.

## The five questions

1. **Do the buyers ask?** Run the pilot prompt set (10 intents) in the
   products the audience uses ([products](products.md)). Yes if at
   least 3 intents return a named shortlist of brands. No: stop and
   say "not yet a channel for this category" [judgment].
2. **Is the brand in the shortlist?** Appearance rate under 20 per
   cent with at least two competitors above 50 per cent means a gap
   worth work [judgment].
3. **Is the cause fixable by us?** Check, in order: crawler access
   ([crawlers](crawlers-and-access.md)); the page exists and states
   the facts; entity facts agree across the web
   ([entity signals](entity-and-brand-signals.md)); third-party
   mentions ([citations](third-party-citations.md)). If the cause is
   the product's index or a licence deal, we cannot fix it.
4. **Does it pay?** Take assisted or referral sessions from AI
   sources ([measurement](measurement.md)); if under 1 per cent of
   sessions today, compare cost of the 90-day plan with one month
   of the client's lead value; invest only when the cost is under
   a quarter of it or the category is fast-moving [judgment].
5. **Is the claim safe?** Nothing here promises citation. No
   vendor can; see the [evidence table](evidence-table.md).

## Verdicts

- Invest: questions 1 to 3 yes and 4 inside the cap. Start the
  [90-day playbook](playbooks/first-90-days.md).
- Fix basics only: question 3 shows access or fact errors; do the
  repairs that also help classic search.
- Watch: question 1 no. Re-run the pilot in 90 days.

Report the verdict with the prompt log attached. Never give a
number of citations as a forecast.



## What the test rests on, read 2026-12-14

- Google says AI features rest on core Search systems, so questions
  2 and 3 overlap classic SEO: fixes there are not wasted if the
  verdict is "no" [S14056].
- Eligibility is three conditions: indexed, snippet-eligible, and
  the site included in generative AI features in Search Console; test
  all three before asking any other question [S14056].
- Local and shop answers draw on Merchant Center feeds and Business
  Profiles; for those briefs question 3 starts there [S14056].
- Query fan-out means one buyer question becomes several searches; a
  pilot prompt set should include the sub-questions a buyer would
  ask next [S14056].
- Prompt runs vary; run each prompt 3 times and report the range
  [S14055].

## Advanced methods

1. Pilot sampling. 10 intents is a screening test, not a baseline;
   say "pilot" on the verdict page.
2. Threshold check. The 20 and 50 per cent lines are judgment;
   show the raw counts beside them so the client can see how close
   the call is.
3. Cost frame. Compare the 90-day plan cost with one month of lead
   value; the page gives the result, never a price figure.
4. Counterfactual. Ask what the same hours would earn in classic SEO
   or local work; invest in GEO only if the answer is not better.
5. Re-run date. Every verdict carries a re-run date 90 days on.

## More traps

- Reading "no AI referrals today" as "no channel": many answers give
  no click; check brand-search growth too.
- Testing from one account with memory on.
- Writing "Invest" without checking indexing first.

## Choosing the next step

- Verdict "Invest" and a small team: audit playbook, then first 90
  days; skip paid trackers until the prompt set shows movement.
- Verdict "Fix basics only": do robots, indexing and facts; these
  serve classic search too, so no extra spend is wasted.
- Verdict "Watch": no AI spend; keep the pilot prompt set running
  quarterly. Why not "a little GEO anyway": nothing measurable
  to learn from.
- Client insists on a guarantee: decline; point to the evidence
  table and Google's own statement that GEO is SEO [S12201].
