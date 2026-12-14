# D16 questions: seasonality adjustments and forecast bands (performance lead)

Technical questions with keys (4gs). Core, expert, selection (4gx).

### D16-Q1 (core)
For what event length is a Google seasonality adjustment meant?

Expected answer: Events of 1 to 7 days; weaker beyond 14 days.
File: `frameworks/seasonality-auction.md`

### D16-Q2 (expert)
Which changes trigger Smart Bidding Learning status, and which never do?

Expected answer: New or reactivated strategy, composition change, goal change
trigger it; budget, target, creative and targeting changes never do.
File: `frameworks/seasonality-auction.md`

### D16-Q3 (expert)
A tag broke 15 to 18 October with a 5-day conversion delay. What range is
excluded?

Expected answer: 10 to 18 October, covering at least 90 per cent of affected
clicks; do not remove it later.
File: `frameworks/seasonality-auction.md`

### D16-Q4 (selection)
Ramadan month for a restaurant group: seasonality adjustment or stepped targets?

Expected answer: Stepped targets and budget lift; the adjustment is for short
events.
File: `frameworks/seasonality-auction.md`

### D16-Q5 (core)
What is the 80 per cent prediction multiplier?

Expected answer: 1.28 standard deviations.
File: `frameworks/forecasting-ranges.md`

### D16-Q6 (expert)
Why is the corner (low-low) band not an 80 per cent band?

Expected answer: It joins every unfavourable end at once; the simulated 80 per
cent band for the example was 65 to 88 against 52 to 108.
File: `frameworks/forecasting-ranges.md`

### D16-Q7 (selection)
Launch with three weeks of data: simulated band or stress band?

Expected answer: The stress band labelled as such; a simulation on three
points is false precision.
File: `frameworks/forecasting-ranges.md`

### D16-Q8 (selection)
How do you test whether your bands are well calibrated?

Expected answer: Log forecasts and count actuals inside the 80 per cent band;
about eight in ten expected.
File: `frameworks/forecasting-ranges.md`
