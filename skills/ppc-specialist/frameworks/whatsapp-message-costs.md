# WhatsApp message costs and windows

Verified: 2026-12-14

Click-to-WhatsApp promotions cost media money; the chat that follows can cost
messaging money. Price both before approving a chat funnel. Rates
change only on 1 January, 1 April, 1 July and 1 October, with at least
a month's notice for a rate change [S16900].

## What is charged

- Per message, since 1 July 2025, only for a delivered message from the
  business to the user. A message from the user is never charged [S16900].
- The price depends on the category and on the country calling code of
  the recipient. UAE numbers (+971) have their own line on the rate
  card [S16900].
- Five categories: marketing, utility and authentication (templates,
  sent at any time); service and Meta Business Agent (free-form, only
  inside an open 24-hour window) [S16900].
- An AED rate card has existed since 1 April 2026 [S16900]; UAE figures below.

## UAE rate card, read 2026-12-14

Per delivered message in AED, +971 row, effective 1 October 2026
[S16901]: marketing 0.2115; utility 0.0576; authentication 0.0576;
service 0.0576. The 1 January 2027 card repeats them [S16902]. The
costing pack's rate card holds the same line, dated, for estimates. An
estimate still carries the date read and the rate as symbols (r_marketing and so
on), because the next change is on a quarter day [S16900].

- Marketing costs about 3.7 times utility or service in the UAE
  (0.2115 against 0.0576): a chat funnel that leans on marketing
  templates after the free window costs far more than one that answers
  and confirms [S16901].
- Utility and authentication have volume tiers by business portfolio;
  the UAE list rate holds to 100,000 a month, so a small client prices
  at the list rate [S16902].
- Convert any USD figure at the Central Bank of the UAE rate read on
  the day of
  the estimate, and record that date [S830].
- The marketing site (business.whatsapp.com) still says four categories,
  free service messages and 72 hours. It lags: the developer page, dated
  11 December 2026, and the AED workbook govern [S16900][S16903].

## The two free routes

1. Free entry point window. A user who messages from a click-to-WhatsApp
   ad (or a page button) on the WhatsApp app for Android or iOS, not
   desktop or web, opens a service window. Reply in it with a marketing,
   utility, authentication or service message: that message is free and
   opens a window of up to 7 days in which those four categories are not
   charged. Meta Business Agent messages stay charged in it [S16900].
   The 72 hours on the marketing site is the older figure: plan on the
   developer page's up to 7 days, and test that a given chat stayed free
   by the pricing field in the status webhook [S16900][S16903].
2. Service messages: the first 1,000 delivered a month per business
   phone number are free and the 1,001st is charged, from 1 October
   2026. With no payment method, delivery stops after the free tier
   [S16900]. The earlier doubt whether service was charged is closed:
   the page and the card agree.

Utility messages sent in reply inside an open service window were free
from 1 July 2025 and have been charged since 1 October 2026 [S16900].
A fifth category, Meta Business Agent, exists from 1 July 2026 [S16900].

## Meta Business Agent

Meta's own AI agent is priced per token, USD 2.00 per million; Meta says
one message uses about 20,000 to 25,000 tokens, so roughly 4 to 5 US
cents. It stays charged inside a free entry point window [S16900]. A
third-party AI tool bills its own fee on top of the service message
fee [S802]. Quote the AI fee as its own line.

## Chat funnel cost, in four lines

For each 100 ad clicks that open a chat:

1. Messaging cost = chats x (marketing or utility templates sent) x
   rate. Inside the free window this is zero; outside it, every
   follow-up template is charged [judgment].
2. Service cost = service messages delivered beyond 1,000 a month x
   r_service (AED 0.0576 on 14 Dec 2026) [S16901].
3. AI cost = Meta tokens or the vendor's fee, if an agent answers.
4. Cost per booked job = (media + messaging + AI + staff) / bookings.

Done when the plan shows cost per booked job with messaging included,
and the break-even sheet ([break-even](break-even.md)) uses that figure.

## Rules for the agent

- The client's team replies to every ad click inside the free window;
  a slow first reply loses the free window and the lead together. We
  do not answer the client's chats or send messages for them
  [judgment].
- Re-engagement after the window closes needs a template and a user who
  opted in; messaging a user who never agreed breaks WhatsApp's rules
  and UAE consent law [S16900]. See the consent notes in the
  [compliance pack](../../compliance/SKILL.md).
- A marketing template sent to a cold list costs more per outcome than
  the same click-to-chat ad. Do not recommend broadcast to bought or
  scraped numbers under any price.
- Marketing Messages API users can set a maximum price per message in
  beta; treat it as a cost cap, not a guarantee of delivery [S16900].
- Pricing calendar check: on the first working day of each quarter, read
  the pricing page for changes and log them in the change log.

## Failure modes

- Plan prices clicks only, then the founder's chat bill arrives after the
  free window ends.
- Free window assumed to last forever: it ends up to 7 days after the
  reply; later messages are charged.
- Judging a chat campaign by clicks when many users arrive from desktop
  or web: those chats do not open a free window [S16900]; ask for the
  device split.
- No payment method on the messaging account: service messages stop at
  the 1,001st of the month [S16900].
- Quoting from the marketing site (four categories, free service, 72
  hours): it lags the developer page [S16903].

## Worked line: 100 ad clicks, UAE, rates read 14 Dec 2026

80 clicks come from phones in the app and open a free window; 20 come
from desktop or web. Each chat gets one reply, one booking template
(utility) and one reminder (utility). The 80: replies, booking and
reminder all free inside the window, so AED 0. The 20: the reply is a
service message (free while the number is under 1,000 a month), booking
and reminder are 2 utility messages each, 20 x 2 x 0.0576 = AED 2.30.
A marketing follow-up to all 100 after the window would cost 100 x
0.2115 = AED 21.15, nine times the whole utility cost; the funnel
stops at utility, and we send no campaign message [S16901][judgment].
A third-party bot would add its own fee.
