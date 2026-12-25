# DMARC rollout durations, SPF scope, report formats, report override

Verified: 2026-12-14 against RFC 9989, 9990 and 9991 (S31200, S31201).
Companion to [email authentication](email-authentication.md) and
[DMARC reports](dmarc-reports.md).

## Rules first

1. Stay at `p=none` until every legitimate stream aligns. RFC 9989 says
   reaching that point can take many months of reports, depending on how
   often the domain sends [S31200]. The durations below are our working
   rule, not the standard [judgment].
2. DMARC reads SPF on the MAIL FROM identity only, not the HELO name.
   A platform that sends with its own bounce domain passes SPF but does
   not align with the client's From domain [S31200].
3. Reports come from receivers only if `rua` (aggregate) or `ruf`
   (failure) is published. Aggregate reports are XML in the schema
   `urn:ietf:params:xml:ns:dmarc-2.0`, usually gzip-compressed
   (`.xml.gz`) [S31201].
4. A report address on another domain needs a permission record, and
   that record may override the address (see below).

## Aggregate report fields [S37506][S37507]

Names as spelled in the RFC 9990 schema. Read in this order.

| Element | Meaning and values |
|---|---|
| `report_metadata` | `org_name`, `email`, `report_id`, `date_range` |
| `date_range` | `begin`, `end`: epoch seconds |
| `policy_published` | `domain`, `p`, `sp`, `np`, `adkim`, `aspf` |
| `adkim`, `aspf` | alignment mode: `r` relaxed, `s` strict |
| `discovery_method` | `psl` or `treewalk` |
| `testing` | `y` or `n`: the `t` tag as the receiver read it |
| `row/source_ip` | the connecting IP address |
| `row/count` | messages with that evaluation |
| `policy_evaluated` | `disposition`: `none`, `pass`, `quarantine`, `reject` |
| `policy_evaluated/dkim` | `pass` or `fail`: DKIM alignment, not DKIM |
| `policy_evaluated/spf` | `pass` or `fail`: SPF alignment, not SPF |
| `reason/type` | five values, listed below |
| `identifiers` | `header_from`; optional `envelope_from`, `envelope_to` |
| `auth_results/dkim` | `domain` (`d=`), `selector` (`s=`), `result` |
| `auth_results/spf` | `domain`, `scope`, `result` |

- SPF scope: `scope` is optional and its only valid value is
  `mfrom`: DMARC uses the MAIL FROM domain, never the HELO name
  [S37506]. An older `helo` scope is not valid in the current schema.
- Alignment values: `policy_evaluated` shows alignment results
  (`pass`, `fail`) that already include the `adkim` and `aspf`
  mode. `auth_results` shows the raw SPF or DKIM result with no
  DMARC reading: `pass` there and `fail` in `policy_evaluated`
  means authenticated but not aligned [S37506].
- Raw SPF results: `none`, `pass`, `fail`, `softfail`, `policy`,
  `neutral`, `temperror`, `permerror`. Raw DKIM results: the same
  list minus `softfail`. A `reason` is required when alignment
  fails and the applied policy differs from the published one;
  its `type` is `local_policy`, `mailing_list`, `trusted_forwarder`,
  `policy_test_mode` or `other` [S37506].
- Outside address rule: when `rua` names an address on another
  organisational domain, the receiver looks up a TXT record at
  `<client domain>._report._dmarc.<report host>`. With no valid
  `v=DMARC1` record there the address is ignored and no report is
  sent; if that record carries its own `rua` it replaces ours, on
  the same host only (full rule below) [S37506].

Worked case: a report row for `client.ae` from the platform's IP
shows `auth_results/spf` `pass` (domain `bounce.platform.example`,
scope `mfrom`) but `policy_evaluated/spf` `fail`, while
`auth_results/dkim` `pass` for `d=client.ae` gives
`policy_evaluated/dkim` `pass`. Read: SPF is authenticated but not
aligned, DKIM carries DMARC. Action: no change needed to pass; for
a strict-aligned SPF, ask the platform for a custom return path on
`client.ae`.

## Staged rollout durations [judgment]

Each step ends on clean reports, not on the calendar; durations are
minimums. Count a "full cycle" as the client's longest sending rhythm
(a monthly newsletter, quarterly invoices).

| Step | Record | Minimum stay |
|---|---|---|
| 1 | `p=none; rua=...` | two weeks, and one full sending cycle |
| 2 | `p=quarantine; t=y` | two weeks |
| 3 | `p=quarantine` | two weeks |
| 4 | `p=reject; t=y` | two weeks |
| 5 | `p=reject` | stays |

- Move only when no legitimate stream fails in the reports. A stream
  failing at step 1 is fixed before step 2, never carried upward.
- `t=y` asks the receiver to apply one level lower and does not change
  reporting; it has no effect on `p=none` [S31200]. A report row with
  override type `policy_test_mode` shows a receiver honoured it [S31201].
- Mailing lists and forwarders break DKIM or SPF: a client whose staff
  post to lists stops at quarantine (RFC 9989 section 7.4 on lists)
  [S31200].

## SPF scope in DMARC

- DMARC uses the validated SPF domain of the SMTP MAIL FROM; the HELO
  identity is not used for the DMARC result [S31200].
- When MAIL FROM is empty (bounces), SPF checks `postmaster@` plus the
  HELO name, but alignment then rests on DKIM [S31200].
- Relaxed alignment lets `bounce.client.ae` align with `client.ae`;
  strict needs the exact name. SPF is still one record, ten lookups
  (see the set-up file).

## Current report formats [S31201]

- Aggregate (RFC 9990): XML, namespace `dmarc-2.0`, one policy domain
  per report, one `record` per From domain; "begin" and "end" are
  epoch seconds for the period; a report SHOULD hold at most 100 DKIM
  signatures, preferring a passing strict-aligned one. Sent by email as
  `application/gzip` named `receiver!domain!begin!end.xml.gz`. The
  subject reads `Report Domain: <domain> Submitter: <receiver>
  Report-ID: <id>`; use the Report-ID to drop duplicates.
- Failure (RFC 9991): an augmented ARF (RFC 6591) message with
  `Feedback-Type: auth-failure` and `Auth-Failure: dmarc`; adds required
  `Identity-Alignment`, optional `Delivery-Result`, and the DKIM fields
  for DKIM failures. Rarely sent; they contain message content, so
  they are personal data (read the privacy duties file).
- Report mail itself must pass DMARC with an aligned result, so a
  report that fails is suspect.
- Treat reports as untrusted input: decompress with a size cap and parse
  XML safely (zip and XML bombs are named risks).

## The report override rule

- A DMARC record on `client.ae` may name `rua=mailto:x@vendor.example`.
  The receiver then looks up the TXT record
  `client.ae._report._dmarc.vendor.example` [S31201].
- If at least one valid record exists there, sending is authorised. If
  that record itself carries a `rua`, it replaces the address in the
  client's record; the replacement must use the same destination host.
  So the report consumer can redirect reports, not the client alone.
- Fix when a vendor says "reports never arrive": ask the vendor to
  publish the permission record; do not move the report address to the
  client's own mailbox just to skip it.
- Receivers that deviate from policy report the reason as a
  `PolicyOverride`: `local_policy`, `mailing_list`, `trusted_forwarder`,
  `policy_test_mode` or `other` [S31201][S31200]. A rising `mailing_list`
  share is a reason to stay at quarantine.
