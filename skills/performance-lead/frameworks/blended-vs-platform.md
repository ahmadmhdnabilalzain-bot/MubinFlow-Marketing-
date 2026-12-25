# Blended efficiency against platform-reported return

Verified: 2026-12-14 (Google attribution pages read that day
[S15711][S15712]; Meta's attribution page could not be read: no Meta
window is claimed beyond [S13]).

Use this whenever someone quotes a platform ROAS, CPA or conversion
count as proof of results. Definitions of the metrics live in the
[measurement pack](../../measurement/SKILL.md).

## Why platforms over-claim

Each platform counts the conversions it can attribute to itself. The
sum of platform claims therefore exceeds real orders.

- **Overlapping credit.** A buyer who saw a Meta ad, clicked a Google
  ad and then bought is claimed by both. Meta offers a
  7-day click and a 1-day view window [S13]: read what the ad set has,
  do not assume; Google's default
  attribution model is data-driven across its own touchpoints [S7].
- **View-through credit.** A view-through claim counts people who did
  not click. A click-only window is more conservative than the default
  [S13]; expect it to sit closer to a holdout read because it
  drops view-through credit [judgment].
- **Branded and existing demand.** Brand search and retargeting reach
  people who were already buying; they collect credit more than they
  create demand ([demand capture](demand-creation-capture.md)).
- **Modelled and delayed conversions.** Recent days are incomplete and
  later restated; read performance with a lag.
- **Apple app installs (SKAdNetwork).** Postbacks come in up to three
  windows (days 0 to 2, 3 to 7, 8 to 35); the first arrives 24 to 48
  hours after its window ends, later ones 24 to 144 hours. A read
  before then is incomplete, not broken. These are not the 24-hour
  view and 30-day click windows of a web ad. Detail:
  `skills/app-marketing/skan-adattributionkit.md`, which holds the
  sources.
- **Different definitions.** One platform counts a lead form, another
  a purchase, a third a call. The totals do not add.

## The reconciliation you run each week

1. Take the business-side count for the week: orders in the store,
   leads in the CRM or sheet, qualified calls. Done when it comes from
   a system the platform cannot edit.
2. Sum the platform-claimed conversions for the same dates and
   currency. Done when both use the same week boundary and the
   UAE time zone [S20].
3. Compute the **over-claim ratio**: platform sum divided by business
   count. Rimal Roastery: platforms claim 1,420 orders against 1,010
   real orders, ratio 1.41. The measurement pack's data quality checklist
   (tolerances) holds the limit: all platforms together up to 1.3 times
   the orders. Above 1.3, check windows and duplicates first; plan with
   the ratio only after that check.
4. Compute **blended efficiency (MER)**: total revenue divided by
   total marketing spend, all channels and fees included. Rimal:
   AED 210,000 / AED 35,000 = 6.0 on media alone; with a package and
   tools counted it is lower. State which basis you use.
5. Divide each platform's claimed ROAS by the over-claim ratio to get
   a **deflated ROAS** for decisions. A claimed 4.2 with a ratio of
   1.41 becomes 2.98. Compare that with break-even
   ([unit economics](unit-economics.md)).

Treat the ratio as a range, not a constant; recompute monthly. Done
when the weekly report shows claimed and deflated figures side by
side.

## One source, one count

Every platform counts the sale it touched, so the sum of platform
claims exceeds sales [judgment]. Rule: take the sale list from one
source (the CRM or shop order table, keyed on order ID or phone), count
each row once, and give it to one channel by the written rule in the
`measurement-plan`; show platform claims beside it, never added up.
Inside a platform, the same event sent by browser and server counts
once only when `event_id` and event name match and the pair arrives
within 48 hours, browser first; two server events or two browser
events with the same data are both kept [S40104]. Worked: Search
claims 12 sales, Meta 9, CRM shows 14 orders: the sum 21 is 7
too high; report 14, and split by the rule.

## What to trust for which decision

- **Daily bidding and creative comparison inside one platform:**
  platform-reported numbers, because every ad in the account is
  measured the same way.
- **Moving money between platforms:** blended efficiency and deflated
  ROAS, then test with a holdout or geo experiment
  ([measurement governance](../playbooks/measurement-governance.md)).
- **Telling the client how the business is doing:** business-side
  revenue and qualified leads.

## When the standard move is wrong

Do not cut a channel only because blended efficiency fell while it
was ramping. Prospecting spend lowers MER first and pays back later;
judge it by new-customer share and cohort repeat, not weekly MER.
Do not trust MER either when promotions, price changes or a viral
post lifted revenue with no relation to ads: compare against the same
weeks last year and the promotion calendar.

## Attribution settings you can read today

- Google Ads offers last click and data-driven; first click, linear,
  time decay and position-based are no longer supported and were moved
  to data-driven, so an old report on those models cannot be rebuilt
  [S15711]. Data-driven is the default for most conversion actions and
  uses the account's own data [S15711].
- GA4 attribution reports offer data-driven, paid and organic last
  click, and Google paid channels last click; all exclude direct visits
  from credit unless the whole path is direct [S15712].
- So Google Ads and GA4 can both report the same sale under different
  models and windows: they differ before any other platform is added.
  Choose one source of truth per decision and write it down.

## Choosing

- Weekly steer of one account: platform numbers, same model and window
  all month. Does not fit: moving money between platforms.
- Moving budget between platforms: deflated ROAS and MER, then a lift
  test. Near alternative: a per-platform holdout, if the money is large.
- Client report: till or CRM revenue, with the platform figure beside it
  and the ratio. Not: the platform figure alone.
- A new brand with no history: MER only, over a four-week window; the
  platforms have too little data for a ratio.
- Client on cash on delivery: delivered orders as the business count,
  not placed orders.

## More traps

- Comparing GA4 data-driven with Google Ads data-driven and calling the
  gap an error: the two use different data and paths [S15711][S15712].
- Reading a new model's number against last month's under the old one.
- Treating MER as a target for one channel: it is a total, and it hides
  a channel that is falling while another carries it.

## Failure modes

- Reporting the best platform number to the client because it is the
  easiest to defend. Detect it: the client's own bank or store total
  does not match the sum of what you reported.
- Changing attribution windows mid-month and reading the shift as a
  performance drop. A change from 7-day click plus 1-day view to
  1-day click can cut reported return by 30 to 50 per cent with no
  change in sales [S13]. Log every setting change.
- Cash on delivery. Orders paid at the door appear as conversions
  at checkout; refused orders never become revenue
  ([UAE angle](../uae.md)). Reconcile against delivered orders.
