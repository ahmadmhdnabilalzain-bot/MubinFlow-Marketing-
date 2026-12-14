# Playbook: write the weekly update

## Trigger

The standing weekly slot (same day and time) or a client who asks for a
catch-up. There is no meeting: the update goes to the client's inbox. Output is
a `client-update`; the format is in
[client-update](../templates/client-update.md).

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
   tell the client contact by message or a short call before the meeting, never
   first in a group. Done when the contact has heard it from you privately.
3. **Send the agenda 24 hours ahead** (plus the pre-read, no more than one
   page). Done when the client has it and has had a chance to add to it.
4. **Open with the decisions needed**, then the headline, then progress, then
   risks, then next week. Done when the client has made or deferred every
   decision with a date.
5. **Keep the meeting to time.** Park anything off-agenda in a visible list.
   Done when you end on time with a recap of actions.
6. **Recap aloud** in one pass: each decision, each action, owner, date. Done
   when the client confirms or corrects each one.
7. **Prepare the `client-update` for release within one working day** (same day
   if decisions affect work today). Done when it is queued for release and the
   actions are in the project tool.
8. **Update the account record.** Mood, new stakeholders, anything said about
   budget, competitors or leaving. Done when the CRM note exists.

## Decision points

- Nothing to report: send a two-line update, cancel the call by agreement, never
  hold a meeting without a decision or a risk.
- The client brings new people: ask for names and roles before starting; update
  the stakeholder map after.
- The client keeps cancelling: after two cancellations in a row, move to a
  written update plus a monthly call, and note the churn signal.
- Disagreement on results: do not argue numbers live; take the issue away, send
  a written reconciliation within two working days.
- Ramadan or a long weekend: shorten to 20 minutes, move to the client's best
  time of day, pre-send the agenda.
- Decision makers absent: do not take decisions; schedule a decision call with
  them within five working days.

## Quality gate

The client could repeat from memory what was decided and who does what. The
update leads with the headline and contains no number without its meaning.

## Output

`client-update` (template linked above), actions logged, CRM note.

## Failure modes

- Status theatre: reading a list of what was done. Detect: the client asks "so
  what?". Fix: lead with the headline and decision.
- Surprises in the room. Detect: the client's face changes at a number. Fix:
  step 2, every time.
- Actions with no owner. Detect: the same action reappears two weeks running.
  Fix: no owner, no action.
- Meeting minutes sent late. Detect: older than one working day.
- Allowing the meeting to become a request channel. Detect: new asks outnumber
  decisions. Fix: log asks and run [Request to brief](request-to-brief.md).

## Effort

Preparation 30 minutes, meeting 30, update 20.

## Choosing

- Steady week: the update, no meeting.
- Decision pending: lead with the ask and date.
- Bad week: use [bad news](../frameworks/bad-news-recovery.md) first,
  the update second.
- Client prefers a call: offer fifteen minutes and a written recap.
