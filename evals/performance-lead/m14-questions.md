# M14 questions: causal methods, creative and the team (performance lead)

Technical questions with keys (4gs: no hands-on task). Core, then expert,
then selection (4gx).

### M14-Q1 (core)
How much weekly history does Robyn's guide want, and what if only monthly data
exists?

Expected answer: At least two years of weekly data; with monthly data only,
four to five years.
File: `library/m14/mmm-in-practice.md`

### M14-Q2 (core)
What is Robyn's rule for observations per variable?

Expected answer: About 10 observations per independent variable, so merge
channels before fitting.
File: `library/m14/mmm-in-practice.md`

### M14-Q3 (core)
What history does Meridian advise for geo-level and national models?

Expected answer: Two years of weekly data for geo-level models, three for
national; three years if only monthly.
File: `library/m14/mmm-in-practice.md`

### M14-Q4 (core)
Which six statistics does the Google auction insights report give for Search?

Expected answer: Impression share, overlap rate, outranking share, position
above rate, top of page rate, absolute top of page rate.
File: `library/m14/auction-and-competitive-intelligence.md`

### M14-Q5 (core)
When does auction insights show no data?

Expected answer: When your impression share is under 10 per cent.
File: `library/m14/auction-and-competitive-intelligence.md`

### M14-Q6 (core)
What does GrowthBook's sequential testing allow, and in which engine?

Expected answer: Peeking at results as often as wanted without inflating false
positives, in the frequentist engine only, at the cost of wider intervals.
File: `library/m14/experiments-at-scale.md`

### M14-Q7 (core)
Name the three multiple-testing options GrowthBook offers.

Expected answer: No correction, Holm-Bonferroni (family-wise error) and
Benjamini-Hochberg (false discovery rate).
File: `library/m14/experiments-at-scale.md`

### M14-Q8 (core)
How many data sources can one Looker Studio blend hold, and what is the join
trap?

Expected answer: Up to five; rows are grouped and aggregated first, so
identical rows collapse unless there is a unique key.
File: `library/m14/dashboards.md`

### M14-Q9 (core)
Who must apply for an advertiser verification or a category certification?

Expected answer: The advertiser (the client), with documents matching its
licence, not the agency under its own name.
File: `library/m14/regulated-advertisers.md`

### M14-Q10 (core)
What are the five fee types for performance work?

Expected answer: Package (fixed price per period), percentage of media,
performance fee, hybrid (base plus bonus) and fixed project fee; for
reading a client's other contracts, not services we sell.
File: `library/m14/team-and-commercial.md`

### M14-Q11 (expert)
A model fits well but gives one ROI per channel with no range. What is wrong
and what fixes it?

Expected answer: A good fit does not prove cause, and a point ROI hides
uncertainty. Calibrate with lift or geo tests, report a range per channel, and
give a wide range plus a planned test to any channel without an experiment.
File: `library/m14/mmm-in-practice.md`

### M14-Q12 (expert)
The model says move the whole budget to the channel with the best ROI. Why
refuse?

Expected answer: A response curve is only valid inside the spend range seen in
the data; test a 10 to 20 per cent shift and read it before going further.
File: `library/m14/mmm-in-practice.md`

### M14-Q13 (expert)
Why build the holiday table by hand for a UAE client?

Expected answer: Ramadan, Eid, the shopping festival, White Friday and school
terms drive demand and a country code in the tool may not carry them; use the
client's own calendar.
File: `library/m14/mmm-in-practice.md`

### M14-Q14 (expert)
A team checks a fixed-sample test daily and stops when it turns significant.
What is the damage and the two honest fixes?

Expected answer: False wins are inflated. Wait for the planned size, or use a
method built for early looks such as sequential testing.
File: `library/m14/experiments-at-scale.md`

### M14-Q15 (expert)
Twenty ad variants run against one control, 3 look significant. What do you do
before calling winners?

Expected answer: Apply a correction: Benjamini-Hochberg to screen an
exploratory batch, Holm for a decision test, then retest the survivors.
File: `library/m14/experiments-at-scale.md`

### M14-Q16 (expert)
Why run tests in whole weeks and report the first week apart?

Expected answer: Demand has a weekly and salary rhythm, and a new creative or
page has a novelty or ramp period; the settled read is the one to trust.
File: `library/m14/experiments-at-scale.md`

### M14-Q17 (expert)
Frequency rose and click rate fell on a creative. Is that fatigue?

