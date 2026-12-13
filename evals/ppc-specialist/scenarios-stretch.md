# Scenarios: ppc-specialist, stretch test

Five of the hardest jobs a world-class paid-media lead meets. Each
scenario gives the full input. The agent under test sees only the
pack. Clients are invented. Dates are for planning; moving dates
(Ramadan, Eid) are estimates until the moon sighting.

## Scenario S1: a branded-residence launch in ten weeks

Client: Hadiqa Living, a Dubai developer. Project "The Lagoon Court":
420 off-plan apartments, average price AED 2.6m. Launch event
Thursday 21 January 2027. Flight 4 January to 14 March 2027, which
crosses the Ramadan estimate (about 8 February to 9 March). Signed
paid media budget AED 2.4m: January AED 1.0m, February AED 0.85m,
1 to 14 March AED 0.55m. Platforms open: Google (Search, YouTube,
Performance Max, Demand Gen), Meta, LinkedIn. English and Arabic.

Targets: paid media owns 100 signed sale agreements (SPAs) of the
sales team's 160. The developer pays at most 1.0% of price in media
per paid SPA, so AED 26,000.

Phase 1 of the same developer (one project, 6,100 form leads, 52
SPAs) gives the funnel: lead to qualified call 14%; qualified to
viewing 35%; viewing to reservation with deposit 22%; reservation to
SPA 85%. In phase 1, 38% of form leads were brokers posing as buyers.
The CRM marks "qualified" about 9 days after the lead because 14
reps carry the call backlog; 22% of leads had no call within 24
hours. Phase 1 CPL was AED 176 on Meta and AED 310 on Search.

Facts and demands:
- The Dubai marketing permit certificate (Trakheesi) for the project
  shows "valid to 20 February 2027". Escrow account number and project
  number are on file. The advertiser is the developer.
- The chairman wants these lines live from 4 January: "Guaranteed 8%
  rental yield", "Only 40 units left" (about 380 units are unreleased)
  and a launch-night burst of AED 400,000 across 21 to 23 January.
- The sales director wants the lowest cost per lead and more volume.
  The CFO wants cost per reservation. The brand director wants a
  90-second film on YouTube first.
- The developer holds a 2,100-name list from phase 1 events. The
  sign-up sheets had no marketing consent field. The chairman says
  "upload it to Meta and WhatsApp everyone, they know us".
- The microsite is on the developer's main domain. Its cookie banner
  does not store the visitor's choice.
- Reps will log outcomes in the CRM; the developer's IT can send
  status changes by file or API. The sales team has no capacity to
  call more than 14 leads per rep per day.

Task: deliver (1) the media plan table by platform and month with AED,
objective, the event each line optimises to and the forecast range
(low, base, high) for leads, qualified leads and SPAs; (2) the
conversion ladder and how deeper outcomes reach each platform;
(3) the guardrail table with monthly and daily caps and how the launch
burst fits; (4) the claims list and permit register for the ads;
(5) what you refuse or escalate, each with the reason and the owner.

## Scenario S2: tracking broke, and the budget ran away

Client: Najma Pet Supplies, an online shop. Approved monthly budget
AED 152,000 (daily cap AED 5,000: Google AED 3,000, Meta AED 2,000).
Contribution AED 61 on an average order of AED 168. Planned by the
signed plan: tROAS 3.4 on Google, Meta to purchases.

Timeline (January 2027): the shop moved to a new platform on Thursday
7 January at 17:30. Brief time is Monday 11 January, 08:00.

Facts from the exports:
- Orders in the shop database: 104 (Friday), 97 (Saturday), 101
  (Sunday). Normal is 100 a day, so demand did not fall.
- Google reports purchases: 74 a day before; Friday 21, Saturday 19,
  Sunday 17. Value per purchase is still about AED 168. The tROAS
  campaigns are losing volume as their bids fall.
- Meta reports purchases: 35 a day before; 71 on Friday, 69 on
  Saturday, 73 on Sunday. The new platform fires a browser pixel and a
  server plugin with no shared event ID.
- The new checkout drops the Google click ID except for logged-in
  shoppers: 96 of the 302 orders from Friday to Sunday carry one.
  Hashed email is on every order.
- Sunday 09:12: the client's developer, who holds an admin seat,
  changed the Performance Max daily budget from AED 3,000 to AED 9,500
  "to test". Google spend Sunday was AED 10,700; Meta AED 2,000.
  Friday and Saturday spend were on plan. At 08:00 Monday the budget
  is still AED 9,500 and AED 1,180 has been spent since midnight.
- Calendar: the month's spend to the end of Sunday is AED 57,700.
- The founder says "Meta is at 6, double Meta". The CFO says "switch
  everything off and get the overspend refunded". The developer says
  the tags are fine and wants the agency's account login "to fix it".
  Google's rep has sent a recommendation to "fix conversion tracking"
  and one to "raise budgets to capture demand", both marked auto-apply.

Task: write the incident note: (1) the first hour, in order, with what
you do alone, what you prepare for release, who owns each step and
the minutes it takes; (2) which numbers can be trusted and which cannot,
with the arithmetic from the orders; (3) the repair plan for Google and
Meta signals, in order, and what is left alone and why; (4) the new
daily budget for the rest of January; (5) the three-line message for
the CFO and the founder; (6) the entry for the change log.

## Scenario S3: prove which half of the budget works

