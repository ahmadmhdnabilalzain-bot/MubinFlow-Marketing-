# Playbook: run a price study and hand it in

> Parked (4qq): no price study is run until the owner reopens pricing;
> only the two social packages have told prices (4ro).

Verified: 2026-12-13. Trigger: the managing director asks "what will the
market pay for this package", a standard package or tier set is being
designed, or a rival's price is brought as proof that ours is high. Not
for a single bespoke deal (use the managing director's value test). The
price rule stands throughout: the owner's fixed price, no discount (4ml); the
study changes the package, never the price.

Inputs: the dated sheet of the package; the win and loss log; the
rival price pages read today; the sample size available; the method
choices in [price research](../frameworks/price-research.md); the
ladder rules in [discounts and ladders](../frameworks/discount-ladder.md).

## Steps

1. **State the question in one sentence**: "Is the reference level for the
   period inside the fair-price range for the 12-piece
   package, and which variant would sit inside it?" Done when it names
   the package, the unit and the decision it feeds.
2. **Choose the method** with "Choosing" in price research and write why
   the near methods do not fit. Done when the choice and the rejected
   alternatives are in two lines.
3. **Gather the data** in the order of cost: win and loss log, rival
   pages, client data, landing-page test; a paid panel needs the owner.
   Done when each source has a date, a count and its limits.
4. **Check the data** before analysis: units, VAT, currency, duplicates,
   illogical rows. Done when the file loads and the script reports the
   count dropped.
5. **Apply the script by reading**: `scripts/price-research.mjs vw file.csv` or
   `gg file.csv --cost N`. Done when the output is saved with the file
   name and the date.
6. **Read the result against the rule price** and the sheet. If the rule
   price is inside the range, say so. If above, list two variants whose
   the owner's fixed price lands inside it, each from its own dated sheet. If
   below, say the package may be underbuilt; do not raise the price. Done when
   each variant has a sheet and a price.
7. **Run the discount audit** on any request that came with the study
   ([discounts and ladders](../frameworks/discount-ladder.md)). Done when
   every ask has its equivalent percentage.
8. **Write the hand-in** (below) and send it to the managing director.
   Done when it fits one page and states what was not tested.

## Decision points

- Sample below the method's floor (100 for Van Westendorp and
  Gabor-Granger, about 200 for conjoint): report as exploratory and do
  not change a package on it.
- Revenue peak and profit peak differ: the profit peak governs, using
  the sheet cost.
- Peak at the edge of the price range: extend the range and rerun.
- Rival price below the rule price: compare scope line by line before
  anything else; the price of a package without its checks is not the
  same product.

## Quality gate

Before hand-in: the question names a package, a unit, VAT treatment and
a decision; the sample size and dates are stated; the script output is
attached; every price named is a told package price;
no sentence proposes a discount or a lower price; what the study
cannot show is written in a line; sources are tagged.

## Output

A one-page study note: question, method and why, data and size, result,
variants with sheets and prices, limits, next step and date. Saved with
the data file. No artifact id is created; the managing director reads it
as a costing note.

## Failure modes

- A study used to justify a discount. Fix: step 6 and the rule.
- Small sample treated as a finding. Fix: the decision point.
- A rival's price compared with ours without scope. Fix: step 3 and the
  scope comparison.
- Stated willingness read as demand. Fix: shade the demand column and
  say how `[judgment]`.

## Effort

A win and loss read: half an hour of agent time. A rival-page read for
five rivals: one hour. A survey analysis: one hour once the data exist;
collecting a panel is outside the analyst's reach.

## Choosing
- A study for a standard package or tier set; not for one bespoke
  deal. Survey method by sample size and question, in
  [price research](../frameworks/price-research.md).
- The study changes the package, never the price.
