# Checklist: incident containment

**Advice only: not a service we sell.**

Use from the first minute of a mis-send or deliverability incident
([playbook](../playbooks/incident-misend-deliverability.md)). Tick with
a time; a gap is written as "not known".

## Contain

- [ ] Time found: ____ ; by whom: ____ ; how: ____
- [ ] Send or flow paused at ____ ; scheduled sends cancelled
- [ ] Other flows sharing the audience or template paused
- [ ] Performance lead and account manager told in writing at ____
- [ ] Class: S1 / S2 / S3 (reason written)

## Evidence (saved before any edit)

- [ ] Send record: id, key, audience definition, counts, template
      version, timestamps, approver
- [ ] Live audience count against the signed count
- [ ] Screenshots of the campaign page and delivery report
- [ ] Received sample with headers
- [ ] Platform and Postmaster Tools readings, with dates

## Scope

- [ ] Sent, delivered, bounced, complained, unsubscribed, clicked
- [ ] Recipients with no consent record: ____ ; opted out: ____
- [ ] Personal data exposed to others: yes / no
- [ ] Fault class named with evidence

## Personal data in the wrong message

- [ ] Sync or import jobs stopped on their schedule, not re-run
- [ ] Profile snapshot taken before any repair
- [ ] Recipient export joined on profile key: affected ____ of ____;
      unaffected group joined too: mismatches ____
- [ ] Items that are health or financial counted: ____
- [ ] Customer asking for advice referred to the named professional
- [ ] Owner told with the filled message in the playbook
- [ ] Holding statement is facts only; no "no personal data"
- [ ] Counsel reached for notification duties; no contact before

## Tell and decide

- [ ] Client contact told within the hour (S1 or S2), no blame, no
      admission, no legal view
- [ ] Client told in writing if law or a regulator may apply; sends held
- [ ] Nobody outside the client's decision contacted
- [ ] Correction decision recorded: sent / not sent, who decided
- [ ] Next update time given

## Fix

- [ ] Blameless review written within five working days
- [ ] Control added, owner and date
- [ ] Near-miss log updated
- [ ] Sends restarted only by the client's release (LEDGER 4a)
