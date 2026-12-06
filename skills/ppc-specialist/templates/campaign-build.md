# Template: campaign-build

Use with the platform playbooks (Google Search, Performance Max, Meta,
and the others). One build sheet per platform. A person must be able to
upload it without asking a question. Fill every field: a value, or "Not
known:" and how it will be found, or "Not applicable:" and why.

```
# Campaign build (`campaign-build`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `ppc-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `paid-media-plan` v<n>, `copy-deliverable` v<n>,
  `design-deliverable` v<n>, `keyword-map` v<n>
- Reviews: `marketing-analyst`: agree | change | object, YYYY-MM-DD
- Sign-off: `performance-lead`, YYYY-MM-DD
- Release: who, YYYY-MM-DD, level <n> | standing release <name>

## Account settings
- Platform and account name; currency (AED); time zone.
- Tracking template and UTM rules (measurement pack naming).
- Attribution setting and conversion actions, primary flags.

## Campaign table
- One block per campaign: name, objective, status at upload (paused).
- Bid strategy and target; daily budget (AED); start and end dates.
- Locations and location option; languages; schedule; devices.

## Ad group or ad set table
- Name, audience or keyword theme, bid or cost control, placements,
  optimisation event, attribution window.

## Targeting detail
- Keywords with match type; negatives with level; audiences with size
  and window; exclusions. Each item names its source row.

## Ads
- One row per ad: final URL with UTM, headlines and descriptions (or
  primary text) with character counts, assets by `design-deliverable`
  id, pins, call to action, language.
- The `copy-deliverable` id and version each ad comes from.

## Extensions and assets
- Sitelinks, callouts, call, location, price, lead form: text and URL.

## Tracking verification
- Result of the tracking check: tag, event, test date (YYYY-MM-DD),
  tester, evidence.

## Policy review
- Sector category, restricted terms checked, permits or approvals
  attached (numbers where the sector needs them).

## Launch conditions
- Go-live date and time; guardrails; who releases; checks at hours 4,
  24 and 72; any capacity or stop rule that applies.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| risk, decision or dependency | agent id or role | YYYY-MM-DD |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `marketing-analyst` | check tracking evidence and imports | YYYY-MM-DD |
```
