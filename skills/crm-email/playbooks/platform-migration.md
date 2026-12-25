# Playbook: move to a new sending platform

**Advice only: not a service we sell.**

Verified: 2026-12-13

Trigger: the client changes email, SMS or WhatsApp platform (for
example from one email tool to another), or merges two tools.
Inputs: `lifecycle-map`, list and consent exports, current sending
domain and DNS records, flow inventory, the date the old contract ends.
Output: a migration plan and a cut-over log, prepared for the client's
release (DNS and go-live are release items).

## Steps

1. Inventory the old tool. List every list or audience, segment, flow,
   template, form, integration and report, with owner and last sent
   date. Done when each item has a decision: move, rebuild, retire.
2. Export the people with the proof. For each contact: address or
   number, consent status per channel, consent date and source,
   language, last engagement, and every suppression: unsubscribes,
   complaints, hard bounces, "wrong number" and manual blocks. Done when
   the export counts match the old tool's counts to the row.
3. Authenticate the domain first, before any send from the new tool.
   Order: choose the sending subdomain; publish the new tool's DKIM
   records and a SPF record that includes both tools during the
   overlap; check DMARC alignment and set the DMARC policy so
   legitimate mail from both passes ([deliverability](deliverability.md),
   [DMARC reports](../frameworks/dmarc-reports.md)). Done when the
   headers of a test message show SPF, DKIM and DMARC passing. The
   client's DNS owner makes the change.
4. Load suppressions before the list. Import the suppression file
   first, then the people; a person on both goes in as suppressed.
   Done when a test of five known suppressed addresses shows them
   blocked.
5. Load consent as it was, not as you wish it were. Use the
   platform's consent columns with the original dates; load unknown
   status as "never subscribed" or keep them out; do not backdate
   ([platform notes](../frameworks/platform-klaviyo-mailchimp.md)).
   Done when a sample of 20 contacts matches their proof.
6. Rebuild flows in draft, with the same exit and re-entry rules and
   the central queue rules
   ([queue](../frameworks/message-queue-and-stale-rules.md)).
   Done when each flow's test contact passes through once.
7. Warm up if the sending address is new: a new IP or a new
   sending domain starts at a low daily volume and grows
   ([volume ramp](../frameworks/volume-ramp.md)). Done when the
   ramp table is written.
8. Run both tools in parallel for one to two weeks: the old tool keeps
   sending the live flows; the new one sends tests. Never let two
   tools send the same flow.
9. Cut over one flow at a time, newest first, with the old flow paused
   the same hour; log the time. Done when each flow has one live sender.
10. Sync suppressions again on cut-over day and for 30 days after: copy
    the old tool's new unsubscribes and complaints, since the old tool
    still gets replies and links [judgment].
11. Keep the old export read-only for a year; close the old account
    only after the 30 days pass.
12. Report: counts moved, suppressed, held out; open issues.

## Decision points

- Authentication or suppressions not ready: do not send; slip the date.
- Consent proof missing for a segment: hold it out and mail none
  of it; the client asks for consent at the form, till or page.
- The new tool cannot import a suppression type: keep it in a CRM
  field and exclude it in every audience.
- The old and new tool both use the same sending domain: a
  mismatch in SPF can fail mail; check before the overlap.

## Failure modes

- Importing the list before the suppressions.
- Treating every contact as consented to restart sends.
- Flows built twice and live in both tools.
- DNS changed on a Friday with no one to read the results.
- Losing history: engagement dates drive sunset rules; import them.

## Effort

Small list: two days. Several flows and WhatsApp: two to four weeks.

## Choosing

- Same domain, new platform: keep authentication, new IP ramp from step 2
  of the volume ramp, suppressions first.
- New domain as well: full ramp; keep the old domain sending until the
  new one is green.
- Contract ends in under 30 days: freeze flows, move suppressions and
  consents, rebuild only revenue flows; the rest after.
- Merging two tools: one consent record per person wins by the merge
  rule; resolve conflicts before the move.
