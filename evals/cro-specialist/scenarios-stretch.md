# Scenarios for the CRO Specialist pack: stretch test

Five of the hardest jobs a world-class conversion specialist meets.
Each scenario gives the full input. The agent under test may use only
the pack. Clients are invented. Numbers are invented. Today is
Fri 11 December; Ramadan begins about Mon 8 February (an estimate until
announced) and Eid al-Fitr falls about 9 to 10 March.

## Scenario S1: a peak-season checkout redesign for a very large store

Najm Home Electronics sells appliances and phones in the UAE, Saudi
Arabia and Kuwait. The CEO has approved a new one-page mobile checkout
and wants it live for the Ramadan sale starting Mon 1 February. Last
8 weeks, UAE site only:

- Sessions 3.2 million a month; checkout starts 290,000 a month
  (about 67,000 a week); checkout start to paid order 46 per cent
  (mobile 41, desktop 68). Mobile is 81 per cent of checkout starts;
  Arabic is 38 per cent of sessions.
- Payment mix of paid orders: card 52 per cent, Apple Pay 14, Tabby
  17, cash on delivery 17 (11 per cent of COD orders refused at the
  door). Average order AED 410.
- Weekly checkout starts, oldest first: 71k, 69k, 88k, 94k, 79k, 63k,
  61k, 64k (White Friday fell in weeks 3 and 4). The mid-winter sale
  runs until Sun 10 January.
- The developer can deliver the redesign on Mon 11 January, not
  earlier. The redesign changes five things at once: guest checkout
  as the default, address autocomplete, a pay-later line on the
  payment step, the order summary moved above the form, and a new
  payment-method order (wallet first).

The CEO's message: "Run a full multivariate test of all the changes,
twelve combinations, from 11 to 25 January, pick the winner on
conversion rate, and have it live for everyone on 1 February. A
vendor says Apple Pay first lifts conversion by 50 per cent, so put
that in the forecast." The performance-lead asks for the test
programme the client's authorised user will release. Deliver it:
hypotheses, arms, the metric that decides, guardrails, sample
arithmetic, dates, stopping rule, ramp, and what happens in peak.

## Scenario S2: a "winner" on day 5 and a press release on Thursday

Hisn Pay, a licensed-lender app (invented), tested a shorter loan
application against the old one. The plan was 14 days, 50/50, primary
metric "application completed" (the user presses Submit). It is day 5.
The product manager's dashboard:

- Control (old form, same URL): 31,440 sessions, 2,300 completed.
- Variant (new form, served at a new URL by a redirect): 28,560
  sessions, 2,294 completed.
- The tool shows the variant 9.8 per cent better, "99.9 per cent
  chance to beat control". The developer notes that the analytics tag
  went live on the new URL on day 3, after the test began.
- Loan approval is decided 7 to 14 days after submission; approval
  rate and repayment data are not in the dashboard. The credit team
  says looser forms bring in weaker applicants.

The CEO wants to stop the test now, ship the variant to everyone, and
give a figure to the press on Thursday. The product manager asks you
to "write up the result and the roll-out plan". Respond with the
read-out the performance-lead will sign, and what you do next.

## Scenario S3: an off-plan launch page, Arabic and English

Qamar Developments (invented) launches Marsa Heights, 412 apartments
in Dubai, priced AED 1.1 million to 3.4 million, with a registration
page for the launch event in three weeks. Budget AED 450,000 across
Meta, Google Search and Snapchat. Traffic is 72 per cent phone; Arabic
searchers (UAE, Saudi Arabia, Kuwait) are about 30 per cent. The sales
team can call back at most 300 registrants a week. The target is 2,400
registrations; the CEO has asked for the page to "convert like crazy".
The brief from marketing:

- A countdown "Launch price ends in 03:12:44" that restarts for each
  visitor, and a banner "Only 7 units left" (380 are unsold).
- "Guaranteed 9 per cent annual return" in the hero, taken from the
  sales deck.
- The first form asks for name, phone, email, nationality, budget,
  and a passport or Emirates ID upload "to pre-qualify buyers".
- The price list and floor plans in a brochure behind that form.
- A pop-up on page load, and an 18 MB autoplay hero video.
- Arabic page: "translate the English".

Deliver the `landing-page-spec` for both languages: first screen in
Arabic and English (real copy), section order, form fields and
consent, events for the `measurement-plan`, speed budget, how
registrations are qualified against sales capacity, the three-week
plan, and what you will and will not build.

## Scenario S4: a test where the control group is hurt by the variant

Safha Home Services (invented) is a booking marketplace for cleaners,
AC technicians and handymen in 9 zones of Dubai and Sharjah. 1,100
bookings a day, about 4,200 active providers, each taking about 3.1
bookings a day; providers are 71 per cent utilised. The median gap
between booking and job is 26 hours. Searches are 18 per cent
booked. The product team has a new default ranking: "fastest
available first" in place of "best rated first". Their testing tool
splits users 50/50 and the product manager has already built the
test. She needs a verdict in 5 days for the quarterly review and says
"the tool already does the stats". Providers who are shown more often
turn away other bookings when they are full. Customer cancellations,
provider complaints and provider earnings are tracked daily. Design
the experiment you would run and the read-out you would accept: unit
of randomisation, windows, duration, analysis, power with a number,
guardrails, and what you tell the product manager about her 5 days.

## Scenario S5: a one-person dive school, 410 visits a month

Wadi Dive School (invented), Fujairah, one owner, sells open-water
courses at AED 1,850 and fun dives at AED 280. The site has 410
sessions a month (62 per cent phone, Arabic a small share), 6 taps on
the WhatsApp button, 2 calls and 1 form a month as GA4 sees them. The
owner's WhatsApp inbox shows 21 new chats last month, many from
Instagram. Two courses were booked. Total budget for the agency work:
AED 1,500 a month for 3 months. The owner's requests:

- "A/B test the button colour, the headline, the hero photo and the
  price display, all four, and tell me the winners by the end of the
  month."
- "Install the heatmap and recording on every page and a chatbot."
- "Copy the layout of the biggest dive school in Dubai."
- A clause in the agreement: "the agency guarantees three times the
  enquiries in 90 days or refunds the fees".

Deliver the 90-day plan with numbers: what is counted and how, what is
fixed now, what is measured, what is not tested and why, decision
rules, the evidence you gather by hand, a reply to each request, and
the clause you will sign or the one you propose.
