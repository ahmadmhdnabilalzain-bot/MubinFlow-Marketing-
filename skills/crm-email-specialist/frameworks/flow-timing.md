# Framework: flow timing and content norms

Use to set delays and length. All delays are [judgment] starting points
unless tagged; test on the client's own data. Do not copy another
client's timings.

## Norms by flow

- Welcome: 3 to 4 messages in 7 days. Open with the promised item.
- Abandoned basket: 1 hour, 24 hours, 72 hours. Benchmarks show high
  conversion on welcome and basket automations compared with campaigns
  [S25].
- Browse abandonment: 4 to 6 hours; 1 message.
- Post-purchase: day 0, delivery, day 7 to 14; replenishment by product
  life.
- Review request: delivery plus 7 to 14 days.
- Win-back: trigger at 1.5 times median repurchase gap; 3 messages in 21
  days.
- Lead nurture: instant, day 2, day 5, day 9, day 14, day 21.
- Renewal: 60, 30, 7 days before, 1 day after.
- Appointment reminder (WhatsApp utility): 24 hours and 2 hours before.

## Rules

- Delay in hours inside the first day, days after.
- Quiet hours: no email sends 21:00 to 08:00 UAE time [judgment].
  In Ramadan the email window moves to after iftar, 20:30 to 22:30,
  for that programme [judgment]; nothing is sent after 22:30.
  Promotional SMS and WhatsApp go only between 09:00 and 18:00 as the
  agency's working rule; a wider window is not confirmed, so the
  shorter one is the safe default [judgment];
  see [compliance](../../compliance/SKILL.md), electronic marketing file.
- Conditional splits beat linear flows only when each branch has volume;
  with under 200 entrants a month use a linear flow.
- Each message has one job and one call to action.
- Flow length: stop when the marginal message earns less than it costs
  in unsubscribes; read revenue and unsubscribe rate per step.
- Time zones: set Asia/Dubai explicitly; expats abroad get the same.

## Worked mini-example

Rimal basket flow: 1 hour (reminder with picture), 24 hours (delivery
promise and roast date), 72 hours (AED 15 off over AED 120, expires in
48 hours). Step 3 earns 40 per cent of flow revenue but triggers most
unsubscribes: keep, but exclude contacts who bought in 30 days.

## Failure modes

- Delays set in the platform's default time zone.
- Static offers expiring while still in the flow: use relative
  deadlines.

## Settings to set on purpose (platform-neutral)

- Time zone: the flow's own (Asia/Dubai, UTC+4, no daylight saving),
  not the account default. Trigger-based delays count from the event.
- Send-window: "wait until" a clock time holds a message until the next
  window; a 1-hour basket reminder created at 23:00 waits until the
  morning window, so the stated delay is a minimum.
- Smart or per-profile send time: use only above a few thousand
  profiles a month; below that it has too little history [judgment].
- Exit conditions: purchase, reply or unsubscribe exits the flow at
  once; check the exit is evaluated before each step, not only at entry.
- Frequency cap: flows count against the same cap as campaigns, or
  bypass it; know which, and set the flow's priority.

## Vendor timing behaviour, read 2026-12-14

Braze, Klaviyo, MoEngage, HubSpot, Mailchimp and Zoho pages read.

- Braze [S16208][S16209]: the cap is checked when the user reaches the
  Message step, before quiet hours. At cap the message is skipped, not
  held; under cap and inside quiet hours it is held and the cap is
  checked again at release, on the user's calendar day. A skipped
  step lets the user continue, so a three-step flow can silently lose
  step two. Re-eligibility counts in seconds from entry for a Canvas,
  so a 7-day wait step plus a 7-day window is not a week of silence.
- Klaviyo [S12104][S16207][S17927]: Smart Sending is a window per
  channel (email 16 hours, SMS 24, push 24) and skipped messages are
  not rescheduled; a skipped SMS or push must be resent by hand.
  It spares marketing only: a message marked transactional is never
  skipped and never starts a window, so mark a basket reminder
  honestly. SMS checks the phone number, so two profiles on one
  number skip each other. Shortening the window does not release
  people already inside the old one. The sunset final delay is
  3 days for a daily sender and 7 to 10 for a weekly one.
- MoEngage [S17905][S17906]: a flow stage that applies a cap or quiet
  hours holds the person 15 minutes to learn whether the message
  went; quiet hours are checked before the cap, and a message held
  for quiet hours meets the cap again at release. Flows ignore both
  by default. A blocked message moves the person on unless the flow
  is set to remove them, so a capped step is silently lost.
- HubSpot [S20100][S20101]: six delay types (calendar date, date
  property, event, set time, day of week, time of day). "Business days
  only" counts Monday to Friday, takes whole days, and releases at the
  entry time; it cannot be set for Saturday work or UAE holidays. A time-of-day
  delay entered after that time waits for tomorrow. Contact or account
  time zone is fixed when the record enters, so a move mid-delay does
  not recompute. "Run actions at specific times only" uses the account
  time zone, moves a late action to the next window within a 15-minute
  spread, and never moves delays or branches, only the action after
  them. Deleting a delay in a live workflow releases everyone waiting
  at once, so a send can fire early. An event delay ignores an event
  that happened before entry.
- Mailchimp [S20102][S20103]: a length-of-time delay runs from each
  contact's own entry, minimum 15 minutes, maximum 730 days; a date and
  time delay holds everyone and releases them together, so a big list
  all sends in one burst. Pausing the flow stops movement; a contact at
  a delay moves on at once if the pause outlasted the delay.
- Zoho CRM [S20104][S20105]: scheduled actions are set in minutes,
  hours or days after the trigger, at most 5 per rule; days follow the
  organisation time zone; a few minutes' lag is stated. A rule edited
  while records wait applies only to new records, so a wrong delay
  already queued must be fixed by hand.
- Rule: write each platform's skip-or-hold behaviour next to the flow
  map, and test one profile through a capped step.

## Choosing

- Under 200 entrants a month: linear. Not splits: each branch would
  hold a handful of people.
- Basket flow, high-value basket: add a third message with a human
  touch (WhatsApp, if opted in). Not a deeper discount first.
- Low-price repeat product: replenishment by product life, not a fixed
  30 days.
- Lead flow for a clinic or advisory firm: shorter, call-led; the
  email supports a phone call, it does not replace it.
- Ramadan: shift the window (see above), do not pause evergreen
  transactional flows.

## Traps

- A delay of "1 day" that a platform reads as 24 hours from entry but
  sends at the next window.
- Two flows firing for one event (welcome and a purchase thank-you).
- Offers with absolute dates inside a flow.
- Testing flow timing on 50 contacts and reading a winner.
