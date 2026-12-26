ROLE: WORKER

# w-open-talks: agents talk freely, like a team in a real company

Read `docs/briefs/attachments/lean-rules.md` first and follow it, then
`docs/briefs/w-closed-loop.md` (goal, rule, decisions 1 to 15). Your
message names your share and branch. Start from `claude/w-closed-loop` at
20063fa1b. Push only your branch, no pull request, `[skip ci]`. No paid
call. No new sub-session.

## Goal

The owner, 25 December 2026: "Why shall we put a limit on the type of
conversation? Why cant it be open ended like real human company team?"

So any agent may talk to any other, on any matter, at any moment of its
work, as often and as long as the matter needs. One thing stays: the one
who opened the talk ends it, by confirming (LEDGER 5df). The fixed
channels (reviews, hand-overs, sign-offs) stay as steps of the work; this
is the open talk beside them, and the one door all talk goes through.

## Share K, the app: `claude/w-talks-k`

Today `consult` allows 400 characters, an answer of 600, four options,
three talks a task, one at a time, and the one asked may not ask anybody.
Change:

1. No type, subject or list decides who may talk to whom or about what.
   Refused only: oneself, a person (that is `escalate`), an unknown agent,
   another client's matter.
2. No number of talks a task, and several may be open at once.
3. The one asked may itself ask others before it answers. A ring of
   questions (A asks B, B asks C, C asks A) must not lock: the agent
   already waiting in the ring can always answer; prove it by walking
   random rings.
4. More than one colleague can be in one talk; each asked answers, and
   the opener confirms once with all answers seen.
5. Room for a real message: 6,000 characters a turn, and documents by
   reference. One named constant.
6. Three rounds without agreement still go to the manager above, as in a
   company. That is help with a disagreement, not a limit on talking.
7. A runaway is seen, not cut: many turns on one matter show to the
   operator with the talk's name and its cost, and work goes on.
8. Every talk is kept whole with the client's record, readable in order.
9. The agents' shared protocol says in few words: ask whoever knows, as
   you would in an office, before guessing; end what you opened.

You own `toolhost-consult.ts`, the limits in `marketing-consult.ts`, and
their tests; the core's worker owns the rest. Old tests that state an old
limit are rewritten to the new rule and named in your report; no other
test is touched.

## Share L, the tools: `claude/w-talks-l`

In the website and social tools a seat has one call and no way to ask. Give
every seat call that goes through the shared seat door the same freedom:
its answer may be, instead of the work, an open question to any agent of
`org/org.json`. The door then asks that agent (own seat, own
instructions, its pool), carries the answer back, and the seat goes on;
it may ask again, or ask others; it confirms by `settle` of
`tools/lib/talks.mjs`. One new file `tools/lib/open-talk.mjs` and its hook
at the one place where seats are called; no flow by flow copies. The talk
is saved in the step's record and held by its gate. Each call is metered
under the order as any other. A seat that never asks behaves, and costs,
as today: prove it.

## Checks and report

As in `docs/briefs/w-talk-tools.md` ("Checks", "If something stops you",
"Report").
