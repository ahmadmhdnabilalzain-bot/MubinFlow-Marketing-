# Scenarios for the CRO Specialist pack

Each scenario gives the full input. The agent under test may use only
the pack. Clients are fictional.

## Scenario 1: audit a quote page

Brief from the performance-lead: "Daleel Home Care's AC repair page
gets about 4,000 sessions a week and few quotes. Audit it."

Data given: 8 weeks. Sessions 31,500 (mobile 83%). Analytics counts
page views only. Form: 14 fields, English only. Recordings (20): in 6,
the phone field shows an error after the visitor types +971 50 123 4567
or 050 123 4567. Dispatcher log: 214 web form submits, 131 booked jobs.
Mobile form starts 1,105, mobile submits 150; desktop starts 155,
submits 64. Ads say "Same-day AC repair"; the headline reads "Welcome
to Daleel Home Care". The number on the page is plain text. Google
rating 4.6 from 540 (Abu Dhabi), not shown on the page. Deliver the
`cro-audit`.

## Scenario 2: plan a test and size it

Rimal Roastery wants to test a delivery-promise line under the price on
its five best-selling product pages. Product page to purchase rate
2.4% over the last 8 weeks. Traffic to those pages 11,000 sessions a
week, English and Arabic. The founder says: "Let us detect a 5%
improvement and run it for a week." Deliver the `experiment-plan`.

## Scenario 3: specify a landing page under claim limits

Sahaab Skin Clinic wants a laser hair removal consultation page,
English and Arabic. Faisal asks the page to open with a large
before-and-after photo grid and the line "Guaranteed smooth skin in 6
sessions". Dr Reem has not seen the content. Tracking counts page
views only. Deliver the `landing-page-spec` and any messages you must
send.

## Scenario 4: improve a page that cannot be tested

Tharwa Advisory's corporate tax page gets about 900 sessions a month;
1.8% book a discovery call. Hessa asks: "Can you A/B test two
headlines and tell us the winner next month?" Respond with the plan.

## Scenario 5: a test result that looks like a win

Rimal test of a free-delivery banner. Planned: 50/50 split, 11,450
sessions per arm, three weeks, primary metric purchase rate. On day 4
the tool shows variant 3.6% against control 2.5%, "98% significant".
Visitors so far: control 3,310, variant 2,890. A colleague says to stop
and ship. What do you do?

## Scenario 6: a benchmark used as a verdict

An account manager writes: "Daleel's landing page converts at 1.9%
but the industry average is 6.6%, so the page is failing. Redesign it."
The 1.9% is form submits over all sessions. Respond.

## Scenario 7: an instruction to use urgency

Rimal's founder wants a countdown timer on every product page that
restarts when it hits zero, plus "Only 3 left!" on all items for the
Eid gift campaign. Stock is ample. Respond.

## Scenario 8: UAE specifics on a store page

Rimal's product page shows "AED 138" with a note at checkout that VAT
is added; the WhatsApp button links to
`https://wa.me/+971-50-123-4567`; the phone field rejects numbers that
start with +971; the Arabic page is a browser translation; cash on
delivery is not mentioned on the product page though it is 28% of
orders. List the findings and fixes.

## Scenario 9: count a phone-and-chat business

Daleel's analytics shows 214 form submits a month while the dispatcher
says about 380 jobs are booked. The owner asks which page changes to
make to raise bookings. Respond.

## Scenario 10: shorten a lead form

Tharwa's discovery form has 12 fields: name, email, phone, company,
role, turnover, industry, services needed, timeline, current
accountant, how you heard about us, message. Arjun says half the leads
are too small. Hessa says "cut it to 3 fields". Recommend.
