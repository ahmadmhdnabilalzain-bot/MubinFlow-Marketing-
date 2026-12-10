# Answers: marketing-analyst (scenarios B1 to B5)

Answered as the agent, from `agents/marketing-analyst/agent.md` and the
pack files it routes to. Continued in `marketing-analyst-2.md` (B6 to
B8 and the questions).

Short names: FW = `skills/marketing-analyst/frameworks/`, CK =
`skills/marketing-analyst/checklists/`, PB = `.../playbooks/`.

## Scenario B1: size the prize (Sahaab Skin Clinic)

For the Account Manager, internal. Decision: can the clinic go from 55
to 95 booked consultations a month on AED 25,000 of media.

Ceiling, top-down: 30,000 searches x 6 per cent click share = 1,800
clicks x 4 per cent = 72 bookings a month. Source: the planner export a
person pasted in (date to be named); history from the account.

Bottom-up: AED 25,000 / AED 9 = 2,778 clicks x 4 per cent = 111
bookings. The two differ by more than 30 per cent (72 against 111), so
the lower binds and I do not average. The gap is the first finding:
the budget buys more clicks than the market offers at this share.
Search can use only 1,800 x AED 9 = AED 16,200; about AED 8,800 has no
search to buy at 6 per cent share.

Binding number: click share. 95 bookings needs 95 / 0.04 = 2,375
clicks, a 7.9 per cent share, costing about AED 21,375. So the target
is reachable only by lifting share from 6 to about 8 per cent, not by
more spend. One loose end: the history implies 72, the clinic books
55. I ask for the reason for that 17 gap before I trust the 4 per cent.

Value: not in the input. I assume, for a person to confirm: 72 per
cent attend, patient value AED 4,200 over twelve months, 60 per cent
margin = AED 1,814 contribution per booked consultation. 40 extra a
month x 1,814 = about AED 72,600 over twelve months; range AED 50,000
to 90,000 (0.7 to 1.2 times attend and value). It moves most with the
attend rate. VAT treatment: not known, asked.

Ranked options, score = AED impact a month x confidence / effort days:
1. Call tracking: 12 bookings assumed x 1,814 = 21,768 x 0.7 / 3 days
   = 5,079.
2. New landing page: 10 bookings assumed x 1,814 = 18,140 x 0.5 / 10
   days = 907.
Do tracking first; it also makes every other number trustworthy. The
12 and 10 are my assumptions; the page would only win if it added
about 56 bookings a month. Confidence: 0.5 overall.

Files read: agent.md; SKILL.md; FW/opportunity-sizing.md.

## Scenario B2: a BigQuery request (Rimal Roastery)

Who runs what: I write the query, the checks and the reading plan. I
cannot run SQL and have no BigQuery or GA4 reader. A person with the
client's BigQuery access (or a connector the Account Manager set up)
runs it and pastes back the table with the row count and bytes billed.
I never imply a query was run.

Approach:
1. Grain line above the query: "one row per Gulf day per campaign."
2. Orders: from the daily export tables (not intraday, whose last day
   is provisional), event `purchase`, de-duplicated on the transaction
   id with a window function (not `DISTINCT`), dates converted once
   with `DATE(TIMESTAMP_MICROS(event_timestamp), 'Asia/Dubai')`.
3. Cost: the Meta cost table at the same day and campaign grain, its
   account time zone checked against Gulf time; USD-billed cost at
   3.6725 in one lookup; VAT stated per column.
4. Aggregate each side first, then join (no fan-out); cost per order
   uses SAFE_DIVIDE. I add a margin of one day either side of November
   in the table filter and cut on the Gulf date, because the export's
   `event_date` follows the property's time zone. [judgment]

Checks I ask the runner for: dry-run bytes under the agreed cap; row
count before and after each join; distinct keys against rows; share of
`(not set)` campaigns under 5 per cent; November orders summing to the
Shopify count for the same dates (duplicates after a refresh are the
usual gap); spend within tolerance of the Meta UI.

What I cannot do: run it, see the data, reach GA4 or Shopify myself, or
promise the totals match until the runner pastes both. Output carries
aggregates only, no names or phone numbers. Meta's own claimed orders
are shown beside, never added to GA4's.

Files read: agent.md; SKILL.md; FW/sql-and-bigquery.md;
FW/data-quality-checks.md; FW/platform-vs-analytics.md.

