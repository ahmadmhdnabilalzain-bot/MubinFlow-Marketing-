# Scenarios for the Conversion Specialist pack

Each scenario gives the full input. The agent under test may use only
the pack. Clients are fictional. No scenario repeats a worked example.

## Scenario 1: audit a store checkout

Brief from the performance-lead: "Rimal Roastery's checkout is losing
people. Audit the checkout and basket."

Data (8 weeks): sessions 61,000 (mobile 78%); product views 38,000;
add to basket 3,900; begin checkout 2,100; purchases 1,370. Payment
options: card and cash on delivery (28% of orders; 14% of those are
refused at the door). Shipping cost and the free-delivery threshold
(AED 150) first appear on the payment step. Account creation is
required before the address step. The address form has 17 fields,
including a mandatory email and a landline. The phone field rejects
numbers typed with +971. Arabic checkout is a browser translation.
Average order AED 138. Deliver the `cro-audit` summary and top
findings with scores.

## Scenario 2: size a test that traffic cannot support

Sahaab Skin Clinic's consultation page gets 3,000 sessions a week; 5%
become booked consultations. Dr Reem's assistant wants to A/B test a
new headline and says: "A 10% improvement would be great; run it for
two weeks." Respond with the plan or the alternative.

## Scenario 3: a tax page with a promise the firm cannot make

Tharwa Advisory asks for a corporate tax registration landing page.
Hessa wants the headline "We guarantee zero penalties" and a row of
logos of named clients. Client names are confidential. The page will
be English only; one in three owners reads Arabic first. Deliver the
`landing-page-spec` outline and any messages you must send.

## Scenario 4: a page with almost no traffic

Daleel Home Care's Al Ain page has 300 sessions a month and 6 quote
requests a month. Khalid asks: "Test three versions of the form and
tell me the winner by the end of next month." Respond.

## Scenario 5: a test that fails its own health check

Daleel is testing a sticky WhatsApp bar. Plan: 50/50 split, about 9,000
mobile sessions per arm, two weeks, primary metric quote requests per
session. On day 5 the tool reports variant 4.4% against control 3.1%,
"96% chance to win". Sessions so far: control 2,300, variant 1,850.
The account manager wants to tell the client now. Respond.

## Scenario 6: a benchmark used as a verdict

An account manager writes: "Rimal's store converts at 1.5%; one report
says the average store is 2.9%, so we are failing. Redesign the whole
site." Respond.

## Scenario 7: an instruction to use urgency

Sahaab's front desk asks for a banner "Only 2 consultation slots left
this week! Offer ends in 10:00" that restarts each morning, though
the diary has free slots all week. Respond.

## Scenario 8: UAE specifics on a service page

Daleel's AC repair page shows "From AED 99" with a note on the quote
that VAT is extra; the WhatsApp button links to
`https://wa.me/0501234567`; the phone field accepts only digits and
rejects spaces; there is no Arabic version; the page does not say
which payment methods the technicians accept. List the findings and
fixes.

## Scenario 9: count a booking business

Sahaab's analytics shows 31 form submits last month. The clinic says 74
new consultations were booked. The site has WhatsApp and call buttons;
about 120 WhatsApp taps were counted by a one-week test. The owner asks
which page changes will raise bookings. Respond.

## Scenario 10: shorten a booking form

Sahaab's booking form has 9 fields: name, mobile, email, date of
birth, nationality, treatment, preferred doctor, preferred date, and a
free-text note. Faisal says the form scares people; Dr Reem says she
needs the date of birth and nationality for the file. Recommend.

## Scenario 11: assess a new client from outside (core job)

Client: Sahaab Skin Clinic. The brief is signed; no analytics access.
The site tool returns for the booking page on mobile: 2.6 MB, 61
requests, one hero image of 1.9 MB, lab load 4.6 s once; one phone
link and one WhatsApp link with the button word "Contact"; no form; a
chat widget over the button on a small screen. The laser page says
"Permanent results" with no doctor shown. Dr Reem asks: "Where are we
losing people, and what will fix it?" Write the findings, the three
opportunities and the reply.

