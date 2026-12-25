# Questions: crm-email-specialist, unit B3 (codes, headers, reports, BIMI)

Answer from the pack alone. Technical questions only. Levels: basic,
expert, selection (given a brief, which approach, why not the others).

### B3-Q1 (basic)
Gmail bounces a bulk send with `550 5.7.40`. A colleague says it is
`4.7.31`. Who is right and what is the fix?

Expected: `5.7.40` (temporary twin `4.7.40`): the sending domain has
  no DMARC record or no policy in it. Gmail has no `4.7.31`. Publish
  `v=DMARC1; p=none; rua=...` at least, then read the reports.

File: frameworks/rejection-codes.md

### B3-Q2 (expert)
`421 4.7.32` for one platform only. Which cause, and which code means
the same cause as a permanent rejection?

Expected: From domain aligned with neither authenticated SPF nor DKIM
  domain (organisational). Permanent form `550 5.7.32`. Fix alignment
  (DKIM with `d=` the client domain), do not retry in a loop.

File: frameworks/rejection-codes.md

### B3-Q3 (basic)
Which Gmail code is "SPF record has suspicious entries", and which
code is a sending-rate quota? What do you do on the quota code?

Expected: `4.7.24` / `5.7.24` suspicious SPF; `4.7.28` / `5.7.28`
  rate. On `4.7.28` stop at least 10 minutes, find which of DKIM, SPF
  or IP is over (assume all), resume on one connection, add one at a
  time.

File: frameworks/rejection-codes.md

### B3-Q4 (expert)
A client has no one-click unsubscribe and a spam rate of 0.12 per
cent in Postmaster Tools. What SMTP code do you expect, and which
line is breached?

Expected: No SMTP code exists for either. Gmail wants spam rate under
  0.10 per cent and never 0.30; 0.12 breaches the first line.
  Missing one-click shows as spam placement, not a bounce. Yahoo's
  line is under 0.3 per cent on inbox mail.

File: frameworks/rejection-codes.md

### B3-Q5 (basic)
A subject written as 70 characters gets `Re: ` added. What is the
length of the subject header line, and what do you do?

Expected: `Subject: ` is 9, `Re: ` is 4: 83 characters, above the 78
  recommended (998 is the hard limit). Fold at white space (CRLF then
  a space), or write it shorter so it still fits with the prefix.

File: frameworks/header-line-limits.md

### B3-Q6 (expert)
An Arabic subject encodes as an encoded-word of 80 characters. Is it
valid, and how do you correct it?

Expected: No: an encoded-word may not exceed 75 characters. Split
  into several encoded-words, each whole letters (never half of a
  two-byte letter), separated by CRLF and a space.

File: frameworks/header-line-limits.md

### B3-Q7 (basic)
In an aggregate report, `auth_results/spf` is `pass` and
`policy_evaluated/spf` is `fail`. What does it mean? What is the
only valid `scope`?

Expected: SPF passed for the MAIL FROM domain but did not align with
  the From domain. Only valid scope: `mfrom`; `helo` is not valid
  in RFC 9990.

File: frameworks/dmarc-rollout-and-reports.md

### B3-Q8 (expert)
`rua=mailto:dmarc@vendor.example` sits in `client.ae`'s record and
no reports arrive. Which record must exist and who publishes it?

Expected: A TXT `client.ae._report._dmarc.vendor.example` starting
  `v=DMARC1`, published by the vendor (report consumer). Without it
  the receiver ignores the address. If it holds a `rua` it replaces
  ours, same host only.

File: frameworks/dmarc-rollout-and-reports.md

### B3-Q9 (selection)
A client's DMARC is `p=quarantine; t=y` and they ask for BIMI next
week, in the middle of their sale freeze. Options: publish now,
publish after the freeze, or wait until `t=y` is gone. Choose.

Expected: Not now: `t=y` acts as `none`, BIMI needs quarantine or
  reject; no source says a logo shows under `t=y`. Move DMARC to
  `p=quarantine` without `t=y` first, add the BIMI record after the
  freeze ends, accounting for the TTL. Say the logo date moves.

File: frameworks/bimi-records.md

### B3-Q10 (basic)
Name the BIMI record location, the required tags and the declination
record.

Expected: TXT at `default._bimi.<domain>`; `v=BIMI1` first and `l=`
  (HTTPS SVG) required; `a=` optional but needed for Gmail (VMC or
  CMC PEM). Decline: `v=BIMI1; l=; a=;`.

File: frameworks/bimi-records.md
