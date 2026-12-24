# Optimisation plan template

Artifact `optimisation-plan`. Producer: `performance-lead`. No sign-off:
it is the weekly decision record, acted on by the SEO, PPC, CRO and
CRM-email specialists, the Account Manager, the Project Manager and the
Web Developer. Method: [weekly review](../playbooks/weekly-review.md).
Worked example: [Daleel weekly plan](../examples/daleel-optimisation-plan.md).

```
# Optimisation plan (`optimisation-plan`)

- Client: client name as in the brief
- Version: v<n>, YYYY-MM-DD (one per week)
- Author: `performance-lead`
- Status: draft | superseded
- Built from: `performance-report` v<n>, `lifecycle-report` v<n>,
  `paid-report` v<n>, `ranking-report` v<n>, `budget-allocation` v<n>

## Week and verdict
- Week: start and end dates (YYYY-MM-DD), UAE time.
- Excluded days: the dates left out of rate reads, and why (lag).
- Verdict: ahead | on track | behind | at risk, with the one number
  that decides it.
- Main risk: one line.

## Reconciled position
- Business-side result: this week, last week and month to date, each a
  count with its date window, the source of the count, and the goal.
- Platform-claimed against business-side: the ratio and the measurement
  pack tolerance it is held against.
- Cause of the gap: what makes the platform count differ from the
  business count.
- Deflated return: a number per channel, or "Not applicable:" and why.
- Month-end forecast: low, base and high, the run rate and the driver.
- Pacing: one line per channel: planned spend to date in AED, actual in
  AED, the ratio, and the cause of a ratio outside 0.85 to 1.10.

## Channel status
- One entry per channel, named as in the diagnoses, with: status
  (green | amber | red), spend month to date in AED, daily budget in
  AED or "Not applicable:", cost per qualified result in AED or "Not
  applicable:" where there is no spend, deflated return or "Not
  applicable:", marginal return, "Not known:" or "Not applicable:"
  where there is no spend, learning state, the date of the last edit
  (YYYY-MM-DD) or "Not applicable:", and a note: one line on the context
  or cause.

## Diagnoses
- One entry per red or persistent amber channel, with: channel (named
  as in the status), layer (tracking, traffic, creative, offer, landing
  page, follow-up), evidence, and the test that rules it in or out.

## Decisions this week
- At most three decisions, each with: the change (from what to what, by
  how much), why (the number and the layer), one owner (agent id), due
  date, the metric, the read date (YYYY-MM-DD) and the reversal rule.

## Not changing
- Items held and the reason: channels in learning, tests still reading,
  noise-level moves.

## Boundaries this week
- Did alone: what I changed or ordered on my own authority, each with
  the date.
- Prepared for release: what waits for a release, and who releases it
  (the client through the Account Manager, or the Managing Director).
- Will not do, and who does it: stopping another role's channel, spend
  above a limit, speaking to the client, promising a result; name the
  channel owner, the Managing Director (spend) or the Account
  Manager. Empty lists say "None".
- Authority levels: [Acting alone](../SKILL.md#acting-alone).

## Tests and lead quality
- Tests running: test, metric, status and next read date.
- Lead quality: median response time in minutes, the target response
  time in minutes, qualified rate, spam rate and the outcome-upload
  status.

## Actions by specialist
- One block per specialist (`seo-specialist`, `ppc-specialist`,
  `cro-specialist`, `crm-email-specialist`), each with four parts:
  do this week (exact object, exact edit, due date), do not touch,
  report back (metric, day, format) and dependencies. An empty part
  says "Nothing to report". The `crm-email-specialist` block is used
  only for a client's own sends: we sell no email or WhatsApp campaigns.

## Message for the account manager
- Verdict: one line.
- Changing: one line.
- Need: what we need from the client, one line.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| Risk, alert, ask of the client or unknown | agent id or role | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `seo-specialist` | Actions in its block | YYYY-MM-DD |
| `ppc-specialist` | Actions in its block | YYYY-MM-DD |
| `cro-specialist` | Actions in its block | YYYY-MM-DD |
| `crm-email-specialist` | Actions in its block | YYYY-MM-DD |
| `account-manager` | Takes the message and asks to the client | YYYY-MM-DD |
| `project-manager` | Updates dates and dependencies | YYYY-MM-DD |
| `web-developer` | Page or tag work named in a block | YYYY-MM-DD |
```
