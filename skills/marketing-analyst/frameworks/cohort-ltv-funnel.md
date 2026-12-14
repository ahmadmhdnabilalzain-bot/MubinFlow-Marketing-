# Framework: cohorts, lifetime value, funnels and segments

## When to use
Retention and repeat behaviour, value of acquired customers, drop-off
diagnosis, comparing audiences.

## Cohort analysis
- A cohort groups customers who share a trait and time span, such as
  the month of first purchase, so you can watch how they behave across
  their life with the business [S70].
- Build: rows = acquisition month, columns = months since first
  purchase, cells = share still active or revenue per customer.
  Read down a column to see whether newer cohorts are better.
- Use: judge channels by cohort value, not by first-order CPA. A
  channel with a high CPA and strong repeat can beat a cheap one.
- Mix check: new cohorts after a promotion often repeat less. Split by
  first-order discount.

## Lifetime value
- Customer lifetime value is the forecast net profit a customer brings
  over the whole relationship [S71]. Use contribution, not revenue or
  gross margin; the method is in the shared
  [measurement](../../measurement/SKILL.md) pack (unit economics file).
- Formula for a repeat business: LTV = contribution per order x orders
  per year x expected years. Prefer observed cohort contribution to 12
  months over a formula with a guessed lifespan.
- Fixture anchors (contribution): Rimal earns AED 53.59 an order before
  advertising; Sahaab's twelve-month patient value of AED 4,200 at a 60%
  margin is AED 2,520; Daleel's annual contract of AED 1,450 at 55% is
  about AED 798 and a one-off job of AED 290 at 42% about AED 122, with
  31% of first-time customers booking again within twelve months;
  Tharwa's AED 30,000 a year at 52% is AED 15,600 a year for 3.4 years.
- Allowable CPA = LTV (contribution) x share the client will reinvest.
  State the assumption `[judgment]`, for instance reinvest up to 30%
  of 12-month contribution.
- Young data: a new account has no 12-month cohort. Use early
  repeat-rate at 60 to 90 days as a leading indicator and relabel LTV
  "provisional".

## Funnel analysis
1. Define stages with events, in order: reach, click, landing view,
   key action start, completion, outcome, qualified outcome, sale.
2. Count unique users or sessions at each step, same window.
3. Compute step conversion and cumulative conversion.
4. Segment by device, language, source, new vs returning; mobile and
   Arabic often differ.
5. Find the largest absolute leak, then ask where fixing it yields the
   most outcomes per effort. Hand findings to CRO through the
   Performance Lead.
- Funnels in GA4 explorations depend on retention and sampling limits
  ([data model](analytics-data-model.md)).
- Off-platform steps (call, WhatsApp, visit) break the funnel. Join
  them from the CRM or call log at the lead level.

## Segmentation
- Prefer behavioural and value segments (first channel, product,
  language, area, recency) over demographic ones; demographic data is
  thresholded in GA4 [S11].
- Keep segments mutually exclusive, big enough to read (30 or more
  outcomes), and stable enough to act on.
- RFM (recency, frequency, monetary) works for Rimal-type stores;
  contract renewals for Daleel; stage and size band for Tharwa.

## Leading economic metrics by business type
Report these beside the outcome; each predicts it and is not vanity
`[judgment]`. Sources and definitions follow the measurement pack
(funnel-metrics.md).
- Clinic or service with bookings (Sahaab): qualified-lead rate,
  attended rate of booked, cost per attended visit, 90-day return.
- Home services (Daleel): lead-to-booked rate, answered-in-minutes
  rate, repeat booking at 60 to 90 days, contract take-up.
- Subscription retail (Rimal): early 60 to 90 day repeat, contribution
  per order, subscription share of new customers, refused cash orders.
- B2B advisory (Tharwa): qualified lead rate by band, discovery calls
  held, pipeline stage speed.
Drop: followers, impressions, platform ROAS and likes as headlines.

