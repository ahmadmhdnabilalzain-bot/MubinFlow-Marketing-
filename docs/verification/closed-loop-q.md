# Closed loop, share Q: live walk

25 December 2026. Unpaid run, no model called. Real: the host, its
database and queue, the ads preview door with its ad maker and claim
checks, the onboarding chat, the tool host and the host walk. Stood in:
the words of the writer, the reader, the watch and the three seats.

The walk was a temporary test file, not kept. Not walked (covered by
`ads-talk.test.ts` and `talk-channels.test.ts`): three rounds of the ads
talk and its ruling. Not walked at all: a payment made in a later period
than the chat.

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

The ruling is an agent run, so it waits until the period is paid. The
walk records the payment half way. Until then the talk holds delivery.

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
after chat gate: not delivered: 1 talk(s) not confirmed: watch-o1-1 (account-
    manager with client-onboarding, job not told, waits for managing-director)
walk 0 ran client-onboarding client-brief done | stopped: it ran and the step
    is still open | stopped: payment: 2026-12-01-31d is not paid (no approved
    plan); the unit waits for payment
walk 1 stopped: it waits | stopped: it waits
walk 2 stopped: it waits | stopped: it waits
walk 3 stopped: it waits | stopped: it waits
unpaid talk watch-o1-1: open
  account-manager ask: it asks again
  client-onboarding answer: Where are you based?
  account-manager again: it asks again
unpaid gate: not delivered: 1 talk(s) not confirmed: watch-o1-1 (account-
    manager with client-onboarding, job not told, waits for managing-director)
payment recorded: yes
  the seat called consult_answer
  the seat called talk_close
  the seat called talk_close
walk 4 ran managing-director consult done | ran account-manager consult done |
    ran client-onboarding consult done
walk 5
after walk talk watch-o1-1: confirmed
  account-manager ask: it asks again
  client-onboarding answer: Where are you based?
  account-manager again: it asks again
  managing-director ruling: Ask it once, plainly.
  account-manager confirm: Taken.
  client-onboarding confirm: Taken.
after walk gate: open
```
