# Seasonality planning

Verified: 2026-12-14 (forecasting textbook pages read that day
[S19608]; the UAE calendar lines keep their earlier readings).

## When to use

Any account whose demand, capacity or cost moves by month, event or
weather. Skip only for steady-demand businesses, and confirm that from
12 months of data.

## How

1. **Build a demand index.** From the client's 24 months of orders or
   bookings and from Trends for the head terms, compute each month's
   index (month divided by the yearly average). Done when you have a
   12-point curve per product line. With less than 12 months of data
   use search shape as a proxy and label it.
2. **Overlay the calendar.** Mark religious and public holidays,
   school terms, tourism peaks, retail festivals and the client's own
   events. Take Islamic and holiday dates from the
   [uae-market](../../uae-market/SKILL.md) pack (its moving calendar and
   2027 planner files) and keep its wording that they are estimates until
   announced: Ramadan about Monday 8 February 2027, Eid al-Fitr Tuesday
   9 or Wednesday 10 March, Eid al-Adha from Sunday 16 or Monday 17 May.
3. **Overlay capacity.** Index capacity by month (technician hours,
   doctor sessions, stock, delivery slots). Where demand index exceeds
   capacity index, the plan throttles; where demand is below, the plan
   fills.
4. **Plan spend against both.** Raise spend ahead of peaks (lead time
   for search demand is days, for reach weeks); lower it when capacity
   binds. Done when each month has a spend share, a message and a
   capacity note.
5. **Prepare the peaks early.** Landing pages, offers, stock and
   approvals are ready two to four weeks before the peak.

## What the textbook says (read 2026-12-14)

- A seasonal pattern has a fixed, known period (a year, a week); a
  cycle rises and falls with no fixed length, and people confuse the
  two [S19608].
- The seasonal naive method sets each forecast to the last value from
  the same season (next February equals last February). The authors
  use simple methods as benchmarks: any model you build must beat
  them [S19608]. So: before building an index model, compare it with
  "same month last year"; if it does not beat that, use that.
- Ramadan and Eid are tied to the Islamic calendar and move about 11
  days earlier in the Gregorian year [judgment, from the
  uae-market pack's calendar]; a month index treats them as a fixed
  month and smears the peak. Treat them as dated events, laid over the
  index, not as part of it.

## Choosing

- Same month last year (seasonal naive): fits stable demand with one
  clean year; the default benchmark.
- Month index over 24 months: fits two or more years of data; needs
  the events lifted out first.
- Event overlay: fits Ramadan, Eid, sales and festivals; always on top.
- Search-shape proxy: fits under 12 months of data; label it.
Why not the others: a model that cannot beat last year's month adds
cost without skill.

## UAE calendar reference

- **Ramadan**: evening buying and online late at night; day-time ad
  response falls; charity and family themes; many brands change tone.
  Estimated from about 8 February to 9 or 10 March 2027 (uae-market).
- **Eid and holidays**: gifting, travel, long weekends; cancellation
  and delivery cut-offs matter.
- **Dubai retail calendar 2027**: festival dates (Dubai Shopping
  Festival, Summer Surprises, Home Festival and others) are in the
  [uae-market](../../uae-market/SKILL.md) pack, fixed calendar file;
  organisers can change them, so check before committing spend.
- **Tourism**: Dubai received 19.59 million international overnight
  visitors in 2025, with December and January the busiest months
  [S25]. Visitor demand peaks in winter; resident demand in summer shifts
  as many residents travel. [judgment on the resident effect]
- **Weather**: air-conditioning and cleaning demand rise from April to
  September; outdoor events cluster in cooler months. [judgment]
- **Working week**: the federal government works Monday to Friday with a
  short Friday [S26]; private-sector patterns vary; schedule B2B outreach
  Monday to Thursday. [judgment]

## Worked mini-example: Daleel Home Care

Air-conditioning work peaks April to September. Booked jobs now 380 a
month, goal 600 by the end of summer at no more than AED 45 per job.
Index assumed 0.8 in January to March, 1.0 in April, 1.3 in June to
August (from the dispatcher's spreadsheet). With 60 technicians
the capacity cap is near 700 jobs in peak. Plan: pre-peak push in
March for annual contracts (revenue that smooths the troughs); throttle
paid search by capacity from June; shift July spend to contract
renewals, not new one-off jobs.

## Cause-linked offers

A charity tie-in during Ramadan or Eid is allowed only with a licensed
charity, a written agreement, wording on the share given reviewed by the
compliance owner, and client approval, since it changes public output.
No appeal is launched on the strength of a trend. See
[named rejections](named-rejections.md).

## Weekly bands for a seasonal budget

Set bands per metric before the peak, from the client's own weekly
noise, in three bands (green, amber, red): about twice the
weekly standard error each side of the target
(the standard error is the standard deviation of the weekly reads
over the square root of the weeks in the sample).

- Green: inside twice the standard error. Hold; no change.
- Amber: between two and four times. Read the next week; no change
  to spend yet; name the likely cause.
- Red: beyond four times, or amber twice running. Act: move the
  reserve gate, cap the line or pause it, as the roadmap says.

Worked: cost per customer target AED 120, weekly standard error
AED 6. Green AED 108 to 132; amber to AED 144; red above it. One
band set per metric (cost per customer, new customers, repeat share),
each with its action and owner. Gates that release a reserve are in
[forecast](../playbooks/budget-forecast.md) step 9. [judgment]

## Choosing

- 24 months of orders available: build the index from orders, use Trends
  only to check the shape.
- Under 12 months of data: use search shape as a proxy and label it.
- Event-driven demand (Ramadan, back to school, retail sales): plan the
  ramp weeks before and the tail after, not only the peak.
- Weather- or tourism-led demand: size residents and visitors separately.
- Moving dates: take them from the UAE market pack's calendar and plan
  with a one-day window either side until the date is announced.
- Capacity-bound business: the peak is a capacity plan first and a
  marketing plan second.

## More traps

- Using last year's dates for a moving holiday.
- Planning spend flat across weeks whose auction cost differs.
- Ignoring the quiet weeks that follow a peak.

## Failure modes

- Applying last year's dates. Re-check every year.
- Planning the campaign for the peak itself; by then the audience is
  choosing, not discovering.
- Ignoring capacity: paying to generate leads you cannot serve.
- Treating Ramadan as one block; behaviour changes between week 1,
  the last ten nights and Eid.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
