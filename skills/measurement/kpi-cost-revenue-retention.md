# KPIs: cost, revenue and retention

Verified: 2026-12-14.

Use to compute cost metrics, revenue metrics and retention metrics, and
to say what each hides. Break-even and customer-value arithmetic is in
[unit economics](unit-economics.md); this file defines the inputs.
Companions: [reach and engagement](kpi-reach-engagement.md),
[traffic and conversion](kpi-traffic-conversion.md).

## Map

- Lines 20-65: CPM, CPC, CPL, CPA.
- Lines 66-95: revenue, AOV, ROAS.
- Lines 96-127: churn and repeat rate.
- Lines 128-151: email and messaging metrics.
- Lines 152-159: what to do when figures differ.
- Lines 160-170: what usually goes wrong.

## Cost metrics

All use the same spend: the amount billed by the platform for the
period, in AED, excluding VAT unless the client reports VAT-inclusive
(state which) [judgment]. A spend figure without its VAT treatment can
differ by 5 percent.

- **CPM** (cost per thousand impressions) = spend / impressions x 1,000.
  Compare only within a platform, placement and audience type.
- **Cost per thousand reached** = spend / reach x 1,000. Rises with
  frequency; it is the fairer awareness cost.
- **CPC** (cost per click) = spend / clicks. Name the click type (link
  clicks or all clicks). Google Ads average CPC = total cost / total
  clicks [S124].
- **Cost per landing page view** = spend / landing page views.
- **CPL** (cost per lead) = spend / leads. Define lead: form, call,
  WhatsApp. Counting method matters (see
  [traffic and conversion](kpi-traffic-conversion.md)).
- **Cost per qualified lead** = spend / qualified leads. The honest lead
  cost once a qualification signal exists.
- **CPA** (cost per acquisition) = spend / acquisitions, where an
  acquisition is the business outcome (new customer, booked
  consultation, sale). Say which. Google Ads cost per conversion =
  cost / conversions in the Conversions column (primary only) [S90].
- **Cost per booked job or consultation**: the stage cost used by the
  fixture clients; always paired with show rate.
- **Cost per result** (Meta and others): spend / the optimisation event
  chosen for the campaign. Not comparable across campaigns with
  different result types.
- **eCPM** = total cost / impressions actually served x 1,000. Puts
  buys with flat fees, bonus units or clicks on one comparable rate.
- **CPI** (cost per install, apps only) = spend / installs. State the
  attribution window and whether installs are organic-adjusted.
- **CPCV** (cost per completed view, video only) = spend / completed
  views. Name the completion event; platforms differ.
- **vCPM** (cost per thousand viewable impressions) = spend / viewable
  impressions x 1,000 = CPM / viewable rate. A viewable impression is
  at least half of the pixels in view for one continuous second
  (display) or two (video); large display units use 30% [S309].
- **Pacing index** = delivered share of contracted units / elapsed
  share of the flight x 100. Judge a guaranteed buy by it; judge an
  auction buy by spend against plan.
- **Discrepancy %** = (larger count - smaller count) / larger count
  x 100; always name the counters and the denominator.
- **CAC** and fully loaded CAC: in [unit economics](unit-economics.md).

## Revenue metrics

- **Revenue**: state gross (before refunds and discounts), net (after),
  and VAT treatment. GA4 purchase value is the `value` parameter sent
  with the event; it should equal the sum of price x quantity,
  excluding shipping and tax [S60]. The client's order system is the
  source of truth.
- **Average order value (AOV)** = revenue / orders. Report the median
  too when a few large orders skew it.
- **Revenue per session** and **revenue per visitor** = revenue /
  sessions or users. Combines conversion rate and AOV; use it when
  testing pages.
- **ROAS** (return on ad spend) = attributed conversion value / ad
  spend. Platform ROAS uses that platform's attribution; it is a claim
  (see [attribution](attribution.md)). Break-even ROAS and target ROAS:
  [unit economics](unit-economics.md).
- **MER** (blended efficiency) = total revenue / total marketing spend.
  Not attributed; compare with platform ROAS to see the gap.
- **Contribution** = revenue minus variable cost; **contribution after
  ads** = contribution minus ad spend [unit economics].
- **Cart abandonment rate** = 1 - orders / carts created. A GA4 funnel
  needs add_to_cart and purchase events (see
  [event taxonomy](event-taxonomy.md)).
- **Refund and return rate** = refunded or returned orders / orders;
  for cash on delivery add the failed-delivery rate. GA4 expects a
  `refund` event with the transaction id [S60].
- **Revenue share by new vs returning customer**: needs a customer
  type field (GA4 purchase has an optional customer type parameter
  [S60]).

## Retention and loyalty

