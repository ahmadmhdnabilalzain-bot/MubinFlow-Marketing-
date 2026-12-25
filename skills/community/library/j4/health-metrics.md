# Framework: community health metrics

Verified: 2026-12-14

## When to use

Use at the weekly close, the monthly report to the client and any time
a client asks "is it working?". Pair with
[measuring answers](../../frameworks/measuring-answers.md) for the
engagement log.

## The rule

Rule: start from the question, then the objective, then the number.
CMX's method is to choose the business value with SPACES first, and
to measure the programme, not one post [S8006] [S8001]. A raw member
count is not a health number.

Starting point: six numbers, reported with the group size and with a
note on which were hand counts.

1. **Active rate**: members with a post, reply or reaction in 30 days
   over members.
2. **Activation**: new members who acted within 7 days over those who
   joined ([onboarding](onboarding-path.md)).
3. **Member share**: posts written by members over all posts; under
   about 30 per cent after 90 days means staff still do the talking.
4. **Stickiness**: daily active over monthly active. A ratio of 0.3
   means a member comes about nine days in thirty.
5. **Answered rate**: member questions answered within the window.
6. **Contribution spread**: the few who write most. Count how many
   people wrote half the posts; if it is two, the space depends on
   them ([roles](roles-and-tiers.md)).

All thresholds are the pack's [judgment]; change with a reason.
When to depart: a news channel has no member share; its health is
follows, reads and replies to a poll. A support forum adds deflection:
questions answered without a staff reply [S8001].
Trap: reporting growth only. A group can double in size and halve its
active rate.

## Run here

`community-health.mjs` ran with invented counts: 240 members, 60 active,
30 joined and 4 activated, 100 posts of which 25 by members gave an
active rate of 25 per cent, activation 13.3, member share 25 and two
flags. `stickiness 120 400` gave 0.3 and 9 days a month. Each command
has two tests, one an edge case.

## The client narrative

Three lines: what the community was for, the one number for that
objective, what the team will change. Say what is a hand count. Do not
promise a sales figure unless members attribute sales themselves, for
example by a checkout question. This feeds the monthly report.

## Choosing

- **Active rate** fits any size. Why not alone: it hides a space where
  two people post.
- **Stickiness** fits a daily-use forum or server. Why not a weekly
  club: it will always look low; use weekly active.
- **Sentiment** fits a large space with a listener tool. Why not as the
  main number: it misreads Arabic and mixed writing; spot-check by hand.
- **Revenue** fits a shop or membership with a tracked link. Why not for
  a care community: the value is cost avoided, so measure deflection.
