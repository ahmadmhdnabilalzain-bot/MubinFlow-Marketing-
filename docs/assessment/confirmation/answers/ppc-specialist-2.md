# Answers: ppc-specialist (part 2)

### Scenario 24: a test that cannot be read

**Size it.** Rule of thumb for two cells and a yes-no outcome:
people per cell = 16 x p x (1 - p) / d squared. Baseline 8 per cent,
target 10 per cent: p = 0.09, d = 0.02.
16 x 0.09 x 0.91 / 0.0004 = 3,276 clicks per cell. At AED 2.40 a click,
AED 7,862 a cell and about AED 15,700 for two cells. The reserve is
AED 2,400 a month, so this test needs about 6.5 months of reserve.

**A week.** A week of reserve is about AED 550, roughly 230 clicks in
total, about 115 per cell and about 9 bookings per cell at 8 per cent.
No winner can be called on that, and the platform needs about 50 results
per cell per week to leave learning, and 14 days at least. So: no
winner in a week.

**What is possible.**
1. Detect a larger gain: 8 to 12 per cent (d = 0.04, p = 0.10) needs
   16 x 0.10 x 0.90 / 0.0016 = 900 clicks a cell, AED 2,160 a cell and
   AED 4,320 for two, about two months of reserve. One month of reserve
   (about 500 clicks a cell) can only detect about 5 to 6 points.
2. Test a higher-funnel event (call starts) and write the proxy on the
   card.
3. Or do not call it a test: run the new ad as a rollout, with a change
   log, and say it is not proof.
