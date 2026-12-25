# Talks between agents: what is proven so far

**This is not the walk the brief asks for.** One order from brief to
delivery, with a hand-over, an overridden point and a meeting in it,
cannot run on this branch: those channels are built on other branches.
It is run after they are joined. No paid call was made; every agent
below is a stand-in.

## Through the real tool host (app), 2026-12-25

`npx vitest run tests/marketing/services/talk-
tests/marketing/services/billing-order`, in `packages/marketing`:

```
ok  billing-order: service order: moves, new orders, revision, refund > an
      unconfirmed talk refuses delivery
ok  talk-channels: each built app channel, run for real > consult
ok  talk-channels: each built app channel, run for real > escalation
ok  talk-holds: a lost run is taken up at each move > answer, confirm, again
      and ruling
ok  talk-holds: the delivery hold is per order > does not hold one order for
      another's talk
ok  talk-holds: the delivery hold is per order > holds every order where the
      talk tells none
ok  talk-holds: the delivery hold is per order > records the order of the task
      that opened it
ok  talk-holds: the managing director as a party > rules, and the other side
      must confirm too
ok  talk-holds: the opener is held while the talk is out > cannot finish
      before an escalation is decided
ok  talk-holds: the opener is held while the talk is out > cannot finish while
      the ruling is out
ok  talk-holds: the opener is held while the talk is out > goes on once the
      ruling is in
ok  talk-loop: consult: no end without the asker's confirmation > asks again
      in the same talk and both see it whole
ok  talk-loop: consult: no end without the asker's confirmation > goes up
      after three rounds, and both confirm the ruling
ok  talk-loop: consult: no end without the asker's confirmation > leaves a
      record from before today blocking nothing
ok  talk-loop: consult: no end without the asker's confirmation > lets the
      colleague neither confirm nor leave without answering
ok  talk-loop: consult: no end without the asker's confirmation > refuses the
      asker's finish after the answer, then frees it
ok  talk-loop: consult: no end without the asker's confirmation > takes up a
      talk whose run was lost
ok  talk-loop: consult: through the orchestrator > ends confirmed and holds
      nothing
ok  talk-loop: consult: through the orchestrator > withheld, stays answered
      and holds delivery
ok  talk-loop: escalation to an agent: the raiser confirms > is a talk the
      raiser closes after the answer
```

Whole run (with the other billing tests):

```
Test Files  4 passed (4)
Tests  42 passed (42)
```

## Not shown here

- A walk of one order from brief to delivery.
- Channels in `org/talk-channels.json` marked `"built": false`.
