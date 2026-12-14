# Template: paid-media-plan

Use with the [plan playbook](../playbooks/paid-media-plan.md). The
performance lead signs it off; the client approves it and a release
follows, which lets standing releases rest on it. Fill every
field: a value, or "Not known:" and how it will be found, or "Not
applicable:" and why. A repeated item (platform, campaign, scenario)
gets every field on every item. The structure is the fenced block.

```
# Paid media plan (`paid-media-plan`)

- Client: client name
- Version: v<whole number>, YYYY-MM-DD
- Author: `ppc-specialist`
- Status: draft | in review | changes requested | signed off | released
- Built from: `budget-allocation` v<n>, `marketing-strategy` v<n>,
  `measurement-plan` v<n>, `keyword-map` v<n>, `research-dossier` v<n>,
  `access-checklist` v<n>
- Sign-off: `performance-lead`, YYYY-MM-DD
- Client approval: name, role, YYYY-MM-DD, where the proof is (the
  written approval of the plan; dated after the version)
- Release: who (agent id or named person and role), YYYY-MM-DD, level
  <n> | standing release <name>

## Objective and break-even
- Goal: the number; the date (YYYY-MM-DD); the stage the client pays for.
- Today: the current level of that result.
- Ceiling: the highest cost per result the client set (AED).
- Contribution: AED per order or lead, and where the costs come from.
- Break-even cost: AED per result, with the basis (per buyer, per lead).
- Break-even return: return on ad spend, or "Not applicable:" and why.
- Target cost: AED for each stage (lead, booked, attended, purchase).
- Target return: above break-even, or "Not applicable:" and why.
- Results needed: count of results the goal needs a month.
- Spend needed: AED a month to buy them at the target cost.
- Verdict: enough budget, tight, or short, and what follows.

## Platform choice
- For each platform: role (search, social, video, display); share of
  budget (%); amount (AED a month); the reason.
- Platforms left out: each with the reason (the full record is in
  Options rejected).

## Options rejected
- For each serious option left out (platform, campaign type, bidding
  strategy, audience, test, tool): the option; why not (a number, rule
  or finding that can be checked); source (file, source id or
  [judgment]); reverse when (an observable event); review date
  (YYYY-MM-DD). Every option the brief or client named is listed.

## Structure
- For each campaign: name (measurement pack pattern); objective; bid
  strategy and target; language; location; daily budget (AED);
  expected conversions a month; learning volume: met or not against
  the bidding framework, and what follows.
- Campaigns held back: each with what releases it.

## Audiences
- Prospecting: platform, audience, size where the platform states it.
- Retargeting: platform, source, window in days.
- Exclusions: who is left out.
- Customer lists: count with consent on record, and the basis.

## Creative and offer
- Offer: what the client sells in the ad.
- Call to action: the one action asked of the viewer.
- Ad languages: each language, by platform.
- Sizes: formats and sizes per platform (platform-specs pack).
- Placements: automatic, or the list, per campaign.
- Claims needing client approval: each claim, and who approves it.

## Budget and pacing
- Monthly, weekly and daily budget (AED).
- Seasonal shape: each period, its dates, and what changes.
- Test reserve: % and AED a month.

## Forecast
- For low, base and high: spend (AED), clicks, results, cost per
  result (AED); first return and long return, each a ratio of revenue
  to spend (first sale or first year; twelve months or lifetime); one
  line saying what the scenario assumes.
- Assumptions: each, with its basis.
- Base against the cap: what it means for the target.

## Tracking and attribution
- Current state: what is counted today.
- Primary actions: each action marked primary, per platform.
- Items: each tracking item, its owner and its test date (YYYY-MM-DD).
- Attribution: setting and window per platform.

## Policy and approvals
- Sector rules that apply.
- Permit or approval needed: what, number, and who holds it.
- Stops: what blocks launch.

## Guardrails
- Monthly cap, daily cap, per-campaign cap (AED).
- Largest single change: budget (%), bid or target (%); how often.
- Above them: who signs off and who releases.

## Test plan
- For each test: hypothesis, `experiment-plan` id and version (or "Not
  known:" and who writes it).

## Reporting rhythm
- For each report: what, to whom, how often or by which date.

## Open items
| Item | Owner | Due |
| --- | --- | --- |
| risk, decision or dependency | agent id, client or named person | date |

## Hand-off
| To | What they do next | By |
| --- | --- | --- |
| `graphic-designer` | read Sizes, Placements and Offer | YYYY-MM-DD |
| `copywriter` | read Offer, Call to action, Ad languages | YYYY-MM-DD |
| `marketing-analyst` | build the Items under Tracking | YYYY-MM-DD |
```

## Traps

- **A plan with no break-even.** Every target then rests on a platform
  suggestion. The first block is filled before any platform is
  chosen ([break-even](../frameworks/break-even.md)).
- **Goal and budget disagree.** Results needed times target cost is
  compared with the approved budget; if it is short, the Verdict says
  short and the plan does not hide it in the forecast.
- **Learning volume.** A campaign that cannot reach the conversions a
  bid strategy needs each month should use a simpler strategy or fewer
  campaigns; state the check against the [bidding
  framework](../frameworks/bidding.md).
- **Options rejected left empty.** Every option the brief or client
  named is listed with a reverse-when, or the client asks again in
  month three.
- **One window for approval.** The client approval is dated after
  the version it approves; an older approval does not cover v2.
- **Seasonal shape ignored.** Ramadan, summer and the year-end weeks
  change both cost and capacity; a flat monthly split is wrong for
  most UAE sectors ([seasonal shape](../frameworks/seasonal-shape.md)).
- **Consent for customer lists.** A list without a consent record is
  not uploaded.

## Choosing

- **How many platforms.** Under about AED 5,000 a month: one platform
  and one test at a time. Add a second only when the first meets its
  learning volume [judgment].
- **Search first or social first.** Search when people already ask
  for the service; social when demand must be created. Say which in
  the platform role line.
- **Test reserve.** 10 to 15 percent for an account with a stable
  baseline; none for an account still finding its first stable
  result [judgment].
- **Full forecast or range.** A new account gets a three-scenario
  range with named assumptions; an account with 90 days of data can
  forecast from its own rates.