## Worked mini-example
Rimal January cohort: 410 new customers; month-3 repeat 34%, month-6
repeat 46%; but those acquired through a 20% discount repeat 22% at
month 3 against 41% for full price. Blended CPA looks fine; the
discount channel's value is lower than its CPA suggests. Action:
allowable CPA for discount-led traffic is set at 60% of that for
full price.

## Failure modes
- LTV on revenue, not contribution.
- Survivor view: averaging only customers still active.
- Cohorts too small to read; widen to quarters.

## Methods in depth
### Cohort definitions: pick the trait that explains the difference
- **Acquisition month** is the default; it fits steady spend. **First
  channel** fits judging channels by value. **First product** fits a
  range where one item brings repeaters. **First-order discount** fits
  checking promotion quality. Cut by one trait at a time; two traits at
  once leave cells under 30 customers.
- **Calendar trap.** Ramadan, Eid, White Friday and summer travel move
  both acquisition and repeat. Compare a cohort with the same period a
  year earlier, or label it "event cohort" and keep it out of the trend.
- **Window rule.** A month-6 cell is complete only six months after the
  last entrant of the cohort. Grey the cells still filling; never
  average a part-filled cell with a full one (survivor view).

### LTV: three methods, in order of trust
1. **Observed cohort contribution** to month 12 (or the longest full
   window). Rule: use this whenever a cohort of 12 months exists.
2. **Early-repeat projection.** Fit the repeat curve of older cohorts and
   apply it to a young cohort's month-2 to month-3 repeat. Start:
   the 60 to 90 day repeat rate as the lead measure. Depart when the
   product is bought once (furniture, a car): there is no repeat to
   project, so use the contract or referral rate.
3. **Probabilistic models** (a count-and-dropout model of purchases per
   customer) for stores with many customers and long histories. They
   need dozens of repeat purchases and a data owner who can run the
   code `[unverified]`; do not offer them to a small account.
Whichever method, quote a range and the method name, and label any
figure from method 2 or 3 "provisional".

### Funnels: the choices that change the number
- **Open or closed.** A closed funnel counts only users who entered at
  step 1; an open funnel counts a user from the first step they
  qualify for. In both, a user who skips a step drops out of every
  later step, and only the first run in the date range counts. Closed
  fits ranking the leaks ("of those who started, how many
  finished"); open fits sizing a step. State which, with the date
  range and step order, and never quote one rate against the other
  [S36620]. The numbered check is in the cro-specialist playbook
  `playbooks/funnel-analysis.md` (plain text).
- **Window.** Use one conversion window for every step (same session,
  or 7 days). A longer window raises every rate; never compare funnels
  with different windows.
- **Session or user.** Sessions fit a landing-page fix; users fit a
  considered purchase over several visits (a clinic, a property).
- **Where the funnel ends.** The shop's last event is not the business's;
  join the order system, the CRM or the call log so the last step is a
  paid order or an attended visit, not a click.
- **Sampling and limits.** Exploration reports in the analytics tool may
  be sampled or thresholded ([data model](analytics-data-model.md)); an
  export query gives exact counts.

### Moving a segment to ads
An audience built in the analytics tool fills slowly: expect 24 to 48
hours to accumulate, a limit of 100 per standard property, 500
characters per condition, and a 30-day prefill in the linked ads
account where data exist [S12405]. A cohort for a campaign in two days'
time must be built before the brief, not after it.

## Traps
- A cohort chart whose newest row looks "worse" only because it is
  still filling.
- Average LTV of customers who bought twice or more (survivor view).
- A funnel with a sale as the last step but a lead as the first, so the
  rates multiply different units.
- A channel judged on first-order CPA with no repeat data.
- Cutting a small account into six segments.

## Choosing
- Cohort table: fits retention and channel value; does not fit a
  one-off purchase or a launch week.
- RFM: fits stores with repeat purchase; does not fit a contract
  business (use renewal date) or fewer than a few hundred customers.
- Observed LTV: fits a business older than a year; the early-repeat
  projection fits a young one and carries the label "provisional".
- Closed funnel: fits finding the leak; open funnel fits sizing a step.
- Session funnel: fits page work; user funnel fits a long decision.
Choose by the question, the age of the data and the unit that pays.

Sources: [S12405].
