# WhatsApp economics and policy: what a reply costs and what is allowed

> Advice only: not a service we sell. We do not answer WhatsApp
> chats; we direct people to the client's WhatsApp or booking link.

> Part of the ads management service (LEDGER 4uo), not content creation.

Verified: 2026-12-14. Read on Meta's own pages (sources S18 to S23,
S16900 to S16903).
Prices change on the first day of a quarter, so re-read the rate card
before a client sees a number.

## Template category from content (Meta, updated 2026-12-03) [S38940]

Meta sets the category from what the template says, not from what you
pick. Two tests make a template utility; it must pass both [S38940]:

1. Non-promotional: no promotional or persuasive intent.
2. Specific to or requested by the user (their order, account,
   service, transaction), or essential or critical to them (safety,
   public service, disruption, fraud, recall, legal notice).

Rules that decide the category [S38940]:

- Marketing: any mixed content (an order update with a promo, a survey
  with promotional content); any template whose content is unclear
  (only `{{1}}` or "Congratulations!"); awareness, sales, retargeting
  (even when the user asked), app promotion, relationship building.
- Utility: opt-in confirmation, order and transaction updates, account
  alerts, a feedback survey tied to a named order or interaction (a
  generic survey is not utility), continuing a conversation the user
  asked to move to WhatsApp. No upsell, cross-sell, offer or renewal
  push inside it.
- Authentication: one-time passcodes only, with the library template,
  a copy-code or one-tap button, no URLs, media or emoji, parameters
  up to 15 characters. A utility or marketing template that carries a
  passcode is rejected 1 day after notice (from 2026-12-01).
- A utility template judged marketing is approved as marketing (since
  2025-04-09; `allow_category_change` is now the default behaviour).
  Review can be asked within 60 days of creation or of the change.
- Recheck of approved templates: utility that should be marketing gets
  1 day notice (`template_category_update` webhook, `correct_category`
  field); after a warning for misuse there is no notice. API check:
  `GET /<WABA_ID>/message_templates?fields=category,correct_category`;
  a mismatch is applied on the first day of the next month.
- Misuse ladder: warning; utility volume rate-limited (error `131064`,
  7 days minimum); utility restriction (7 days, 30 for repeats);
  portfolio restriction (30 days).
- Worked case: "Your order {{1}} is on its way. Get 10% off your next
  order" is mixed content: marketing. Split it: one utility template
  for the dispatch, one marketing template for the offer, sent only
  to people who opted in to marketing.

## When to use

Use before a client switches on WhatsApp replies, when a monthly bill
surprises someone, when a client asks for an AI agent on WhatsApp, and
when a vendor quotes "free replies". Do not use it for Instagram or
Facebook direct messages: they have no per-message price.

## The price model today

- Each business phone number gets 1,000 free service messages a month;
  the allowance does not roll over, and the 1,001st is charged. Since
  1 October 2026. [S16900] The earlier doubt is closed: the developer
  page and the card agree, and the consumer site (free service, 72
  hours) lags. [S16903]
- A service message is a free-form reply sent inside the 24-hour window
  that opens when the customer writes. It is charged by the message the
  business sends, whether a person, a bot or a third-party AI wrote it.
  [S18]
- Prices of the other categories (utility, marketing, authentication)
  and the dated UAE rate card sit in the CRM and Email Specialist's
  cost model (crm-email-specialist frameworks/whatsapp-cost-model.md);
  this file prices service replies only. Meta may change
  prices only on 1 January, 1 April, 1 July or 1 October. [S18]
- Service rate for the UAE, read 14 Dec 2026: `s` = AED 0.0576 a
  delivered message, unchanged on the 1 January 2027 card. [S16901]
  [S16902] Keep `s` as a symbol in a quote and write the date read.

## Re-read 2026-12-14 (developer pricing page)

- Confirmed: 1,000 free service messages a month per business phone
  number, no roll-over, reset at midnight in the Messaging account's
  time zone, charged from the 1,001st since 1 October 2026. The
  earlier "unresolved" note is closed: charging resumed. [S18]
  Re-read again 14 Dec 2026: same. [S16900]
