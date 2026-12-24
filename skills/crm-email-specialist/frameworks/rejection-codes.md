# Gmail and Yahoo rejection and deferral codes

Verified 2026-12-14 against Google's SMTP error reference (page
last updated 2026-12-10), Google's sender guidelines and Yahoo's
Sender Hub [S37500][S37501][S37502][S37503]. Companion to
[email authentication](email-authentication.md); the lines each
provider asks for are in the
[bulk-sender lines](../library/g6/bulk-sender-thresholds.md).

## Rules first

1. Read the first digit. 4xx (Gmail `421`, `451`) is temporary:
   rate limited until the cause is fixed. 5xx (`550`, `553`, `554`)
   is permanent: never resend, fix the cause [S37500][S37502].
2. Read the enhanced code and the sentence after it. Gmail pairs most causes
   as `4.7.x` (temporary) and `5.7.x` (permanent) with the same last number.
   The exception in the table is PTR, `4.7.23` and `5.7.25`; no DMARC keeps
   the pair, `4.7.40` and `5.7.40` (`4.7.31` is not a Gmail code) [S37500].
3. A 4xx is an early warning: Google's page lists a permanent twin
   for most causes, so fix at the first 4xx [S37500] [judgment].
4. `4.7.28` is a rate or quota limit, not an authentication code.
   Stop for at least 10 minutes, find which of DKIM, SPF or IP
   is over quota (assume all three if the text does not say), then
   resume on one connection and add connections one at a time
   [S37501].
5. Spam rate and a missing one-click unsubscribe have no SMTP code
   on either provider's page. The first shows in Postmaster Tools
   (Gmail: under 0.10 per cent, never 0.30 or more) and in the
   Yahoo complaint feed (under 0.3 per cent); the second shows as
   rising spam placement, not a bounce [S37501][S37503].

## Gmail codes [S37500]

| Cause | 4xx (temporary) | 5xx (permanent) |
|---|---|---|
| No DMARC record, or no policy in it | `421 4.7.40` | `550 5.7.40` |
| From domain not aligned with SPF or DKIM | `421 4.7.32` | `550 5.7.32` |
| Unauthenticated: neither SPF nor DKIM passed | `421 4.7.26` | `550 5.7.26` |
| DMARC policy fails; DNS error stops the check | `451 4.7.26` | `550 5.7.26` |
| SPF did not pass (bulk sender) | `421 4.7.27` | `550 5.7.27` |
| `-all` SPF hard fail, IP not in the record | none | `550 5.7.26` |
| Suspicious entries in the SPF record | `451 4.7.24` | `550 5.7.24` |
| DKIM did not pass (bulk sender) | `421 4.7.30` | `550 5.7.30` |
| Not sent over TLS | `421 4.7.29` | `550 5.7.29` |
| No PTR, or forward DNS does not match | `451 4.7.23` | `550 5.7.25` |
| Unusual rate (IP, netblock, domains, URL) | `421 4.7.28` | `550 5.7.28` |
| Same Message-ID sent over quota | `421 4.7.28` | none |
| Very low reputation, or content or links | `421 4.7.0` | none |
| IP not on the recipient domain's allow list | `421 4.7.0` | `550 5.7.1` |
| IPv6 sender without IPv6 PTR | none | `550-5.7.1` |

- `550 5.7.1` also appears when a shared IP is on a suspended list;
  read the sentence to tell the causes apart [S37501].
- Rows with `504`, `534` or `535` (for example `5.7.40` XOAUTH,
  `5.7.80`, `5.7.90`) are sign-in errors on SMTP relay, not DMARC.
- Old files and old posts that say `4.7.31` for a missing DMARC
  record are wrong; the code is `4.7.40` / `5.7.40`.

## Yahoo [S37502]

Yahoo's page groups errors by cause and gives class codes, not a
table of numbers.

| Class | Meaning | Action |
|---|---|---|
| `421`, `451` | Temporary: traffic, complaints, busy, DNS | Retry later |
| `553`, `554` | Permanent: bad address, DMARC or DKIM, policy | Never retry |
| `PH*` text | Content block: malware, phishing, links | Stop; find source |
| `TS*` text | Deferred: complaints, poor IP name, traffic | Cut volume; ramp |

- Policy rejections (`550`, `554`) on Yahoo's page: null MX (RFC
  7505), header too big (From, Subject, To), date out of range,
  undecodable header, forbidden characters in an address.
- `553` and `554` also cover an address that does not exist and an
  IP listed by Spamhaus: remove the address; check the listing.

- Yahoo rejects on DKIM only when the signing domain publishes a
  policy that all its mail must be signed and the signature is
  missing or bad. Bulk senders need SPF and DKIM and a DMARC
  policy; unsubscribes within 2 days; spam rate under 0.3 per cent
  counted on mail that reached the inbox [S37502][S37503].
- "Header too big" is the link to the
  [header line limits](header-line-limits.md): a long subject or
  recipient header can be a permanent rejection at Yahoo.

## Outlook.com

`550 5.7.515` means the sending domain is below the required
authentication; the code and its dates are in the
[authentication file](email-authentication.md) [S31207].

## Worked case: Gmail bounce after a platform change

Daleel moved its newsletter to a new platform on Monday. By Tuesday
a share of Gmail recipients gets `421 4.7.32`; the platform signs
with its own domain and the return path is the platform's.

1. Class: 4xx, temporary, so the cause is fixable now, before it
   becomes `550 5.7.32`.
2. Code: `4.7.32` is alignment, not missing DMARC (that would be
   `4.7.40`) and not DKIM failure (`4.7.30`).
3. Check: the From domain is `daleel.ae`; DKIM `d=` and the return
   path are the platform's, so neither aligns.
4. Fix: publish the platform's DKIM CNAMEs for `daleel.ae`, switch
   signing on, send a seed, read `dkim=pass` with `d=daleel.ae`.
5. Meanwhile pause sends to Gmail; do not loop retries.
