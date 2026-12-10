# Template: campaign-build

Use with the platform playbooks (Google Search, Performance Max, Meta,
and the others). One build sheet per platform. A person must be able to
upload it without asking a question. Fill every field: a value, or "Not
known:" and how it will be found, or "Not applicable:" and why. A
repeated item (campaign, ad group, ad, extension) gets every field on
every item. The structure is the fenced block.

```
# Campaign build (`campaign-build`)

- Client: client name
- Version: v<whole number>, YYYY-MM-DD
- Author: `ppc-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `paid-media-plan` v<n>, `copy-deliverable` v<n>,
  `design-deliverable` v<n>, `keyword-map` v<n>
- Reviews: `marketing-analyst`: agree | change | object, YYYY-MM-DD
- Sign-off: `performance-lead`, YYYY-MM-DD
- Release: one named person, YYYY-MM-DD, level <n>

## Account settings
- Platform; account name; currency (AED); time zone.
- Tracking template; UTM rules (measurement pack naming).
- Conversions: each action, primary or secondary, and what counts.
- Attribution: setting and window (Meta: per ad set; one window for
  judging results, recorded by the name shown in the account).
- Ownership and access: portfolio owner, agency role, two-factor on,
  domain status, account spending limit and its reset date.
- Meta budget type (campaign or ad set) and reason.
- Economics: allowed cost per lead or result, from the plan.

## Campaign table
- For each campaign: name; objective; status at upload (paused);
  bid strategy and target; daily budget (AED); start date and end
  date (YYYY-MM-DD, or "Not applicable:" if always on); location and
  location option; language; schedule; devices; expected conversions
  a month.
- Budget check: the daily budgets added up against the plan cap.

## Ad group or ad set table
- For each ad group or ad set: name; audience or keyword theme; bid or
  cost control; placements; optimisation event; attribution window.
- Meta: bid strategy (highest volume, highest value, cost per result
  goal, ROAS goal or bid cap) with the figure and the reason.

## Targeting detail
- Keywords: each with match type and the `keyword-map` row it comes
  from; a gloss in English for any Arabic term.
- Negatives: each with its match type and level; a gloss in English
  for any Arabic negative.
- Broad match: used or not, and the rule for using it.
- Audiences: each with size and window, or "Not applicable:".
- Exclusions.

## Ads
- For each ad: final URL (UTM comes from the account tracking
  template); no spaces in it; headlines and descriptions (or
  primary text) with character counts; assets by `design-deliverable`
  id and version, or "Not applicable:"; call to action; language;
  the `copy-deliverable` id and version it comes from.
- Message match: what the page repeats from the ad, and claims checked.

## Extensions and assets
- For each sitelink, callout, call, location, price or form: type,
  text, URL or number.

## Tracking verification
- For each check: tag or event, test date (YYYY-MM-DD), tester,
  result and where the evidence is.

## Policy review
- Sector category; restricted terms checked; permits or approvals
  attached with numbers, or "Not applicable:" and why.

## Launch conditions
- Go-live date and time (YYYY-MM-DD HH:MM); the release it needs.
- Checks at hours 4, 24 and 72.
- Stop rules: each trigger and the safe stop that follows.
- Seasonal rule: any peak or capacity limit that changes spend.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| risk, decision or dependency | agent id, client or named person | date |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `marketing-analyst` | check tracking evidence and imports | date |
```