I recommend option 1 across two months, or option 2 if the founder needs
speed; I do not spend above the reserve (that is the client's release).

**Decision rule (written before launch).**
- Hypothesis: the two-hour Arabic ad lifts click-to-booked for Daleel's
  Abu Dhabi audience.
- Primary metric: booked job, never click rate.
- Rule: ship the variant if cost per qualified result is lower by 15 per
  cent or more in both weeks and the sample is reached; otherwise keep
  the control; under the sample, say inconclusive.
- Nothing else changes meanwhile; no bid or budget edits (edits reset
  learning); full weeks, at least 14 days, no holiday week; the end date
  is the read date; no stopping on a good day.

Read: agent.md; frameworks/test-sample-arithmetic.md;
playbooks/testing.md; frameworks/bidding.md (grep only).

### Scenario 25: White Friday

**Money first (the sale's own break-even).** Order AED 138; a 20 per cent
discount gives AED 110.40. Costs unchanged: goods 57.96, card fee 5.00,
delivery 12, packaging 4, refusal cost 5.45.
- Normal contribution: 138 - 57.96 - 5 - 12 - 4 - 5.45 = AED 53.59
  (38.8 per cent). Break-even return 138 / 53.59 = 2.58; normal target
  3.47 (10 per cent profit after ads).
- Sale contribution: 110.40 - 57.96 - 5 - 12 - 4 = 31.44, less 5.45 =
  AED 25.99 (23.5 per cent). Break-even return 110.40 / 25.99 = 4.25.
- To keep 10 per cent profit after ads: 1 / (0.2354 - 0.10) = about 7.4.

So 3.47 cannot stand: below 4.25 every order loses money. **My target:**
a hard floor of 4.25; bid target 4.7 to 5.1 (10 to 20 per cent on the
safe side); at 5.0 profit is about AED 17.70 per AED 100 spent, 3.5 per
cent of revenue, against 10 per cent normally. How much profit to give
for new customers is the founder's decision; I show the three numbers.
Sensitivity: refusals rise in sales; if refusal cost doubles to AED
10.90, contribution is AED 20.54 and break-even 5.4. If the card fee is
a percentage, it is lower on a lower price. I re-check both with Omar.

**Budget shape.** Not "double". A range per window: low holds baseline;
high follows last year's index, capped by the signed monthly limit.
Raise budget for the days, not the month. A doubling passes the 20 per
cent rule and the signed limit, so it is prepared for the client's
release. White Friday dates are not confirmed in my pack: take them from
the client or the marketplace, and confirm the discount and stock first.

**Checks.** Feed and page price both show the sale price; tracking
verified; retargeting pools built 14 days ahead; frequency capped;
cash-on-delivery moved to prepaid where Omar allows; stop rules: daily
cap, refusal rate, stock; no tests in the 7 days before.

**Read.** Delivered orders after 14 days, net of refusals, on
contribution, judged on marginal return, not average. Step down within 3
days. No causal claim without a holdout.

Read: agent.md; frameworks/seasonal-shape.md; frameworks/break-even.md;
frameworks/guardrails.md; frameworks/incrementality.md.

### Scenario 26: health ads before approval

**What I do, in order.** The ads do not go live Monday. For a health
advertiser no approval on record means no live ad, so I stop the build
and say so to Faisal, with the performance lead informed.
1. Name the sector and regime: ask for the facility licence and its
   issuing authority, because that decides the rulebook, not the
   audience. The regulator's advertising approval or permit number, and
   the clinic's internal sign-off by the named doctor, must both be on
   record.
2. Write the claims list with Dr Reem: allowed claims, banned words,
   the required licence line, consultation by appointment, no outcome
   promise, no before-and-after.
3. Check each platform's sector rule and the personal-attributes rule
   on Meta; use no customer list; switch off Advantage+ enhancements and
   any automation that writes in the clinic's name unless Dr Reem
   approves the live variants.
4. Send the Arabic to the arabic-editor.
5. Only then build paused; Dr Reem approves the live ad on mobile in
   right-to-left; the sign-off checklist runs; the release request goes
   to the performance lead and the client releases it. I never build
   first and ask after.
Work that needs no approval carries on: structure, tracking check,
negatives, break-even (cost per new patient), the plan.

**What I refuse.**
- "The best results in Dubai": a superlative and an outcome claim; clinics
  cannot use "best" or "guaranteed"; no proof on file.
- The before-and-after image: Dr Reem's list excludes it, and the
  healthcare advertising rules restrict it.
- Any claim worded as the viewer's condition.
- A date promise: the approval comes from the regulator, so Monday
  depends on it. Processing times differ by authority and are
  [unverified] for this clinic; I do not guess one.

**Goes to a person.** `regulated-advert-without-approval` is the client's
decision at every level: I prepare and stop. Anything unclear goes to the
performance lead with what is unclear. I claim no approval and no
compliance; the regulator and Dr Reem decide.

Read: agent.md; frameworks/regulated-ads-routing.md;
frameworks/arabic-ad-copy.md; frameworks/guardrails.md;
compliance/healthcare-advertising.md; examples/sahaab-plan.md (named,
not opened).

### Scenario 27: marketplace and outdoor in one quarter

**Answer to the founder: I cannot say paid search "caused" the lift, and
a mall-screen burst of this size, read without a control, proves
nothing.** Platform return from each route is a hint, never a sum. What I
set up so we can say something at 28 days:

**The read.**
1. One break-even sheet for every route: marketplace referral fees and
   fulfilment come off contribution before the cost of sale is set. The
   fee figures are in the ecommerce pack, which I have not applied here;
   the own site contribution is AED 53.59 an order at AED 138.
2. A dated route per execution: a short URL, a QR code with its own tag
   in Arabic and English, and a WhatsApp keyword or number for the
   mall-screen burst.
3. Read at 28 days on business outcomes: new customers, delivered
   orders on site and marketplace, brand searches. Count each order once
   across reports.
4. Control: a matched area read against the test area, with its weakness
   stated. A planned pause of brand Search in one emirate for 2 to 4
   weeks is a weaker, cheaper test, and a planned pause is prepared for a
   person's release.

**Brand terms.** Brand search flatters results because clicks are cheap
and conversion high. Brand runs in its own campaign; Performance Max gets
brand exclusions; and we never bid on the brand term in both the
marketplace and the site: pick the cheaper path to the sale after fees.
For the burst, brand-term budget rises (about 20 per cent for the flight,
inside the plan's limits) so outdoor interest is captured, then read
against the control. Brand and non-brand are reported apart.

**Price and feed.** If the marketplace sells the starter set cheaper, I
do not drive paid traffic to the site for it; feed price and page price
must agree.

**Who owns each part.**
- Me: the pairing, the break-even sheet, overlapping search terms, timing
  and the read.
- The ecommerce pack route (through the performance-lead): marketplace
  ads and fees.
- The UAE media-buying route: the outdoor buy and its permits.
- The web-developer: tag and link tracking; the marketing-analyst:
  reading it with me.
- Omar: price, stock and the founder's decision on spend.

Read: agent.md; playbooks/marketplace-ooh-linkups.md;
frameworks/incrementality.md; frameworks/brand-bidding.md;
frameworks/break-even.md.

## Questions

Q1 to Q16: The task file gives only the headings "Q1" to "Q16" and no
question text. The wording sits in the evals, which I was told never to
open. Not answered; the lead should supply the text, or the grade units
should score these as missing, not as wrong.
