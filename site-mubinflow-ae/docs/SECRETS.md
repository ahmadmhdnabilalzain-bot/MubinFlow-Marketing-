# Secrets and bindings

Names only. No value of any secret is in this repository, in a log, or
in this file. If you find one anywhere in the repository, treat it as an
incident (`INCIDENT.md`).

- `CONTACT_TO`. kind: secret; where it lives: on the sender Worker
  `mubinflow-contact`, Cloudflare; used by: `workers/contact-sender` (the
  receiving inbox); last set: 3 Dec 2026; rotation: on any suspicion, and at
  least yearly
- `EMAIL`. kind: `send_email` binding, restricted to one verified recipient;
  where it lives: on the sender Worker; used by:
  `workers/contact-sender/src/send.ts`; last set: 3 Dec 2026; rotation: re-check
  the restriction at every upload
- `CONTACT_SENDER`. kind: service binding to `mubinflow-contact`; where it
  lives: on the Pages project; used by: `functions/api/contact.ts`; last set: 3
  Dec 2026; rotation: none (not a secret)
- `RATE_LIMIT`. kind: rate-limit binding, 5 per 60 s per visitor; where it
  lives: on the sender Worker; used by:
  `workers/contact-sender/src/ratelimit.ts`; last set: 3 Dec 2026; rotation:
  none (not a secret)

Owner of all four: the lead, on the owner's Cloudflare account.

Rules:

- The receiving address is typed into Cloudflare by the lead at upload.
  It is never written in code, a commit, a test, a log line or a
  document here.
- Invocation logs on the sender Worker stay off (`wrangler.jsonc`
  matches the live setting), because they would record request headers.
- To rotate `CONTACT_TO`: set the new value on the Worker, send one test
  request through the form, then remove access to the old inbox if it
  changed. Write the date in the table above.
