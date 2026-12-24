# Playbook: email and WhatsApp copy

Advice only: not a service we sell.

Verified: 2026-12-06

## Trigger

A question about a sequence, a one-off send, subject lines or message
templates that a client would run itself.

We send no campaign or bulk email and no WhatsApp marketing for anyone;
only an order's own service mail. This is advice for a client's own
sends, and no such work is sold.

## Inputs

`lifecycle-map` (triggers, segments, timing), `creative-brief`,
`creative-direction`, `research-dossier` (audience),
`brand-guidelines` voice, offer and claim proofs, consent source for
each list, send tool.

## Steps

1. **Confirm the list and the permission.** Ask where each list came
   from and what the person agreed to. WhatsApp business messages go
   only to people who gave their number and opt-in, with an easy
   opt-out honoured [S15]. Email marketing needs consent and
   unsubscribe; see `compliance` ([compliance](../../compliance/SKILL.md)).
   Done when each segment has a permission note; if it lacks one,
   stop, say "prepared, stopped" and escalate to the
   Creative Director, reason `missing-input`. Plan SMS and WhatsApp
   promotion 09:00 to 18:00 UAE time (wider only with the client's
   written confirmation, never beyond 07:00 to 21:00). An opt-out is
   honoured at once, never later than 24 hours.
1a. **Check each promise against operations.** For every promise of
   speed, hours, stock, price, eligibility or channel in the sequence,
   compare it with the client's policy or support document. Number each
   conflict in the change log (the "Open items" table of the
   [template](../templates/copy-deliverable.md)) with the line, the
   source, what differs and the safe wording. Never resolve one
   silently, and never ship a promise the source contradicts. Words to
   watch: "reply now", "within the hour", "24/7", "same day". Worked
   case (invented): a template promises delivery "today" for orders
   placed before dusk; the policy page sets the cut-off at 2 pm.
   Conflict 1: the line, the policy page, the hours that differ,
   safe wording "Order before 2 pm for same-day delivery". Done when
   every promise is ticked against a source or logged.
2. **Map the sequence.** From the `lifecycle-map`, list each message:
   trigger, delay, goal, one action. Done when no two messages share
   a goal.
3. **Write the email in this order**: single action; subject; preheader;
   first line; body; CTA; footer. The first line continues the
   subject. One main link repeated is fine; five competing links
   are not.
4. **Subject lines.** The agency's rule is the CRM and Email
   Specialist pack's, in its subject-lines file: the first 30
   characters carry the point, and no more than 9 words and 60
   characters. Your craft inside that rule: name something specific, a
   number or a real deadline; match the promise to the body; write five
   per email across two or three angles. Vendor figures on subject
   length are correlational or give no method [S23][S24], so test
   locally. Done when each subject fits the rule, names something
   specific and promises nothing the body does not deliver.
5. **Check sender requirements** with the CRM and Email Specialist.
   The rules of the large mailbox providers are in
   `electronic-marketing.md` of the
   [compliance](../../compliance/SKILL.md) pack, deliverability
   measures in the [measurement](../../measurement/SKILL.md) pack and
   email limits in `email.md` of
   [platform specs](../../platform-specs/SKILL.md). In short:
   bulk senders to Gmail need one-click unsubscribe headers and must
   keep spam complaints below 0.30 per cent, with under 0.10
   recommended [S21]; Yahoo sets the same 0.3 per cent ceiling [S22].
   Your part: a visible unsubscribe line and no deceptive subjects.
6. **Write WhatsApp messages** as templates with variables. Choose the
   category honestly: marketing, utility or authentication. Mixed
   content counts as marketing, and a utility template judged to be
   marketing is approved as marketing [S16]. Templates are
 automatically reviewed and only approved ones send [S17]. Write
   each template with: opening that names the business, one purpose,
   variable slots with sample values, a clear button or reply
   instruction, and an opt-out line for marketing.
7. **Arabic versions**, where the client asks for Arabic: written in
   formal MSA, not a gloss; see
   [Arabic craft](../frameworks/arabic-craft.md). Done when it passes
   the Arabic gate (4me).
8. **Mobile and plain-text check.** Preview at phone width and with
   images off. Done when the message works without the hero image.
