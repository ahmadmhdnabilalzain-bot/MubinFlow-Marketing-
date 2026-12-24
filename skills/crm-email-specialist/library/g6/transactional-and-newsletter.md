# Transactional mail and newsletters: two streams, two rulebooks

Advice only: not a service we sell (no email campaigns).

Verified: 2026-12-13

A transactional message is triggered by something the person did and
carries what they need (receipt, booking, reset code, shipping).
A newsletter is a scheduled editorial send. They differ in consent,
content rules, authentication and the place they are sent from.

## When to use, and when not

Use when a client sends both from one domain, or asks to "add an offer
to the receipt". Not legal advice: whether a message is transactional
under UAE rules is for the client's adviser; this file covers the
engineering and deliverability side. Consent rules are in
[privacy duties](../../frameworks/privacy-duties.md).

## Rules: rule, start, depart, trap

1. **Separate the streams.** Start: transactional from a subdomain
   such as `mail.` and marketing from another, different From
   addresses per category (sales receipts, promotions, notifications),
   and one IP per message type where IPs are yours [S6100]. Trap: a
   promotional spike lowering reputation for password resets.
2. **Do not mix content.** Gmail says not to put promotions in sales
   receipt messages [S6100]. Start: the receipt holds the order and a
   plain help link. Depart: a small "you may also need" line only if
   the client's adviser agrees and the stream is marked marketing.
   Trap: a 40 per cent banner in a reset-code mail.
3. **Speed and reliability first.** A code that arrives in two
   minutes is a failed message. Start: send through the API, retry on
   a 4xx deferral with back-off, log the message id. Trap: queueing
   a code behind a campaign on the same IP.
4. **Webhooks feed the CRM.** Start: delivery, bounce, complaint and
   click events written back as properties. Trap: no handling for
   duplicates; the same event can arrive twice, so key on message id.
5. **Newsletters need a rhythm and a reason.** Start: one fixed day,
   one lead item, a plain unsubscribe, a preference page. Depart: a
   break during Ramadan nights or Eid if the audience is observant.
   Trap: sending the weekly to a segment that signed up for monthly
   (Yahoo names this: honour the frequency of the list's intent
   [S6102]).
6. **Unsubscribe is honoured at once** for marketing; a transactional
   stream has no unsubscribe but must hold only what the person
   asked for. One-click headers apply to marketing mail [S6100][S6103].
7. **Archive the sent copy** with merge values for support and audit.

## Choosing

- **Transactional through the platform's transactional product**
  (message streams, API) fits receipts, bookings and codes; not
  newsletters, which belong in the marketing tool where consent and
  unsubscribe live. Vendor pages for Postmark-style streams were not
  readable here; read the vendor's current page at set-up.
- **Newsletter in the marketing platform** fits an editorial rhythm;
  not a time-critical notice.
- **WhatsApp or SMS for the time-critical message** fits a delivery
  slot or an appointment; not a long document, which goes by email.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Streams named and separated; no promotion in the receipt; webhook
events mapped; retry rule written; newsletter day and frequency
agreed with the list's intent.
