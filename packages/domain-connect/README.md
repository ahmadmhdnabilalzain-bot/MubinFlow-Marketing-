# Connecting the client's domain (LEDGER 4mb)

The client presses one link and approves. The agent then changes DNS,
the hosting link and the certificate only through a recorded grant.

- `marketingDiscover(domain, http, lookup)`: name servers, the provider,
  whether it offers Domain Connect, whether our template is onboarded.
- `marketingGrantLink(zone, template, params, ctx)`: the apply URL with
  a fresh `state`; `marketingCheckReturn` refuses a missing, wrong, late
  or reused state, a provider error, or another return address.
- `marketingRoute(input)`: our template when onboarded; else Cloudflare's
  scoped token link; else GoDaddy's delegate invite; else manual steps.
- `marketingOpenGrant`, `marketingAuthorise`, `marketingRecordChange`,
  `marketingRevoke`: the grant and its gate. Refused: an expired or
  revoked grant, a scope not given, a name outside the domain, mail, and
  any record type the site does not need. Every answer is logged.
- `marketingCloseGrant`: the read-only live check (records resolve, HTTPS
  answers); the grant is revoked only when it passes.

The template is `templates/mubinflow.ae.site-host.json`. It is NOT
submitted to any provider: that is the owner's call. Until it is, the
discovery says "not onboarded" and the route falls back. Sources and
gaps: `SOURCES.md`.