- New trap: a Messaging account with no payment method still gets its
  service messages delivered inside the free tier and not after it. Add
  a payment method before the free tier runs out. [S18]
- The free entry point window is tracked per business and user pair,
  not per account, so two tools on one number share it. [S18]
- A rate update takes effect on 1 January 2027 (currency alignment of
  the rate cards, with changes for some markets). Read the UAE row of
  the dated rate card before quoting a figure in January. [S18]

## Choosing

- A client whose customers write first and rarely exceed 1,000 replies a
  month a number: service replies only, a payment method on file. Not a
  second number "to double the free tier": it splits the history.
- A client who wants to message past commenters: ask for opt-in first.
  Not a blast: a comment is not opt-in.
- A Click-to-WhatsApp ad campaign: answer inside the entry window and
  count those messages as free. Not by template: no need.
- A broad AI assistant on the number: ask before launch; Meta decides
  the primary-function test. Not a launch first.

## Rules that change what an agent may send

- Opt-in comes before any message outside the 24-hour window; opt-out
  is honoured at once. [S20][S22] The detail is in
  [platform reply rules](platform-reply-rules.md).
- Automation inside the window is allowed when a person is a clear,
  prompt route: a human hand-off, a phone number, an email, web
  support, a store visit or a support form. [S20]
- The Business Solution Terms, section 4.7, bar providers of AI
  technologies, such as general-purpose assistants, from using the
  platform to offer that technology when it is the primary rather than
  incidental function, as Meta decides. [S21] The pricing page dates the
  terms update to 15 January 2026. [S23] A business's own support
  assistant, which books, answers order questions and hands up, is not
  an AI provider's main offer; the test is Meta's, so ask the Account
  Manager before a client launches a broad assistant. [judgment]
- A message that answers a user who came from a Click-to-WhatsApp ad
  opens a free entry point window of up to 7 days. In it Meta charges
  nothing for marketing, utility, authentication or service messages;
  Meta Business Agent messages stay charged. [S18] It is 7 days, not 72
  hours; an older figure in vendor notes is out of date.

## Free messages from entry points: what is free and what is not

A customer who writes from a Click-to-WhatsApp ad, or from a Facebook
Page call-to-action button, opens a free entry point window. Inside it
Meta charges no service, utility, marketing or authentication message
from the business. [S18][S46]

1. Which conversations: only those that began at the entry point. A
   customer who saves the number and writes a week later is an ordinary
   conversation. Ask the ad owner for the share from ads.
2. How long: the developer pricing documentation says up to 7 days [S18];
   a Meta marketing pricing page read on 11 December 2026 says 3 days
   (72 hours) [S46]. The two disagree; use 7 days as the figure in
   a client table, say that the other page shows 72 hours, and check on
   the day a number is held to a vendor. [judgment]
3. What stays charged: Meta's own business agent messages [S18].
4. How to show it: in the cost table list the ad-origin conversations
   on their own line, charge them nothing, and say that they are
   assumed not to use up the 1,000 free service messages. Any other
   consistent treatment is acceptable if it is written down.
5. Do not let free entry hide poor flow design: the window ends, and a
   customer who returns after it is charged by the same rules.

## Say it is software: the agent disclosure line

A client's reply agent never takes a human's name or hides that it is
software. Meta bars misleading customers about the nature of the
business [S20]; the rule is also about trust. The first message of an
agent flow says three things in one short line, with a route to a person.

- EN: Hello, this is <brand>'s virtual assistant. I can answer common
  questions; a team member can take over at any time: reply "agent" or
  call <number>.
- AR: مرحباً، أنا المساعد الافتراضي لـ <brand>. أجيب عن الأسئلة الشائعة،
  ويمكن لأحد فريقنا التواصل معكم في أي وقت: اكتبوا "موظف" أو اتصلوا على
  <number>.