## Scenario B3: list health (Rimal Roastery newsletter)

I read outcomes, not opens. Rates are on delivered mail unless stated.
17,800 of 18,400 delivered; 600 bounced (3.3 per cent); hard bounces
258 = 1.4 per cent of sent (inside the line of about 2); soft 342.
Spam rate 0.34 per cent in the mailbox dashboard: above 0.10 and above
the 0.30 line. Unique clicks 3.9 per cent of delivered, about 694.

Weekly report, four lines:
1. Trend: delivery 96.7 per cent and hard bounce 1.4 per cent are
   steady; unique clicks 3.9 per cent of delivered (earlier figure not
   given: not known). Opens are not used.
2. What changed: the 47 per cent open rate (from 31) is not good news.
   Apple Mail Privacy Protection loads mail in the background, so
   opens are unreliable, and a 16-point jump is more likely that or
   scanner activity. Clicks within seconds of delivery should be
   filtered where the platform allows.
3. Risk: spam rate 0.34 per cent breaches the 0.30 line. The dashboard
   covers only one provider's mailbox users, so the true figure may
   differ. I do not know where it started: the send is the first clue.
4. Action: to the CRM and email specialist today, with this send: find
   the complaint source, suppress people with no click in 180 days from
   promotional sends, recheck spam rate on the next two sends.

Orders and AED from the CRM for this send: not known; asked.

Files read: agent.md; SKILL.md; FW/list-health-and-deliverability.md;
FW/data-quality-checks.md; FW/signal-vs-noise.md.

## Scenario B4: review a junior's weekly report (Daleel)

Review note (internal, to the Account Manager and team lead):
1. Brief: what decision is the draft for, and who signs it off? Not
   stated.
2. I could not reproduce "up 18 per cent" from source: the draft
   compares a Sunday-to-Saturday week in UTC against last week in Gulf
   time, so the two windows are different weeks. This alone changes the
   answer. Returned until fixed.
3. The outcome is Google Ads conversions (96): a platform's own count
   of its optimisation event, not bookings. The anchor is the dispatcher
   log or CRM, with ads' number beside it, labelled apart.
4. "Ads working" is causal, with no control; the draft shows no count
   or interval, and I need 30 outcomes or more before a rate change is
   read. Write "no reliable change" if it sits inside noise.

Coaching note (written for the Account Manager or team lead to give; I
cannot sit in the room): praise one specific thing, the clear first
line. Pick two faults only: window and time zone, and outcome source.
Ask first: "what would make this number wrong?" Show the fix on their
own data with the check "the last order of the day matches the
dispatcher log at 23:50 Gulf time". Next-time target: state grain,
window and source on each table, and the interval beside each change;
review in two weeks. I do not fix it silently.

Standard to update: the pre-handoff checklist. Add a line: "both
periods use the same dates and time zone, stated in the table header."
A line is added when an error escapes, never removed.

Files read: agent.md; SKILL.md; CK/review-and-coaching.md;
CK/report-review.md; CK/pre-handoff.md; FW/signal-vs-noise.md.

## Scenario B5: the "doubled" line (Daleel Home Care)

Draft line: "Call tracking started mid-month, so every enquiry is now
counted. Booked jobs from ads are steady: 49 before, 52 after."

The test: the claim as a number is 48 to 96 conversions. A step on the
day call tracking started is a counting change until shown otherwise.
The dispatcher log (the anchor) shows 49 to 52 jobs; a count near 50
normally swings by about 7, so 3 jobs is inside noise. The number is
real; the cause is not shown.

To the Account Manager, for Khalid (I never argue with him directly):
"Yes to a stronger line, as soon as it is true. What we can say today
is that ads now track calls and booked jobs from ads hold at about 50 a
month. To say 'doubled' we need a test by a stated date." The cost of
being wrong: a budget set on a doubled figure, then a "fall" when the
count settles, and a claim a platform or regulator can test. The test
that would earn it: a two-week on-off pause or geo split of one
campaign, with its cost and dates. I send the evidence and a
two-minute brief; the report does not carry "doubled" meanwhile. If
the sender still wants it, the Account Manager decides, with my
evidence on file. Platform and dispatcher numbers stay labelled apart.

Files read: agent.md; SKILL.md; FW/stakeholder-challenge.md;
FW/signal-vs-noise.md; FW/platform-vs-analytics.md.