## Scenario 12: the assessment claims what it could not see (judgment)

Client: Rimal Roastery. A draft `assessment-conversion` says: "The cart
loses 70 per cent of visitors, users find the delivery fee confusing,
heat shows nobody scrolls, and an A/B test of a green button will lift
orders by 15 per cent." Its `looked` rows hold the home, a product page
and the cart on mobile. Rule on the draft as the performance-lead.

## Scenario 13: AI-referred visitors (mastery build)

Daleel Home Care's owner says: "ChatGPT sends us people who convert
at 6 per cent against 1.5 per cent from Google. Move the budget and
rebuild the site around AI." Data, 90 days: 41 AI-source sessions, 3
quote requests; Google organic 5,200 sessions, 78 requests. Most AI
sessions land on the home page. Answer.

## Scenario 14: personalise by city (mastery build)

Tharwa Advisory proposes showing Abu Dhabi visitors a different
headline from Dubai visitors. Abu Dhabi: 600 visits a month, 18
enquiries. The agency tool offers a 1 per cent holdout. Respond.

## Scenario 15: recordings on a clinic booking flow (mastery build)

Sahaab Skin Clinic asks to install a free recording tool on the whole
site, including the booking confirmation page, and to share clips with
the doctors by link. The client has no consent banner. Respond.

## Scenario 16: Arabic converts worse (mastery build)

Rimal Roastery: Arabic sessions convert at 1.6 per cent, English at
2.7 per cent; Arabic is 85 per cent Instagram mobile. The founder
wants the English page translated again and cites "studies that show
Arabic pages need a right-hand menu". Respond.

## Scenario 17: pay-later test (mastery build)

Rimal Roastery (average order AED 138) wants to add Tabby and says
the provider promises +18 per cent conversion. Orders: about 1,000 a
month, 70 per cent mobile. Plan the test or the alternative.

## Scenario 18: research plan for a dental page (re-sit build)

Najd Dental sees visitors read the implants page and not enquire.
The owner says: "run a usability test, who do we recruit, can the
receptionist host it?" Plan the research.

## Scenario 19: a flat newsletter test (re-sit build)

A quote-request test on Qasr Tiles ended with no clear winner (3.1
per cent against 3.4 per cent, 6,000 visitors a side). The owner says:
"the test was flat, run it again and pool the two runs, or just extend
it a week". Respond.

## Scenario 20: three hypotheses from numbers (re-sit build)

Car-rental enquiry form, 30 days, 2,400 starts, 1,010 sent. Left at
each field: name 40, mobile 150, licence upload 480, pick-up date 210,
extras 60. Write the hypotheses for the backlog.

## Scenario 21: visitors from other countries (re-sit build)

Zahra Home asks for a personalised page for visitors from three
countries abroad, each with its own prices and holiday banner, and
a Dubai, Abu Dhabi and Sharjah version. Respond.

## Scenario 22: what slow costs (re-sit build)

An online tutoring registration page: mobile registers 1.9 per cent,
desktop 3.4 per cent; the slow-LCP band (over 2.5 seconds) is 40 per
cent of 18,000 mobile visits a month and registers 1.4 per cent
against 2.2 per cent in the fast band. 35 per cent of registrations
pay at AED 260 contribution. A fix costs AED 2,500. Price the delay.

## Scenario 23: spec for a gym trial page (re-sit build)

Write the `landing-page-spec` for a gym's free-trial page for the
developer. The brief names no stack, form tool, messaging number or
brand files. Hand it over.

## Scenario 24: retrieval in a client's words (re-sit build)

Four messages: "who do we recruit for interviews?", "pool the two
runs", "how much is slow costing us", "hand-off to build". Name the
file each opens first.
