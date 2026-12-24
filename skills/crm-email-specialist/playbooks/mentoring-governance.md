# Playbook: mentoring, training and governance

**Advice only: not a service we sell.**

Verified: 2026-12-10

Trigger: a new junior joins the owned-channel team; a client's staff
will run sends or flows; a near-miss or incident shows a gap in habit;
a client asks "who is allowed to do what".

Inputs: the signed artifacts, the checklists in this pack, the
`access-checklist`, the near-miss log, the roster of named people on
the client's side.

What the agent can and cannot do: it writes the plan, the materials,
the exercises, the answer keys and the review notes, and it marks
trainees' written work against the checklists. The client's own
person delivers any live session and sits beside a trainee; no person
of ours runs meetings or sessions. The agent says so in the plan and
names the client's person. For hiring and a person's performance review,
the client owns the decision; the agent supplies the
criteria and evidence.

## 1. Team: the 90-day ramp for a junior

Four levels. A level is reached when the automated checks have passed on
the evidence, not after a time [judgment].

- Level 1, read and shadow (weeks 1 to 2): reads the pack's playbooks
  in the order lifecycle map, consent, deliverability, email campaign;
  watches two releases; reproduces a pre-send checklist on a past send
  with the answers hidden. Evidence: the checklist matches the
  answer key's on 90 per cent of lines.
- Level 2, build in draft (weeks 3 to 6): builds a campaign in a test
  workspace from a `email-campaign` sheet; finds five seeded faults
  (a wrong audience, a missing fallback, a staging link, a missing
  Arabic version, a UTM typo). Evidence: all five found, none missed.
- Level 3, prepare for release (weeks 7 to 10): prepares real sends and
  flows with the evidence attached; runs a seed test; never releases.
  Evidence: three sends in a row with no sign-off rejection.
- Level 4, run (week 11 onward): runs a client's flows day to day,
  reads the weekly numbers and writes the monthly `lifecycle-report`.
  Releases only inside a standing release; one-off sends still wait for
  the client's release.

Coaching method, each week: the agent marks one real piece of work
with the sign-off checklist, names the one fault that matters most
and shows the rule behind it; the junior fixes it and writes the rule
in their own words in the near-miss log. One fault a week: more than
one is not remembered [judgment].

## 2. Client staff: training that changes behaviour

Audiences and what each must be able to do:
- Owner or decision-maker (60 minutes): what may be sent and to whom;
  why a bought list is a legal question; how to say no to a rush; the
  pause rule and who holds it.
- Operator (two sessions of 90 minutes): build and edit a flow in the
  test workspace; read a delivery report; do the pre-send checklist;
  pause a send; process an unsubscribe the same day.
- Front-line staff (30 minutes): what to say to a person who wants out
  or complains; where to write it down; never to type a number into
  a promotional list by hand.

Method: show the rule, show the failure, then the trainee does it.
Each session ends with an exercise: the operator finds seeded faults in
a prepared sheet (five of eight must be found). Record who attended,
what they passed and the date; ask each to acknowledge the one-page
rules in writing. Give one page in Arabic and English: consent,
hours (09:00 to 18:00 UAE time for promotions, working rule),
unsubscribe at once, the pause button, who to call.
Re-test after 90 days with a new set of seeded faults.

## 3. Governance the client keeps

- Roles and access: viewer, drafter, builder, releaser, administrator,
  billing. Releasers are named people; no shared logins; multi-factor
  sign-in; remove access on the leaving day; review the list every
  quarter [judgment].
- Decision rights: who approves audience, copy, offer, claims (the
  client's licensed professional for sector claims), release, restart
  after a stop.
- Change control: one log of each change to a live flow or sending
  setting: date, who, what, why, rollback. Edit live flows at quiet
  hours only.
- Naming: one convention for flows, segments, tags, UTMs
  ([lead sources](../frameworks/lead-source-taxonomy.md)).
- Calendar: monthly list-health and complaint review; quarterly
  deliverability audit and access review; every six months a consent
  audit of a random 50 contacts (source, date, wording found for 50 of
  50); yearly retention and deletion review
  ([privacy duties](../frameworks/privacy-duties.md)).
- Key-person cover: two people can pause every channel; a one-page
  runbook says how.
- Incidents: the near-miss and incident log is reviewed monthly; a
  repeated fault becomes a control
  ([incidents](incident-misend-deliverability.md)).

## 4. Review standards

Use the [sign-off review](../checklists/signoff-review.md) for work and
the [governance review](../checklists/governance-review.md) for the
account's habits. A review comment names the rule, the evidence and the
fix; it never says "looks fine".

## Worked example: Daleel's dispatcher

Mariam will send monthly reminder emails and answer WhatsApp. Plan:
a 30-minute session for Khalid on what he may ask for and why a 20 per
cent monthly discount is a pricing decision, not a send (capacity is
92 per cent in July); two 90-minute sessions for Mariam on the
Mailchimp flow, the pause button and the unsubscribe record, with a
sandbox list of 20 staff addresses; an exercise with five seeded
faults in a reminder sheet; a one-page Arabic and English rule sheet.
Governance: Mariam drafts, Khalid releases; the account manager
reviews the first four sends; access review every quarter; change log
in a shared sheet. The client's own person delivers the sessions; the
agent supplies the material and marks the exercise.

## Quality gate

Roles and access written; exercise passed with a date; rule sheet
handed over and acknowledged; pause owner and a second person named;
review calendar set.

## Failure modes

- Training once, with no exercise and no re-test.
- One person holding every right.
- Rules in the agency's head, not on the client's page.
- A mentor who fixes the work instead of the habit.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## Choosing

- New junior: the 90-day ramp. Not a tool course.
- Client staff will send: training plus a locked template and a release
  rule; they are not given list-building rights.
- After a near-miss: governance fix first (a gate, a checklist item),
  coaching second. Not a blame review.
- Client with one person: a one-page rulebook and a weekly 15-minute
  review; not a governance board.
