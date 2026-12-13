# Strategy approval checks

Run before approving a major strategy. Other sign-offs (`budget-
allocation`, `account-plan`, `change-order`) use the same gates with the
items that apply. All must pass for approval; one fail with a small fix
is "approve with changes".

## Chain

- [ ] Reviews by the Creative Director and Performance Lead are on the
      artifact; the Account Manager's sign-off is on it.
- [ ] One of the five major conditions in `org/org.json` holds; if none
      does, the Account Manager's sign-off is the last internal step.

## Goal against stock and capacity

Run first; a fail returns the strategy.

- [ ] Ceiling on sales: units available times price. Stock of 1,200 at
      AED 210 caps sales at AED 252,000; a goal of AED 400,000 is
      beyond it. Same test for appointments (chairs times hours),
      deliveries (vehicles times slots) and seats.
- [ ] Goal is at or under the ceiling, with a sell-through the
      baseline supports; if not, cut the goal, not the test.
- [ ] Stock and capacity dates are written, with the date stock lands.

## Plan arithmetic

- [ ] Recompute every total from its parts; list each pair of figures
      that should match and show they do; flag any implausible ratio (a
      multiple a category never reaches).
- [ ] Any total that disagrees with another total returns the plan.

## Sell-out payback

Method: contribution if everything sells, against the media.

1. Contribution per unit after goods and fulfilment, before media.
2. Contribution at sell-out = units times that figure.
3. Media needed to sell out = units times the planned cost per sale
   (the cost per order the plan itself states).
4. Pass only if contribution at sell-out exceeds media by a margin the
   owner sets (default: contribution at least 1.5 times media).
5. Ceiling on cost per result = contribution per unit; stop-loss:
   pause at 1.5 times the ceiling for 14 days, applied by the channel
   owner.

Worked: 1,200 tins, AED 96 contribution: AED 115,200 at sell-out.
Media of AED 150,000 exceeds it. At the plan's AED 38 a sale,
selling out needs 1,200 times 38, AED 45,600; AED 150,000 is about
3.3 times that. A defended range is AED 45,600 to 60,000, the upper
end covering a cost per sale of AED 50 (60,000 over 1,200), still
under the AED 96 ceiling. Method: ceiling = units times contribution;
need = units times planned cost per sale; refuse media above ceiling.

## Brief and evidence

- [ ] Goal in numbers, with deadline and cost-per-result ceiling.
- [ ] Baseline with source and date; gaps named.
- [ ] Every number cited or marked as an assumption.
- [ ] The three biggest assumptions listed, each with a check inside
      30 days.

## Economics

- [ ] Budget by channel against the ceiling; forecast shown as a range.
- [ ] Break-even and payback computed on contribution, not gross margin.
- [ ] Stop-loss written: what trips it and who applies it.
- [ ] Agency hours fit the fee, read against the Costing Analyst sheet.

## Risk

- [ ] Legal, platform-policy, brand and data risks listed with owners.
- [ ] Regulated-sector claims pass the `compliance` pack's automated checks.
- [ ] Consent and data rules covered for any lists or audiences.
- [ ] No plan depends on evading a platform restriction.
- [ ] Automation steps name the automated reader and the client's release.

## Client

- [ ] The decisions the client must take are listed.
- [ ] What the agency will not promise is written.
- [ ] Presenter and likely questions agreed.

## Record

- [ ] Approval line filled; returned work has Open items rows with
      owner and due date; done within three working days.
