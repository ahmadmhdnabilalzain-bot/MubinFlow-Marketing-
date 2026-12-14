# Set-up: domain, DNS, email authentication, CMS and store roles

Verified: 2026-12-13; SPF, DMARC and WordPress rows re-read against
the standards on 2026-12-14 [S12150 to S12152, S40303 to S40305]. Read when a
client's domain, site login or email must be set up or repaired
before ads or newsletters go out. The hosting build is in the
web-developer pack (`host-and-domain-setup`);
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

Rule: SPF is checked against the Return-Path (envelope, MAIL FROM)
domain, not the visible From. The root record lists the systems that
send with this domain as their Return-Path, ending `~all` [S40303].
Verbatim, RFC 7208: "authorize hosts to use their domain names in the
"MAIL FROM" or "HELO" identities" [S40303]. A vendor that uses its own
domain as Return-Path is checked against the vendor's record, so it
needs no `include:` here; it passes DMARC through DKIM instead.
Envelope domain test, for each sender:
1. Send a test message to a mailbox you can open; open the full
   headers.
2. Read `Return-Path:` (or `smtp.mailfrom=` in Authentication-Results).
3. The domain there is the one whose SPF is checked [S40303][S40304].
4. If it is `client.ae` or a subdomain, that sender goes in that
   domain's SPF record. If it is the vendor's domain, add nothing for
   it, and confirm `dkim=pass` with the client's domain in `d=`.
