# Creator return: cost per engaged view and what to distrust

Verified: 2026-12-14

Creator work is judged against the same chain as other media: did people
think, feel or do something differently, then did the business move. Most
dashboards stop at the first step.

## When to use, and when not

Use at the end of every creator campaign and in the quarterly review. Do not
use it to publish a single "ROI" number to the client without its inputs and
the guardrails below.

## Why earned media value is not the answer

Earned media value prices views as if each had been bought. An IPA article
calls it a decades-old vanity metric that pushes clients to chase competitors
instead of showing contribution to brand and business goals [S7802]. WARC
research reported there puts measurement as the top problem for 72 per cent of
marketers [S7802]. It may appear in a report as a context line, never as the
headline.

## Measures that hold [judgment]

- **Cost per engaged view**: total cost (fee, product, usage rights, ad spend
  behind the post) divided by engaged views, where an engaged view is the
  platform's own definition stated in the report (for example, watched past a
  stated length). Compare like with like.
- **Cost per primary result**: from the [KPI tree](kpi-tree.md): bookings,
  orders or qualified enquiries attributed by code, link or the desk question.
- **Lift**: a holdout or geo split where possible; see [proof and
  holdout](../../frameworks/proof-and-holdout.md).
- **Chain of effects**: attention, then recall or search for the brand, then
  sales; the IPA's second article asks the same of influencer work as of other
  media [S7802][S7808].

## Rules: rule, start, depart, trap

1. **Total cost in the denominator.** Trap: dividing the creator fee only and
   leaving out the paid amplification.
2. **Like for like.** Same engaged-view definition across creators and
   platforms; otherwise "not comparable".
3. **Code or link per creator.** Unique codes measure demand that uses them;
   they miss people who search later. Depart: for brand work, read search-term
   and direct-visit changes in the weeks of the post.
4. **Seven and 28 days.** Read at both; late saves and shares count.
5. **Report the range**, the median creator and the best and worst, not only
   the best.

## Run here

`node skills/social-media-manager/scripts/creator-roi.mjs roi --fee
5500 --usage 1000 --ad 3000 --views 52000 --engaged 14000 --results 9` prints
the cost per engaged view and per result, and refuses a run with no total
cost. Its test sits beside it.

## Choosing

- **Cost per engaged view** fits reach and consideration briefs; not a sales
  brief, where cost per result leads.
- **Cost per result by code** fits a measurable online offer; not a walk-in
  business without a code step.
- **Holdout lift** fits a client with steady sales and a budget over a stated
  amount; not a short burst with no baseline.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Total cost includes usage and amplification; engaged view defined; results by
code with the miss named; 7 and 28 day reads; a range across creators; no
earned media value headline.
