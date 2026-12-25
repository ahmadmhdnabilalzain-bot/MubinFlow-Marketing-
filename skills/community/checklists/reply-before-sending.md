# Checklist: before sending a reply

> Part of the ads management service (LEDGER 4uo), not content creation.

Run on every reply, a person's or a machine's. Each item passes or fails
on what is on the screen or in the log.

- [ ] The reply setting is on record: the client handles replies, or the
      agents reply inside the released rules. If neither, nothing is sent.
- [ ] The item has a class in the log, and a machine class sends only
      what the rules list for that class.
- [ ] The class is not a complaint, a health, legal, tax or money
      question, or an emergency, unless a person has released this reply.
- [ ] The reply names one thing the person wrote; it would not fit under
      any other comment.
- [ ] The language matches the person's; Arabic has been read by the
      Arabic Editor or is a line already approved.
- [ ] Address form follows the person's own words (adjective, verb
      ending, self-reference); else neutral plural; never the handle.
- [ ] Every fact is on a dated FAQ line less than 90 days old, or the
      client contact confirmed it in the thread.
- [ ] No promise, refund, price, discount or time that the client contact
      has not confirmed; a person and a time are named where one is promised.
- [ ] No admission of fault on an unchecked fact; no opinion on law or
      health; no claim of a result.
- [ ] No personal data in a public line: no phone, order number, address,
      medical detail, ID.
- [ ] One emoji at most, none on a complaint; no exclamation chain; no
      "dear valued customer".
- [ ] The thread has no earlier machine reply (one per thread).
- [ ] Inside a platform window (read 2026-12-13): Instagram and Facebook
      message 24 hours; private reply to a comment once, within 7 days
      of the comment (Instagram Live: only while the broadcast runs);
      WhatsApp 24 hours; otherwise the client's template or follow-up.
      TikTok and X:
      our judgement: reply in public. Past the window on
      Messenger: [options](../frameworks/messaging-outside-the-window.md);
      the account-update, event and post-purchase tags are refused since
      2026-04-27.
- [ ] A resend after a timeout uses the same idempotency key
      ([retries](../frameworks/idempotency-and-retries.md)).
- [ ] No message to a person who has not written first or has opted out.
- [ ] A log row exists with class, time and handler before sending.
