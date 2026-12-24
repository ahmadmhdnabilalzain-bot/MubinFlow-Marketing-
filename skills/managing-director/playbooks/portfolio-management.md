# Playbook: manage the portfolio

Verified: 2026-12-14 against [S15500] (blameless review), [S15501] (update
time and templates) and [S15502] (risk against appetite).

Trigger: the monthly review, a renewal 90 days away, a client above the
concentration cap, a client with a weak delivery margin, or a client who
misbehaves.

Also read: [agency economics](../frameworks/agency-economics.md) (the caps
and the concentration test) and [sector choice](
../frameworks/sector-choice-and-advice.md).

Inputs: `agency-scorecard`, per-client margin and hours, `account-plan`,
contract end dates, pipeline.

## Steps

1. **Rank accounts** by revenue share, delivery margin, growth trend and
   effort (senior hours). Done when each account has a tier: key
   (top 20% by revenue), core, or watch.
2. **Check concentration** against the 25% cap and top-three 55% cap
   in [agency economics](../frameworks/agency-economics.md). Done when
   any breach has a written reduction plan.
3. **Plan key accounts.** For each key account: a named senior sponsor,
   a quarterly business review, a growth idea, and a second client
   contact. Done when the `account-plan` (signed by you) shows them.
4. **Fix the watch list.** For a watch account, choose one:
   re-scope (a new sheet, priced by the owner), move to a lower tier, or exit.
   Done when the choice has a date and a message.
5. **Renew early.** Open renewal talks 90 days out with a result review
   and a proposal for the next term, priced at the owner's fixed price. Done
   when terms are agreed 30 days before expiry.
6. **Check sector concentration** (next section). Done when sector
   shares, the ceiling and the build order are written.
7. **Exit** when the rules below are met.

## Sector concentration

1. Measure each sector's share of fees and of gross profit.
2. Set a ceiling on fee share (for example 40%) and a lower limit on
   gross-profit share (for example 35%). [judgment]
3. Name the niche that stays inside the agency's spine: the services and
   proof the team already holds.
4. Shorten payment terms for the dominant sector (net 30, or a month in
   advance) so its late payment cannot hold the cash.
5. Build the next two sectors in a stated order, each with a trigger
   (for example two written enquiries and a proof case) before the next
   step starts.
6. Track the new-logo rate apart from retained revenue, so growth in the
   dominant sector does not hide a thin pipeline elsewhere.

Worked (fictional): fees AED 6.0m; hospitality 3.3m (55%), gross profit
62% of the agency's total; trade shows 1.2m; retail 1.5m. Ceiling 40%,
gross-profit limit 35%: both breached. Spine: hospitality-adjacent
food and events services. Terms for hospitality: net 30. Build order:
retail first (trigger: two enquiries and a proof case), then logistics
(trigger: a retail result). New-logo rate reported apart. [judgment]

## When to part with a client

End the relationship if any one holds for two consecutive months after
a written remedy plan:
- delivery margin below 25%, with no route to the 45% test;
- payments over 60 days late more than twice a year;
- demands for work the agency considers misleading, unlawful or against
  platform rules;
- abuse of staff;
- more than 25% of senior hours for less than 10% of revenue. [judgment]

Method: write to the signer first, follow the contract's notice, hand over
accounts and files within ten working days, keep the tone neutral, record
the decision (four lines) before notice goes out. Offer a referral to a better
fit if possible. Never exit mid-campaign without a safe stop date.

## Growth within accounts

- Expansion is the cheapest revenue: a share of new revenue each year
  should come from existing clients; one industry body puts the figure
  at 60% to 70%, seen only as a search excerpt. [unverified]
- Cross-sell only what clears the delivery-margin test and fits the client's
  goal; use the results review as the moment.

## Quality gate

Every key account has a sponsor, a second contact and a renewal date; the
watch list has decisions; concentration is under the cap or has a plan.

## Output

Updated tiers, signed `account-plan` entries and a short note in the
scorecard.

## Failure modes

- Loyalty to a legacy client who costs more than they pay.
- Treating the biggest client as untouchable: they hold the agency's
  terms hostage.
- Exiting by silence: always close in writing.

## Effort

45 minutes monthly; half a day each quarter for the full portfolio.

## Choosing

Pick the action by the account's position [judgment].

- Grow fits an account that is profitable and well served.
- Re-package fits one that is profitable but drifting in scope.
- Reshape or end, with an alternative offered, fits one that loses
  money after a fair re-cost (4gi). Near alternative: raise the
  price. Why not: the price is the owner's fixed price.
- Trap: one account over a quarter of revenue. Treat as a risk.
