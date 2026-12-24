# Framework: the volume ramp for a new domain

Use for a new sending domain, a new platform or IP, or a restart after a stop.
Our ramp, not a provider's. The connect-email package's `rampPlan(target,
start)` prints a plan from the planned daily volume: from `start` (default 50)
it doubles every two days up to the target, with five rules. It steps about 41
per cent a day, the plan below 50; where they differ take the lower figure.
Pass `start` of 500 or more for a clicked-in-90-days group, and change the
draft only for a reason you write down.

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
- Sending stays off until the client's authorised user releases it.
  The plan is a document and a dry run. It is not a send.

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

- Gmail: Postmaster Tools spam rate and compliance status, read
  each morning; inside the day use seed placement (inbox or tab) and
  the platform's deferral count for gmail.com [S1][S113]. Lines:
  under 0.10 per cent, never 0.30 per cent [S1][S2].
- Yahoo and AOL: the complaint feedback loop and the Sender Hub
  checks the platform exposes, and the deferral count [S3][S16202].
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
   more) is a safe stop: pause, log, two urgent `stop-rule`
   escalations (performance lead, account manager).
5. The launch total is at most 1.5 times the largest green day
   before it, or each extra batch counts as its own step.
6. Leave the lowest tier for the day after, on the next green read.

## Raising a WhatsApp tier: the 100,000 steps

Read 2026-12-14 [S17900]. The limit caps unique people messaged
outside a service window in a moving 24 hours, set per business
portfolio and shared by every number in it: 250, then 2,000, 10,000,
100,000, unlimited. The first step to 2,000 needs verification (the
business, or the partner that onboarded it) or 2,000 delivered
messages to unique numbers in 30 days on high-quality templates.
After that the rise is automatic, one level within 6 hours, when
quality is high and at least half the current limit was used in the
last 7 days. Plan the rise as a ramp too:

1. There is no request button after 2,000: use half the limit on
   unique people, on some day in each 7, with green quality. At the
   10,000 tier that is 5,000 unique people in a week. Verified
   figures, not a rule of thumb.
2. Never plan a day above the tier. At 10,000 a day, 240,000 contacts
   take 24 days; at 100,000 a day they take 3 days.
3. One number can use the whole portfolio limit; give a second
   number's campaign its own share in the plan.
4. A new or paused template is paced: sent to an unstated threshold,
   then held until feedback; bad feedback drops the held messages
   (error 132015) [S17901]. Send the template to a small group days
   before a launch. A message blocked, reported or muted costs
   quality more than the next message earns [S46].
5. A person at their marketing cap fails with 131049: wait 24 hours,
   never loop the retry [S17902].
6. Do not buy volume from a provider promising a higher tier: the
   tier follows quality and use, not payment.

## Ramp table for 500,000 and more a day

Method: start at 1,000 to 5,000 on the clicked tier, grow at most 50
per cent a day, hold on every Friday, add a tier only after two green
sends. Round up at each step. Each figure below is distinct
recipients that day; no person gets more than two a week.

- Mon 1,000; Tue 1,500; Wed 2,250; Thu 3,375; Fri 3,375 (hold)
- Mon 5,063; Tue 7,594; Wed 11,391; Thu 17,086; Fri 17,086 (hold)
- Mon 25,629; Tue 38,444; Wed 57,666; Thu 86,499; Fri 86,499 (hold)
- Mon 129,749; Tue 194,624; Wed 291,936; Thu 437,904 at most

That is 18 working days of growth to a day near 300,000. A 500,000 launch
needs a green day of at least 333,334 first (rule 5). A day of 500,000 with
nothing above 100,000 behind it is a step of 5 times: refuse it and use
batches inside the day, tier by tier.

## Worked mini-example

New domain, 24,000 consented contacts, 3,100 clicked in 90 days.
Days 1 to 3: 1,000 a day to the clickers (3,000 of them). Day 4: the
last 100 clickers and the start of the opened tier, 1,500 in all. Day
5 on: about 50 per cent more a day; the list is done in the second week
if all steps stay green.

## What the three providers publish, read 2026-12-14

- Google [S16200][S16201]: over 5,000 a day to personal Gmail needs
  SPF, DKIM (1024 bits or more) and DMARC, an aligned From, a PTR
  that matches the IP, TLS and one-click headers (`List-Unsubscribe`
  with one HTTPS URL, `List-Unsubscribe-Post: List-Unsubscribe=
  One-Click`) on marketing mail. Spam rate under 0.10, never 0.30.
  Enforcement has ramped since November 2025: temporary then
  permanent rejections. Its own ramp advice: a consistent rate not
  bursts, no sudden doubling without history, a changed format or
  header structure ramped as its own segment, and a drop in volume
  when bounces or deferrals start. Meeting the rules does not
  guarantee delivery.
- Yahoo [S16202]: bulk senders need SPF and DKIM, DMARC at least
  p=none and passing, one-click unsubscribe honoured within 2 days,
  spam rate under 0.3 per cent of inbox mail. It asks for separate
  IPs or DKIM domains per mail type and a list that matches the
  frequency people signed up for.
- Microsoft [S16203]: 5,000 or more a day to its consumer services
  needs SPF and DKIM passing and a passing DMARC; failure is 550
  5.7.515. No ramp guidance on the page read; ours applies.
- Our ramp (50 per cent a day) is slower than Google's allows. Google's "do
  not double" is why a day is never doubled. Check all of it before step 1: a
  ramp on a domain with no PTR or no one-click header fails on day one for a
  reason the ramp cannot fix.

## Choosing

- New domain, list over 5,000, launch in four weeks: the full ramp,
  clickers first. Not a one-day blast: with no history every provider
  judges the first volume.
- New domain, list under 5,000: one clean batch, watched. Not a ramp:
  the steps would be smaller than the noise.
- Same domain, new platform, new IP: ramp the IP from step 2.
- Same platform, domain unchanged, a quiet month: no ramp; send at
  the last green size and read.
- Client date cannot move: send the launch to the clicked tier and
  tell the client the rest follows next week. Not a faster ramp.
- Dedicated IP versus shared: below roughly 100,000 sends a month a
  shared pool is steadier because it is never cold [judgment].

## Traps

- Reading only the platform's "delivered": a deferred message is not
  delivered yet, and 4xx counts are the early warning.
- Counting Apple Mail opens as the engaged tier.
- Ramping transactional mail with marketing: separate streams.
- Raising volume on the Friday before a long weekend: nobody reads
  the Saturday signal.
