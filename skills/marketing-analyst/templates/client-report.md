# Template: client-report

Produced by the Marketing Analyst, reviewed by the Managing Director,
signed off by the Account Manager, who prepares it for release. The
Analyst never sends it to the client. Playbook:
[monthly client report](../playbooks/monthly-client-report.md).

```
# Monthly client report (`client-report`)

## Client part (the only part released to the client)

- Client: <client name>
- Period: <month, YYYY-MM, or the content period's dates>

## Executive summary
- Result against goal: one line, units and AED, source named.
- Reasons: two lines. Biggest risk: one line.
- Decision requested from the client: the decision, or "None".
- Next month's plan: one line.

## Results against goal
| KPI | Goal (unit, date) | Actual | Gap | Pace | Status | Source |
- KPI status: ahead | on track | behind | not measurable yet. Source: client's
  log | platform | analytics.
- Budget pacing: media spend to date against budget (AED, percentage).
- Comparison basis: periods and how holidays were aligned.
- Bridge from the figure quoted before (only when a figure differs
  from the one quoted): figure quoted; each cause on its own line with
  its effect; new figure; one basis throughout.

## Channel performance
| Channel | Spend (AED) | Outcome | Cost per outcome | Change | Note | Source |
- Outcome carries its unit; cost per outcome is in AED.
- Source: client's log | platform | analytics.
- Media spend as the platform billed the client; we take nothing from it.

## The story of the month
- Two or three insights; for each: what (numbers, window), so what (AED or
  units), now what (action, owner, date), evidence (the figure or visual).

## Learnings and tests
| Test or learning | Result | Decision | Owner | Due |
- Null results and misses included, each with the next step.
- Owner here is us or the client's own person, never a seat name. Each
  next step has one and a date (YYYY-MM-DD), or it is struck out.

## Recommendations
| Recommendation | Owner | Cost (AED) | Effect | Deadline | Client decides |
- Ranked. Deadline is YYYY-MM-DD. Client decides is yes or no.

## Next month
- Priorities: a list. Calendar events: a list (Ramadan, Eid, school terms).
- Risks: a list, each with what we do about it.

## Appendix
- Definitions: each metric used, and where its definition lives (a link).
- Sources: each with its date pulled (YYYY-MM-DD).
- Known gaps: each with its size.
- Arabic summary: where the client chose Arabic for the order, with the
  whole report in it ("Not applicable:" otherwise).

## Internal part (never shown to the client)

- Version: v<n>, <YYYY-MM-DD>
- Author: `marketing-analyst`
- Status: draft | in review | changes requested | signed off | released |
  superseded
- Built from: `performance-report` v<n> (the weeks), `paid-report` v<n>,
  `lifecycle-report` v<n>, `social-report` v<n>
- Reviews: `managing-director`: agree | change | object, <YYYY-MM-DD>
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Release: <who>, <YYYY-MM-DD>, level <n> | standing release <name>

## Open items
| Item | Owner | Due |

## Hand-off
| To | What they do next | By |
| `managing-director` | <reviews the report> | <YYYY-MM-DD> |
| `account-manager` | <sign off and prepare for release> | <YYYY-MM-DD> |
```

Fill every field; write "Not known:" and how it will be found where a
value does not exist yet.

Arabic executive summary (when the client chose Arabic):
Five lines, in this order: outcome, return, channel or emirate,
basis, decision. Each carries its figure and unit.
- Modern Standard Arabic, plain, written for the reader, not
  translated word by word. "Orders rose 30%", never "doubled".
- One digit style from the first line to the last (Arabic-Indic
  ٠١٢٣ or Western 0123), agreed with the client and written in the
  plan. Units beside every figure (درهم، ٪).
- Currency, tax and clock basis in line four.
- Tables read right to left: set `dir="rtl"` on the block, put the
  first column on the right, keep Latin product names whole inside
  an isolate (`<bdi>`), and let numbers run left to right.
- No names, phones or emails; point to the client's own CRM view.
Worked: [Rawnaq](../examples/arabic-summary-wajeeh.md).
