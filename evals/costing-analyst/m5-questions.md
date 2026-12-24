# Questions: costing-analyst, unit M5 (1 of 2)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### M5-Q1 (basic)
In the AACE class table used here, what is the expected range of a Class 5
estimate?

Expected: Low -20% to -50%, high +30% to +100% at an 80% interval; written for
process industries, so used by analogy and tagged [judgment].

File: library/m5/estimate-classes.md

### M5-Q2 (basic)
Which side of an estimate range is wider, and why does it matter?

Expected: The high side; costs overrun more than they underrun, so a range
trimmed to the low end misleads.

File: library/m5/estimate-classes.md

### M5-Q3 (basic)
Three-point line: low 80, likely 100, high 180. Give the PERT mean and spread.

Expected: Mean (80 + 400 + 180) / 6 = 110; SD (180 - 80) / 6 = 16.67.

File: library/m5/cost-simulation.md

### M5-Q4 (basic)
What does a P80 total mean?

Expected: One chance in five that the real cost goes above it.

File: library/m5/cost-simulation.md

### M5-Q5 (basic)
What does a cache hit cost on Claude Fable 5.2 against base input?

Expected: 0.025x base: USD 0.20 a million tokens against USD 8.

File: library/m5/ai-model-pricing-rules.md

### M5-Q6 (basic)
What discount does the batch API give, and what cannot be used with it?

Expected: 50% off input and output; fast mode is not available in batch.

File: library/m5/ai-model-pricing-rules.md

### M5-Q7 (basic)
What does a plan credit cost in the sheet?

Expected: Nothing: generation is costed in dollars through fal, never a
credit (4pc, 4ud).

File: library/m5/generation-pricing-per-vendor.md

### M5-Q8 (basic)
Break-even in months of an annual Plus plan (USD 360) against monthly (USD
59)?

Expected: 360 / 59 = 6.1 months; the service must run longer than that.

File: library/m5/saas-seats-and-quotas.md

### M5-Q9 (basic)
ElevenLabs v4 speech price per 1,000 characters, and the price of a call above
the concurrency limit?

Expected: USD 0.08 per 1,000 characters; USD 0.16 a minute above the limit.

File: library/m5/saas-seats-and-quotas.md

### M5-Q10 (basic)
How many months of actuals before a correction factor is applied, and which
statistic?

Expected: Three months; the median ratio of actual to estimated, not the mean.

File: library/m5/estimate-calibration.md

### M5-Q11 (basic)
Which allocation key for a shared relay when there is no usage log?

Expected: Run count per client over the month.

File: library/m5/hosting-and-shared-allocation.md

### M5-Q12 (basic)
What is the scaled anomaly score and the cutoff used?

Expected: 0.6745 x (x - median) / MAD; flagged beyond 3.5 in absolute value, a
[judgment] cutoff.

File: library/m5/forecast-and-anomalies.md

### M5-Q13 (expert)
Why does the simulated median (USD 293.34) sit above the sum of likely values
(USD 244) in the worked sheet?

Expected: Every line has a longer tail upward than downward, and the likely
figure is the most common outcome, not the middle.

File: library/m5/cost-simulation.md

### M5-Q14 (expert)
May the agency's cost sheet carry a contingency line? What does the range do
instead?

Expected: No: price is the owner's fixed price with nothing added (4ml). The
range shows margin at risk and sets retry allowances; apart shoot budgets may
carry a line.

File: library/m5/contingency-sizing.md

### M5-Q15 (expert)
An 80% learning curve, first unit cost 100: cost of the fourth unit, and which
lines does a curve apply to?

Expected: 64; only labour-like lines (retries, edits, setup share), never
metered API calls.

File: library/m5/learning-curves.md

### M5-Q16 (expert)
Standard 100 runs at 80 still (USD 2) and 20 film (USD 8); actual 70 and 30 at
the same rates. Mix variance?

Expected: USD +60: (70 - 80) x 2 + (30 - 20) x 8 = -20 + 80.

File: library/m5/standard-costing-and-mix.md

### M5-Q17 (expert)
Day 10: actual USD 51.70; sheet USD 119.78; elapsed plan sheet USD 68.10. Naive
and phased projections?

Expected: Naive 51.70 / 10 x 30 = 155.10 (ratio 1.29); phased 51.70 + 51.68 x
0.76 =
90.93 (ratio 0.76), so the naive one misleads.

File: library/m5/forecast-and-anomalies.md

### M5-Q18 (expert)
What announced Gemini 4 change is dated, and what does it do to a sheet's
validity?

Expected: From 12 January 2027 cache writes cost 1.25x the tier input rate; a
sheet running past it carries the new rate, so validity is cut to the earlier
date.

File: library/m5/quote-validity-and-new-orders.md
