# Research methods and their limits

Verified: 2026-12-06 (tool facts).

## When to use

Choosing how to find out something before a decision. Use the cheapest
method that could change the decision; stop when more evidence would not
change it.

## Method table

- **Desk research** (reports, regulators, rivals' sites): fast, free,
  often dated or at national scale. Use for sizing and context; date
  every figure. Weak for "why".
- **Search data**: shows stated intent at scale. Keyword Planner gives
  estimated monthly searches, cost-to-show and forecasts, needs an account
  with billing set up, and drops very low-volume or sensitive terms
  [S1]. Volumes are rounded [S2]. Treat volumes as order of magnitude.
- **Google Trends**: an index from 0 to 100 of search share within the
  chosen place and time, drawn from a sample; low-volume terms can show
  as 0 [S3]. Use it for shape and comparison between terms, never for
  absolute demand. Compare terms in one query.
- **Search Console and Business Profile**: the client's own demand.
  Search Console data in GA4 reaches back 16 months [S13]; export it
  monthly. Business Profile reports calls, directions, website clicks
  and bookings for verified profiles [S11].
- **Social listening**: volume and sentiment of public talk. Skewed to
  vocal users and public platforms; Arabic dialect and mixed
  Arabic-English posts degrade tool accuracy. Read at least 100
  mentions by hand before trusting a dashboard. [judgment]
- **Review mining**: the cheapest source of customer language and
  anxieties. Sample 30 or more per brand across low and high ratings.
- **Surveys**: measure how many, not why. See limits below.
- **Interviews**: find why and how; do not count. 8 to 12 per
  segment usually exhausts the main themes; stop when two consecutive
  interviews add nothing new. [judgment] The client runs every interview,
  survey and pilot; we write the guide.
- **Mystery shopping**: of the client's own sites and staff, for speed to
  answer, price handling and sales script; the client places any call or
  message. Never of a rival: that is pretext ([competitor
  watch](../playbooks/competitor-watch.md)).
- **Experiments**: the only method that shows cause; see
  [test and learn](test-and-learn.md).

## Survey limits

- Sampling error for a simple random sample is roughly
  `1 / sqrt(n)` at 95% confidence for a 50% result: n = 400 gives about
  plus or minus 5 points; n = 100 gives about plus or minus 10.
- Panels and social-media recruits are not random. In the UAE
  most residents are expatriates and the mix by community, income and
  language is unlike any single panel's; weight or state the skew.
  [judgment]
- People over-claim intent. Treat "would buy" as an upper bound; scale by
  a factor of 0.3 or less unless a behavioural check exists. [judgment]
- Avoid leading and double-barrelled questions; the client pilots with
  five people.
- Give Arabic and English versions, the Arabic through the gulf-reader's
  attested-usage check (`../../gulf-reader/frameworks/attested-usage.md`).

## Worked mini-example

Rimal Roastery wants to know whether Arabic content is worth the cost.
Search: query volumes in Arabic for "قهوة مختصة" (speciality coffee) are
read in Keyword Planner as ranges; Trends shows Arabic about a fifth
of the English index for the same intent, a shape not a size. Orders
by language preference from the Shopify export show 22% in Arabic and a
higher average order. The client's interviews with six Arabic-speaking
customers reveal a gifting use. Decision: build Arabic gifting landing pages and
test; do not translate the whole site yet. The conclusion rests on
three sources of different kinds, none of them alone.

## Choosing

- Need a number for a decision: survey or the client's own data.
- Need a reason: interviews, review mining.
- Need a cause: experiment.
- No budget for research: the client interviews five customers, you
  mine reviews;
  that beats an unfocused survey.

## Failure modes

- Treating tool volumes as precise. Check with the client's own data.
- Averaging across segments with opposite needs.
- Research with no decision attached: write the decision first.
- Quoting a competitor's traffic estimate as fact.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
