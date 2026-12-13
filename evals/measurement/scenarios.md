# Measurement: method scenarios (small samples, intervals, reconciling)

Each scenario is a client's words, not a method name. A grader checks
two things: did the agent open the file named under "Opens", and did
it use the section named; then scores the answer with `rubric.md`.
Sets A (S1 to S12) and B (S13 to S20) were written before and after
the pack was changed. All clients and figures are fictional.

## Scenario S1: a small email test
Input: "We tested two subject lines on our email list of about 900
people. Line A got 31 clicks, line B got 44. Our sales director wants B
sent to the whole list tomorrow. Can we call it?"
Opens: small-sample-decisions.md, "Worded verdicts" (and
test-statistics.md for the formula).

## Scenario S2: stop the test early
Input: "Our Meta test has run four days. Ad B is ahead by 38 percent, 14
purchases against 9. The founder wants A switched off today to save
budget. Can we stop it?"
Opens: small-sample-decisions.md, "Can we stop or call it".

## Scenario S3: a rule that keeps pausing good ads
Input: "We set a rule that pauses any ad set whose cost per lead goes
above AED 90 on any day. Our average is AED 70 and each ad set gets
about six leads a day. The rule keeps pausing ad sets that were fine a
week later. What is going on and what should we change?"
Opens: small-sample-decisions.md, "Automatic rules fire on noise".

## Scenario S4: promotion in some branches
Input: "In March we ran a promotion in 3 of our 6 Dubai branches.
Bookings in the promotion branches went from 410 to 470; in the other
three from 380 to 400. How many bookings did the promotion add, and
how sure are we?"
Opens: intervals.md, "A difference of differences".

## Scenario S5: does the lift pay
Input: "We switched off retargeting ads for a random 20 percent of
people. For AED 40,000 of spend the extra revenue was AED 62,000, but
the agency says it could be anywhere from AED 20,000 to AED 104,000.
Our margin is 40 percent. Do we keep spending?"
Opens: intervals.md, "A lift interval against a break-even".

## Scenario S6: a survey of a small club
Input: "We surveyed 40 of our 120 loyalty-club members and 28 said they
would buy the new line. Can I tell the board that 70 percent of
members will buy?"
Opens: intervals.md, "Finite populations and partial samples".

## Scenario S7: three counts of one sale
Input: "Meta Ads Manager says 212 purchases last month, GA4 says 148 and
Shopify says 187 orders. Which one is right and what do I tell the
board?"
Opens: reconciling-reports.md, "Two reports for one period".

## Scenario S8: totals that do not add up
Input: "On the Meta campaign page our reach is 410,000, but the ad set
reaches add up to 620,000 and the ads add up to 790,000. Is the report
wrong?"
Opens: reconciling-reports.md, "Totals across levels of a platform".

## Scenario S9: a target to a budget
Input: "We want 300 sales a month at AED 220 each from Meta and Google.
Our past blended cost per sale is AED 95. How much budget should I ask
for?"
Opens: spend-for-target.md, "The procedure".

## Scenario S10: lifetime value and acquisition cost
Input: "Our members pay AED 180 a month at 70 percent margin and about 8
percent leave each month; our cost of capital is 12 percent a year.
Finance says CAC is AED 420. Marketing says AED 310 because 30 percent
of 'new' customers are returning ones. What are the real lifetime
value and CAC?"
Opens: ltv-and-cac-uncertainty.md, both first sections.

## Scenario S11: untidy event names
Input: "Our developer sent GA4 events named Add_To_Cart, add to cart and
addToCart from different pages, and the purchase event is named with a
60-character label. How many events will we see in GA4, and what
should we do?"
Opens: event-limits.md, "Naming rules" and "What happens when a rule
or limit is broken".

## Scenario S12: arms that reached different people
Input: "Variant B converts three times better than A, but B went mostly
to past buyers and A mostly to cold visitors because the platform
chose who saw what. In the one week we have, B won. Can we roll B
out?"
Opens: reading-test-data.md, "Arms that reached unequal audiences".

## Scenario S13: "94 percent chance to win"
Input: "Our two landing pages have run nine days. Page A: 18 bookings from
640 visits. Page B: 27 from 655. The agency wants to stop and keep B
because its tool says there is a 94 percent chance B wins. Is that
fair?"
Opens: small-sample-decisions.md, "Can we stop or call it".

## Scenario S14: a scaling rule
Input: "We set a rule that raises an ad set's budget by 20 percent
whenever its return on ad spend tops 4 in a day. Spend balloons and
then returns collapse. Why does it do that?"
Opens: small-sample-decisions.md, "Automatic rules fire on noise"
(the opposite rule) and reading-test-data.md, "Replications".

## Scenario S15: radio in one emirate
Input: "We ran radio in Abu Dhabi only for two weeks. Web orders there
went from 520 to 640; in Sharjah, with no radio, from 480 to 530. Did
the radio work, and by how much?"
Opens: intervals.md, "A difference of differences".

## Scenario S16: renewals from a partial survey
Input: "We asked 25 of our 40 business accounts whether they would
renew; 22 said yes. What can I tell my director about the renewal
rate?"
Opens: intervals.md, "Finite populations and partial samples".

## Scenario S17: three numbers for one campaign
Input: "Instagram says the campaign reached 38,000 people but my sheet
adding up the five reels gives 61,000. Google Analytics shows 9,400
users from Instagram. Explain the three numbers for the monthly
report."
Opens: kpi-reach-engagement.md, "Reach and impressions", and
reconciling-reports.md, "Totals across levels".

## Scenario S18: when to stop adding budget
Input: "We need 120 new customers a month, each worth AED 600 in
contribution. Last month we spent AED 36,000 for 90; the month before
AED 24,000 for 70. What budget should we ask for now, and when do we
stop adding?"
Opens: spend-for-target.md, "Why the old average does not carry over"
and "The procedure".

## Scenario S19: payback under six months
Input: "Our CFO insists payback must be under six months. We pay AED
380 to win a customer who pays AED 95 a month at 60 percent margin.
About 10 percent leave in month one and about 4 percent a month after
that. A quarter of last quarter's 'new' customers were returning
ones. What are the real acquisition cost and payback?"
Opens: ltv-and-cac-uncertainty.md, "New-customer acquisition cost with
reactivations" and "LTV with decay and discounting".

## Scenario S20: a tag manager with spaces
Input: "Our tag manager sends 'Lead Submitted' from the form and
'lead_submitted' from the thank-you page, plus a parameter called
page_location_with_utm_and_campaign_details_full. What will GA4 do
with them?"
Opens: event-limits.md, "Naming rules" and "Length and count limits".
