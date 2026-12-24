# Email authentication: DMARC, alignment, BIMI, provider rules

Verified: 2026-12-14. Read against the standards and provider pages
listed in [sources](../sources.md) (S31200 to S31211) on that date.

Staged durations, report formats and the report override rule are in
[rollout and reports](dmarc-rollout-and-reports.md).

Use with [deliverability](../playbooks/deliverability.md) (the job) and
[DMARC reports](dmarc-reports.md) (reading the data).

## Rules first

1. DMARC is now specified by RFC 9989 (May 2026), which obsoletes
   RFC 7489. RFC 9990 (aggregate reports) and RFC 9991 (failure
   reports) replace the report parts of RFC 7489 [S31200][S31201].
   Quote 9989, never 7489.
2. There is no `pct` tag. RFC 9989 removed it. Do not stage a rollout
   with `pct=25`. Stage with `p=none`, then `p=quarantine; t=y`, then
   `p=quarantine`, then `p=reject; t=y`, then `p=reject` [S31200].
3. `t=y` means "testing": a receiver should apply one level below the
   published policy (quarantine is applied as none; reject as
   quarantine). Default is `t=n`. It never changes reporting and has no
   effect on `p=none` [S31200]. Some old receivers still read `pct`:
   a legacy `pct` tag is not a control we rely on [judgment].
4. Relaxed alignment is the default and the right default. Use strict
   only where the rule below says so.
5. Gmail, Yahoo and Outlook.com all require SPF, DKIM and a DMARC
   record (at least `p=none`) from bulk senders, with the From domain
   aligned to SPF or DKIM [S31202][S31204][S31207].
6. BIMI needs enforcement: `p=quarantine` or `p=reject`, and `sp` not `none`.
   Gmail also needs a certificate, VMC or CMC (and `pct=100` on a quarantine
   policy only if its check asks) [S31210].

## Tags (RFC 9989) and defaults [S31200]

- `v=DMARC1` must come first. `p`: none, quarantine, reject. Missing or
  invalid `p` with a valid `rua` is read as `p=none`; with no valid
  `rua` the receiver applies no DMARC to the message.
- `sp`: policy for existing subdomains. `np`: policy for subdomains that
  do not exist in DNS. If `np` is absent, `sp` applies; if both are
  absent, `p` applies. `sp` is ignored on a record published at a
  subdomain.
- `adkim`, `aspf`: `r` (relaxed, default) or `s` (strict).
- `rua`: aggregate reports. Without it receivers must not send them.
  `ruf`: failure reports; without it none are sent; `fo` is ignored
  without `ruf` (default `fo=0`; `1` any mechanism fails; `d` DKIM
  failure; `s` SPF failure).
- `psd`: `y`, `n` or `u` (default). For public-suffix operators; a client
  with its own domain may add `psd=n` to the apex record so a stray
  record above it is not mistaken for the organisational domain.
- `t`: `y` or `n` (default `n`), see rule 3. `pct`, `rf` and `ri` are
  historic and no longer defined.
- A domain that publishes two DMARC records at one name has both
  discarded.

## Alignment: relaxed or strict

- Relaxed: authenticated domain and From domain share the same
  organisational domain (`foo.example.ae` aligns with `news.example.ae`).
  Strict: the two are identical [S31200].
- Only one of SPF or DKIM needs to align. Google asks for both to be set
  up but accepts one aligned [S31203].
- Strict is right when the client delegates subdomains to people or
  vendors it does not control (a franchise, a branch agency, a web
  vendor with its own subdomain): relaxed lets a delegated subdomain's
  authenticated mail align with the apex From domain, and strict closes
  that. It is also right for a domain that sends nothing and for a
  sending subdomain that has its own explicit DMARC record [S31200].
- Strict breaks a platform that signs with `mail.client.ae` while the
  From is `client.ae`. Check each sender's signing and return-path
  domain from the reports before switching.
- Publish an explicit DMARC record for every domain that sends, not
  only the apex: it removes dependence on discovery [S31200].

## Discovery and the DNS query limit [S31200]

A receiver first queries `_dmarc.<From domain>`. If none, it walks up
the tree to find the organisational domain's record, then the public
suffix domain's. Limits and order:

- The walk makes at most eight queries. A From domain with eight or
  more labels is cut to its right-most seven labels before the next
  query, so a very deep name never costs more than eight lookups.
- At each name, records that do not start with `v=DMARC1` are dropped;
  if more than one valid record remains all are discarded; a record
  with `psd=y` or `psd=n` stops the walk.
- Result: a record at the From domain wins, then the organisational
  domain, then the public suffix domain.
- The same walk decides alignment, replacing the public suffix list
  used by RFC 7489.

## Rejections and codes

DMARC itself: a `p=reject` receiver may answer `550 5.7.1` with the
word DMARC in the text, or accept and discard; a temporary DNS failure
should be a 4xx [S31200]. Mailbox providers' own codes:

