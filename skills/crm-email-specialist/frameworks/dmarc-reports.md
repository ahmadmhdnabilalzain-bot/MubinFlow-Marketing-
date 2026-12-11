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
   move the policy: none, then quarantine at 10, 50, 100 per cent,
   then reject [judgment].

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
