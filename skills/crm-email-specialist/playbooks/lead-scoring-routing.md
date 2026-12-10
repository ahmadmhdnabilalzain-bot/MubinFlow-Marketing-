# Playbook: lead scoring and routing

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

## Decision points

- Score high but fit low (a student with a hundred clicks): do not route.
- Fit high, engagement nil (a target account): route to account-based
  outreach, not to nurture email.
- Small teams: two grades are enough; avoid ten-tier models.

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
