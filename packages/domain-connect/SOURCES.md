# Sources and what was not read

Read on 16 Dec 2026:

- Domain Connect specification, "Domain Connect Spec Draft"
  (github.com/Domain-Connect/spec, file `Domain Connect Spec Draft.adoc`):
  discovery by the `_domainconnect` TXT record, the `/v2/{domain}/settings`
  document, the synchronous apply URL and its `state`, `redirect_uri` and
  `host` parameters, the error values, the template format.
- Cloudflare, "API token template URLs" (developers.cloudflare.com,
  fundamentals/api/how-to/account-owned-token-template): the user-token
  link and the `permissionGroupKeys` parameter (`dns`, `edit`).
- Live answers from GoDaddy, Cloudflare and IONOS: all three publish
  Domain Connect settings, and all three answered "not found" for our
  template, because it is not onboarded.

Read on 16 Dec 2026 for the set-up guides (each step cites its page in
`src/guide-*.ts`): Cloudflare "Manage DNS records"; GoDaddy "Add an A
record", "Add a CNAME record" and "Invite a delegate to access my GoDaddy
account"; Tasjeel.ae "Add or edit DNS records" and "Where to edit your DNS";
AEserver "DNS Management Tool". Tasjeel.ae and AEserver are on the .ae
registry's accredited-registrar list (tdra.gov.ae/en/aeda/accredited-
registrars). The Arabic text of every guide is ours, written from the
English steps. It is served only with a passing review record (LEDGER
4me): local checkers, the arabic-editor, then a reviewer of the other
model family; the records are in `guides/arabic-records/`.

No official help page was found for du or e& (Etisalat): their business
pages are generic, robots-blocked or 404. Those two have no guide: the
code answers "guide needed for <provider>" and the `guide-build` tool
makes a draft once a real help page is named. Not used: third-party
walkthroughs.

Removed because it was from memory and not read: any claim about
whether IONOS or Namecheap have a delegate invite (they are named only
as Domain Connect or name-server holders; no delegate route is offered
for them), and any claim about Cloudflare OAuth (not built).

Own choices, not the providers' text: Cloudflare proxy status "DNS only",
the advice to ask us before changing an existing same-name record, and
the TTL values in the guides (AEserver's 14400 is its documented
"standard"; the others leave the default).

Cloudflare's token link: `zoneId` and `accountId` are in its documented
URL; we do not know the client's zone id before access, so the form is
opened for all zones and the client picks the one zone and an end date.

Read on 17 Dec 2026 for the Cloudflare adapter (`src/cloudflare.ts`),
from Cloudflare's own API pages (developers.cloudflare.com/api): Verify
Token (`GET /user/tokens/verify`), List Zones (`GET /zones`, `name`
filter), List, Create and Update DNS Records
(`/zones/{zone_id}/dns_records`; the list filter `name.exact`; update is
`PUT`). Cloudflare's own answer to a made-up token was also asked once,
read-only, with no key: 401 "Invalid API Token" (`lab/w-grant-wire/`).
"Roll tokens" (fundamentals/api/how-to/roll-token) gives the place in the
dashboard: My Profile > API Tokens, the three dot menu next to the token.
The word "Delete" in that menu is not on a page we read; the advice we
give says "delete it" there, and should be checked against our own
Cloudflare account when the pictures are taken.

GoDaddy, read on 17 Dec 2026 (developer.godaddy.com, "About
Authentication" and "Make your first call"): a Personal Access Token
"authenticates as the account that created it", is "account-level, not
resource-level" (it reaches every domain on the account, scopes limit
what it may do, not which domain), and the page says that if someone is
building the integration for you, you create the token on your account
and share it. The older developer key is the same. Neither is a
delegate route, and nothing on those pages lets a delegate or a single
domain be named. Delegate Access (help page, 16 Dec) is a person
signing in. So no GoDaddy API route is built: the route is the guide
plus the client's "I have done this" button, and the route says so
(`agentActs: false`).
