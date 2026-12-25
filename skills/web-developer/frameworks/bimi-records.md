# BIMI: record tags, `t=y` testing and the DNS change-freeze check

Verified 2026-12-14 against the BIMI Internet-Draft (version 15,
October 2026; a draft, not yet an RFC) and Google's BIMI page,
updated 2026-12-10 [S37508][S37509]. Companion to
[email authentication](email-authentication.md). The logo file
itself belongs to the Brand Identity Designer pack (`skills/logo-designer`;
its check plan has the BIMI row); this file holds what the
sender must have in place.

## The record [S37508]

A TXT record at `default._bimi.<From domain>` (the selector
`default` is the default):

`v=BIMI1; l=https://client.ae/bimi/logo.svg; a=https://client.ae/bimi/vmc.pem`

| Tag | Required | Value |
|---|---|---|
| `v` | yes | `BIMI1`, exactly, and first in the list |
| `l` | yes | HTTPS address of the SVG; empty means "decline" |
| `a` | no | HTTPS address of the VMC or CMC PEM file; empty allowed |
| `lps` | no | comma-separated local-part prefixes that pick a selector |
| `avp` | no | `brand` (default) or `personal` (show the sender's avatar) |

- Tags may follow `v` in any order. Receivers do not fix typos or
  capitals: a malformed record is an error. Unknown tags are ignored.
- Decline on a subdomain with `v=BIMI1; l=; a=;`: an explicit refusal,
  not the same as publishing nothing.
- Gmail shows the logo only with a PEM file from a Verified Mark
  Certificate (VMC, needs a trademarked logo; trademark work can take
  6 to 12 months) or a Common Mark Certificate (CMC, no trademark).
  A standalone SVG with no `a=` file is not supported in Gmail
  [S37509].

## What must hold before the logo can show [S37508][S37509]

1. DMARC passes for the message, with SPF or DKIM aligned.
2. `p=quarantine` or `p=reject` on the From domain and on the
   organisational domain. `p=none` means no logo.
3. `sp` is not `none` on either record.
4. A quarantine policy must not carry a `pct` below 100. Google asks
   for `pct=100`. RFC 9989 dropped `pct`, so a record with none
   reads as full coverage; add `pct=100` only if Gmail's check asks
   [judgment].
5. One From header with one address.
6. SVG Tiny PS file (`baseProfile="tiny-ps"`, `version="1.2"`), at
   least 96 by 96 pixels in absolute units, square, solid
   background, 32 KB or less; no scripts, animation, external links
   or `x` and `y` on the root. Served over HTTPS (TLS 1.2 or later).

## `t=y` testing and BIMI [judgment]

DMARC `t=y` asks the receiver to apply one level below the published
policy: `p=quarantine; t=y` acts as `none` (see the staging table in
[DMARC rollout](dmarc-rollout-and-reports.md)). The BIMI draft does
not mention `t=y`, so no source says a logo shows under it. Rule:
while the DMARC record carries `t=y`, expect no logo, do not report
BIMI as live, and start BIMI work only at the step with
`p=quarantine` and no `t=y` or later. Also never publish `t=y` on a
domain whose BIMI is live: it can switch the logo off.

## Change-freeze check before any DNS change

Authentication changes are prepared by us and published by the
client's DNS owner (see Acting alone in the SKILL).

1. Ask the account manager for the client's change-freeze dates
   (sales, launches, audits, year end) and who approves DNS edits.
2. Add the record's TTL to the publish time. A change published one
   TTL before a freeze can still be in caches when it starts. The
   whole change plus its TTL must end before a freeze, or begin after.
3. Copy every record you will change, value and TTL, into the
   request, with the rollback value.
4. One change per request. DMARC policy, SPF edit and BIMI record
   are three requests, in that order.
5. After publishing: run `checkDmarc`, quote the verdict, have the
   client send a seed to Gmail and read `dmarc=pass`; BIMI display is
   checked last.

Worked case: Rimal Roastery wants the logo in the inbox on 1
November; its freeze runs 3 to 20 November for a sale. DMARC is at
`p=quarantine; t=y`. TTL is 3600 seconds. Check 1: freeze found.
Check 2: the move to `p=quarantine` (no `t=y`) is requested for 28
October; with a 3600-second TTL it is fully live by midday, well
before the freeze. Check 4: the BIMI record waits for a clean
report fortnight under the new policy, so it is requested for 21
November, after the freeze. The owner is told the logo will not
show on 1 November.