| Provider | Code | Meaning |
|---|---|---|
| Gmail | 4.7.40, 5.7.40 | no DMARC record, or no policy in it |
| Gmail | 4.7.32, 5.7.32 | From not aligned with SPF or DKIM |
| Gmail | 4.7.26, 5.7.26 | unauthenticated, or DMARC policy fails |
| Gmail | 4.7.27, 5.7.27 | SPF did not pass |
| Gmail | 4.7.30, 5.7.30 | DKIM did not pass |
| Gmail | 4.7.24, 5.7.24 | suspicious entries in the SPF record |
| Gmail | 4.7.29, 5.7.29 | not sent over TLS |
| Gmail | 4.7.23, 5.7.25 | no PTR, or forward DNS does not match |
| Gmail | 4.7.28, 5.7.28 | unusual rate; pause 10 minutes |
| Outlook | 550 5.7.515 | domain below required authentication |
| Yahoo | 421, 451 | temporary: traffic, complaints, DNS error |
| Yahoo | 553, 554 | permanent: DMARC or DKIM fail, spam policy |

The full table with the 4xx and 5xx text, the spam-rate and one-click lines
and a worked case is in [rejection codes](rejection-codes.md)
[S37500][S37502]. Never retry a Yahoo 5xx; fix the cause, and remove the
address only when it does not exist [S31206]. A 4xx code from Gmail means
"rate limited until fixed": fix the cause, do not resend in a loop. Gmail has
no `4.7.31`; no DMARC is `4.7.40`.

## Mailbox-provider bulk-sender rules (read 2026-12-14)

- Gmail: bulk is 5,000 or more a day to personal Gmail from one primary
  domain; the status is permanent. All senders need SPF or DKIM, PTR,
  TLS, RFC 5322 format. Bulk adds SPF and DKIM and DMARC (`p=none`
  allowed), alignment, one-click unsubscribe with a visible link, spam
  rate under 0.10 per cent and never 0.30 or more. Unsubscribes within
  48 hours. A DKIM key of 1024 bits or more, 2048 recommended. Since
  November 2025 enforcement is rising: temporary and permanent
  rejections [S31202][S31203].
- Yahoo: no volume threshold is published; "bulk" is a significant
  volume at the domain level. SPF and DKIM, DMARC at least `p=none`
  that passes, `rua` recommended, relaxed alignment acceptable, working
  List-Unsubscribe (RFC 8058 POST recommended, mailto acceptable),
  visible link, unsubscribes within two days, complaint rate under
  0.3 per cent, DKIM 1024 bits or more [S31204][S31205].
- Outlook.com (Microsoft): domains over 5,000 a day need SPF and DKIM
  passing and DMARC at least `p=none` aligned with SPF or DKIM.
  From 5 May 2025 non-compliant mail goes to Junk; rejection with
  5.7.515 was announced, with the start date to be notified [S31207].
  Treat a sudden Outlook drop as an authentication fault first.
- Our client threshold is lower than all three: every client domain
  gets the full set at any volume (see the playbook).

## DNS order for authentication

1. SPF at the sending domain, one record, under 10 lookups.
2. DKIM at each platform's selector; wait for DNS to propagate, switch
   signing on, send a test, read `dkim=pass` with the client domain.
3. DMARC `p=none` with `rua` to a mailbox you read; wait two weeks of
   reports and fix each failing sender; publish records for each
   sending subdomain.
4. Move up the staging in rule 2, one step per clean report fortnight
   [judgment].
5. BIMI last, after enforcement. Never publish BIMI first.

## BIMI [S31208][S31209][S31210][S31211]

- Needs DMARC enforcement on the organisational domain and the From
  domain: `p=quarantine` (with no `pct` below 100) or `p=reject`; any
  `sp` must not be `none`. A message failing DMARC shows no logo.
- Record: TXT at `default._bimi.<domain>`: `v=BIMI1;l=<svg url>;a=<pem
  url>`. `l=` and `a=` empty means an explicit refusal, used to opt a
  subdomain out. `avp=personal` lets a personal avatar win. `lps=` picks
  a selector from the local part. Gmail needs `a=` pointing at the PEM
  file (VMC or CMC); a bare SVG is not shown in Gmail. TTL one hour; up
  to 48 hours before logos show.
- Image: SVG Tiny Portable/Secure: `baseProfile="tiny-ps"`,
  `version="1.2"`, a `<title>`, no scripts, animation, external links,
  or `x=` and `y=` on the root. Square, centred, solid background,
  32 KB or less. Gmail: at least 96 by 96 pixels, set in absolute
  pixels, not percentages.
- A VMC needs a trade-marked logo; the trade-mark route can take 6 to
  12 months. A CMC does not need a registered mark. Both come from a
  listed certificate authority; buying one spends the client's money, so
  it is the owner's decision. Trade mark filing is in the compliance
  pack.
- BIMI is a trust cue, not a placement fix. The BIMI standard is still
  an Internet-Draft (draft 15, October 2026); name it so.
