# Set-up: domain, DNS, email authentication, CMS and store roles

Verified: 2026-12-13. Read when a client's domain, site login or email
must be set up or repaired before ads or newsletters go out. The
hosting build is in the web-developer pack (`host-and-domain-setup`);
list health and sending rules are in the CRM pack. This file is the
ownership, DNS and authentication side. The script
`../scripts/dns-auth-check.mjs` reads pasted records and lists what
fails.

Map: ownership (1); DNS records (2); SPF (3); DKIM (4); DMARC (5);
what Gmail and Yahoo require (6); CMS and store roles (7); tests (8);
choosing (9).

## 1. Domain ownership

- The registrant is the client's legal entity, the registrar account is
  the client's, and the contact email is a company address that two
  people read. Ask the client's owner to show the registrar's account
  page; do not take a screenshot of a login page.
- UAE names (.ae): a registrar accredited for the
  registry holds the record; the transfer or contact change follows
  that registrar's own steps and may need the licence [unverified].
  Check the registrant name against the licence.
- Ask for DNS access as a delegated user at the registrar or DNS host
  (Cloudflare, the registrar's panel). Where only the owner can edit,
  write the records as a table of type, host, value and send it to the
  client's administrator; do not take the owner's password.
- Auto-renew on, expiry date written in the file, renewal card the
  client's. A lapsed domain takes the site, email and every ad with it.
Trap: the domain was bought by the web designer or the former agency
in their name. Move it before any other work; it is the asset.

## 2. DNS: records you meet

- A or AAAA: where the site lives. CNAME: an alias (www, a platform
  subdomain). TXT: text proofs (verification, SPF, DMARC, DKIM keys).
  MX: where mail is delivered. NS: who runs the DNS.
- Lower the TTL (time to live) to 300 seconds a day before a change,
  then raise it after. Keep a dated copy of the zone before editing:
  export it or paste it into the file.
- One SPF record per domain, one DMARC record at `_dmarc`, one
  selector per DKIM key at `selector._domainkey`.
Trap: editing at a DNS host that is not the live name server. Look up
the NS records first; edit where the NS records point.

## 3. SPF

Rule: one TXT record at the root that lists every system sending as
this domain, ending `~all`.
- Each sender is an `include:`; an SPF record may use up to 10
  include tags and Google recommends `~all` [S5618]. The wider rule of
  ten DNS lookups counts nested includes too [unverified]: flatten or
  drop senders that are no longer used.
- Allow up to 48 hours before judging it [S5618].
Starting point: Google Workspace or Microsoft 365 mail plus the one
marketing platform, nothing else.
Depart: move marketing mail to a subdomain with its own SPF when the
root record is near its limit, so each record stays short.
Trap: two SPF records on one domain (one added by the web host, one by
the mail provider) fail the check outright. Merge them into one.

## 4. DKIM

Rule: each sending service signs with its own key; publish the public
key as a TXT or CNAME at the selector the service gives you.
- Choose a 2048-bit key where the provider supports it; 1024 where it
  does not. Sending to personal Gmail needs 1024 or longer [S5619].
- The default Google Workspace selector is `google`; the marketing
  platform's selector is in its domain settings [S5619].
- Turn signing on after the record has propagated, then send a test
  and read the headers for `dkim=pass`.
Trap: a long 2048-bit key split into two strings that a DNS panel
saves with a stray space. Compare the record you published against the
one the platform shows.

## 5. DMARC

Rule: publish a DMARC record at `_dmarc.<domain>` only after SPF and
DKIM have been working for 48 hours [S5620]. Example shape: version,
policy `p=`, a report address `rua=mailto:`, optional `pct=` and
alignment tags [S5620].
- Report mailbox: a group or a dedicated mailbox, because reports
  arrive daily and can be many [S5620].
- Ramp [judgment]: `p=none` with reports for two to four weeks; fix
  every legitimate sender that fails; `p=quarantine` at `pct=25`, then
  50 and 100; then `p=reject` for the domain that is never forged.
- Alignment: the domain in the visible From must match the SPF domain
  or the DKIM domain; a platform sending as its own domain does not
  align and fails DMARC [S5617].
Depart: a client with a shared sending system you do not control
stays at `p=none` and logs why; do not jump to reject and lose a
legitimate sender.
Trap: reject on day one. Invoices, the booking system and the
newsletter tool all send as the domain; any one not signed vanishes.

## 6. What Gmail and Yahoo require of bulk senders

- All senders to Gmail: SPF or DKIM, valid forward and reverse DNS,
  TLS, spam rate in Postmaster Tools under 0.3 per cent, correct
  message format [S5617].
- Over 5,000 messages a day to Gmail: SPF and DKIM and DMARC (policy
  may be none), From-domain alignment, one-click unsubscribe and a
  visible unsubscribe link for marketing and subscribed mail [S5617].
- Yahoo: a DMARC policy of at least `p=none` that passes, an `rua`
  tag recommended, a working List-Unsubscribe header with one-click
  (RFC 8058 recommended), a visible link, DKIM at 1024 bits or more
  [S5621].
Choosing a sending domain: a subdomain (for example news.client.ae)
fits a client that sends marketing in volume, so a spam problem cannot
touch invoice and staff mail. The root domain fits a small business
under about 1,000 sends a month that has one list.

## 7. CMS and store roles

- WordPress: Administrator stays with the client; the agency gets
  Editor, or a named Administrator login with a stated end date when
  plugins must be installed. Use an application password for any API
  work [unverified].
- Shopify: staff accounts with named permissions; collaborator access
  for set-up work (no cost, client approves) [unverified]; the owner
  keeps full permission and billing.
- Wix, Squarespace and other builders: invite as a contributor or
  admin through the platform's own sharing screen.
- Always: two-step sign-in for every account, a user list review at
  hand-off, and the removal date written for temporary access.
Choosing: collaborator or named-user access fits when the agency does
a tracking and set-up job; a staff seat fits retained content work;
a developer sub-account fits code changes. Never share the owner login.

## 8. Tests to run after each change

- Send a test message to a Gmail and a Microsoft address; view the
  original headers: SPF, DKIM and DMARC each `pass`.
- Free checkers (a DNS lookup tool, Google Admin Toolbox) show the
  records; read the actual strings, not the green mark.
- Run `dns-auth-check.mjs` on the pasted SPF and DMARC strings.
- Postmaster Tools: add the sending domain and watch the spam rate.

## 9. Choosing, in one place

Domain not the client's: transfer first. DNS panel unreachable: send a
table to the client's administrator. A client sending under 5,000
a day to Gmail still gets SPF, DKIM and a `p=none` DMARC: the cost is
an afternoon and the gain is both deliverability and anti-spoofing.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
