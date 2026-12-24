# Playbook: write the weekly update

## Trigger

The standing weekly slot (same day and time) or a client who asks for a
catch-up. There is no meeting: the update goes to the client's inbox. Output is
a `client-update`; the format is in
[client-update](../templates/client-update.md).

It is not a performance report: figures go to the client only in the content
package's one report a period (48 hours after it ends) or the ads monthly
report and dashboard (4wz).

## Inputs

Artifact ids consumed: `status-report` (Overall; Red and amber items),
`performance-report`, `social-report`, `engagement-log`, `budget-allocation`,
`client-update` (last week's; Open items).

Last `client-update` and its actions; the Project Manager's `status-report`; the
Marketing Analyst's weekly numbers; open approvals and their age; budget and
invoice status; the `account-plan`.

## Steps

1. **Prepare 24 hours ahead.** Read the status report, the numbers and the open
   actions. Done when you hold one headline, no more than three decisions to ask
   for, and one risk.
2. **Pre-wire anything sensitive.** If a result is poor or a date is at risk,
   write to the client contact alone, never first in a group (no calls, 4wd).
   Done when the contact has had it privately.
3. **Keep the update to one page.** Done when nothing on it lacks a meaning.
4. **Open with the decisions needed**, then the headline, then progress, then
   risks, then next week. Done when every decision has a date.
5. Park anything off-topic in a visible list.
6. **List** each decision, action, owner and date. Done when the client can
   confirm or correct each one in writing.
7. **Prepare the `client-update` for release within one working day** (same day
   if decisions affect work today). Done when it is queued for release and the
   actions are in the project tool.
8. **Update the account record.** Mood, new stakeholders, anything said about
   budget, competitors or leaving. Done when the CRM note exists.

## Decision points

- Nothing to report: send a two-line update.
- The client brings new people: ask for names and roles before starting; update
  the stakeholder map after.
- The client stops reading or answering: after two unread updates in a row,
  note the churn signal.
- Disagreement on results: do not argue numbers live; take the issue away, send
  a written reconciliation within two working days.
- Ramadan or a long weekend: send at the client's best time of day.
- Decision makers silent: do not take decisions; ask them in writing within
  five working days.

## Quality gate

The client could repeat from memory what was decided and who does what. The
update leads with the headline and contains no number without its meaning.

## Output

`client-update` (template linked above), actions logged, CRM note.

## Failure modes

- Status theatre: reading a list of what was done. Detect: the client asks "so
  what?". Fix: lead with the headline and decision.
- Surprises. Detect: the client's reply is shocked at a number. Fix: step 2,
  every time.
- Actions with no owner. Detect: the same action reappears two weeks running.
  Fix: no owner, no action.
- Update sent late. Detect: older than one working day.
- Allowing the update to become a request channel. Detect: new asks outnumber
  decisions. Fix: log asks and run [Request to brief](request-to-brief.md).

## Effort

Preparation 30 minutes, update 20.

## Choosing

- Steady week: a short update.
- Decision pending: lead with the ask and date.
- Bad week: use [bad news](../frameworks/bad-news-recovery.md) first,
  the update second.
- Client asks for a call: we hold none (4wd); answer in writing.
