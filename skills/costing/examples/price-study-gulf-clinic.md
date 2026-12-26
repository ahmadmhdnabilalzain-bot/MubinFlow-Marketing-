# Example: a price study for a clinic content package (fictional)

> Illustration of the method only, not a package we sell: we sell
> 12 or 24 pieces a month, and reels run 30 to 45 s (up to 60).

Context: the managing director asks whether the clinic content package
for Rawdah Dental (fictional), a programme of 12 posts and 2
films, sits inside a fair range. Sheet (dated 13 December 2026): cost
USD 762. Prices below are an index to the owner's reference level for
the period, 100, so no amount appears here (pricing is parked, 4qq,
4qy; no VAT line). The package has been quoted 14 times, won 5.

## Step 1 and 2: the question and the method

Question: "Is the reference level of 100 for the period inside the
fair-price range for 12 posts and 2 films, and which variant would sit
inside it?"
Method: Van Westendorp on the 12 clinic managers who answered the
agency's own enquiry form, plus the win and loss log. Why not
Gabor-Granger: no price history to centre the levels on yet. Why not
conjoint: 12 respondents. Why not a landing-page test: no ad traffic in
the programme.

## Step 3 and 4: the data

Win and loss log: 14 quotes. Won at index 71 to 100: 5 of 8; won at
107 to 157: 0 of 6. Survey file: 12 rows, no illogical rows dropped,
units an index of the reference level a period (the form said so). The sample is
far below 100: exploratory.

## Step 5: the script

`scripts/price-research.mjs vw clinic.csv` returned: marginal
cheapness 50, optimal point 50, indifference 68, marginal
expensiveness 71 (index). The range ran 50 to 71.

## Step 6: the result against the owner's price

The reference level of 100 sits above the range's top (71), and the
log agrees: the package has won 5 of 8 quotes up to 100 and 0 of 6
above it (14 quotes is under the 30 the method asks for, so this is
exploratory). The price is the owner's, so the study goes to the owner as
evidence and the project manager costs two variants with their own
dated sheets, for the owner to price (no price: the owner sets it,
4ml):

- **Variant A, 12 posts and 1 film**: sheet USD 517.
- **Variant B, 8 posts and 2 films**: sheet USD 545.
  (A film costs more than a post; B keeps the films clinics asked for.)

Either variant would sit inside the range if the owner priced it at an
index of 71 or under. The full package stays on the card for clinics
that want it.

## Step 7: the discount audit

The managing director passes on a clinic's ask: "three periods at 10% off,
paid net 60". Neither is given: no discount, and payment is in full in
advance (4qs). Equivalents, for the owner: 10% off is a 10% discount; net 60
would add about 1.5% (60 days at 9% a year). Break-even lift for a 10%
discount at an 80% margin: 14.3% more volume ([discounts and
ladders](../frameworks/discount-ladder.md)). Answer: no discount; offer
Variant B in a three-period term whose sheet spreads the one-off set-up (USD
163): sheet 163 + 3 x 382 = 1,309 for the term; the cause is the set-up
spread, not a discount; paid in full in advance.

## Step 8: the hand-in

One page to the managing director: the question; Van Westendorp on 12
(exploratory) and the log (14 quotes); range 50 to 71 and the won-lost
split; the rule price above the range; two variants with their
sheets; the term variant with its cause; what was not tested (demand,
rivals' scope, other sectors); next step: add the form to the proposal
flow and rerun at 100 answers or on 31 March 2027, whichever is first.
