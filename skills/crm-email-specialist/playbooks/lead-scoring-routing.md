# Playbook: lead scoring and routing

**Advice only: not a service we sell.**

Verified: 2026-12-06

Trigger: more than about 30 leads a month, sales complaining of lead
quality, or a CRM with no priority. Below that volume, route all leads
to a person and skip scoring. [judgment]

Inputs: `optimisation-plan` (weekly decisions), closed-won and closed-lost data,
form fields, CRM, `lifecycle-map`.

## Steps

1. Define a qualified lead with sales, in writing (for Tharwa Advisory:
   a company with at least AED 3 million turnover that has booked a
   discovery call). Done when sales signs the definition.
2. Build two scores, not one: fit (who they are: size, sector, role,
   location) and engagement (what they did: forms, meetings, replies,
   pricing-page visits). HubSpot's tool models both, with limits per
   group and decay for old events [S31]. Done when each criterion has a
   point value and a cap.
3. Calibrate from data: take the last 50 won and 50 lost (or all if
   fewer). Weight criteria where win rates differ most. With fewer than
   30 wins, mark weights as a starting guess and review in 90 days.
   [judgment]
4. Add decay: engagement points fall after 30 days of silence
   [judgment]; HubSpot supports decay on scored events [S31]. In Zoho
   use scoring rules, each between -100 and 100 [S52].
5. Set thresholds: A to C for fit and 1 to 3 for engagement as HubSpot
   does [S31]. Route A1 and A2 to a person at once; B and C to nurture.
   Done when each cell of the grid has an action.
6. Routing rules: by territory, language (Arabic or English speaker),
   product, then round-robin among available staff. Done when an
   unassigned lead pings the manager after 15 minutes.
7. Speed-to-lead rule: first human touch within 5 minutes in working
   hours for high intent, within 30 for others; outside hours, an
   automatic reply that states the next working-hour contact time.
   [judgment; the research behind it shows steep decay inside an hour
   [S24]]. Done when response time is on a weekly dashboard. The
   portal-lead speed rule and routing are in industry-playbooks
   lead-platforms.md ([industry-playbooks](../../industry-playbooks/SKILL.md)).
8. Feed back: monthly, compare score bands to outcomes; move weights.

## Base-rate check before routing

A good score on a rare outcome still flags mostly the wrong people.
Worked example: 1,000 leads a month, 4 per cent become customers (40).
A score that catches 90 per cent of buyers and wrongly flags 10 per
cent of non-buyers flags 36 buyers and 96 non-buyers: only 27 per cent
of "hot" leads buy. [judgment]

1. Compute precision (flagged leads that win, divided by all flagged)
   from the last 90 days. Done when the figure sits on the dashboard.
2. If precision is under 30 per cent and sales cannot call every
   flag within the speed rule, raise the threshold or require both
   fit and engagement to be high. Done when sales capacity covers the
   flagged volume. [judgment]
3. Never describe a score as "likely to buy" without its precision.
   Say "27 in 100 leads at this grade bought last quarter".
4. A model score needs volume. Google's predictive audiences need
   at least 1,000 returning users who did and 1,000 who did not do the
   event in seven days [S115]; most client lists are far smaller, so
   keep points-based scores and check them by a replay test on past deals.
5. A rare, well-fitting trait (a job title) is weak proof when many
   people share it; add a behavioural signal before routing.
6. Keep a watch rule on it (`packages/watch`): a score cannot warn of a buyer
   type it has never seen. Review ten low-scored won deals each quarter.

## Decision points

- Score high but fit low (a student with a hundred clicks): do not route.
- Fit high, engagement nil (a target account): route to account-based
  outreach, not to nurture email.
- Small teams: two grades are enough; avoid ten-tier models.

## High-ticket scoring (private school admissions)

Two scores, both written down; route only when both are high.
- Fit (stated, by the lead): budget band against the fee,
  timeline (within 3 months, 3 to 6, later), year group, curriculum,
  siblings, a complete phone number. Never nationality, a name, an
  accent or a guess from the number.
- Intent (observed, with decay): fees page, prospectus download,
  return visit within 7 days, a reply, a booked tour, a call
  answered. Points halve after 30 days of silence [judgment].
- Weights start as a guess: for example fit 40 for budget and timeline
  together, 20 for year group, 10 each for curriculum and siblings,
  and intent 20 per fees-page view, 30 per reply, 50 per booked tour. Replace
  them after the replay test below.
- Threshold: hot needs fit of at least 60 and intent of at least 50.
- Portal leads: score on the same fit questions asked in the first
  reply; the portal's own "hot" label is a vendor claim.

Base-rate check, Marsa Gate (fictional school): 3,100 leads a month,
62 enrolments (2 per cent), 3,038 others. A score that catches 90 per cent
of enrolments and flags 10 per cent of the rest flags about 56 enrolments and
304 others: 56 of 360 is 15.5 per cent. That is under the 30 per cent
line, so raise the threshold or require both scores. 360 flags a month
is about 16 for each of 22 advisers; publish the 15.5 per cent beside
the grade. Replay test: run the weights on past won deals; review ten
low-scored wins each quarter.

Routing and speed: first human touch within 5 minutes in working
hours (an average of 40 minutes is a defect); an unassigned lead pings
the team lead at 15 minutes; round-robin by language and year group
within adviser capacity (22 advisers, a cap on open hot leads each);
out of hours an automatic reply that names the next contact time.

## Quality gate

Written definition, signed thresholds, routing tested with five dummy
leads, response time visible.

## Output

Lead-scoring section of the `lifecycle-map`.

## Failure modes

- Scoring email opens: inflated by privacy features; see
  [metrics](../frameworks/metrics-after-mpp.md).
- Weights never revisited; sales ignores the score.
- Duplicate contacts splitting score.

## Effort

Two days plus a monthly hour.
