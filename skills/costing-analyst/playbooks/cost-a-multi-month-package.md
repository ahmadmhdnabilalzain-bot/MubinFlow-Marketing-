# Playbook: cost a multi-period package

## Trigger
A client asks for a package over two or more periods with a mix that
changes from period to period: a launch, a campaign, a season.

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
4. Each period's price is the owner's fixed price, not worked from the
   cost. Never round a line, never round the three periods again.
5. The package figure is the sum of the period prices. A single sheet
   rounded once on the summed cost differs by up to AED 10 for the period;
   show it as a note for the Managing Director, say which is used (the
   sum: the client pays each period's price) and why.
6. Show for each period the price if all posts are pictures and if all
   are films.
7. Phasing is the three period prices. The client sees counts and
   the period price, never the cost or a sheet.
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
Each period's price equals the owner's fixed price; the sum of
periods equals the package figure; every spec is written or costed at
the default; the apart lines are listed or "none named", and asked.

## Output
One sheet a period, a one-page summary of mix and prices by period, and
a note to the Managing Director on rounding and unverified lines.

## Failure modes
One average price for the whole period; the period prices averaged;
4K priced from a call; a discount given at all.

## Effort
About an hour for three periods; a change of mix, ten minutes a period.

## Choosing
- Fits: two or more periods whose mix changes (launch, campaign,
  season). Does not fit: a steady period repeated; one sheet times the
  periods is fine when each period is the same.
- Round each period, sum the periods: the client pays each period's
  price. Near alternative, round once on the summed cost: up to AED 10
  a period cheaper; shown as a note, not used.
- A period 30 days after the card is re-read before issue; name which.
