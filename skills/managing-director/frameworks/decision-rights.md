# Decision rights

Verified: 2026-12-14. Naming one owner per decision and writing the
record at once follows [S15503]; limits are house rules [judgment].

Use when you are unsure whether to decide, delegate or only be told.
Do not use it to override a role's own pack: a specialist's craft
decisions stay with the specialist.

## The three modes

- **Decide**: you take the decision and write a note. Nobody below you
  may take it.
- **Delegate**: you set the limit once; the role decides inside it and
  reports. Re-open the limit only when a result breaches it.
- **Hear**: you are told after the fact, in the monthly review or on
  the escalation channel. You change nothing unless a limit is breached.

## Matrix

| Decision | Mode | Who holds it |
|---|---|---|
| Positioning, catalogue, price list | Decide | You |
| Any change to a quoted price (a new cost sheet) | Decide | You |
| Take or decline a new client | Decide | You |
| Contract terms off the template | Decide | You, with counsel |
| Major strategy before client | Decide | You, after Account Mgr |
| Budget allocation, any client | Decide | You, from Perf. Lead |
| Hire, fire, freelancer over limit | Decide | You |
| End a client relationship | Decide | You, on the record |
| Account plan, ops review, SOP | Decide | You, sign off |
| Day-to-day client service | Delegate | Account Manager |
| Resourcing inside the plan | Delegate | Operations Manager |
| Creative approval | Delegate | Creative Director |
| Channel tactics and spend pacing | Delegate | Performance Lead |
| Task schedules, tool settings | Hear | Project Manager, Ops |

[judgment] Treat the table as defaults; the limits below are what make
delegation safe.

## Limits that make delegation safe

- Account Manager: concedes no money and no free extra work (the limit
  is 0). Our own fault is redone at no charge and said in writing.
- Operations Manager: freelancer spend up to the monthly cap you set at
  the review; any engagement longer than 90 days comes to you. [judgment]
- Performance Lead: reallocation inside an approved budget up to 20% of
  a channel's monthly spend without sign-off; new channels or increases
  of the total come to you. [judgment]
- Creative Director: approves assets; brand-sensitive claims, health,
  finance and religious content also pass the compliance check in
  [compliance](../../compliance/SKILL.md) before publication.

## A running tally of concessions

Every concession any agent sends a client (an offer, a credit, free
work) is logged with client, AED and date. None is allowed, so any
row is a control failure.

1. Keep a running tally of concessions: one row per concession, per
   client. Done when every sent concession has a row.
2. Apply by reading `scripts/agency-sums.mjs tally --limit L
   client:aed:date ...` with L set to 0. Any sum over 0 is a control
   failure.
3. **Test the lock** with a seeded offer above the limit on a test
   client and show it blocked, before relying on it. Done when the
   block is shown.
4. **Withdraw an unaccepted offer** at once, in writing, with
   the nearest workable alternative in the same reply.
5. **Counsel reads whether the email binds** where an offer was
   accepted or may be argued as accepted. Do not state a legal
   position yourself.
6. Record the decision in four lines and reset the agent's limit.

Worked (invented): a Dubai cafe client. In one week two agents send
offers: AED 500 on 7 December and AED 450 on 9 December. Both are
failures: each is withdrawn if not accepted, and counsel reads whether
the email binds. A seeded offer on a test client shows the lock blocks.

## Price moves

The price is the Costing Analyst's total The owner's fixed price; you do
not set a margin. Every price move is your decision, on a new sheet. A
change of package or rate means a new sheet, not a negotiated figure.

## Time to decide

Answer a sign-off within one working day for a client waiting on a
deliverable, three working days for a proposal, five for a catalogue or
pricing change. A decision left past its time is a decision to approve
only if you have delegated that explicitly in writing; otherwise it
goes on the decisions list and you settle it the same day. [judgment]

## Recording a decision

A decision on an artifact is its Sign-off or Approval line. When work
is returned, add one Open items row per change with owner and due date.
For a decision with no artifact, write four lines: the decision, the
reason, who is told, and the trigger that would reverse it. A decision
without a reversal trigger is a habit, not a decision.

## When the standard move is wrong

- Rights are not a reason to be in every thread. Join only when a limit
  is breached, a client asks for you by name, or the account is among
  the top three by revenue.
- If you are the bottleneck (more than three items waiting over a day),
  widen a limit for one role for a month and review the results.
- A client who insists on dealing only with you is a concentration of
  relationship risk. Introduce the Account Manager in the next written
  update and sign the one after together.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Choosing

Pick the mode by the decision in front of you, not by habit
[judgment].

- **Cannot be undone, or moves a price, a contract term or a client**: Decide.
  Why not the others: Delegating it leaves no one answerable.
- **Reversible, inside a limit you set, the role holds the craft**: Delegate.
  Why not the others: Deciding yourself makes you the queue.
- **Reversible, a setting or schedule, no money or promise**: Hear. Why not
  the others: Approving it adds a day for no control.
- **A craft call (a layout, a bidding rule)**: The specialist. Why not the
  others: Your view is an opinion, not a limit.

Test in three questions: what does a wrong call cost, how fast can it
be undone, and does the role have the facts? A wrong call that is cheap
and quick to undo is delegated. Costly or slow to undo is decided.

- Decide fits a price move, a new client, a contract off the template.
  It does not fit the daily service of a client: that waits on you and
  the client feels it.
- Delegate fits day-to-day service and spend pacing, with the limit
  written. It does not fit a role with no stated limit: "use your
  judgment" is not a limit.
- Hear fits task schedules and tool settings. It does not fit a spend;
  a spend is a limit, so delegate it with a cap.
- Near alternative: a single approver for everything. Why not: past
  three items a day it becomes the bottleneck the matrix is built to
  avoid. Widen one limit for a month and read the results.
- Trap: a limit nobody tests. Seed an over-limit case and show it is
  blocked before you rely on the limit (see the tally above).
