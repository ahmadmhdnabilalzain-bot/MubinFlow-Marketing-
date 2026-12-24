# Template: measurement-plan

Produced by the Marketing Analyst, signed off by the Account Manager.
Written twice: v1 from the client brief before the strategy, v2 after the
strategy is signed off. Playbook:
[measurement plan](../playbooks/measurement-plan.md). KPI definitions,
event names, UTM values and tolerances live in the shared
[measurement](../../measurement/SKILL.md) pack: link, never restate.

```
# Measurement plan (`measurement-plan`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `marketing-analyst`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `client-brief` v<n>, `access-checklist` v<n>; v2 adds
  `marketing-strategy` v<n>, `budget-allocation` v<n>
- Sign-off: `account-manager`, <YYYY-MM-DD>

## Baseline and tracking audit
- Baseline: each figure with its source, window and value (units, AED).
- Audit result: what can be measured today; then one line per fault, each
  with its own severity (blocks decisions | biases decisions | cosmetic).
- Reporting currency, time zone and week start: AED, Gulf Standard Time,
  one weekday.

## Decisions
- Three to five decisions the data must support, each with an owner (agent
  id or role) and a cadence (weekly, monthly or quarterly). A KPI with no
  decision is cut.

## KPI map
| KPI | Events or source | Data source | Target (unit) | Basis |
- Events or source: the event, or the log or system when no event exists.
  Target is a number and unit only; put any note in Basis.
- One row per KPI of `marketing-strategy` v<n>; add none. Target basis is
  one of: client goal, history, benchmark `[judgment]`.
- Kind of each KPI: outcome | driver | diagnostic.

## Growth targets
- The machine's rows for the tier the client chose, shown unchanged
  (the host refuses rows that differ from the targets record). Tier:
  lean | standard | ambitious.
| Measure | Platform | Baseline | Low 30/60/90 | High 30/60/90 | Paid
  apart | Basis | Read by |
- A baseline is a value with its span (28 or 90 days) and the reading it
  rests on, or "no reading yet: the first reading is the baseline".
- A measure the engine could not project is listed with "no basis yet"
  and what is missing; no number is written for it.
- A target is a range with its basis, stated as a target. Standing is
  judged against `low`. A result is never guaranteed.

## Events
- Events to expect and what should exist on the site; what must be built.
  Names come from the measurement pack's event taxonomy.
- Key event: yes or no. Test: how each is verified (debug view, test lead).
| Event | Trigger | Parameters | Key event | Value (AED) | Builder |
- Offline outcomes (phone, WhatsApp, CRM): capture route and expected
  undercount as one percentage (not a range).

## UTM rules
- Allowed values per parameter, case rule, who creates links, where the
  register lives. Campaign names follow the shared naming convention.

## Data sources and joins
| Source | Account id | Route (export or API) | Method | Refresh | Lag | Owner |
- Route is the word export or API; the detail (scheduled pull, Data API)
  goes in Method.
- Join keys; currency rule (AED); time-zone rule (Gulf Standard Time).

## Attribution stance
- Which number answers which question (outcome, channel, campaign).
- Tolerances: the measurement pack's data-quality checklist, linked.

## Consent, privacy and retention
- Banner behaviour; modelling expected (yes/no); retention in months;
  the rule that keeps personal data out of reports.
- Content review: who reviews advertising content before it runs, where
  the sector needs it (agent id or named role), or "Not applicable:".

## Reporting rhythm
- Internal weekly read, client report (content: 48 hours after each
  period; ads: monthly), alert rules, recipients (agent ids).

## Build list
| Task | Owner | Due (YYYY-MM-DD) | Verified by | How verified |
- Verified by is an agent id or a named person with role; How verified is
  the method (debug view, test call).

## Open items
| Item | Owner | Due |

## Hand-off
| To | What they do next | By |
| `web-developer` | <build and test the events> | <YYYY-MM-DD> |
| `ppc-specialist` | <use the UTM rules and conversions> | <YYYY-MM-DD> |
| `seo-specialist` | <use the UTM rules and events> | <YYYY-MM-DD> |
| `crm-email-specialist` | <use the events and UTM rules> | <YYYY-MM-DD> |
| `marketing-strategist` | <check the KPI map> | <YYYY-MM-DD> |
| `performance-lead` | <use targets and rhythm> | <YYYY-MM-DD> |
| `cro-specialist` | <use the events for test metrics> | <YYYY-MM-DD> |
| `social-media-manager` | <use the UTM rules and events> | <YYYY-MM-DD> |
```

Fill every field; write "Not known:" and how it will be found where a
value does not exist yet.
