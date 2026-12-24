# Playbook: the launch-readiness gate

Verified: 2026-12-14 (learning guides re-read: [S18201], [S18202];
UAE time zone [S18229]).

**Trigger.** Any campaign, new channel or major change about to spend
its first dirham, and every seasonal relaunch.
**Inputs.** `campaign-build`, `paid-media-plan`, `landing-page-spec`,
`measurement-plan`, the compliance review.
**Output.** A pass or hold, using the
[launch-readiness checklist](../checklists/launch-readiness.md).

The gate exists because a launch cannot be repaired afterwards in the
data: spend without tracking is lost learning.

## The five blocks

1. **Tracking.** Conversion events fire once, count the outcome the
   client values, and arrive in the platform and the analytics tool.
   The client's own person places a test call, WhatsApp click and form
   submission and sends the evidence; see each in the platform within
   the expected delay. Server-side or
   offline paths are ready for lead outcomes
   ([lead quality loop](lead-quality-loop.md)).
2. **Budgets and limits.** Daily budgets, monthly caps and the payment
   method match the approved figure; alerts and stop-losses are
   written ([risk controls](../frameworks/risk-controls.md)).
3. **Policy and claims.** Ads and pages comply with platform policy
   and sector rules; restricted claims have the approval the Account
   Manager confirms (healthcare and finance carry extra rules in the
   shared compliance pack). Done when approvals are recorded by date.
4. **Creative and languages.** Enough angles live (at least three per
   channel), formats fit the placements, variants in every language the
   order names are correct, final URLs resolve with UTM parameters
   ([measurement pack](../../measurement/SKILL.md)).
5. **Landing page and follow-up.** The page loads fast on mobile and
   the form or WhatsApp link works; a named human responds within the
   target time; out-of-hours handling exists; spam filtering is
   configured.

## Rank of a fail

Rank a fail by what it breaks and flag as blocking only what stops a
safe launch: money first (who pays, the bid or cost control), then
measurement (each event once, the server-side conversion feed), then
policy and follow-up. Budget split and audience exclusions are notes
with an owner and a date. The full order is in the
[checklist](../checklists/launch-readiness.md).

## Steps

1. Ask the specialist for the evidence per item (screenshot,
   event-log line, test lead id). Done when each item has evidence.
2. Run a **test conversion of each kind** and a **budget dry
   run**: confirm the daily budget and shared budget settings.
3. **Mark each item** pass, fail or waived. A waiver needs your name,
   the reason and a date to close it.
4. **Hold** if any money, measurement, policy or follow-up item
   fails. Other
   fails may launch with a dated fix and a lower budget.
5. **Launch at a reduced budget** (about 50 to 70 per cent) for the
   first week for any new automated campaign [judgment].
6. **Schedule the first review** for 72 hours after launch and the
   first full read after one conversion cycle.

## Choosing

- Tracking unproven by a real test: do not launch; no other block
  offsets it.
- Budget below what the learning guides need (about 50 Meta results a
  week after an edit [S18201]; 30 Google conversions to judge,
  50 for Target ROAS [S18202]): launch as a labelled test, not a
  channel.
- A client who cannot answer leads in the stated time: hold the launch
  date, not the gate.
- A restricted claim without approval on record: stop.

## Decision rules

- Never launch without tracking verified by a real test.
- Never launch where the client cannot answer the leads inside the
  stated time.
- Never launch a restricted claim without approval on record.
- Launch days: avoid Friday afternoon and the day before Eid when the
  client's people are not there to answer leads.

## Failure modes

- A gate passed by checking boxes, not evidence.
- Launching with a learning-phase budget too small to exit learning
  ([automation governance](../frameworks/automation-governance.md)).
- Missing the time zone: platform reports in the account time zone;
  the UAE is UTC+4 with no daylight saving [S18229].

## Effort

Thirty to sixty minutes with the specialist.
