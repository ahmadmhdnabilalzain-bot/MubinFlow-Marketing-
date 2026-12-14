# D63 questions: performance-lead, vendor reads of 14 December 2026

Technical questions with keys (4gs). Core, expert, selection (4gx).

### D63-Q1 (core)
What is Meta's day cap and week cap on a daily budget, and what changes with
ad set budget sharing?

Expected answer: Up to 175 per cent of the daily budget on a day and 7 times
the daily budget in a Sunday-to-Saturday week; with ad set budget sharing a
day can reach 210 per cent.
File: `frameworks/risk-controls.md`

### D63-Q2 (expert)
A client's Meta daily budget is AED 400 and budget sharing is on. What is the
most Meta may spend on one day, and on the week?

Expected answer: AED 840 on a day (210 per cent), and AED 2,800 for the week
(7 times 400).
File: `frameworks/risk-controls.md`

### D63-Q3 (selection)
A 1.5 times daily-budget alert fires on a Google campaign. Fault or normal?

Expected answer: Normal in itself: Google may spend up to twice the daily
budget on a day; read it against the monthly limit of 30.4 times and the plan,
then decide.
File: `frameworks/risk-controls.md`

### D63-Q4 (core)
What does the Meta Conversion Lift help page give as a guide for eligibility?

Expected answer: A campaign in the past year with USD 5,000 of spend and 500
conversions, prorated beyond 90 days, plus conversions API with match quality
above 5 or a supported low-funnel source for self-serve.
File: `frameworks/incrementality-and-holdouts.md`

### D63-Q5 (expert)
A client ran a 180-day Meta campaign: what spend and conversions does the
guide ask for?

Expected answer: About USD 10,000 and 1,000 conversions (prorated beyond 90
days).
File: `frameworks/incrementality-and-holdouts.md`

### D63-Q6 (selection)
A UAE shop spends AED 20,000 a month on Meta. Which lift design?

Expected answer: Not Meta Conversion Lift (the guide is far above this spend);
a geo design sized with the power check, or no test and a written 'not read'.
File: `frameworks/when-to-call-a-lift-test.md`

### D63-Q7 (core)
Why does counting every week as independent overstate a geo test's power?

Expected answer: Weekly errors are autocorrelated, so effective weeks are n x
(1 - r) / (1 + r); independence understates the standard error.
File: `frameworks/geo-test-power.md`

### D63-Q8 (expert)
Weekly error s = 4 per cent, r = 0.5, 6 weeks: smallest lift seen?

Expected answer: n_eff = 2.0, SE = 2.83 per cent, smallest lift about 7.9 per
cent (2.8 times SE).
File: `frameworks/geo-test-power.md`

### D63-Q9 (selection)
Two emirates share commuters. May one serve as the other's control?

Expected answer: No: ads leak across the line; use emirates that do not share
commuters, an audience holdout, or do not test.
File: `frameworks/geo-test-power.md`

### D63-Q10 (core)
What does the CausalImpact page assume about the control series?

Expected answer: That they were not themselves affected by the intervention,
and that their relation to the treated series holds after the pre-period.
File: `frameworks/geo-test-power.md`

### D63-Q11 (core)
What does Google say about the evaluation period for Smart Bidding?

Expected answer: At least 30 conversions over a month or longer, and 50 for
Target ROAS; it is an evaluation guide, not a start condition.
File: `frameworks/new-brand-split-and-tests.md`

### D63-Q12 (expert)
Search Target ROAS: how many conversions in how long does Google ask for?

Expected answer: At least 15 conversions in the past 30 days at the conversion
tracking level.
File: `playbooks/specialist-review-notes.md`

### D63-Q13 (selection)
A new brand has AED 60,000 and wants Google, Meta and TikTok: what runs in
month one?

Expected answer: Search and Meta as channels; TikTok as a labelled four-week
test if its share cannot reach about 25 results in 7 days; reserve held.
File: `frameworks/new-brand-split-and-tests.md`

### D63-Q14 (core)
What does TikTok's learning page say about when volatility declines?

Expected answer: Typically after about 25 campaign results or 7 days from
entering learning.
File: `frameworks/new-brand-split-and-tests.md`

### D63-Q15 (core)
Under TikTok's new advertiser rebate terms, what cancels eligibility?

Expected answer: Changing the trial campaign's settings (creative, budget,
schedule, target CPA, targeting) before the trial ends, among other breaches.
File: `frameworks/platform-rep-advice.md`

### D63-Q16 (expert)
How are TikTok rebate credits computed?

Expected answer: (Target results minus actual results) times (base spend
divided by target results); base spend is the lower of actual cost and the
minimum spend.
File: `playbooks/platform-negotiation-brief.md`

### D63-Q17 (selection)
A rep offers beta access to a client's critical campaign. Answer?

Expected answer: Decline for the critical campaign; accept at test size only,
and ask in writing which controls stay.
File: `frameworks/platform-rep-advice.md`

### D63-Q18 (core)
What does Meta's Prohibited Commercial Practices page name?

Expected answer: Deceptive pricing, unauthorised endorsements and guaranteed
investment returns.
File: `frameworks/rejected-practices.md`

### D63-Q19 (selection)
A creator asks to post a staged chat screenshot as an ad. Decision?

