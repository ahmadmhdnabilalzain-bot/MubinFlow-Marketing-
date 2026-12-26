# Playbook: run SEO and paid search as one programme

Verified: 2026-12-14 (Quality Score page re-read [S18226]; the
programme method is the agency's own judgment).

**Trigger.** Onboarding, a quarterly review, or when organic and paid
search report on the same queries without talking to each other.
**Inputs.** `keyword-map` and `seo-audit` (SEO specialist),
`paid-media-plan` and `paid-report` (PPC specialist),
`research-dossier` (query and competitor themes), `measurement-plan`,
`budget-allocation`, `optimisation-plan`.
**Output.** A programme section inside the `optimisation-plan`: shared
query list, bid-or-rely decision per term, landing-page ownership and
the message tests queue. No separate artifact.

## Choosing

- Both strong on a query, no rival on the brand: pause paid with a
  rollback date ([overlap read](paid-organic-overlap-read.md)).
- Paid only: ask the SEO specialist whether a page can be built; keep
  paid meanwhile.
- Organic only: leave it; paid adds nothing until a test says so.
- A decision that rests on a score: use the query's money, since
  Quality Score is a diagnostic and not an auction input [S18226].

## Steps

1. **Build one query table.** Join the paid search-terms report with
   the organic query data the SEO specialist holds: query, paid
   clicks, paid cost, paid conversions, organic position, organic
   clicks. Done when every query with paid spend or organic clicks
   sits in one list with both sides filled.
2. **Classify each query** into: both strong (organic position 1 to
   3 and paid active); paid only (no organic ranking); organic only
   (no paid); gap (neither). Done when each row has a class.
3. **Decide bid or rely, per class.**
   - Both strong, no competitor on the term: ask the PPC specialist to run a
     pause test ([demand creation and
     capture](../frameworks/demand-creation-capture.md)); keep paid only if
     the combined bookings fall by more than the paid cost is worth at
     allowable CPA.
   - Both strong with a competitor bidding on your name: keep paid,
     capped.
   - Organic position 4 or lower on a money term: keep paid and ask
     SEO for a page fix; paid funds learning while organic climbs.
   - Paid only on high-value terms: hand to SEO as a priority
     ranking target; the paid conversion data tells SEO which pages
     matter.
4. **Share landing pages.** One page per intent, built by the web developer at
   the PPC Specialist's request; paid and organic point to the same page where
   the intent matches, so conversion work compounds. Done when the page brief
   lists which campaigns and which keyword-map rows use each page. Keep a
   separate paid-only page when an offer or claim cannot live on an indexed
   page. Google's Quality Score is a diagnostic, not a KPI, so judge page
   quality on conversion, not on the score [S18226].
5. **Test messages in ads before using them in titles.** Paid ads
   give a faster read on which promise earns clicks and conversions.
   Run two or three message angles in search ads for 2 to 4 weeks;
   hand the winner to SEO and the copywriter as the candidate for
   page titles and descriptions; read the organic click-through
   change after the title edit as a separate test
   ([testing roadmap](../frameworks/testing-roadmap.md)).
   Done when each title change cites the ad test that produced it.
6. **Share negatives and exclusions.** Queries that waste paid spend
   (jobs, salary, training) are excluded in paid and checked as
   content gaps in organic.
7. **Set one reporting line.** Report the programme on combined
   qualified results by query class, not by channel, and credit
   organic assist where paid and organic touch the same buyer
   ([blended against platform](../frameworks/blended-vs-platform.md)).

## Decision rules

- Never order paid off on a query without a time-boxed test and a
  rollback date; the PPC specialist runs it and logs it.
- If the holdout shows less than about 10 per cent of paid
  conversions are incremental, cap the spend to a fifth
  [judgment].
- Do not move a page's title for an ad winner on a page that
  already earns most of the organic traffic without a staged test.
- Allocate budget on the combined marginal return
  ([marginal returns](../frameworks/marginal-returns.md)).

## Worked example: Daleel Home Care

Query "ac repair Al Ain": organic position 1 (240 clicks a month),
paid 60 clicks at AED 6 = AED 360. Paid-off weeks: combined bookings
fall from 25 to 23, so 2 incremental bookings for AED 360, AED 180
each against the AED 45 ceiling. Decision: the PPC specialist stops paid on the
exact term, keep it on "ac repair Abu Dhabi" where organic is position 4,
move the saved AED 360 to Abu Dhabi, and ask SEO to improve that
page. Message test: "same-day technician" against "annual
maintenance saving": the first wins on booked rate; SEO tests it in
the title of the Abu Dhabi page in a separate step.

## Failure modes

- Two specialists bidding and ranking for the same term and each
  claiming the conversion.
- Pausing brand and service terms together and losing both.
- Titles changed from ad copy that won on clicks but lost on
  qualified outcomes.

## Effort

Two hours to build the query table; thirty minutes monthly after.
