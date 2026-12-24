# Integrations playbook: Zapier, Make, n8n and webhooks

**Advice only: not a service we sell.**

Verified: 2026-12-13

Playbook for connecting a form, a CRM, an email tool and WhatsApp
without writing a full application. Brief in, hand-in out.

## When to use, and when not

Use when two systems must exchange records and a platform's native
connector is missing or too rigid. Do not use for a high-volume,
time-critical path (payments, codes): use the platform's own API with
retries. Consent state must never be created by an integration; it is
copied from a recorded source only.

## The tools, and what each costs

- **Zapier**: hosted, paid beyond a free plan; "Catch Hook" gives a unique URL
  that takes a POST and parses the body; "Catch Raw Hook" keeps the headers
  and the unparsed body up to 2 MB [S6116]. Paid plans need the
  managing-director agent.
- **Make**: hosted, paid beyond a free plan; the webhook page could not
  be read here; read it at set-up. Paid plans need the managing-director
  agent.
- **n8n**: self-hosted or cloud. Its code is "fair-code", not open
  source in the strict sense: free for your own internal business
  use, not to resell as a service, with a commercial agreement for
  that [S6115]. For a client's own workflows on a client's server this
  fits; an agency offering "n8n as a service" to many clients needs
  the commercial terms. The client's adviser confirms.
- **Native webhooks** from the platforms: free, the most robust.

## Steps

1. **Map the data flow:** source, event, fields, destination, owner,
   volume per day. Check limits at both ends
   ([HubSpot](hubspot-reference.md), [Zoho](zoho-reference.md),
   [Salesforce](salesforce-reference.md)).
2. **Choose the tool** from the Choosing part.
3. **Secure the entry.** A webhook URL is a secret: long, unguessable,
   over HTTPS, with a shared secret or a signature check where the
   sender offers one. Trap: a form posting straight to a public Zap
   URL, which anyone can call.
4. **Make it idempotent.** Use the sender's event id as a key so a
   retry does not create a second lead. Trap: no key, and every
   timeout makes a duplicate.
5. **Handle failure:** an error branch that stores the payload and
   alerts a named person; a daily count that compares sent against
   received.
6. **Map fields** by internal names, with defaults for blanks and
   a rule for Arabic text (UTF-8 end to end).
7. **Test** with a real form submission, a duplicate, a bad payload,
   and an unsubscribe.
8. **Document:** a one-page sheet of the flow, credentials owner,
   and how to switch it off.

## Rules: rule, start, depart, trap

1. **Least permission.** The integration's login can read and write
   only what it must. Trap: an admin key in a free Zap.
2. **Keep secrets out of the sheet and the repository.**
3. **Rate limits:** batch and delay to stay inside the destination's
   cap [S6111][S6112][S6114].
4. **No contact is imported with consent invented.**
5. **Switch-off:** every integration has one documented stop.

## Choosing

- **Native webhook or native connector** fits any pair of platforms
  that already offer one; not a transformation the platform cannot do.
- **Zapier or Make** fits a small client, a few Zaps, no engineer;
  not a path of thousands of runs a day, where task-based pricing
  grows.
- **n8n self-hosted** fits many workflows or sensitive data kept on
  the client's server and someone who can patch it; not a client
  with no one to run a server.

State in the brief why the choice fits and why the nearest does not.

## Quality gate

Data-flow sheet; secret entry; idempotent key; error branch with an
alert; limits checked; consent never created; stop documented; test
log with the four cases.
