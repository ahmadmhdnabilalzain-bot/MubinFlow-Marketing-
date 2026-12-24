# CRM send calendar for the UAE: windows, holidays, suppression

Verified: 2026-12-14

Read when planning a quarter or a year of sends, or when a date moves.
Dates live in [uae-market](../../../uae-market/SKILL.md) (calendar
files and the 2027 planner); the working-hours and channel table is in
the [UAE file](../../uae.md). This file turns them into a calendar a CRM
can run: layers, rules, suppression, and the late-announcement drill.

## When to use, and when not

Use to build the annual send calendar for a client and to review it
each quarter. Do not use for a single campaign's creative timing
([launch send](../../playbooks/launch-send.md)) or to state a date as
fact: every moving date is an estimate until announced.

## 1. The four layers

Build the calendar as layers so one change moves one layer.

1. **Law and platform windows** (never move for a campaign): marketing
   SMS 07:00 to 21:00 [S35], telemarketing 09:00 to 18:00 (Resolution 56
   Art 5(3) [S31]); working rule for SMS and WhatsApp promotion 09:00 to
   18:00 until the client confirms the wider window in writing
   ([electronic marketing](../../../compliance/electronic-marketing.md)).
2. **Public holidays**: New Year 1 January, Eid al-Fitr from 1 Shawwal
   (4 days when Ramadan has 30), Arafah 9 and Eid al-Adha 10 to 12
   Dhu al-Hijjah, Hijri New Year, the Prophet's birthday, National Day
   2 and 3 December; the Islamic ones by moon sighting; a holiday is not
   moved when it meets the weekend or another holiday [S10102].
3. **Seasons and retail events** from the Dubai calendar (Dubai Shopping
   Festival, summer, back to school, White Friday): dates in
   [calendar-fixed](../../../uae-market/calendar-fixed.md). They are
   per-emirate or per-retailer events; ask whether the client takes part.
4. **Client moments**: launches, renewals, stock, payroll weeks. These
   are the only layer the client owns.

## 2. Rules per layer

1. **Date-lock**: copy that names a day for a moving holiday ("Eid
   is on Tuesday") is held until the announcement. Before it, write
   "before Eid" and give real delivery cut-offs as dates. Done when no
   scheduled message names an unannounced day.
2. **Two versions** for the Eid and Arafah windows: build both
   candidate dates now, approve both, schedule neither with a date in
   the copy. After the announcement, release the right one.
3. **Holiday day itself**: no promotion on a public holiday morning;
   service replies and order messages continue. Promotions resume at
   the window the client's customers keep (ask: many private companies
   close only on Sundays, others Saturday and Sunday; see the
   [working week](../../../uae-market/working-week.md)).
4. **Ramadan**: the working-hours rule moves; email after iftar about
   20:30 to 22:30 (nothing after 22:30), WhatsApp and SMS
   promotion inside the 09:00 to 18:00
   rule at an afternoon slot, no daytime food imagery in consumer
   sends, and no promotion at iftar itself [judgment, test per client].
   Confirm the client's own Ramadan hours; the sector's reduced
   working hours were not read for this file [unverified].
5. **Last 10 nights and Eid week**: lowest attention for promotion in
   many sectors, highest for gifting, travel and food orders
   [judgment]. Set a per-client rule: gifting flows start three weeks
   before; promotion volume tapers in the last ten nights; service
   volume is never capped.
6. **Summer** (many residents travel [unverified]): shift offers to
   stay-and-save and indoor services; cap sends to contacts whose last
   open or click is older than 60 days.
7. **National Day and New Year**: a two-day holiday for National Day
   [S10102]; the weekend before is a campaign slot, the holiday a
   suppression day for promotion.
8. **Payroll weeks** lift response for some consumer sectors
   [judgment]; test, do not assume.

## 3. Suppression table (copy per client)

| Window | Email | WhatsApp promo | SMS promo | Service |
|--------|-------|----------------|-----------|---------|
| Holiday day | hold | hold | hold | send |
| Friday congregation | hold | hold | hold | send |
| Iftar (Ramadan) | hold | hold | hold | send |
| Outside 09:00-18:00 | 08:00-21:00 if opted in | hold | hold | send |
| Unannounced date in copy | hold | hold | hold | hold |
| Open complaint | hold | hold | hold | send |

Mark each hold with its owner. The 09:00 to 18:00 rule is the
working rule; the client may confirm a wider SMS window in writing.

## 4. The late-announcement drill

Moving dates arrive by announcement and can shift by a day. Run this
drill the moment a date is confirmed or changed:

1. List every scheduled and flow message whose copy or timing depends on
   the date (a query on tag `date_locked`).
2. Pause those, release the matching approved version, and re-check
   cut-offs and delivery promises against the client's carrier.
3. Compare the new calendar with the one in the sheet; update the sheet
   and tell the client what moved.
4. Confirm no send went out with the old date; log the check.

## 5. Build it in the CRM

- Tag each message `layer` (law, holiday, season, client) and
  `date_locked` (yes or no); the drill is then one query.
- Hold lists, not manual pauses: a holiday suppression list that every
  promotional send excludes, filled from the calendar.
- A single calendar sheet per client, reviewed each quarter with the
  next two quarters visible.

## Choosing

- **Full four-layer calendar** fits retail, F&B, travel and any client
  with seasonal revenue. Does not fit a B2B firm with six sends a
  year: use the date-lock rule and a one-page list.
- **Two-version Eid pairs** fit a client who sends in the window and
  can approve twice. Not for a client with no approver on holiday: send
  nothing date-bound.
- **Holiday suppression lists** fit any programme with automation.
  Near alternative: pausing by hand; not chosen because someone
  forgets on the day.
- **Event-led sends** (Dubai Shopping Festival, White Friday) fit
  clients who take part; do not copy a competitor's slot without
  checking their own offer dates.

## Quality gate

Pass when: the four layers are filled for the next two quarters; no
scheduled message names an unannounced day; every message has
`layer` and `date_locked`; the suppression table is on the sheet with
owners; the drill has been rehearsed once on a test date; sources and
estimate labels are on every moving date.