Expected answer: Not alone. Fatigue needs rising frequency among those reached
and a worse cost per qualified result beyond the account's own weekly noise;
first rule out the weekly shape or a rival's sale.
File: `library/m14/creative-testing-at-volume.md`

### M14-Q18 (expert)
What does a lift of 2 points on a sample of 400 tell you?

Expected answer: Probably nothing: it is inside the noise; ask for the
interval and the sample before acting.
File: `library/m14/video-ctv-audio.md`

### M14-Q19 (expert)
Position above rate rose and cost per click rose. What do you check before
raising bids?

Expected answer: Auction insights by week and device against the same weeks
last quarter, and lost impression share to rank versus budget; rank loss
points to quality or bid, budget loss to money.
File: `library/m14/auction-and-competitive-intelligence.md`

### M14-Q20 (expert)
A pharmacy asks to launch ads under the agency's account next week. What is
wrong?

Expected answer: The advertiser must be verified under its own licence, the
category may need certification with review time, and the claim set needs
checking; the launch date is unrealistic.
File: `library/m14/regulated-advertisers.md`

### M14-Q21 (expert)
What must a performance-fee contract define?

Expected answer: We offer none (fixed shown price); if the owner asks for a
draft: the counted event (a sold lead), baseline period and source,
bonus cap, who audits the count, treatment of refunds, term and exit.
File: `library/m14/team-and-commercial.md`

### M14-Q22 (expert)
The paid result is flat and tracking changed two weeks ago. Do you hand off to
the PPC Specialist?

Expected answer: No. Fix and verify tracking first; no test or comparison is
sound until then.
File: `library/m14/funnel-cro-handoff.md`

### M14-Q23 (selection)
A retailer has three years of weekly data across nine channels and a decision
due in a quarter. Which approach and why not lift tests alone?

Expected answer: An MMM engagement with calibration; lift tests alone are
slower and costlier per channel and cannot cover all nine before the date.
File: `library/m14/mmm-in-practice.md`

### M14-Q24 (selection)
A start-up has 8 months of data and two paid channels. Model or test?

Expected answer: A geo or holdout test; a model has too few rows and variables
for the guidance.
File: `library/m14/playbook-mmm-engagement.md`

### M14-Q25 (selection)
AED 400,000 hangs on one test result. Which reading rule and why not early
stopping?

Expected answer: Fixed size with Holm correction and guardrails; early
stopping inflates false wins when the cost of error is high.
File: `library/m14/experiments-at-scale.md`

### M14-Q26 (selection)
A clinic has 30 leads a month and wants to test a page. Which design?

Expected answer: A before-after with controls and a wide stated range; a split
test cannot reach a sample.
File: `library/m14/experiments-at-scale.md`

### M14-Q27 (selection)
A new clinic has no proven angle and a small budget. Which creative plan, and
why not a bandit?

Expected answer: Four concepts at most, two executions each, one audience,
judged on booked consultations; a bandit drifts to cheap clicks, not bookings.
File: `library/m14/creative-testing-at-volume.md`

### M14-Q28 (selection)
A shop with a clean feed and values runs AED 12,000 a month. Which automation
and why not standard Shopping only?

Expected answer: Performance Max with a margin-band target and brand
exclusions; standard Shopping loses placements and signals.
File: `library/m14/choosing-automation.md`

### M14-Q29 (selection)
A law firm gets 15 leads a month. Bid strategy and why not Target CPA?

Expected answer: Maximize Conversions once tracking is verified, manual before
that; Target CPA has too little data to hold a target.
File: `library/m14/choosing-automation.md`

### M14-Q30 (selection)
A shop pays AED 20,000 a month for media. Which fee model and why not
percentage of media?

Expected answer: A flat package; a percentage would be too small to fund the
work or too large for the client, and it rewards spend.
File: `library/m14/team-and-commercial.md`

### M14-Q31 (selection)
A clinic in one emirate wants national connected TV. What do you propose
instead?

Expected answer: Search and local social, possibly DOOH near the clinic with a
pre-post read and a control; national reach would waste spend.
File: `library/m14/video-ctv-audio.md`

### M14-Q32 (selection)
Cost per lead is up 40 per cent with a flat click rate. Where do you look
first?

Expected answer: The landing page and form via a PPC Specialist review, with a
hand-off; new ad creative would not move a post-click problem.
File: `library/m14/funnel-cro-handoff.md`
