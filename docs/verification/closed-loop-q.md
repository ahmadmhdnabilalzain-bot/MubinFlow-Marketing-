# Closed loop, share Q: live walk

25 December 2026. Unpaid run, no model called. Real: the host, its
database and queue, the ads preview door with its ad maker and claim
checks, the onboarding chat, the tool host and the host walk. Stood in:
the words of the writer, the reader, the watch and the three seats.

The walk was a temporary test file, not kept. The ad-reading part is as
first filed. The intake-watch part was walked again: through the real
service tick and queue worker, both payment gates on, 40 days after the
chat, never paid, with no scope stored. Kept as a test:
`packages/host-prod/tests/talk-before-payment.test.ts`. Not walked (covered
by `ads-talk.test.ts` and `talk-channels.test.ts`): three rounds of the ads
talk and its ruling.

## ad-reading

```text
CALL writer: first draft
CALL writer: told the reader's point
first try: not shown: the reader of the ad gave no reading: its talk with the
    writer is not confirmed | talk state: answered
second try: shown ["Fresh bread in Dubai, every dawn."]
talk demo-bakery-2026-12-21-31d/ad/cr-meta: confirmed
  quality-reviewer ask: claims: it promises a result
  copywriter answer: Fresh bread in Dubai, every dawn.
  quality-reviewer confirm: plain; plain; plain; plain
```

## intake-watch

The one ruling and each side's one confirm run before payment (the owner's
order: no matter between agents stays open). Those turns get the talk's
tools and local reads only. Nothing else runs unpaid. One task stays
`queued`: the answer task of the round the chat answered itself; it is not
run, and the talk and gate do not count it.

```text
WATCH reads: Where are you based? pass
WATCH reads: Where are you based? refuse
WATCH reads: Where are you based? refuse
team notified: it asks again
client told at once: I want to get this right for you, so I am passing your
    request to a person on our team. Nothing is sold and nothing is charged.
after chat talk watch-o1-1: open
  account-manager ask: it asks again
  client-onboarding answer: Where are you based?
  account-manager again: it asks again
after chat gate: not delivered: 1 talk(s) not confirmed: watch-o1-1
    (account-manager with client-onboarding, job not told, waits for
    managing-director)
  the seat called consult_answer
tick 0 on 2027-01-16 | ran 0 | walks 1 | no scope stored for demo-bakery
    2027-01-16-1d: the walk waits
  the seat called talk_close
tick 1 on 2027-01-16 | ran 0 | walks 1 | no scope stored for demo-bakery
    2027-01-16-1d: the walk waits
  the seat called talk_close
tick 2 on 2027-01-16 | ran 0 | walks 1 | no scope stored for demo-bakery
    2027-01-16-1d: the walk waits
task account-manager consult loop-talk-turn 2026-12-01-31d done
task managing-director consult loop-talk-turn 2026-12-01-31d done
task client-onboarding consult loop-talk-turn 2026-12-01-31d queued
task client-onboarding consult loop-talk-turn 2026-12-01-31d done
after service talk watch-o1-1: confirmed
  account-manager ask: it asks again
  client-onboarding answer: Where are you based?
  account-manager again: it asks again
  managing-director ruling: Ask it once, plainly.
  account-manager confirm: Taken.
  client-onboarding confirm: Taken.
after service gate: open
```
