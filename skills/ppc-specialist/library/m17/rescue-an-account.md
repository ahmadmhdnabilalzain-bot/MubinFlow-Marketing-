# Playbook: rescue an inherited failing account

Trigger: a client hands over a live Google or Meta account that is
losing money now (cost per result well over the ceiling, results
falling, or spend running with nothing counted). This is the first
72 hours and the first 30 days. A calm audit of a healthy account is
the [audit playbook](../../playbooks/audit.md); this file is for an
account where every day of waiting costs AED.

Map: steps from "Steps"; the stop rules from "Decision rules"; the
gate from "Quality gate"; the hand-in from "Hand-in".

## Inputs

Read access first, then exports. Access levels and invitations are in
Google's own page: the invite goes from Access and security in the
Admin menu, and Admin level is needed for invoicing or a credit line
[S11600]. If the account has one administrator, add a second before
anything else, or tag access can be lost with that one person
[S11600]. Meta: a named business owner and a second admin [judgment]. Also
needed: the client's break-even cost per result (from the
[plan template](../../templates/paid-media-plan.md)), 90 days of
campaign exports, the change history, billing summary, CRM lead
counts for the same weeks. Run the check script on the money map:
`node scripts/triage-account.mjs account.json`.

## Steps

1. Hour 0 to 4: secure. Confirm who owns the account and the payment
   method; add a second admin; take a dated export of every campaign
   setting before touching anything. Done when you could restore
   the old state from the files.
2. Hour 0 to 4: switch off what spends without asking. Open the
   auto-apply list and switch off every opted-in item; budget raising
   is not in that list, but bid, keyword and expansion items are
   [S11601]. Check the change history for who changed what in the
   last 30 days. Done when no automatic change can occur unseen.
3. Hour 4 to 24: money map. Spend by campaign for 90 days, results,
   cost per result; the script lists the campaigns that make 80% of
   spend and those that spent over three times the target cost with
   no counted result [judgment]. Done when you can say where the
   AED went.
4. Hour 24 to 48: tracking truth. Compare platform conversions with
   the CRM for 4 weeks; a gap over 20% means tracking is the first
   defect ([signal sprint](../l2/signal-quality-sprint.md)). Done when you
   know whether results can be believed.
5. Hour 48 to 72: stop-loss, by the rules below, at the client's
   release level. Pause, never delete: history feeds bidding.
6. Day 4 to 14: fix tracking, then settings (networks, location
   option, language, schedule), then negatives from the search terms.
7. Day 15 to 30: rebuild only what the rules say; one change per
   campaign per week; judge after one learning cycle.
8. Day 30: write the hand-in; choose repair, rebuild or resign.

## Decision rules

- Tracking not sound: no pause on performance grounds. Pausing on
  false zeros removes the campaigns that produce the leads that
  never reached the count [judgment].
- Tracking sound and a campaign has spent three times the target cost
  with zero results over at least 30 days: pause it [judgment].
- More than half the spend on irrelevant terms, or tracking wrong:
  rebuild structure after tracking, as the audit says.
- Do not cut total spend by more than 30% in the first week unless
  the cause is proved waste; a sudden cut resets learning and may
  hide whether the rest works [judgment].
- Do not raise budget in the first 14 days.
- Account suspended or policy history bad: stop here and use the
  [disapproval playbook](../../playbooks/disapproval.md).

## Quality gate

- Ownership, second admin and a dated settings export exist.
- Auto-apply is off or each item is kept on purpose, in writing.
- The money map and the CRM comparison are in the hand-in.
- Every pause names the rule it used; nothing deleted.
- The client's adviser confirms any billing or consent change.

## Hand-in

One page: state at day 0, what was stopped and saved (AED a week),
tracking verdict, rebuild list, the 30-day cost per result against
the ceiling, and the decision: repair, rebuild or resign.

## Choosing

- Rescue (this file): fits a live account over its cost ceiling
  with spend running; does not fit a healthy account; the audit is
  the near alternative, slower and without stop rules.
- Rebuild from zero in a new account: fits a suspended or deeply
  polluted account; does not fit one with sound tracking, because
  new accounts lose history and may trip policy checks.
- Resign the account: fits a client who refuses tracking fixes or
  stop-loss; ask what proof of waste the client would accept first.

Failure modes: pausing on untrusted zeros; deleting campaigns; a
second admin never added; a budget raise in week 1; blaming the
previous agency in a pushed file.
