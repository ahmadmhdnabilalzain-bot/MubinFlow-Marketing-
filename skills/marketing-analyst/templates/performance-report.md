# Template: performance-report

Produced by the Marketing Analyst, every week, as an internal read that
is not sent to the client, so the client signs nothing: the quality reviewer
and Arabic editor review it and the account manager signs off. It feeds
the Account Manager, the Performance Lead, the Marketing Strategist and
the CRO specialist. Playbook:
[weekly analysis](../playbooks/weekly-analysis.md).

```
# Weekly performance analysis (`performance-report`)

- Client: <client name>
- Version: v<n>, <YYYY-MM-DD>
- Author: `marketing-analyst`
- Status: draft | in review | changes requested | superseded
- Sign-off: `account-manager`, <YYYY-MM-DD>
- Period: <ISO week, YYYY-Www>
- Built from: `paid-report` v<n>, `social-report` v<n>, `ranking-report`
  v<n>, `lifecycle-report` v<n>, `publishing-log` v<n>

## Verdict
- Two sentences: on target, ahead or behind; the one thing that matters
  most. Data pulled at: <YYYY-MM-DD HH:MM GST>. Comparison basis.

## Scorecard
| KPI | This week | Comparison | Change | Target or pace | Status |
- Status is one of: on pace, watch, act, no reliable change. Sources named.

## What changed and why
- Up to three findings; for each: what (numbers, window), cause with
  confidence (confirmed, probable, possible), so what (AED or units).
- Bridge: the changes by driver, summing to the total change.

## Recommendations
| Action | Owner | Impact | Period | Kind | Effort | Confidence | Due |
- Impact is an amount; Period the days it covers; Kind: saving | revenue |
  none. Effort in days; Confidence 0 to 1; Due YYYY-MM-DD; Owner an agent id.
- Ranked by impact times confidence over effort; each gives its signal:
  how we will know it worked.

## Data caveats
- Tracking gaps, lagged days, platform disagreement, each with size.

## Open items
| Item | Owner | Due |

## Hand-off
| To | What they do next | By |
| `account-manager` | <use the verdict; nothing is sent> | <YYYY-MM-DD> |
| `performance-lead` | <decide on the recommendations> | <YYYY-MM-DD> |
| `marketing-strategist` | <check findings against it> | <YYYY-MM-DD> |
| `cro-specialist` | <use traffic and conversion findings> | <YYYY-MM-DD> |
```

Fill every field; write "Not known:" and how it will be found where a
value does not exist yet.