- **12-month repeat purchase rate** = customers with 2 or more orders
  in 12 months / customers with 1 or more orders in those 12 months
  (the basis of Daleel's 31 percent rebooking figure in the fixtures).
- **90-day reorder rate** = customers who order again within 90 days of
  the first order / customers with a first order (the basis of Rimal's
  34 percent in the fixtures). Different base and window from the
  12-month rate: never swap them.
- **Retention rate (cohort)** = customers from a start cohort still
  active at month n / cohort size. Always by cohort, never one blended
  number.
- **Churn rate** = customers lost in a period / customers at the start
  of the period. Monthly churn compounds: 3 percent monthly is about
  31 percent annual (1 - 0.97^12) [judgment: arithmetic].
  Subscriptions: count a pause as active or churned by a written rule.
- **Time between orders** (median days): sets the timing of replenishment
  email and the retention window.
- **Customer lifetime value**: defined once, in contribution terms, in
  [unit economics](unit-economics.md); that definition is the default.
  The common textbook form (average revenue per account x gross
  margin / churn [S118][S119]) equals it when the margin used is the
  contribution margin; say which margin is used.
- **Net promoter score**: question and bands in [reach and
  engagement](kpi-reach-engagement.md) [S41].
- **CSAT** = satisfied responses (4 or 5 on a five-point scale) /
  responses [judgment: practitioner convention]. State the scale.
- **Review count and rating** (Google Business Profile): rating moves
  slowly; for a profile with 212 reviews at 4.3, ten new five-star
  reviews raise it to 4.33 (arithmetic: (212 x 4.3 + 50) / 222).
  Report new reviews per month and response rate, not only the average.

## Email and messaging metrics

Advice only: not a service we sell. The client runs its own lists.

- **Delivery rate** = delivered / sent. **Bounce**: hard = cannot be
  delivered; soft = temporarily returned [S35 for definitions used by
  one sender; vendor definitions vary].
- **Open rate** is unreliable. Apple Mail Privacy Protection downloads
  remote content in the background whether or not the message is opened
  [S34], so opens are inflated; one sender confirms the effect and
  offers a view that excludes them [S35]. Use click rate, click-to-open
  rate (unique clicks / unique opens), conversions and revenue per
  recipient. Do not set open-rate targets or run subject-line tests on
  open rate alone.
- **Click rate** = recipients with at least one click / delivered.
- **Unsubscribe rate** = unsubscribes / delivered. **Complaint
  (spam) rate** = complaints / delivered; Gmail asks bulk senders to
  aim for a spam rate under 0.10 percent in Postmaster Tools and never
  reach 0.30 percent, which is the ceiling [S36][S19503]. Yahoo's own
  page, read 2026-12-14, asks all senders to keep the spam rate below
  0.3 percent, measured on mail delivered to the inbox, and bulk
  senders to honour unsubscribes within 2 days [S19507]. Microsoft's
  Outlook requirement page could not be read on 2026-12-14, so no
  Outlook figure is claimed [unverified].
- **WhatsApp**: delivered and read are webhook statuses per message
  (status names, per message; the pricing page read on 2026-12-14
  states that businesses are charged only for delivered messages and
  gives no definition of read) [S14348]; the status page read 2026-12-14
  [S16520] defines `sent`, `delivered`, `read` (displayed in an open
  chat thread), `failed` and `played` (voice); read counts only if
  delivered, and when a message is read on arrival the delivered
  webhook is not sent. Read rate therefore needs both statuses and
  depends on recipients' read receipts, which the page does not
  describe [unverified]. The same page lists the pricing type on each
  delivery: `regular` (billable), `free_customer_service`,
  `free_entry_point`; from 1 October 2026 utility messages inside an
  open customer service window and service messages beyond the free
  tier are `regular` [S16520]. Pricing is per
  delivered message, by category and recipient country; messages
  are free inside the free entry point window after a
  click-to-WhatsApp ad entry, up to 7 days [S37][S14348]. Cost per
  conversation therefore needs the message category and the free
  window recorded.

## When two figures disagree

Before comparing figures from two reports, follow [reconciling
reports](reconciling-reports.md): same definition, period, zone,
scope, window and counting rule first; totals of unique counts (reach,
frequency) never add up across levels. Tolerances are in the
[data-quality checklist](data-quality-checklist.md).

## Failure modes

- ROAS up and profit down: AOV rose through discounts, or returns and
  COD failures were not netted. Check contribution, not revenue.
- CPA falls while volume falls: the platform dropped the expensive
  audience; check total conversions against the goal.
- CPL good, qualified rate collapsing: lead form friction removed;
  add a qualifying question and judge cost per qualified lead.
- Spend does not reconcile to the invoice: time zone, VAT, credit
  notes, or spend in another currency; see
  [data-quality checklist](data-quality-checklist.md).

## WhatsApp cost, read again on 2026-12-14

Meta's pricing page (rate cards effective 1 October 2026) [S14348]:
- Five categories: marketing, utility, authentication, service and
  Meta Business Agent. Charge: per delivered message; marketing,
  utility, authentication and service at published rates; volume
  tiers apply to utility and authentication only.
- Template messages can be sent at any time; non-template messages
  only inside a 24-hour customer service window that opens and resets
  with each message from the user.
- A free entry point window opens when a business answers a user who
  came from a click-to-WhatsApp ad; in it Meta does not charge for
  marketing, utility, authentication or service messages, and it can
  stay open up to 7 days. Meta Business Agent messages stay charged.
- A rate card exists in AED, with list rates and volume tiers; rates
  change on stated dates, with new cards effective 1 January 2027
  for some currencies.

## Choosing

- Lead follow-up after a click-to-WhatsApp ad: answer inside the free
  window; cost per conversation is near zero for that thread.
- Advice only (we sell no campaigns): a client's own reminders and
  promotions to a list use a marketing template at the AED
  rate for the country of the number; cost per delivered message
  times list size, before any reply.
- Order updates: utility template; check the tier you will reach.
- A bot that answers: Meta Business Agent is charged even in the
  free window [S14348].

## Traps

- Costing a campaign by messages sent rather than delivered.
- Using the old USD or another market's rate for a UAE number.
- Assuming the 7-day window starts at the ad click: it starts when
  the business responds.
