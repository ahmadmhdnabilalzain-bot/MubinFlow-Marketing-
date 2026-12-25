# Framework: authentication records and DMARC reports

Use to check SPF, DKIM and DMARC for a sending domain, and to read the
aggregate reports that come back to the `rua` address. The connect-email
package reads the DNS answers you give it (`checkSpf`, `checkDkim`,
`checkDmarc`, each `ok`, `warn`, `fail` or `missing`) and parses the
report files (`parseReport`, `summarise`); this file
says what the answer means and what to do.

## Reading the three records

- SPF: one record only, ends in `~all` or `-all`, and stays under ten
  DNS look-ups. Two records or eleven look-ups is a permanent error
  that some providers read as a fail. Fix by merging, not by adding.
- DKIM: a record at the selector the platform signs with, 2048 bits
  where the platform allows [S1]. Check the selector in a real
  message header, not the platform's tick.
- DMARC: `v=DMARC1; p=...; rua=mailto:...`. At least `p=none` meets
  the bulk rules [S1][S3]. The From domain must align with SPF or
  DKIM, or the record does nothing for you.

## Reading an aggregate report

A report is one provider's count of mail seen as your domain over a
day. Per source address: the number of messages, whether SPF and DKIM
passed and aligned, and what the provider did. Read it in this order.

1. Which sources send as the domain? List each address and its owner.
   Known platform: fine. Your own server nobody listed: add it or fix
   it. Unknown: leave it, and see step 3.
2. Which known sources fail alignment? These are the real work. A
   failing platform is mail that will go to junk or be rejected when
   the policy tightens.
3. Unknown sources passing nothing are likely spoofing. Do not chase
   an address; the fix is the policy.
4. Only when every known source passes for two weeks of reports,
   move the policy: none, quarantine with `t=y`, quarantine, reject
   with `t=y`, then reject (RFC 9989 has no `pct`;
   [authentication](email-authentication.md)) [judgment].

## Subdomain policy: the `sp=` tag

`sp=` sets the policy for subdomains. If it is absent, subdomains
follow `p=` [S37]. Decide it on purpose and write the choice in the
note. A parked or unused subdomain sends no mail, so set `sp=reject`
for it early, even while the main domain is at `none` or `quarantine`
[judgment]. List every sending subdomain first (`mail.`, `news.`) and
check each passes before `sp` tightens.

## Look-alike domains

DMARC protects only the exact domain it is published on. A
similar-looking domain (a swapped letter, an added word) is not
covered, so `p=reject` does not stop it [judgment]. Say so in the
plan. Other controls, none of them a guarantee [judgment]:

- monitor new registrations of near-matches to the brand;
- file a takedown request with the registrar or host for one that
  sends mail as the brand;
- send a brand-protection note to the performance lead (your manager): which
  domains the client should consider registering defensively.

## Forwarding and mailing lists

Forwarding breaks SPF, because the forwarder is not in the sender's
record. Mailing lists often alter the subject or body and break DKIM
[S37]. A legitimate flow can therefore fail DMARC, and a `reject`
policy can drop it. This is why the policy is staged: quarantine (first
with `t=y`) before reject, reading the reports between steps
[judgment]. Tell the client that a few forwarded or list messages
will fail even when everything is set up right.

## What not to claim

- A report is a sample from providers that send them. No report from
  a provider does not mean no mail from it.
- Passing authentication does not mean inbox. It means you are
  eligible. Placement is reputation, covered in the ramp and stop
  rules.
- Never say a record is compliant or certified. Say what the record
  says and what a provider publishes.

## Method note

The report parser follows the method of parsedmarc (Apache-2.0), in
our own code [S116].

## Settings read today

Google (read 2026-12-14): bulk senders must publish DMARC, and the
authenticating domain must be the domain in the From header [S15101].
A report address in another domain needs a permission record at that
domain. Tags worth knowing: `p`, `sp`, `np`, `t` (testing: `y` asks the
receiver to apply one level below the policy; there is no `pct` in
RFC 9989 [S31200]), `adkim` and `aspf` (relaxed `r` by default, strict
`s`), `rua` (aggregate), `ruf` (failure copies, rarely sent) and `fo`.
Full list and discovery rules:
[email authentication](email-authentication.md).
Relaxed alignment lets `mail.example.ae` align with `example.ae`; strict
does not, so keep relaxed unless a reason is written.

## Choosing

- New domain, no history: publish `p=none` with `rua` on day one; read
  two weeks; then quarantine.
- Established domain, many senders (CRM, helpdesk, invoicing tool):
  inventory from reports first; moving to reject early drops real mail.
- Client has only one platform sending: reach `p=reject` quickly.
- Client uses a mailing list or forwarders heavily: stop at
  quarantine; reject costs real mail.
- Reports unreadable XML: use a report reader the client already pays
  for, or the parser in this pack; do not paste raw reports into chat.
- Subdomain for marketing: its own DKIM and, if needed, its own
  `sp` choice.

## Traps

- Leaving `p=none` for years: it meets the rule but protects nothing.
- Two DMARC records: both are ignored.
- Report address in another domain with no permission record.
- Moving to reject before the CRM's own mail is aligned.
- DKIM signed by the platform's domain, not the client's: it passes
  but does not align; set up the custom signing domain.
