# Connecting the client's domain (LEDGER 4mb)

The client presses one link and approves. The agent then changes DNS,
the hosting link and the certificate only through a recorded grant.

- `marketingDiscover(domain, http, lookup)`: name servers, the provider,
  whether it offers Domain Connect, whether our template is onboarded.
- `marketingGrantLink(zone, template, params, ctx)`: the apply URL with
  a fresh `state`; `marketingCheckReturn` refuses a missing, wrong, late
  or reused state, a provider error, or another return address.
- `marketingRoute(input)`: our template when onboarded; else Cloudflare's
  scoped token link; else the guide and "I have done this" (GoDaddy's
  delegate access is a person signing in, so the agent has no route
  there); else manual steps.
- `marketingConnectCloudflare`: the client's token (secret field) is
  sealed; the grant is recorded; the web developer agent writes only A
  at the apex and CNAME at www, through the gate, each answer logged;
  the live site is checked; on success the grant ends and our copy of
  the token is destroyed (the client is told where to delete theirs).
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

## Set-up guides (until a provider accepts our template)

`marketingSetupGuide(provider, domain, records, lang, opts)` returns one
printable HTML page (English or Arabic) for the client's own provider:
Cloudflare, GoDaddy, Tasjeel.ae (client area, or hosting cPanel) and
AEserver, each from that provider's own help pages. Each step has a
picture slot naming the screen it shows (`marketingScreensManifest`; the
real screenshots are to be captured from our own accounts). A provider
with no checked guide gets `guide needed for <provider>`, never a generic
guide. `node tools/domain-connect.mjs guide-build <id> <name> <url>...`
drafts a guide from help pages, saved unchecked in `guides/`.
`marketingPlainProblems` tells the client, after "done", what is still
wrong in plain words. `discover` says what the chat offers now and what
changes once our template is accepted. Links are signed
(`marketingSignLink`); the private key is never in the repository.