Expected answer: Refuse: a staged screen is deceptive; a real screenshot with
consent is allowed.
File: `frameworks/rejected-practices.md`

### D63-Q20 (core)
Which Google offline import route applies from 15 June 2026?

Expected answer: Offline conversion import and enhanced conversions for leads
uploads move to the Data Manager API and are blocked in the Google Ads API.
File: `playbooks/lead-quality-loop.md`

### D63-Q21 (selection)
A clinic gets 12 qualified leads a month. Switch the optimisation goal to
qualified?

Expected answer: Not yet (about 30 a month is the starting point); report cost
per qualified lead from the business side and keep the proxy goal.
File: `playbooks/lead-quality-loop.md`

### D63-Q22 (core)
What does Google say about Quality Score and the auction?

Expected answer: It is a diagnostic tool and not an input in the ad auction.
File: `playbooks/paid-organic-overlap-read.md`

### D63-Q23 (selection)
Paid and organic both in the top three on a query, no rival on the brand:
action?

Expected answer: Time-boxed pause of the paid term with a rollback date and
the assumption written beside the saving.
File: `playbooks/seo-paid-programme.md`

### D63-Q24 (core)
How long can a Google bid strategy show Learning, and what triggers it?

Expected answer: Never more than 7 days; a new strategy, composition change or
goal change.
File: `playbooks/underperformance-diagnosis.md`

### D63-Q25 (selection)
A channel is red in every channel at once: which layer first?

Expected answer: Shared faults: tracking, offer, landing page and sales
follow-up; do not rewrite creative.
File: `playbooks/underperformance-diagnosis.md`

### D63-Q26 (core)
Which Meta attribution settings does the standard model offer?

Expected answer: Click-through 1-day or 7-day, view-through 1-day,
engage-through 1-day.
File: `library/g1/attribution-windows-consent.md`

### D63-Q27 (expert)
What is Google's default conversion window and its click window range?

Expected answer: 30 days; click window 1 to 30, 60 or 90 days for Search and
Display.
File: `library/g1/attribution-windows-consent.md`

### D63-Q28 (core)
What are the BigQuery Google Ads transfer's refresh window range, default and
fastest schedule?

Expected answer: 1 to 30 days, default 7, and once every 24 hours.
File: `library/g1/bigquery-ad-data.md`

### D63-Q29 (selection)
Many client accounts under one manager: one transfer or one per customer?

Expected answer: One manager-level transfer with a backfill, as Google advises.
File: `library/g1/bigquery-ad-data.md`

### D63-Q30 (core)
What is GA4's standard-property BigQuery daily export limit?

Expected answer: 1 million events a day.
File: `library/g1/bigquery-ad-data.md`

### D63-Q31 (core)
How long within which does Meta drop a duplicate server or browser event?

Expected answer: Within 48 hours, when event_id and event_name match.
File: `library/g1/conversion-setup-by-platform.md`

### D63-Q32 (expert)
Meta does not deduplicate Business Messaging events for you: what do you do?

Expected answer: Deduplicate before sending, by phone number or the click ID.
File: `uae.md`

### D63-Q33 (core)
What is the Dubai Shopping Festival 2027 window and the expected Eid al-Fitr
holiday?

Expected answer: 4 December 2026 to 17 January 2027; Eid holiday expected
Wednesday 10 to Friday 12 March 2027, tentative until announced.
File: `playbooks/peak-season-plan.md`

### D63-Q34 (core)
What does the MRC guideline need for a viewable video impression?

Expected answer: Half the pixels in view for 2 continuous seconds (display:
one second).
File: `frameworks/guaranteed-buy-pacing.md`

### D63-Q35 (core)
What does Meta's A/B test page say about budgets and informal testing?

Expected answer: Use the same budget for both versions; informal on-off
testing is not recommended.
File: `frameworks/testing-roadmap.md`

### D63-Q36 (selection)
A test cannot reach the platform's learning guide in its window. How is it read?

Expected answer: On cost per qualified result, as a labelled test with an end
date, not on the platform's status.
File: `frameworks/testing-roadmap.md`

### D63-Q37 (core)
What does Google's Optimization score page say the score is?

Expected answer: An estimate of how well an account is set up to perform, 0 to
100 per cent; it is not profit.
File: `playbooks/planted-flaw-read.md`

### D63-Q38 (selection)
Choosing for AED 8,000 a month: Performance Max or Search?

Expected answer: Search with a radius and a per-click cap; Performance Max
spreads over all inventory with limited term controls.
File: `playbooks/small-account.md`

### D63-Q39 (core)
Which Google attribution models remain supported?

Expected answer: Data-driven (the default) and last click only.
File: `playbooks/measurement-governance.md`

### D63-Q40 (core)
Which Google data does Looker Studio blending allow, up to how many sources?

Expected answer: Up to five data sources or tables in a blend.
File: `library/m14/dashboards.md`

### D63-Q41 (expert)
Robyn's data history rule and observations-per-variable ratio?

Expected answer: At least two years of weekly data (4 to 5 years if monthly)
and about 10 observations per independent variable.
File: `library/m14/mmm-in-practice.md`

### D63-Q42 (core)
Meridian's history rule?

Expected answer: Two years of weekly data for geo-level models, three for
national models, three years if only monthly.
File: `library/m14/mmm-in-practice.md`
