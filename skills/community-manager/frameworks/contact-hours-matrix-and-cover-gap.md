# Out-of-hours matrix from contact hours, and the cover gap

> Part of the ads management service (LEDGER 4uo), not content creation.

Read when a client gives its contact hours and wants night and weekend
answers, or asks for 24/7 cover it has not funded. It extends
[out-of-hours cover](out-of-hours-and-night-cover.md); the figures here
are working rules [judgment] and every price is the costing analyst's
the owner's fixed price, in AED, never a client rate card or a discount.

## Step 0: Which hours count

The hours that count are the hours of the contact list: the list that
names who can be reached, by phone, when a case must be decided (the
client's named people). They are not the hours of the reception desk,
the agency's agents or any other team. Each person on the list gives
the hours they will pick up; write the union as one weekly figure.

1. Ask the client for the contact list and the hours each person
   answers. Done when every hour has a name against it or is marked
   "nobody".
2. Count the hours with a name against 168. Done when the figure is
   written, with the list it came from.
3. Run it: `node scripts/rates.mjs cover --hours 4,4,4,4,4,4,0 --events
   7-9` (hours per day on the list, events a week of the class). Done
   when the off-hours share and the whole events are in the note.
4. Write the figure as whole events: "6 to 8 a week arrive with nobody
   on the list". Never "some at night".

Worked case: [Nadra Optics](../examples/cover-hours-nadra-optics.md).

## A regulated event does not wait

A regulated or fraud event (a health claim, a fraud account asking for
money, a legal threat) never waits for the next duty start, whatever
the hour.

1. Alert the client's named person by phone inside 15 minutes, at any
   hour; a second number after 5 minutes without an answer.
2. Put the holding line in the platform window, with the next duty
   hour named ([holding lines](holding-lines.md)).
3. Leave the case itself to the next duty start; do not answer it in
   public at night.

Done when the log shows the phone alert time and the holding line time.

## Then: count the hours, and the share outside them

Before any tier or matrix, write four numbers. Without them the matrix
is an opinion; the share is the evidence that justifies the tiers and
the fall-through.

1. Hours on duty per week (the client's hours x days on).
2. Hours off duty: 168 less line 1, and that as a share of the week.
3. Weekly events of the class in question x that share = events that
   arrive with nobody on duty. Round it. If the count is a range,
   state the result as a range. Write the number, never "some arrive
   at night".
4. Only then build the matrix below.

Run `node scripts/rates.mjs cover` to check the arithmetic below.
Worked case, a dental practice open six half-days: Sat to Thu, 09:00
to 13:00, 4 hours x 6 = 24 hours on duty. Off duty: 168 - 24 = 144
hours, 86 per cent of the week. The practice logs 7 to 9 regulated
health queries a week. 7 x 0.86 = 6.0; 9 x 0.86 = 7.7. So 6 to 8 of
them arrive with nobody on duty. That figure, not a feeling about
nights, sets the on-call tier. [judgment]

## When you need X, read from the line of Y

- A matrix from stated hours: "Build the matrix".
- A weekend gap and the windows that lapse in it: "Windows that lapse".
- An on-call or cover the client has not paid for: "Cost the gap".

## Build the matrix

1. Write the contact hours in Gulf time and the days off. Count them
   against 168 hours a week. Sun to Thu 09:00 to 18:00 is 45 hours:
   123 hours, 73 per cent of the week, are out of hours.
2. List the longest unattended stretch. Here it is Thu 18:00 to Sun
   09:00, 63 hours. Everything below is set for that stretch, not for
   a normal night.
3. One row per platform: what runs on its own, which window starts
   when a person writes, the hour the first human reply is promised,
   the wake-up route. Done when each row names a real hour.

| Platform | At night | First human reply | Wake-up |
|---|---|---|---|
| Instagram DM | holding line | next duty start | phone |
| WhatsApp | holding line | next duty start | phone |
| Google review | none | next duty start | morning |
| X | none; filter set | next duty start | phone |

4. Write the holding line with the next duty hour, not "today": on
   Friday it reads "by 09:00 on Sunday". Done when no line promises an
   hour inside closed duty.

## Windows that lapse

A message at Thu 17:30 opens a 24-hour window that closes Fri 17:30;
the first duty hour is 63 hours away. After the window a reply needs
the platform's later route (WhatsApp template, Instagram human-agent
tag) [S6][S15]. Write for each platform: window end, first duty hour,
the gap, and which later route the reply will use and what it costs
([economics](whatsapp-economics-and-policy.md)). A Google review has
no window, so the gap is only delay: the matrix says so.

## A legal threat at 02:00 on Friday

The line is the one neutral line in [holding lines](holding-lines.md),
with the next duty hour named; then level 4: call inside 15 minutes,
second number after 5, hand-up in five lines, no more public words
([escalation](escalation-speed.md)). The on-call person is the
client's own, named in the matrix; the agency has no person to wake.
If the client has named none, the agent alerts the Account Manager,
which tells the client, and the gap goes to "Cost the gap".

## Cost the gap

1. Count uncovered hours: 168 less the funded hours. Here 123.
2. Count what is actually promised in them: the wake-up phone route
   (the client's named on-call person, two numbers) and any replies.
3. Send each kind of hour to the costing analyst; the price is the
   the owner's fixed price in AED, with a night or weekend line only if the
   sheet has one. No sheet yet means the line reads "price not known:
   asked of the costing analyst", never a guess.
4. For true 24/7 replies: the agent drafts at any hour, but a reply
   outside the rules waits for the client's release. Releasing at all
   hours needs 168 / 40 = 4.2 of the client's staff before leave and
   sickness, so say "more than four of your people".
5. Write the choice the client has: (a) holding line plus on-call for
   wake-up classes only; (b) funded blocks at the busiest evening
   hours, measured by the share answered inside the window; (c) full
   cover with the cost line. Recommend one, with its reason.
6. Raise a change request through the Account Manager: scope, hours,
   cost line, start date, review date. Until it is signed, the matrix
   stands as written and the agency does not promise cover it has not
   priced. Never write "we reply 24/7" on the client's page unless it
   is true ([cover budget](cover-budget-and-honest-figure.md)).

Worked case, Hibr Stationery: contact hours Sun to Thu 09:00 to 18:00;
asks for 24/7 WhatsApp. Gap 123 hours. Recommendation (a) plus (b):
on-call phone for the six wake-up classes, one funded block Thu
18:00 to 22:00. Change request sent to the Account Manager Mon by
12:00 Gulf with the rate line read that day; the client's page says
"we reply by 09:00 on Sunday".