Rules: no human first name for the agent unless the line says it is a
virtual assistant ("Sara, our virtual assistant" is acceptable; "Sara,
your advisor" is not); one message, both languages; the route to a
person is a word the customer can type and a number; the Arabic Editor
reads the Arabic. Outside duty hours the line names the hour a person
answers.

## The class map for a WhatsApp agent

Method: take the classes in [intent classes](intent-classes.md); for
each, write what the agent may do alone, who gets the rest, and the
clock. Set the person hours first: a call centre on duty 08:00 to
22:00 (invented) means from 22:00 the agent sends only the approved
holding line, which names the hour a person answers; it answers no
class itself after hours except by that line, and it never invents a
new line at night.

- Fact question: alone, from the dated FAQ. Hands up: none. Clock:
  within the window; after hours, the same FAQ line.
- Price question: alone, from the public price list only; a quote is
  not a price. Hands up: sales contact. Clock: 15 minutes.
- Buying intent: collects name, area, date in one message; hands up
  to sales. Clock: 15 minutes; after hours, the holding
  line with the hour sales answers.
- Complaint: acknowledges with a named person and a time; never
  decides a remedy. Hands up: client contact. Clock: acknowledge in
  60 minutes; after hours, the holding line.
- Warranty claim: never answers the claim; quotes the client's dated
  warranty page and the route. Hands up: client contact, Account
  Manager copied. Clock: 4 hours in duty hours; after hours, the
  holding line.
- Injury in store or harm to a person: never answers; one calm line;
  no cause, no fault. Hands up urgently: Account Manager, with an app
  alert and email to the client's named person. Clock: 15 minutes, any hour;
  it ignores the
  call-centre hours.
- Medical, legal, tax or money advice: never; refer
  ([matters of law](matters-of-law.md)). Hands up: client contact.
  Clock: 4 hours to the person.
- Stop or delete request: honour "stop" at once; log; pass the same
  day to the client contact. Any hour.
- Spam, scam, impersonation, abuse: no reply; report by rule. Hands
  up: Account Manager for impersonation (15 minutes, any hour).
- Anything unclear: take the higher-stakes class; hand up; send the
  holding line.

Done when each class has an owner, a clock and an after-hours line,
and a test chat in each class reaches the right person.

## Meta's own business agent

- Meta offers its own AI agent for businesses, billed by tokens at one
  global rate `t` per million tokens (read Meta's page that day, record
  the date); no free tier. [S18]
- In dirhams a reply costs its tokens x `t`, against `s` for a service
  message (rate card read that day). The
  agent's cost sits on top of the message charge, not instead of it. [judgment]
- Decision rule: use it only when the client wants it and the client
  signs the cost; our own drafting costs the client no tokens. [judgment]

## Billing lapse: can a client's agent stop silently?

Meta states it: with no payment method, service messages are delivered
inside the free 1,000 and not after it. [S18] Other message categories
have their own rules; treat any silent failure as possible billing.

1. At onboarding, record who owns the payment method on the client's
   Meta business portfolio and its expiry month. Done when both are in
   the client file.
2. Each month, a week before the expiry or before the 1,000 mark, tell
   the Account Manager. Done when the message is logged.
3. If delivery fails with no error in the inbox, stop sending, check
   Billing Hub with the client contact, and log a safe stop
   ([SKILL](../SKILL.md)). Done when a person confirms billing.

## Failure modes

- A "free replies" promise made to a client before 1 October 2026 is now
  wrong past 1,000 messages. Fix: restate the cost in the next report.
- Two language replies sent as two messages double the count
  ([count design](whatsapp-message-count-design.md)).
- A reminder in a template that the client counts as free is billed.
- A payment card expires and nothing is sent; nobody notices for days.

## What to check first when the bill is high

1. Messages sent by the business, per number, per month, against 1,000.
2. Templates by category; marketing sent by a tool without release.
3. Replies sent twice by a tool and a person.
4. Which numbers: the 1,000 is per business number, not per client.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
