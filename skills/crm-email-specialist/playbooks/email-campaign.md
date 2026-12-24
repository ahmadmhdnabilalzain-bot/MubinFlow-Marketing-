# Playbook: plan, build, check and send an email campaign

**Advice only: not a service we sell.**

**Not offered for now (LEDGER 4hq).** Email marketing is not sold, like
WhatsApp (4ho). Kept for reference only; do not quote it until the owner
says otherwise.

Verified: 2026-12-06

Trigger: a one-off send: launch, sale, event, newsletter, seasonal
message. Output is the `email-campaign` build sheet; the same sheet
covers WhatsApp and SMS sends with the channel playbooks.

Inputs: `optimisation-plan` (weekly decisions), `marketing-strategy` goal,
`copy-deliverable`, `design-deliverable`, `measurement-plan`, consent data,
calendar, `budget-allocation` (owned-channel spend and pacing).

## Steps

1. Set one objective and one metric: revenue, bookings or qualified
   replies. Done when the sheet states the number and the read date.
2. Choose the audience from the segment model; list exclusions and
   counts (suppressed, recent buyers, in flow, open complaint). Done
   when the final count and each exclusion count are written.
3. Check the calendar: no clash with another send in the 48 hours
   before; check public holidays, Ramadan hours and payday timing in
   [UAE](../uae.md). Done when the date is placed on the client's
   send calendar.
4. Brief the inputs. If copy or design is missing, request by artifact
   id from the owner of `copy-deliverable` or `design-deliverable`;
   do not write brand copy yourself. Done when versions are recorded.
5. Build in the platform from a tested template. Apply
   [design rules](../frameworks/email-design.md) and
   [subject rules](../frameworks/subject-lines.md). An image sent
   inside the message: run the numbered check in
   [inline images](../frameworks/inline-images-cid.md). Add UTM values per
   the [taxonomy](../frameworks/lead-source-taxonomy.md).
6. Test: seed list on Gmail, Outlook, Apple Mail, Android, iPhone; both
   languages; dark mode; one-click header. Done when screenshots are
   attached.
7. Decide the test: an A/B test only if each arm has enough contacts
   for a large effect; see [testing](../frameworks/testing-small-lists.md).
8. Name the releaser. The client releases (release level, LEDGER 4a) every
   one-off send at every level; a new segment for a send, and any send above
   2,000 recipients or to more than 25 per cent of the list, are never covered
   by a standing release [judgment]. Done when the name is on the sheet.
9. Send in waves for lists over 20,000: 10 per cent first, wait 2
   hours, check bounces and complaints, then the rest. [judgment] Stop
   if complaints exceed 0.1 per cent or hard bounces 2 per cent.
10. Monitor the first hour: delivery errors, complaints, link clicks,
    unsubscribe spikes. Done when the log shows a named person watched.
11. Read results at the planned date; see
    [reporting](reporting-optimisation.md).

## Decision points

- Deadline versus checklist: a failed check delays the send. A late
  email costs a few hours; a wrong price or wrong list costs trust.
- Send time: test on the client's own history; defaults are weak
  evidence. Avoid Friday prayer window mid-day for consumer sends.
  [judgment]
- Segment first-send under 2,000: send 20 per cent to a split test, the
  rest at the winner time, only if the lift matters.
- Over-mailing: if the contact received 2 sends this week, exclude.

## Quality gate

[Pre-send checklist](../checklists/pre-send.md) passes with evidence;
sign-off from the performance lead before scheduling.

## Output

`email-campaign` ([template](../templates/email-campaign.md)).

## Failure modes

- Sending to the wrong segment because a saved filter changed: freeze
  the audience count and compare at release.
- Images blocked, no text offer.
- Reply-to unmonitored: replies are the best intent signal; route them.

## Effort

Half a day to two days per campaign.

## Choosing

- Fixed-date sale to a list over 20,000: waves (10 per cent, read,
  rest). Not one blast: a wrong segment or price is then total.
- Small list under 2,000: one send, no test; read across several
  sends. Not an A/B test: the arms are noise.
- Product launch, new domain or platform: use the
  [launch send](launch-send.md). Not this playbook alone.
- Same message on email and WhatsApp: build email first, WhatsApp as
  a short template to the opted-in; not a copy of the email body.
- Clinic or regulated offer: claims approved by the client's permit
  holder before build; the release is the client's.
- Newsletter on a schedule: use a locked template and the short
  checklist; the full build is for one-offs.
