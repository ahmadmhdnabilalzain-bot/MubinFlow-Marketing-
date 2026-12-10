# WhatsApp message costs and windows

Verified: 2026-12-10

Click-to-WhatsApp ads cost media money; the chat that follows can cost
messaging money. Price both before approving a chat funnel. Rates
change only on 1 January, 1 April, 1 July and 1 October, with at least
a month's notice for a rate change [S801].

## What is charged

- Per message, since 1 July 2025, only for a delivered message from the
  business to the user. A message from the user is never charged [S801].
- The price depends on the category and on the country calling code of
  the recipient. UAE numbers (+971) have their own line on the rate
  card [S801].
- Five categories: marketing, utility and authentication (templates,
  sent at any time); service and Meta Business Agent (free-form, only
  inside an open 24-hour window) [S801].
- An AED rate card has existed since 1 April 2026. Read the current file
  from the pricing page at the time of the quote; do not copy a rate
  into a plan, because the next calendar date can change it [S801].

## The two free routes

1. Free entry point window. A user who messages from a click-to-WhatsApp
   ad opens a service window. Reply in it with a marketing, utility,
   authentication or service message: that message is free and opens a
   window of up to 7 days in which those four categories are not
   charged. It counts only when the user messaged from the WhatsApp app
   on Android or iOS, not from desktop or web [S801]. An older page said
   72 hours; read the pricing page, not memory.
2. Service messages: the first 1,000 a month per business phone number
   are free; from the 1,001st they are charged. This has applied since
   1 October 2026, and a missing payment method stops delivery after
   the free tier [S801][S802].

Utility messages sent in reply inside an open service window also became
charged on 1 October 2026 [S802].

## Meta Business Agent

Meta's own AI agent is priced per token, USD 2.00 per million; Meta says
one message uses about 20,000 to 25,000 tokens, so roughly 4 to 5 US
cents. It stays charged inside a free entry point window [S801]. A
third-party AI tool bills its own fee on top of the service message
fee [S802]. Quote the AI fee as its own line.

## Chat funnel cost, in four lines

For each 100 ad clicks that open a chat:

1. Messaging cost = chats x (marketing or utility templates sent) x
   rate. Inside the free window this is zero; outside it, every
   follow-up template is charged [judgment].
2. Service cost = service messages delivered beyond 1,000 a month x
   rate (utility rate card) [S802].
3. AI cost = Meta tokens or the vendor's fee, if an agent answers.
4. Cost per booked job = (media + messaging + AI + staff) / bookings.

Done when the plan shows cost per booked job with messaging included,
and the break-even sheet ([break-even](break-even.md)) uses that figure.

## Rules for the agent

- Reply to every ad click inside the free window by hand or by flow; a
  slow first reply loses the free window and the lead together
  [judgment].
- Re-engagement after the window closes needs a template and a user who
  opted in; messaging a user who never agreed breaks WhatsApp's rules
  and UAE consent law [S801]. See the consent notes in the
  [compliance pack](../../compliance/SKILL.md).
- A marketing template sent to a cold list costs more per outcome than
  the same click-to-chat ad. Do not recommend broadcast to bought or
  scraped numbers under any price.
- Marketing Messages API users can set a maximum price per message in
  beta; treat it as a cost cap, not a guarantee of delivery [S801].
- Pricing calendar check: on the first working day of each quarter, read
  the pricing page for changes and log them in the change log.

## Failure modes

- Plan prices clicks only, then the founder's chat bill arrives after the
  free window ends.
- Free window assumed to last forever: it ends up to 7 days after the
  reply; later messages are charged.
- Judging a chat campaign by clicks when many users arrive from desktop
  or web: those chats do not open a free window [S801]; ask for the
  device split.
- No payment method on the messaging account: service messages stop at
  the 1,001st of the month [S802].
