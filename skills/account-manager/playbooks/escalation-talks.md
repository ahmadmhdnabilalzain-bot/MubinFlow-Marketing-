# Playbook: escalate and hold difficult conversations

## Trigger

A missed target, an agency mistake, a client complaint or threat to leave, an
unpaid invoice past terms, a legal or regulatory risk, or a dispute between
roles. Output: an `escalation` note when internal action is needed. See
[escalation](../templates/escalation.md).

## Inputs

Artifact ids consumed: `client-report`, `client-update`, `status-report`,
`account-plan`, `engagement-log`.

The facts and timeline (with evidence), contract and scope, the latest
`client-report` and `client-update`, health score, the people involved, what the
client has already been told.

## Steps

1. **Establish the facts in under an hour.** What happened, when, who knew, what
   is the impact in AED, hours, reach or days. Done when you can state the issue
   in three sentences with evidence and mark what you do not yet know.
2. **Contain.** Stop the harm first. Ask the owner of the channel to pause the
   ad or take the post down (you never pause another role's channel), and hold
   any send. Done when no further damage can occur and the action is logged.
3. **Apply the escalation rule.** Escalate to the Managing Director the same
   working day when: a client mentions leaving, cancelling or a lawyer; impact
   exceeds AED 5,000 or 10 percent of a monthly fee [judgment]; a legal, medical
   or regulatory claim is involved; a mistake reached the public; a client is
   more than 60 days overdue; or two roles disagree after one conversation. Done
   when the note is sent and acknowledged.
4. **Write the `escalation` note** on one page: issue, impact, what is known and
   unknown, options with trade-offs, your recommendation, the decision needed
   and the deadline. Done when the reader can decide without a call.
5. **Prepare the client conversation** with
   [Bad news and service recovery](../frameworks/bad-news-recovery.md): what
   happened, impact, fix, prevention. Decide who speaks (senior person for
   senior client) and the channel (call first, written recap after). Done when
   the owner of the fix has agreed to the promises you will make.
6. **Hold the conversation within 24 hours of knowing.** Listen first, state
   facts, own what is ours, give the fix with dates, ask what else they need.
   Done when the client can repeat the plan.
7. **Confirm in writing the same day**: the facts, the fix, dates, the named
   owner. Done when the client replies.
8. **Follow through and review.** Deliver the fix on the date, update the client
   before they ask, run a short blameless review inside five working days and
   record the prevention step. Done when the escalation is closed with the
   client's acknowledgement.

## Decision points

- Whose fault: do not assign it in front of the client; fix the cause, apologise
  for the impact. Own it if it was ours; state facts without blame if it was
  theirs or a platform's.
- Compensation: offer a remedy that matches the harm and the margin (extra work,
  credit, a free audit) only with the Managing Director's sign-off; never offer
  cash discounts unprompted [judgment].
- Client demands someone's removal: listen, do not promise; the Managing
  Director decides. Offer extra senior attention.
- Client is angry in a group chat: move to a call within the hour; do not argue
  in the thread; post a short holding line ("We are on it and will call you by 3
  pm").
- Result miss caused by the client (late assets, slow approvals): show the trail
  calmly with dates and ask for the fix; no blame.
- Threat of legal action: stop, escalate immediately, say nothing more in
  writing without the Managing Director.

## Quality gate

A neutral reader of the note would say it states the facts, is honest about
uncertainty, and presents real options. The client has heard it from us first.

## Output

`escalation` note, client call and written recap, review note.

## Failure modes

- Delay while "gathering more facts". Detect: the client learns first. Fix: call
  within 24 hours with what you know.
- Over-apologising and under-fixing. Detect: no dated fix.
- Blaming a colleague to the client. Detect: names in the message.
- Making promises the team cannot keep. Detect: a date nobody confirmed. Fix:
  step 5.
- Treating one incident as a relationship ending: separate the event from the
  account; reset trust with proof over the next 30 days.

## Effort

Note 30 minutes; call prep 20; conversation 30 to 45; review 30.
