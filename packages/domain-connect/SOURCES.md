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
