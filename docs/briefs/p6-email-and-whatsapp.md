# Phase 6: email and WhatsApp, one connector each

ROLE: WORKER

Two parts, one worker each; your kickoff message names your part
and branch. Time limit 180 minutes. `docs/briefs/p-common.md` binds
you (how you work, adapters from the provider's own pages read
today, no live call, keys only through the Secrets port and in
headers, checks, rules, report). Report to the lead (the session
named in your kickoff message).

| Part | Channel | Package | Branch |
|---|---|---|---|
| E | Email | `packages/connect-email` | `claude/p6-email` |
| W | WhatsApp Business | `packages/connect-whatsapp` | `claude/p6-whatsapp` |

Read first: `docs/briefs/p-common.md` and what it names;
`packages/connect-meta/` whole with its README (the model for a
connector's shape: the request seam, the acts-once ledger with an
atomic claim, capability records, scrubbing, strict ids, rate
limits, a live proof that is off unless switched on);
`skills/email-marketing-specialist/` and the messaging playbooks
it names; `skills/uae-market/` on consent, marketing messages and
the hours they may be sent; the contract's records for a contact,
consent and a send; `LEDGER.md` 4be, 4bk.

## Goal

The product can send a client's email campaigns and WhatsApp
template messages through the client's own accounts, only to
people whose consent is on record, and read back what happened.

## Decisions already made

1. **Only your package** is added, with tests and README and the
   workspace and lock entries. Where the contract lacks a record,
   define the package's own input shape, refuse what cannot be
   expressed, and list what the contract should gain.
2. **Consent is checked by the connector, every send.** A send
   takes each recipient with its consent record (what, when, how
   given, for which channel); a recipient without one, or
   withdrawn, is left out and named in the answer. The connector
   never imports a bought list: a list with no consent source is
   refused whole.
3. **Unsubscribe and stop words work without the agency.** Email
   carries the one-click unsubscribe headers as the standards and
   the large mailbox providers' sender rules state them today
   (read their pages); WhatsApp honours the stop words the
   provider's pages name. A withdrawal read back is returned to
   the caller as a record to store.
4. **Hours and frequency**: the caller passes the allowed hours
   and a cap per recipient per week; the connector refuses a send
   outside them. Defaults come from the UAE pack; say where the
   pack is silent.
5. **Part E.** One provider behind a port, chosen by you from
   providers whose pages show an interface for: sending with a
   client's own verified domain, domain verification records
   (SPF, DKIM, DMARC read back and judged), suppression lists,
   events (delivered, bounced, complained, opened, clicked) and a
   sandbox. Say why you chose it and what a second provider would
   need. A send from a domain that is not verified is refused.
6. **Part W.** The WhatsApp Business Platform through Meta's
   Cloud API as its pages show today: templates (create, read
   their approval state; never send an unapproved one), template
   sends, the customer-service window for free-form replies, read
   and delivery events, quality rating and messaging limits read
   back. Marketing templates only to recipients with consent for
   WhatsApp marketing.
7. **Writes act once** (ledger with an atomic claim); an unknown
   outcome is never retried silently.
8. **Proof, scripted, against a server the tests run**: a send to
   five recipients where one has no consent and one withdrew; a
   repeat with the same key sending nothing; a send outside hours
   refused; an unverified domain (E) or an unapproved template (W)
   refused before any request; events read back with a bounce and
   a stop; keys absent from every message.
9. **For the owner's steps**, the report lists the account, the
   verification or review each needs, cost by volume from the
   price pages, and limits.

## Out of scope

The agents' tools; the contract; the host; SMS; `HANDOVER.md`,
`LEDGER.md`.
