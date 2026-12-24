# Playbook: the annual plan and the 360 launch

Produces the year's calendar and, for each launch in it, a cross-medium
sequence. It feeds the `roadmap-90d` (the next quarter in detail) and
the `marketing-strategy` (the year in one page).

## Trigger

A new year or a new financial year starts; a launch is announced; a
client asks "what do we do all year". Plan in October for the next
calendar year, so the March and May peaks have their lead times.

## Inputs

Signed `marketing-strategy` and KPI tree; `measurement-plan`; the
client's 24 months of orders or bookings; capacity by month; the
[uae-market](../../uae-market/SKILL.md) 2027 planner and moving
calendar; [seasonality planning](../frameworks/seasonality-planning.md).

## Steps

1. **Fix the year's money first.** Annual media budget, margin per
   line, capacity by month. If a figure is not in the brief, ask through
   the Account Manager or label an assumption
   ([figures not given](../checklists/figures-not-given.md)). Done when
   the year has a revenue target traced by arithmetic, not a wish.
2. **Lay the demand curve over the calendar.** Index each month, then
   mark fixed dates (National Day 2 and 3 December, the shopping
   festivals) and estimated dates (Ramadan, both Eids, Hijri New Year).
   Hold a three-day flexible slot either side of each estimate
   [judgment, from the planner]. Done when every moment has a date, a
   grade (fixed or estimate) and a source.
   **Calendar shift check.** The fasting month starts about eleven days
   earlier each year, so its days fall in different months. Compare
   days per month inside the window this year and last
   (`node scripts/window-overlap.mjs`, four dates), then re-weight each
   month's phasing by the change instead of copying last year's
   shape; scale the other months so the year still sums to the
   budget. Done when a changed month shows before and after. Worked
   case: [Nujum Tutoring](../examples/calendar-shift-nujum-tutoring.md).
3. **Choose the moments to own, and the ones to skip.** A moment is
   owned when it passes three tests: the audience is in market, the
   client has capacity, and the offer can win it. Aim for three to five
   owned moments a year; the rest get steady always-on work. Done when
   skipped moments are listed with a reason (the "will not do" list).
4. **Split the year into phases and set the cash rhythm.** Prime,
   peak, harvest, reset. Spend rises two to four weeks before a peak
   (search demand reacts in days, reach in weeks) and falls where
   capacity binds. Done when each month has a spend share, a message and
   a capacity note ([budget forecast](budget-forecast.md)).
5. **For each owned moment, run the 360 sequence** (next section).
6. **Add the year's test and review cadence.** One test per quarter
   at least ([test and learn](../frameworks/test-and-learn.md)); the
   quarterly reset in [review and refresh](review-refresh.md).
7. **Write one page**: the calendar strip, the owned moments, the
   money by phase, the approvals strip, the will-not-do list.

## The 360 launch sequence

A 360 launch gives each medium one job and one date, working back from
launch day (L).

1. **Name the one thing the launch must do** (a number: units, leads,
   store visits) and the single message that carries it.
2. **Allocate a job per medium.** Reach and fame: out-of-home, video, PR
   (client's own), creators (unsold until talent signs up). Consideration:
   search, social, retail. Action: search, Business Profile, WhatsApp,
   marketplace and store. Owned: site, email and WhatsApp to consented lists
   (client's own task). Label organic against paid ([organic and
   paid](../frameworks/organic-and-paid.md)).
3. **Work back from L with each medium's lead time.** Longest first:
   regulator or permit approvals, outdoor booking and permits
   ([out-of-home](../../out-of-home/SKILL.md), approvals file; a reseller
   quoted 5 to 10 working days to start and 2 to 4 weeks for landmark
   screens, so budget the longest layer plus two days of slack),
   advertiser permits for creators (S57), film and print production,
   PR embargoes, retail listing dates. Done when no date depends on an
   unanswered approval.
4. **Sequence the medium order** (see
   [sequencing](../frameworks/sequencing-and-refresh.md)): seed with
   owned and creators or PR, then launch reach, then retarget, then
   capture search at peak with budget and landing pages ready. Never
   switch on reach before the landing page, tracking and stock exist.
5. **Make the measurement fit the mix.** Unique codes and phone numbers
   for out-of-home and radio, holdout areas where the geography allows,
   search lift as a read, conversion lift where audience size allows
   (S12). Say in advance what result counts as a pass.
6. **Write the approvals strip**: item, approver (client, compliance
   owner, authority), lead time, date needed, date due. The client
   submits; the agent prepares.
7. **Run the launch war-room rhythm**: a daily written check in the
   first week with the Performance Lead; stop and scale triggers
   written before launch.

## Common failures

- Calendar by copy: last year's dates reused. Detect: a Hijri date
  stated as fixed. Fix: grade every date.
- Reach live before the page. Detect: launch day clicks, no tracking.
- Ten moments owned, none funded. Fix: the three-test rule.
- Approvals discovered in the last week. Fix: the strip, built first.

## Worked example: Rimal Roastery, Ramadan and Eid 2027

Goal: AED 400,000 a month within nine months (fixture). Ramadan is
about 8 February to 9 or 10 March 2027 (estimate), Eid al-Fitr the day
after, so gifting peaks in the last ten days. Owned moments: Ramadan
evening buying, Eid gifting, December gifting; National Day is skipped
(reason: no offer fit, stock is held for gifting). Work back from a
launch on 8 February, labelled estimate with a three-day slot: gift
box artwork and creator permits by mid-January, boards not used (media
AED 35,000 a month cannot carry a boards plan), evening-weighted paid
social from L, the client's own email send to the 6,100 consented
addresses at L plus 1 [judgment]. Pass line: blended efficiency of at
least 4, as the brief sets. The client confirms the dates once announced.

## Effort

Two days for a new year; half a day to roll it each quarter.