Worked case: Zaitoon Bakery's newsletter tool shows `Return-Path:
<bounce@mg.zaitoon.example>` after the vendor's custom return-path
CNAME is set: `mg.zaitoon.example` carries the vendor include, not
the root. Its invoice system shows `Return-Path:
<b@mail.invoicer.example>`: nothing goes in Zaitoon's SPF, and DMARC
passes only if the invoice mail is DKIM-signed as `zaitoon.example`.
- Each sender is an `include:`; Google recommends `~all` [S5618].
- The limit is in the standard, not in the vendor's advice: RFC 7208
  section 4.6.4 allows at most 10 terms that cause a DNS query during
  one check: `include`, `a`, `mx`, `ptr`, `exists` and `redirect`.
  `ip4`, `ip6` and `all` cost nothing. Nested includes count, so one
  `include:` of a big sender can use five. Going over gives
  `permerror` and the check fails for every message [S12150].
- `mx` also may not resolve to more than 10 address records, and a
  check that returns two or more empty ("void") answers may be cut
  off; a receiver should allow at least 20 seconds for the check
  [S12150].
- Two SPF records on one domain is also a `permerror` [S12150]: merge.
- One DNS TXT string holds 255 characters; a long record is written as
  two quoted strings in one TXT record, which the receiver joins
  [S12150]. A panel that saves them as two records breaks it.
- Allow up to 48 hours before judging it [S5618].
- Count, do not guess: list the terms by hand or run
  `../scripts/dns-auth-check.mjs`, then add up the terms. At 8 or more
  [judgment], act before the next sender is added.
Starting point: Google Workspace or Microsoft 365 mail plus the one
marketing platform, nothing else.
Depart: move marketing mail to a subdomain with its own SPF when the
root record is near its limit, so each record stays short. A flattening
service (it swaps includes for fixed IP lists) saves lookups but goes
stale when the vendor changes its addresses; use it only with an
automatic refresh and a named owner [judgment].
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
policy `p=`, a report address `rua=mailto:`, optional `t=` and
alignment tags [S5620][S31200]. There is no `pct` in the current
specification, RFC 9989 (May 2026) [S31200].
- Report mailbox: a group or a dedicated mailbox, because reports
  arrive daily and can be many [S5620].
- Ramp [judgment]: `p=none` with reports for two to four weeks; fix
  every legitimate sender that fails; `p=quarantine; t=y` (receivers
  treat failures one level lower), then `p=quarantine`; then
  `p=reject; t=y` and `p=reject` for the domain that is never forged.
- Alignment: the domain in the visible From must match the SPF domain
  or the DKIM domain; a platform sending as its own domain does not
  align and fails DMARC [S5617]. `adkim` and `aspf` default to `r`
  (relaxed: a subdomain of the same organisation counts); `s` (strict)
  needs an exact match, so a platform sending from `mail.client.ae`
  fails strict alignment against `client.ae` [S12151].
- Tags and defaults [S12151]: `p` is required (none, quarantine,
  reject); the policy covers subdomains unless `sp` says otherwise;
  `t` is `n` by default and is the slow-roll lever (`pct` is gone);
  `np` sets the policy for subdomains that do not exist; `fo` defaults
  to 0 and is ignored without `ruf` [S31200].
- Reports sent to an address outside the domain need the receiving
  domain to publish a TXT at `client.ae._report._dmarc.thirdparty.com`
  with the value `v=DMARC1;`, or conforming receivers do not send them
  [S37808]. The report service publishes that record in its own zone;
  the client's administrator adds nothing for it. Ask the service to
  confirm the record exists before relying on its mailbox.
  - The check, RFC 9990 section 4 [S40305]: the receiver takes the
    host of the `rua` address, prepends `_report._dmarc`, prepends
    the client's domain, and asks for a TXT record. A record that
    starts `v=DMARC1` confirms it. A wildcard `*._report._dmarc.<host>`
    confirms every domain.
  - Override address: the report service's confirming record may carry
    its own `rua=`; it replaces the client's address, but must use the
    same host. A different host stops reports altogether [S40305].
  - Test: no report from a third party after a week means the
    confirming record is missing; the first fix is the service's DNS.
    A change can take as long as the record's TTL [S40305].
  - Verbatim: "the overriding URI MUST use the same destination host
    from the first step" [S40305].
- Report fields (SPF scope, alignment values) and how to read a
  report: the crm-email-specialist pack's `dmarc-reports` framework.
- The standard is now RFC 9989, a Standards Track RFC that replaces
  RFC 7489; the big mailbox providers' sender rules are what make it
  binding in practice [S31200] [S5617]. Full rules, strict alignment
  and the lookup limit: the CRM email pack's `email-authentication`
  framework.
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
- Outlook.com: over 5,000 a day, SPF and DKIM pass and DMARC at least
  `p=none`, aligned; non-compliant mail goes to Junk from 5 May 2025,
  with rejection (550 5.7.515) announced [S31207]. Codes for all three
  providers: the CRM email pack's `email-authentication` framework.
Choosing a sending domain: a subdomain (for example news.client.ae)
fits a client that sends marketing in volume, so a spam problem cannot
touch invoice and staff mail. The root domain fits a small business
under about 1,000 sends a month that has one list.

## 7. CMS and store roles

- WordPress: Administrator stays with the client; the agency gets
  Editor, or a named Administrator login with a stated end date when
  plugins must be installed. For API work use an application
  password, never the login: it is 24 characters, can be revoked per
  application from the user's profile, shows "last used" to within a
  day, and exists only over HTTPS [S12152].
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

DMARC policy by brief [judgment]:
- Small shop, one mailbox host and one newsletter tool: `p=none` with
  reports, then `quarantine; t=y` once reports are clean for a
  month. Not `reject`: a missed sender costs invoices.
- Clinic or bank-adjacent brand that is spoofed: go to `reject`
  after the ramp; spoofing harms patients and customers.
- Many platforms, no owner of the DNS: `p=none`, log why, and ask
  for DNS access before any change.
- Strict alignment (`s`): only when every sender sends from the
  exact domain; relaxed is the safe default [S12151].
SPF: a subdomain per sending platform when the root is above 8 terms;
flattening only with refresh. DKIM: 2048-bit where supported.

Domain not the client's: transfer first. DNS panel unreachable: send a
table to the client's administrator. A client sending under 5,000
a day to Gmail still gets SPF, DKIM and a `p=none` DMARC: the cost is
an afternoon and the gain is both deliverability and anti-spoofing.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
