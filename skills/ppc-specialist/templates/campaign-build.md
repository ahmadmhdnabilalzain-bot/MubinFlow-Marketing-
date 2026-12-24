# Template: campaign-build

Use with the platform playbooks (Google Search, Performance Max, Meta,
and the others). One build sheet per platform. It must be complete
enough to upload without asking a question. Fill every field: a value, or "Not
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
| `marketing-analyst` | check tracking evidence and imports | YYYY-MM-DD |
```

## Traps

- **A field filled to look finished.** "Not known:" with a way to find
  it beats a guess. A guessed bid target or budget is uploaded as fact.
- **Upload state.** Every campaign leaves paused; the release step
  turns on, never the author. A sheet that says "enabled" at upload
  breaks the release rule.
- **Budget arithmetic.** Add the daily budgets and compare with the
  plan cap before sign-off. Google may spend up to twice a daily
  budget on one day, so the monthly cap is the check, not the day
  [S15900].
- **Attribution window drift.** Meta sets it per ad set [S173]. One
  ad set on 1-day click beside others on 7-day click makes the
  campaign table unreadable; write one window for judging.
- **Time zone and currency.** Both are fixed when the account is
  made and cannot be changed later; check them on the first row,
  before anything is built [judgment].
- **Primary actions.** Only primary actions drive bidding [S4273]. A
  page view marked primary trains the bid on traffic, not leads.
- **Arabic fields.** Each Arabic keyword, negative and headline needs
  an English gloss, or the reviewer cannot object to it.
- **Tracking evidence.** A tick without a date, tester and place is
  not evidence. Hours 4, 24 and 72 are written before launch, not
  after the first bad day.
- **Copied rows.** A repeated ad or ad group keeps the previous row's
  URL by habit. Re-read the final URL on every row.

## Choosing

- **One sheet per platform, not one sheet for all.** Platforms differ
  in bid and attribution fields; a combined sheet hides the blanks.
- **Campaign budget or ad set budget (Meta).** Campaign budget when
  ad sets are alike and the platform may move money; ad set budget
  when each audience must get a fixed spend, as in a split test
  [judgment]. Write the reason in the sheet.
- **Full sheet or short sheet.** Use the short form only for a
  change to a live account (one campaign, one test); a new account
  or a new platform always gets the full sheet.
- **Who releases.** The level of release follows the guardrails: a
  change within the stated percentages needs the standing release;
  anything above goes to the performance lead.
- **What not to put here.** Plan reasoning belongs in the plan; the
  sheet carries decisions, not arguments.
