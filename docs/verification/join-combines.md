# Test expectations changed at the join, with the reason

## The interaction trial and the media review count their tries (A)

Neither counted a try after a ruling, so a faulted piece was never held;
the trial also read one refused page twice in a run. Code first. A page is
agent work: two new ones are read, then held. A media take is a paid make:
one more only, two in all (its test expectation is unchanged).

- interaction-trial, "a new page the director still faults": no look after
  one no; now one more new page is read, then held (LEDGER 5dp), and a
  refused page is never read again.
- interaction-trial, "says no on a later page": the held row after one no;
  now after two.

## Motion choice and film ruling (A)

Code: a ruling was redone twice (by the talk, then by followRuling, now
deleted), and the motion choice sent it as "The maker asks". Stand-ins:

- review-talks-followed: rulings are given in the asked shape; the motion
  maker changes its choice once ruled and its director says yes; the film
  makers say nothing of their own go.

## Chat, "two rounds, then the manager rules" (A)

The ruled reply was sent with no yes from the reviewer. The reviewer reads
the ruled reply before it goes, so the stand-in now says yes to it.

## Film script and ideas, an asker who says no or is silent (A)

These predate "a no sends the work back" (0c0df63d6a). Words cost no make:
two tries refused, the manager asked again, one more, then held; silence is
asked thrice and holds after one try.

- social-ruled-new-work: one try on a no, now three and two rulings. The
  film stand-in counts only checks of the ruled script; the director's
  readings before the ruling use the same ask and are not checks.

## A held approval always has its row (web)

`tools/approval-run.test.mjs`, "the final seat decides; three returns hold
it": the run now names its order, and its last record is the held row. Why:
before, this hold filed no row, so no alarm went out and nothing could
release it (lead: after three returns a hold has its row like every talk).
Every other record is still an agent's decision.

## The come-back clock wakes a silent hold (web)

`tools/logo-held-bridge.test.mjs` and `tools/talk-unfinished-bridge.test.mjs`
said that no time starts a held step again. By the lead's rule a talk with a
silent side or ruler is now asked again 10 minutes, 1 hour and every 6 hours
after it was held, so a day's tick runs the step. Still asserted: the same one
alarm and nothing made. A hold that is not silence is still never woken
(`tools/talk-clock.test.mjs`).

## Ruled copy is met only by the director's yes (web)

`tools/copy-review.test.mjs` counted two confirmations on a ruled copy talk,
one a side. The creative director now reads the pages made on the ruling and
says whether they pass, so their yes is a third. The channel probe's director,
never content before the ruling, passes the pages made on it
(`tools/talk-probes/copy-review.mjs`); `tools/copy-talk-stop.test.mjs` holds
the case where they never do. `tools/talk-refused-rewrite.test.mjs` had a
director who never passed the new page and still expected the ruling met; the
director now passes it.
