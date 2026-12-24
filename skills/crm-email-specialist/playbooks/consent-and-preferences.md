# Playbook: consent, preferences and unsubscribes

**Advice only: not a service we sell.**

Verified: 2026-12-06

Trigger: any list import, new form, new channel, access or deletion
request, or an unsubscribe complaint. Cold outreach to people who never
opted in is a legal question before it is a tactic: stop and take it to
the performance lead and [compliance](../../compliance/SKILL.md).

Inputs: forms and their wording, CRM consent fields, platform
suppression lists, `lifecycle-map`.

## Steps

1. Audit sources. For every list, record where the contacts came from,
   when, and with what wording. Done when each source is one of: own form
   with wording kept, checkout opt-in, in-person form, WhatsApp opt-in,
   or "unknown". Unknown is not sendable.
2. Write the capture wording per channel and purpose: who sends, what
   they get, how often, how to stop. Separate boxes for email, WhatsApp
   and SMS; never pre-ticked. [judgment] Done when each form stores the
   wording version with the timestamp.
3. Store consent as data: status, channel, date, source, wording
   version, proof link, IP or form id. The UAE personal-data law bars
   processing without the owner's consent, with defined exceptions, and
   lets owners ask to correct or restrict processing [S18]. TDRA also
   demands recorded SMS consent with date, time, wording and identity
   [S20]. Done when a sampled contact shows all fields.
4. Build a preference centre: channel, topic and frequency choices, and
   a one-step "unsubscribe from all". Done when a test contact can change
   each choice and the CRM reflects it within minutes.
5. Make unsubscribe instant and universal: process within the platform
   at once. Mailbox providers set two days as the limit [S3][S2]; the UAE
   working rule is at once and within 24 hours at most [judgment]
   (compliance pack, electronic marketing file,
   [compliance](../../compliance/SKILL.md)). Sync across tools, including
   the WhatsApp provider and SMS gateway. Processing one is a protective
   action, never delayed, with the two urgent `stop-rule` escalations
   (performance lead, account manager) even when no rule tripped. Done
   when an unsubscribe in one tool suppresses the contact in the other
   two within one hour.
6. Run a suppression master: a single list of opt-outs, complaints,
   hard bounces and erasure requests, imported into every tool before
   every send. Never delete a suppressed address; keep the hashed
   record so it is not re-imported. Done when the master syncs daily.
7. Handle requests: access, correction, deletion, objection. Log the
   date, verify identity, answer inside the client's stated period and
   record the outcome. See [privacy duties](../frameworks/privacy-duties.md).
8. Treat the free zones separately: DIFC and ADGM have their own regimes
   with a legitimate-interests basis [unverified]. Ask which regime applies
   before applying onshore rules or exceptions.

## Decision points

- Existing customers: a customer who bought and gave contact details at
  checkout can receive order updates; marketing needs its own consent
  unless the client's lawyer confirms in writing another basis. [judgment]
- Consent age: when proof is older than 24 months and there has been no
  engagement, send one "still want this?" mail or retire the contact.
  [judgment] With no consent on file, send nothing, not even to ask.
- Double opt-in is not legally required by the sources used here; see
  [list growth](../frameworks/list-growth-optin.md) for the trade-off.
- Purchased, rented or scraped lists: do not send. Ask the client for their
  lawyer's written answer first.

## Quality gate

No contact on a send list without a source and date; suppression syncs;
a preference centre exists; one request handled end to end in testing.

## Output

Consent section of the `lifecycle-map` and the audience block of each
`email-campaign`.

## Failure modes

- Consent held only in the email tool: WhatsApp and SMS lists drift.
- Bundled consent ("by buying you agree to all marketing").
- Deleting unsubscribed contacts, then re-importing them from a
  spreadsheet.

## Effort

Two to four days for a first audit and fix.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
