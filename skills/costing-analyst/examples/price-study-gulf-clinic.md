# Example: a price study for a clinic content package (fictional)

Context: the managing director asks whether the clinic content package
for Rawdah Dental (fictional), a programme of 12 posts and 2
films, sits inside a fair range. Sheet (dated 13 December 2026): AED
2,800; quoted by the owner at AED 14,000 for the period, no VAT charged. The
package has been quoted 14 times, won 5.

## Step 1 and 2: the question and the method

Question: "Is AED 14,000 for the period, no VAT charged, inside the fair-price
range for 12 posts and 2 films, and which variant would sit inside it?"
Method: Van Westendorp on the 12 clinic managers who answered the
agency's own enquiry form, plus the win and loss log. Why not
Gabor-Granger: no price history to centre the levels on yet. Why not
conjoint: 12 respondents. Why not a landing-page test: no ad traffic in
the programme.

## Step 3 and 4: the data

Win and loss log: 14 quotes. Won at AED 10,000 to 14,000: 5 of 8; won
at AED 15,000 to 22,000: 0 of 6. Survey file: 12 rows, no illogical
rows dropped, units AED thousand a period, no VAT (the form said
so). The sample is far below 100: exploratory.

## Step 5: the script

`node scripts/price-research.mjs vw clinic.csv` returned: marginal
cheapness 7, optimal point 7, indifference 9.5, marginal expensiveness
10 (AED thousand). The range ran 7 to 10.

## Step 6: the result against the owner's price

AED 14,000 sits above the range's top (10), and the log agrees: the
package has won 5 of 8 quotes up to 14,000 and 0 of 6 above 14,000.
The price is the owner's, so the study goes to the owner as evidence
and the costing analyst costs two variants with their own dated sheets,
for the owner to price (no price: the owner sets it, 4ml):

- **Variant A, 12 posts and 1 film**: sheet AED 1,900.
- **Variant B, 8 posts and 2 films**: sheet AED 2,000.
  (A film costs more than a post; B keeps the films clinics asked for.)

Either variant would sit inside the range if the owner priced it at 10
thousand or under. The full package stays on the card at the owner's
AED 14,000 for clinics that want it.

## Step 7: the discount audit

The managing director passes on a clinic's ask: "three periods at 10%
off, paid net 60". Equivalents: 10% off is a 10% discount; net 60 adds
about 1.5% (60 days at 9% a year); together 11.5%. Break-even lift for
a 10% discount at an 80% margin: 14.3% more volume ([discounts and
ladders](../frameworks/discount-ladder.md)). Answer: no discount; offer
Variant B in a three-period term whose sheet spreads the one-off set-up
(AED 600): sheet 600 + 3 x 1,400 = 4,800 for the term, set against the
owner's price for Variant B; the cause is the set-up spread, not a
discount; payment in advances, period by period.

## Step 8: the hand-in

One page to the managing director: the question; Van Westendorp on 12
(exploratory) and the log (14 quotes); range 7 to 10 and the won-lost
split; the rule price above the range; two variants with sheets and
sheets; the term variant with its cause; what was not tested (demand,
rivals' scope, other sectors); next step: add the form to the proposal
flow and rerun at 100 answers or on 31 March 2027, whichever is first.