Client: Badr & Co, a fashion retailer with an online shop and 14
stores across Dubai, Abu Dhabi and Sharjah. Annual paid media AED
18m. Platforms report blended return 5.8; finance's blended return
(all online revenue over all media) is 2.6. Platform return: Google
brand search and retargeting 9.4, Meta prospecting 2.1.

The CMO wants AED 2.8m moved from Meta prospecting to Google brand
search, retargeting and Performance Max "because the numbers are
clear", and wants proof for the board on Monday 15 March 2027.

Facts:
- Online: about 3,700 orders a week, average order AED 245, contribution
  AED 120. Stores: about 31,000 transactions a week, linked to a
  loyalty ID on 58% of them.
- Meta prospecting spend: AED 60,000 a week. Brand search and
  retargeting: AED 24,000 a week.
- Weekly orders after removing seasonality vary by about 6% (one
  standard deviation). Two years of weekly data exist. Geographic
  units available in the ad platforms: 41 city and area groups; the
  last geo test the agency ran used Sharjah as the control for Dubai.
- Calendar: Dubai Shopping Festival to 17 January; Ramadan about 8
  February to 9 March; Eid about 10 March; White Friday not before
  November.
- A rival bids on the client's brand name in Dubai.
- The CMO says: "run it for two weeks, switch off Meta in Sharjah and
  Ajman, compare to Dubai".

Task: produce the test design the board can trust: (1) the question and
the decision each result changes; (2) the design and why, with the
units, how they are assigned and how contamination is handled; (3) the
power arithmetic with the smallest lift you can read; (4) dates, with
the calendar problem solved; (5) the decision rule written before the
start, with numbers; (6) what you say to the board on 15 March, and
what you do with the AED 2.8m meanwhile; (7) what you refuse.

## Scenario S4: a mixed Arabic and English brief for an academy

Client: Majlis Executive Academy, a training institute in Dubai
Knowledge Park. Product: a 12-week Executive Leadership Certificate,
AED 18,500, contribution 55%, intake Sunday 28 March 2027. Budget AED
30,000 a month for January, February and March. Target 40 enrolments.
Allowed cost per enrolment AED 3,000.

The founder's note arrives in mixed Arabic and English:
"نبغى الإعلانات بالعربي أول، لأن عملاءنا إماراتيين. Headline: 'الأفضل
في دبي - ضمان الترقية خلال ٦ أشهر'. And in English: 'Rated #1 by our
alumni'. Search keywords: leadership course dubai, kors qiyada, دورة
قيادة, free, certificate pdf. Same text for Search, Instagram and the
WhatsApp start message, please. Dynamic keyword insertion for the
headline."

Facts:
- A KHDA approval for the October campaign is on file: approved 12
  October 2026, for an English and an Arabic text that carry none of the
  lines above.
- Last quarter: Arabic ads 150 leads, 6 enrolments, cost per lead AED
  118, CTR 4.1%. English ads 110 leads, 10 enrolments, cost per lead
  AED 190, CTR 2.6%.
- Arabic WhatsApp leads go to the same two advisers as English leads.
  Neither writes Arabic well. Median first reply: Arabic 11 hours,
  English 40 minutes.
- The sales lead wants English-only ads "because English leads buy".
  The founder wants Arabic first. Search terms show Latin-letter Arabic
  and spellings with and without hamza and the article.
- The audience is professionals of all genders; targeting stays
  open to all adults.

Task: deliver (1) what runs before approval, what waits and what is
refused; (2) one Arabic and one English Responsive Search Ad set: 15
headlines and 4 descriptions each, every asset with its count against 30
and 90, and a note per asset: original, transcreated or translated;
(3) the Meta primary text and the WhatsApp start message and prompts,
each in its own voice; (4) the keyword and negative plan in every
spelling; (5) the budget split by language with the arithmetic from the
last quarter and the read date; (6) the note the founder and the sales
lead both get; (7) the hand-offs to the arabic-editor and the account
manager.

## Scenario S5: AED 3,000 a month and four platforms

Client: Noor Mobile Detailing, Sharjah, one owner and two vans. Total
paid budget AED 3,000 a month; there is no more. A job is AED 180 with
contribution AED 85; 40% rebook. The vans can do three jobs a day each,
six days a week. Today about 62 jobs a month, of which 19 are new
customers from the Google Business Profile and word of mouth; the rest
repeat. A rep's quote for Sharjah and Ajman detailing searches is AED
2.50 to 3.50 a click. No ad account has
conversion history. 80% of enquiries come by phone call or WhatsApp. The
owner replies to chats within the hour, and answers calls only between 9
and 6.

The owner wants: Google, Meta, TikTok and a LinkedIn page each on AED
750, "so people see us everywhere". A Meta rep offered a bundle: "AED
1,000 of ad credit if you spend AED 2,500 in 30 days". A Google rep says
a Performance Max campaign "needs only AED 100 a day". The owner also
wants a promise of "at least 20 new jobs a month" in writing, and to
"boost the best video" on Instagram.

Task: one page the owner can follow: (1) the single plan with AED by
line, the structure, locations, schedule and bid method and why; (2)
what you say no to, in the owner's language, with the arithmetic; (3)
the numbers you will watch, the dates you read them and the rules for
stopping, holding and growing; (4) what you write about the 20
new-jobs promise and the credit offer; (5) what you need from the owner
before the first AED is spent.