9. **Stop rules.** Define what ends the sequence: purchase, reply,
   unsubscribe. Done when the client's own tool could be set from them.

## Decision points

- **Email or WhatsApp**: WhatsApp for transactional or time-bound
  prompts to opted-in contacts; email for longer or archival content.
  Do not send the same message on both at once.
- **Length**: short for stage 5 (cart, renewal, last day); long only
  when the product needs explaining. A story email needs a reason
  to exist in the lifecycle.
- **Discount**: use only to move a defined segment; a discount in
  every email trains waiting [judgment].
- **Segment too small to test**: do not split; write one strong
  version.

## Quality gate

- Permission noted; subject and preheader counts; unsubscribe or
  opt-out present; no claim unlogged; the CTA matches the landing
  page; Arabic reviewed.

## Output

`copy-deliverable`, with one block per message and a sequence table
(message, trigger, delay, goal, action).

## Failure modes

- Subject promises a discount the email hides.
- Template rejected because utility copy contains a promotion;
  rewrite as marketing or remove the promotion.
- Same copy for a day-one and a day-sixty customer.
- Variables with no fallback ("Hi ," for blank names): write a
  fallback in the template.

## When results are bad

1. Low opens: check sender reputation and spam complaints before the
   subject; opens are inflated or hidden on some mail clients.
2. Opens fine, clicks low: first line and CTA; see
   [headlines and CTAs](../frameworks/headlines-hooks-ctas.md).
3. Unsubscribes spike: frequency or relevance, not wording.

## Effort

A five-message sequence in two languages: a full working day.

## WhatsApp template mechanics (vendor docs, read 2026-12-14)
Character limits are in the platform-specs pack; the mechanics that
shape the writing are here [S12413, S12414].
- A template is an asset reviewed before use; it is the only message
  type allowed outside the customer-service window [S12413]. So write
  the template for the moment the customer has not messaged you.
- Each template has a category (authentication, marketing or utility),
  a name made of lowercase letters, digits and underscores, and a
  language. Meta does not translate the strings or example values; the
  Arabic and English versions are two templates, each counted against
  the creation limit [S12413].
- Variables are either positional or named; each needs an example value
  at creation. Named variables (lowercase, underscores, double curly
  brackets) keep a long template readable by the next writer [S12413].
- One text header with no Markdown formatting characters, one body, one
  footer after the body; buttons come as quick-reply, URL, phone and
  copy-code kinds, with limits on how many of each. URL button values
  with special characters must be percent-encoded or the message fails
  validation [S12414].
- Creation is rate-limited per hour [S12413]; plan a launch batch with
  the review time before the campaign date, not on it.

## Methods
1. **Category by purpose, then check.** Write the single purpose in one
   line. Order status, a booking reminder or a receipt is utility; any
   offer, reminder to buy or event invitation is marketing. Mixed
   content is marketing (see Choosing below).
2. **Variables carry the facts, text carries the reason.** Order id,
   date, time and amount are variables; the sentence around them never
   changes. Trap: a variable that can hold a long or empty value; give
   a fallback.
3. **Write the first 30 characters for the lock screen.** Name the
   business and the purpose before the preview cuts the line.
4. **Buttons do the work.** A quick reply for yes or no, a URL button for
   the page, a phone button for a call; a button label is a verb phrase
   in the customer's language.
5. **One template per outcome, not per campaign.** Reuse a template
   across weeks with new variables rather than waiting on review.

## Traps
- A marketing offer inside a utility template: re-categorised and
  billed as marketing [S16].
- Arabic written as a gloss of the English template.
- A template that works only if the customer replied first.
- URL parameters with Arabic or spaces, unencoded.

## Choosing
- Utility template: fits confirmations, deliveries and reminders the
  customer expects; does not fit anything that sells.
- Marketing template: fits offers, launches and win-back messages with
  a consent record; does not fit a customer who has not opted in.
- Free-form reply: fits an open customer-service window; does not fit a
  broadcast, since the window may have closed.
- Email: fits long content and receipts; WhatsApp fits short, timely
  prompts where the base reads it daily.
Choose by purpose, consent and whether the window is open.

Sources: [S12413], [S12414], [S16].
