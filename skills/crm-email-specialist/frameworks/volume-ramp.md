# Framework: the volume ramp for a new domain

Use for a new sending domain, a new platform or IP, or a restart after
a stop. Our ramp, not a provider's. The connect-email package's
`rampPlan(target, start)` prints a
plan from the planned daily volume: from `start` (default 50) it
doubles every two days up to the target, with five rules. It is the
fastest the plan may go; the plan below is slower and wins where
they differ. Pass `start` of 500 or more for a clicked-in-90-days
group, and change the draft only for a reason you write down.

## The idea

A mailbox provider knows nothing about a new domain, so it watches the
first weeks. The best proof is a small group who open, click and
reply. So the order is people first, volume second.

## The plan

1. Day 1 to 3: 500 to 1,000 a day to contacts who clicked or replied
   in the last 90 days [judgment]. Done when three sends are green.
2. Then grow by about 50 per cent a day while every rule in
   [stop rules](stop-rules.md) is green: complaints under 0.1,
   hard bounces under 2.
3. Add the next engagement tier only when the one before has had two
   green sends. Order: clicked in 90 days, opened (not Apple Mail
   alone) in 90 days, then the rest of the consented list.
4. Done when the planned daily volume has run three sends green.

## Rules inside the ramp

- No warm-up network. We never use pools of swap addresses or any
  service that fakes engagement: it is a refused practice, see
  [refused practices](refused-practices.md).
- One stream per domain. Transactional mail goes from its own
  subdomain and is never part of the ramp.
- A red step does not repeat. Drop back one step, wait a day, find
  the cause, and tell the performance lead.
- Weekends and Fridays: the UAE week runs Monday to Friday. Do not
  raise volume on a Friday; read the weekend with the lowest step.
- Sending stays off until the owner turns it on. The plan is a
  document and a dry run. It is not a send.

## When the standard move is wrong

- A small list (under 5,000) needs no ramp: send to the whole
  consented list in one clean batch from day one, and watch it.
- A client with a launch date does not get a faster ramp. Move the
  date or send the launch to the engaged tier first and say why.
- A platform switch where the domain keeps its history and the IP is
  new: use the ramp from step 2 for the IP, the engaged tier first.

## Read points by mailbox provider

One signal alone is noise; read at least two per provider. Gmail's
Postmaster data covers the day before, so it cannot steer a batch
inside the same day: it steers the next day's step [S113].

- Gmail: Postmaster Tools spam rate, domain and IP reputation, read
  each morning; inside the day use seed placement (inbox or tab) and
  the platform's deferral count for gmail.com [S1][S113]. Lines:
  under 0.10 per cent, never 0.30 per cent [S1][S2].
- Yahoo and AOL: the complaint feedback loop and the Sender Hub
  checks the platform exposes, and the deferral count [S3].
- Outlook and Hotmail: SNDS for the IP and the junk-report
  programme, plus the deferral count [S114][S4].
- All providers: hard bounces, unsubscribes per 1,000 delivered
  and temporary failures (4xx) by domain. A rising 4xx share on one
  provider is that provider asking you to slow down: halve the next
  batch to it [judgment].
- Gmail share of a batch sets the Gmail count: with 46 per cent
  on Gmail, 100,000 delivered is 46,000 to Gmail, where 0.10 per
  cent is 46 complaints and 0.30 per cent is 138 [S1].

## Launch-day batch pacing

A launch is a ramp inside one day. Rules [judgment]:

1. Batch one is small (about 5 per cent of the day) and goes to
   the people who clicked most recently.
2. Each next batch is at most 1.5 times everything already sent and
   read green. Read between batches; the gap is 30 minutes at least.
3. A batch runs only if the last read is green: complaints under 0.1
   per cent, hard bounces under 2 per cent, no provider deferring
   more than 5 per cent of attempts [judgment].
4. Amber (complaints 0.1 to 0.3, or deferrals up) holds the
   rest until the next morning's Postmaster read. Red (0.3 or
   more) is a safe stop: pause, log, tell the performance lead.
5. The launch total is at most 1.5 times the largest green day
   before it, or each extra batch counts as its own step.
6. Leave the lowest tier for the day after, on the next green read.

## Raising a WhatsApp tier: the 100,000 steps

Tiers cap unique business-initiated recipients in a rolling 24
hours: 250, 2,000, 10,000, 100,000, unlimited [S14]. Plan the rise
as a ramp too [judgment, rule of thumb until the page is re-read]:

1. Ask for the rise early, with verification complete and the number
   quality green; a business on the 10,000 tier plans to send at
   least about half the cap (5,000 unique) on several days in a week.
2. Never plan a day above the tier. At 10,000 a day, 240,000 contacts
   take 24 days; at 100,000 a day they take 3 days.
3. A message that is blocked, reported or muted costs quality more
   than the next message earns [S14][S46].
4. Do not buy volume from a provider promising a higher tier.

## Ramp table for 500,000 and more a day

Method: start at 1,000 to 5,000 on the clicked tier, grow at most 50
per cent a day, hold on every Friday, add a tier only after two green
sends. Round up at each step. Each figure below is distinct
recipients that day; no person gets more than two a week.

- Mon 1,000; Tue 1,500; Wed 2,250; Thu 3,375; Fri 3,375 (hold)
- Mon 5,063; Tue 7,594; Wed 11,391; Thu 17,086; Fri 17,086 (hold)
- Mon 25,629; Tue 38,444; Wed 57,666; Thu 86,499; Fri 86,499 (hold)
- Mon 129,749; Tue 194,624; Wed 291,936; Thu 437,904 at most

That is 18 working days of growth to a day near 300,000, which
is the least that a 500,000 launch needs. A day of 500,000 with
nothing above 100,000 behind it is a step of 5 times: refuse it and
use batches inside the day, tier by tier.

## Worked mini-example

New domain, 24,000 consented contacts, 3,100 clicked in 90 days.
Day 1: 1,000 of the clickers. Day 2: 1,500. Day 3: 2,250 (the rest of
the clickers by day 4). Day 5 on, opened tier at the same step size.
The full list is reached in the third week if all steps stay green.
