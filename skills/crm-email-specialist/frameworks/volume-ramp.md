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

## Worked mini-example

New domain, 24,000 consented contacts, 3,100 clicked in 90 days.
Day 1: 1,000 of the clickers. Day 2: 1,500. Day 3: 2,250 (the rest of
the clickers by day 4). Day 5 on, opened tier at the same step size.
The full list is reached in the third week if all steps stay green.
