# Risk register

## When to use it

Use at plan creation, at every weekly planning and when a change
request lands. Keep it to the live risks: at most 15 open entries per
client; more means nothing gets read.

## Entry fields

- ID and date raised.
- Risk statement: "If <cause>, then <event>, causing <effect on date,
  scope or cost>". Done when the sentence has all three parts.
- Probability: 1 (unlikely), 2 (possible), 3 (likely) [judgment].
- Impact: 1 (under one day or no client effect), 2 (one to three days
  or a visible client effect), 3 (more than three days, spend or
  compliance exposure) [judgment].
- Score = probability x impact.
- Owner: one agent who can act.
- Trigger: the observable event that says it is happening.
- Response: avoid, reduce, transfer or accept, with the first action
  and its date.
- Status: open, triggered, closed.

## Thresholds

- Score 6 or 9: red. Response action due within two working days;
  Operations Manager informed.
- Score 3 or 4: amber. Review weekly.
- Score 1 or 2: log, review monthly.
- Any risk touching compliance, client money or the public: handle as
  red regardless of score.

## Typical marketing risks (start list)

- Client input arrives late (access, assets, approvals): trigger is a
  due date missed by one working day. Response: the chasing ladder
  ([client input chasing](../playbooks/client-input-chasing.md)).
- Single signer overloaded: trigger is a review queue over five.
- Regulated claim rejected after production: trigger is regulator
  request for amendment. Response: claim review before production.
- Holiday dates change: Eid dates confirmed only close to the event
  [S15][S16]. Response: schedule with the predicted dates plus a
  calendar buffer, and review as soon as the dates are announced.
- Tracking not working at launch: trigger is a failed test. Response:
  delay spend, not launch of organic.
- Budget spend pacing out of range: owner is the PPC Specialist.
- Platform rejection of an ad: trigger is a disapproval notice.
- Key asset or third-party dependency (booking widget, payment
  gateway) not ready.

## Review rhythm

Daily: glance at triggers. Weekly: re-score every open entry, close the
dead ones, and add new ones from the status report. At close: carry
risks that happened into the retrospective
([retrospective](../playbooks/retrospective.md)).

## Failure modes

- Risk list as a diary: no owner, no trigger. Delete or fix.
- Scores never change. Re-score weekly; a stable score on an open risk
  means nobody is watching.
- Risks hidden from the client for fear. Share red risks with the
  Account Manager the day they are raised.

## Worked mini-example

Risk R3, Sahaab Skin Clinic: "If Dr Reem's claim review comes back
after 5 working days, then the permit filing starts late, causing the
laser campaign to miss the first week of the consultation drive."
P2 x I3 = 6, red. Owner Account Manager. Trigger: review not returned
by day 3. Response: reduce; book a 20-minute review call on day 2 with
the Account Manager, and issue copy in two batches so the first
batch gets filed early.
