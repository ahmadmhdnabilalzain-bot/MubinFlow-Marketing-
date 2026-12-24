# Playbook: cost a multi-period package

## Trigger
A client plans two or more periods with a mix that changes from period
to period: a launch, a campaign, a season. Each period is its own order
(4nr); the sum across periods is an internal view, never an offer.

## Inputs
The brief period by period; the written spec lines (sizes, 4K); the
[rate card](../frameworks/rate-card.md); the
[coverage rule](../frameworks/coverage-and-film-seconds.md).

## Steps
1. Write each period's mix block and the combined mix across periods.
   Done when every period has counts and the periods sum to the whole.
2. Check every spec line. A phone call or "perfect on the wall" is
   not a spec: ask the Account Manager for the written line and cost
   1080p meanwhile ([resolution](../frameworks/resolution-and-resizes.md)).
3. Cost each period on its own sheet: posts at their classes, the
   month lines, the rival reads, any render
   ([GPU](../frameworks/gpu-render-lines.md)), any landscape cut.
4. Never round a line, never round the three periods again.
5. The package figure is the sum of the period costs. A single sheet
   built once on the summed cost can differ by a few cents; show it as
   a note for the Managing Director, say which is used (the sum) and
   why.
6. Show for each period the cost if all posts are pictures and if all
   are films.
7. Phasing is the three period costs. The client sees counts, never a
   cost or a sheet; the app shows the price before payment (5ca).
8. Date the card on every sheet. A period that falls 30 days after
   the card is re-read before it is issued
   ([refresh](refresh-rate-card.md)); say which periods.
9. Hand every sheet to the Operations Manager and the Managing
   Director.

## Decision points
- A volume discount asked for: none on a sheet. A lower price comes
  from a smaller package; no discount is given (4ch)
  ([price rule](
  ../frameworks/price-rule.md)).
- A page that cannot be read: the row keeps its last dated reading,
  tagged `[unverified]` with reason and date (a row never read stays
  empty and the period's sheet is incomplete, not priced or issued);
  tell the Operations Manager, who tells
  the Managing Director when the row is over 10% of the total
  ([refresh](refresh-rate-card.md)). Where the provider publishes
  no rate for the tier asked (4K, a landscape cut), keep the derived,
  tagged estimate ([resolution](../frameworks/resolution-and-resizes.md)).
- Client count changes: the shared share changes; re-issue.

## Quality gate
Each period's price is "held" (5ca); the sum of
period costs equals the package cost; every spec is written or costed at
the default; the apart lines are listed or "none named", and asked.

## Output
One sheet a period, a one-page summary of mix and costs by period, and
a note to the Managing Director on rounding and unverified lines.

## Failure modes
One average cost for the whole package; period figures averaged;
4K priced from a call; a discount given at all.

## Effort
About an hour for three periods; a change of mix, ten minutes a period.

## Choosing
- Fits: two or more periods whose mix changes (launch, campaign,
  season). Does not fit: a steady period repeated; one sheet times the
  periods is fine when each period is the same.
- Cost each period, sum the periods. Near alternative, one sheet on
  the summed cost: a few cents apart; shown as a note, not used.
- A period 30 days after the card is re-read before issue; name which.
