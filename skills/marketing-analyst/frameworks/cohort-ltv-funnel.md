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
  over the whole relationship [S71]. Use margin, not revenue.
- Simple formula for a repeat business: LTV = average order value x
  gross margin x orders per year x expected years. Prefer observed
  cohort value to 12 months over a formula with a guessed lifespan.
- Fixture anchors: Rimal's average order is AED 138 at 58% gross
  margin, so one order gives about AED 80 of margin; Sahaab's twelve
  month patient value is AED 4,200; Daleel's annual contract averages
  AED 1,450 and 31% of first-time customers book again within twelve
  months; Tharwa's average client is AED 30,000 a year for 3.4 years.
- Allowable CPA = LTV x margin share the client will reinvest.
  State the assumption `[judgment]`, for instance reinvest up to 30%
  of 12-month margin.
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

## Worked mini-example
Rimal January cohort: 410 new customers; month-3 repeat 34%, month-6
repeat 46%; but those acquired through a 20% discount repeat 22% at
month 3 against 41% for full price. Blended CPA looks fine; the
discount channel's value is lower than its CPA suggests. Action:
allowable CPA for discount-led traffic is set at 60% of that for
full price.

## Failure modes
- LTV on revenue, not margin.
- Survivor view: averaging only customers still active.
- Cohorts too small to read; widen to quarters.
