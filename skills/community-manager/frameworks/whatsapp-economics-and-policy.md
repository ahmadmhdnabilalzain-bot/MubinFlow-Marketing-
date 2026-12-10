# WhatsApp economics and policy: what a reply costs and what is allowed

Verified: not yet. Every figure below was read in search results, not on
Meta's own page, so each carries `[unverified]`. Re-read the leads in
`docs/verification/community-manager.md` before a client sees a number.

## When to use

Use before a client switches on WhatsApp replies, when a monthly bill
surprises someone, when a client asks for an AI agent on WhatsApp, and
when a vendor quotes "free replies". Do not use it for Instagram or
Facebook direct messages: they have no per-message price.

## The price model today

- Each business phone number gets 1,000 free service messages a month;
  the allowance does not roll over, and the 1,001st is charged. Since
  1 October 2026. [unverified]
- A service message is a free-form reply sent inside the 24-hour window
  that opens when the customer writes. It is charged by the message the
  business sends, whether a person, a bot or a third-party AI wrote it.
  [unverified]
- Utility templates sent inside an open window were free from July 2025;
  from 1 October 2026 they are charged at the utility rate. [unverified]
- Marketing templates cost the most and are the only category a person
  must release, because they contact real people ([SKILL](../SKILL.md),
  Acting alone). Authentication is priced apart. [unverified]
- Prices change on the first day of a quarter; read the rate card for
  the sending month, not last quarter's note. [unverified]
- UAE rates as quoted by vendors: marketing USD 0.0576,
  utility, authentication and service USD 0.0157 per message. [unverified]
  At the dirham peg of 3.6725 that is AED 0.2115 and AED 0.0577 a
  message. [judgment]

## Rules that change what an agent may send

- Opt-in comes before any message outside the 24-hour window; opt-out
  is honoured at once. [unverified] The detail is in
  [platform reply rules](platform-reply-rules.md).
- Automation inside the window is allowed when a person is a clear,
  prompt route: a human hand-off, a phone number or an email. [unverified]
- A policy effective 15 January 2026 bars AI companies from offering a
  general-purpose assistant on the platform. It tests whether the AI is
  the main thing offered, judged by Meta; a business's own support
  assistant, which books, answers order questions and hands up, is not
  what it targets. [unverified]
- A conversation that starts from a Click-to-WhatsApp ad or a Page
  button opens a longer window, reported as 72 hours, with free messages
  in it. Vendors disagree on the exact terms, so do not plan a budget on
  it until the page is read. [unverified]

## Meta's own business agent

- Meta offers its own AI agent for businesses, billed by tokens at a
  single global rate reported as USD 2.00 per million, which Meta
  estimates at 4 to 5 cents a reply, with no free tier. [unverified]
- In dirhams that is about AED 0.15 to 0.18 a reply, against AED 0.058
  for a service message. The agent's cost sits on top of the message
  charge, not instead of it. [judgment]
- Decision rule: use it only when the client wants it and a person has
  signed the cost; our own drafting costs the client no tokens. [judgment]

## Billing lapse: can a client's agent stop silently?

Vendors disagree. One reading: with no valid payment method in Billing
Hub, delivery stops at the free 1,000. Another: all outgoing API
messages stop. [unverified] Treat both as possible.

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

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
