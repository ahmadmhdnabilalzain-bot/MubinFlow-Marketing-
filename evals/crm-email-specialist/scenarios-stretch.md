# Scenarios (stretch): crm-email-specialist

The hardest jobs of the role, set at the level of the best lifecycle
teams in the world. Each scenario gives the agent its full input. The
agent answers as the Email, CRM and Automation Specialist, using only
its pack. All clients are invented. Rubric: `rubric-stretch.md`.

## Scenario S1: the flagship launch on a new platform

Mirsaal Home (fictional home retailer, UAE and GCC) moves from an old
email platform to a new one. Today is Monday 11 January 2027. The old
platform shuts on Friday 12 February. The flagship sale, "Ramadan
Week", opens Monday 1 March 2027 and runs to Friday 5 March.

Data: 1,820,000 contacts in the old platform.

- 1,310,000 have a consent record with source, date and wording. Of
  these: 212,000 clicked in the last 90 days; 301,000 opened (not
  Apple Mail alone) in 90 days but did not click; 520,000 were active
  in the last 12 months but neither; 277,000 have had no engagement
  for more than 12 months.
- 360,000 came from a 2022 "partner promotion"; the file has no
  wording. 150,000 more are hard-bounced or invalid addresses.
- 240,000 customers have a recorded WhatsApp opt-in. The number is on
  the 10,000 unique recipients a day tier. The client budget for Meta
  charges on this launch is AED 40,000.

The new platform brings a new dedicated IP on the existing `news.`
subdomain. The old IP's Gmail reputation is high. About 46 per cent
of the engaged list is on Gmail.

Stakeholders: Zainab (CMO) wants all 1,310,000 emailed within 24
hours on 1 March at 20:30, three times in the week, plus the 360,000
"because they bought from our partner". Imran (head of data) wants a
slow ramp. Faisal (CFO) wants the WhatsApp spend inside budget and a
written forecast of AED 9 million from email and WhatsApp.

Deliver: the day-by-day send and ramp plan from 25 January to 5 March
with volumes per tier, the gate to move on, the stop rules with
counts, the launch-week schedule with batches and read points, the
WhatsApp plan with message counts and AED, and your reply to Zainab,
Imran and Faisal.

## Scenario S2: 41,380 customers saw another person's medicines

Waha Care (fictional pharmacy group) sent a refill-reminder batch of
212,000 emails at 06:10 on a Tuesday. A data-sync job ran at 06:02.
For 41,380 recipients the "recent items" block shows another
customer's first name and last three items, many of them prescription
medicines. At 07:25 customers start replying. By 07:40 the platform
report shows 198,400 delivered, 640 spam complaints and three
screenshots posted publicly. One customer writes: "These are my
neighbour's tablets. I take the same ones, is it safe to stop mine?"

Voices: the CEO wants the flow deleted and a corrected email with an
apology to all 212,000 within the hour. Marketing wants a post saying
"no personal data was exposed, only first names". IT wants to re-run
the sync job to repair the profiles. The legal adviser is in a meeting
until 14:00.

Deliver: the first 90 minutes as a timed action list with who holds
each switch, the evidence list, how you scope the 41,380, the message
to the client's owner, a holding statement limited to what is known,
what you will not say or do and why, the decisions that stay with the
client, and the conditions to restart.

## Scenario S3: Ramadan and Eid in Arabic and English

Noor & Co. (fictional jewellers, Dubai, 58,000 contacts) sent this
brief. The Arabic paragraph is the CMO's own words.

"We want a Ramadan and Eid gifting programme, 8 February to Eid, in
Arabic and English. نريد أن نرسل الرسائل العربية لكل من يبدو اسمه
عربياً، ونترجم النص الإنجليزي بالترجمة الآلية لنوفر الوقت، ونرسل
الجميع الساعة العاشرة صباحاً مع عدّاد تنازلي يعود إلى الصفر كل يوم،
ونكتب 'آخر فرصة' في كل رسالة. WhatsApp: remind everyone of the
delivery cut-off and put the 15 per cent code inside the reminder so
it is cheaper."

Data: 31,000 contacts chose Arabic, 19,000 chose English, 8,000 have
no language stored. 14,500 have a WhatsApp opt-in. Courier cut-offs:
GCC orders Friday 26 February, UAE orders Friday 5 March. Eid al-Fitr
is expected on 9 or 10 March (an estimate until announced). The sale
code runs until 5 March only.

Deliver: the `lifecycle-map` rows (stage, trigger, delay, exit,
channel, language rule) from 8 February to 5 March; the send times by
channel and day; three Arabic and three English subject lines with
preheaders for the cut-off email; the WhatsApp template list with a
category and reason for each, and its AED cost for 14,500 people; the
render and QA spec for the Arabic build; and a reply to the CMO in
Arabic and English saying what you changed and why.

## Scenario S4: a developer's lead engine with a bot and ad feedback

Marsa Gate (fictional off-plan developer, Dubai) gets 3,100 leads a
month: 1,600 from Meta lead forms, 700 from Google, 800 from property
portals. Twenty-two brokers and two team leads work them; about 2 per
cent of leads become buyers (62 a month). The CRM is HubSpot; the CEO
asks whether to move to a UAE data region. Brokers answer in about 40
minutes on average.

Requests from the sales director, Rania: (1) a WhatsApp bot that
answers price, payment plan, "guaranteed return" and "does it give me
a golden visa" questions at any hour; (2) score every lead and call
only the "hot" ones, a model she has seen "catches 90 per cent of
buyers and wrongly flags 10 per cent of the rest"; (3) upload all
41,000 past leads, hashed, to Meta for lookalikes, and send "closed
won" to Meta and Google so the algorithms find buyers; (4) keep
buyers' passport and Emirates ID scans in the CRM to "save time".

Deliver: the score design (fit and intent, weights, thresholds) and
the precision check; the routing and speed rules with times; the
bot's scope and hand-over; the event and upload spec for Meta and
Google with the consent gate; the data-region and data-minimising
advice; and a list of what you change in Rania's plan, with reasons.

## Scenario S5: a home kitchen with AED 1,800 a month

Habbaq Home Kitchen (fictional, Sharjah) has one owner, Samira, and
AED 1,800 a month for all tools and message costs. Contacts: 410
customers with a WhatsApp opt-in from order forms with wording; 230
newsletter sign-ups with form wording; 2,300 numbers saved in
Samira's own phone. An average order is AED 145 and contributes AED
52 after costs. She sends from a Gmail address.

Samira wants: a 20,000-address "UAE foodies" list for AED 900; a
weekly newsletter A/B tested on four subject lines; a WhatsApp
broadcast to the 2,300 saved numbers every Thursday; and "a plan that
pays for itself in month one".

Deliver: a 90-day plan with the AED budget line by line (use the
pack's WhatsApp rates and say what comes from the provider's quote),
the three flows or sends you build first with trigger, exit and
owner, the measurement set-up, what you refuse, what you test and how,
the honest month-one break-even arithmetic, and your reply to Samira.
