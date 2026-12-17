# Questions: costing analyst, unit G3 (pricing analytics)

Technical questions on the files added by unit G3. Level shows depth: basic,
expert or selection (given a brief, which approach and why not the others).
The answer and the file that holds it follow each question.

### Q1
Level: basic
Name the four Van Westendorp questions and the crossing that gives the optimal
price point.

Expected answer: Too cheap (doubt quality), bargain, getting expensive but
still considered, too expensive [S5824]. Optimal point: too cheap x too
expensive [S5828].
File: `frameworks/price-research.md`

### Q2
Level: expert
How many price levels and respondents does Gabor-Granger need?

Expected answer: 8 to 15 levels [S5823]; about 100 respondents show roughly
where the peak sits and about 300 give a result to be confident in [S5826];
the pack asks for at least 100.
File: `frameworks/price-research.md`

### Q3
Level: expert
Why is the profit-maximising price above the revenue-maximising price, and
what does the script do about it?

Expected answer: Extra customers cost something, so the most profitable price
sits above the revenue peak [S5826]. The script takes the sheet cost and gives
a profit column; the profit peak governs.
File: `frameworks/price-research.md`

### Q4
Level: basic
What does Van Westendorp not tell you?

Expected answer: How many would buy at each price; it gives an acceptable
range, not demand [S5828][S5829].
File: `frameworks/price-research.md`

### Q5
Level: basic
Can price research change the agency's price?

Expected answer: Not the price: price stays the owner's fixed price, rounded up
to AED 10, no discount. Research changes the package: variants, tiers, features.
File: `frameworks/price-research.md`

### Q6
Level: expert
What does the script flag when a price peak lies at the edge of the tested
range?

Expected answer: The edge flag: extend the range and rerun, because the true
peak may lie outside it.
File: `frameworks/price-research.md`

### Q7
Level: basic
What is the minimum win-and-loss history before a pattern means anything?

Expected answer: At least 30 outcomes per package type [judgment].
File: `frameworks/price-research.md`

### Q8
Level: expert
What extra volume repays a 10% discount at an 80% margin, and at 50%?

Expected answer: d / (m - d): 0.10 / 0.70 = 14.3% at 80%; 0.10 / 0.40 = 25% at
50%. A discount at or above the margin is never repaid.
File: `frameworks/discount-ladder.md`

### Q9
Level: expert
What does 75 days' payment terms cost as a percentage at 9% a year?

Expected answer: 75 x 9% / 365 = about 1.85% of the amount; 90 days about
2.2%.
File: `frameworks/discount-ladder.md`

### Q10
Level: expert
How is a free addition measured as a discount?

Expected answer: Its added sheet cost X over the sheet S: a free round adding
20% of the sheet is a 20% discount (price moves by 5X on 5S).
File: `frameworks/discount-ladder.md`

### Q11
Level: expert
A package has one-off set-up AED 1,200 and a monthly run of AED 2,400. What is
the price a month on a 6-month term, and what is the cause of the fall?

Expected answer: Sheet 1,200 + 6 x 2,400 = 15,600; price 78,000; 13,000 a
month. The fall from 18,000 for one month is the set-up spread, not a
discount; the monthly run stays AED 12,000.
File: `frameworks/discount-ladder.md`

### Q12
Level: expert
How does capacity cost relate to practical capacity, and what is the number
for a rented GPU hour at USD 1.50?

Expected answer: Unit cost = cost of capacity / practical capacity, practical
about 80 to 85% of theoretical [S5827]. At 80%, USD 1.50 / 0.8 = USD 1.875 an
hour.
File: `frameworks/cost-to-serve.md`

### Q13
Level: expert
With sheet AED 2,000, price AED 10,000 and actual cost AED 2,600, what is the
margin and how does it relate to the overrun?

Expected answer: Margin 74%. Margin = 0.8 - o / 5, o the overrun over the
sheet (30%): each 10% overrun costs 2 points.
File: `frameworks/cost-to-serve.md`

### Q14
Level: basic
How many packages break even against fixed lines of AED 42,000 a month at an
average price of AED 11,000?

Expected answer: Contribution 80% of 11,000 = 8,800; 42,000 / 8,800 = 4.8, so
five.
File: `frameworks/cost-to-serve.md`

### Q15
Level: expert
What is landed cost per accepted unit?

Expected answer: Unit price / pass rate + review cost per unit + integration
cost per unit; use 0.9 until measured.
File: `frameworks/vendor-benchmarking.md`

### Q16
Level: expert
How are annual savings ranked?

Expected answer: Annual saving = quarterly spend x 4 x avoidable share x
certainty (0.3, 0.6, 0.9); rank by saving over effort in analyst-days; a line
is 'beside the gap' until decided and dated.
File: `frameworks/vendor-benchmarking.md`

### Q17
Level: basic
What figures for UAE inflation may a client quote, and how should a rise be
framed?

Expected answer: Central bank forecast for 2026: 2.3%; Dubai averaged 3.7%
above a year earlier in January to April 2026 [S5822]. A rise follows the
sheet's rates; it is not labelled inflation.
File: `frameworks/price-rises.md`

### Q18
Level: selection
A new package has no benchmark and 150 survey respondents are available. Which
method, and why not the others?

Expected answer: Van Westendorp: finds the acceptable range with no price
history and 100 or more respondents. Not Gabor-Granger (no price history to
centre levels on), not conjoint (overbuilt for one package, needs design and
200 or more), not a landing-page test (no traffic).
File: `frameworks/price-research.md`

### Q19
Level: selection
Five features and 400 respondents are available to design three tiers. Which
method and why not the others?

Expected answer: Choice-based conjoint: values each feature against price and
simulates tiers [S5825]. Not Van Westendorp (one product, no feature trade-
offs), not Gabor-Granger (one package at a time).
File: `frameworks/price-research.md`

### Q20
Level: selection
A client asks the agency to lock this year's price for 12 months on a sheet
with a rising model line. Which response and why?

Expected answer: Decline the lock: a free price lock is a free call option on
rates that may rise. The fixed term holds its price; re-estimate at renewal
with 60 days' notice and two alternatives.
File: `frameworks/discount-ladder.md`

### Q21
Level: selection
Vendor A film seconds cost USD 0.65 at a 90% pass rate; vendor B USD 0.45 at
60% on Arabic-text scenes. Which is cheaper?

Expected answer: Landed A 0.72, B 0.75: B is 4% dearer for text scenes though
31% cheaper on sticker. Benchmark per kind of scene; B may suit scenes without
text. The managing director decides; the owner rule keeps the best model.
File: `frameworks/vendor-benchmarking.md`

### Q22
Level: selection
The agency has six clients and a month ran over on one. Whale curve or the
monthly variance check?

Expected answer: The monthly variance check: the whale curve needs about ten
clients; below that a table is clearer. Time-driven equations need five or
more package types.
File: `frameworks/cost-to-serve.md`
