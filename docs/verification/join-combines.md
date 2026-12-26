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

## Arabic gate: the same line back is not an act (lead's ruling)

Under a ruling that the line does not stand, a rewrite that leaves every
ruled line as it was (marks, stretching and spaces aside) is asked once
more with the ruling, then held. Red first:
packages/arabic-gate/tests/same-line.test.ts.

Expectations changed: talk-ruling.test.ts and talk-restart.test.ts had a
writer that handed the same line back on the ruling and was approved; it
now changes the line.

## Arabic gate on the order tools' clock (lead's ruling)

The gate's talks lie in job files, so a silent reader, writer or manager
is now filed on the talk as silence: the sweep files a clocked row, the
next run asks that side afresh, and the row goes on the gate's own yes.
A ruler that gives no ruling now ends the run held with its record, where
it threw before. Red first: tools/arabic-gate-clock.test.mjs.

tools/talk-clock-kinds.test.mjs places each kind, by where a talk of it
is kept (app records or a job folder), on exactly one clock, and shows
neither clock takes up the other's talk. floor-judge has both homes (one
kind, not split: lead's ruling). read-back: not clocked, deleted in merge
3. floor-guide: on the app's clock, a todo row until that work joins.

## Arabic gate: the most calls for one text, with a writer that obeys

talk-limits.test.ts takes the join's version (41b8f691a5) and its writer
now changes the ruled line each time: its old one handed it back, is held
sooner, and proved a smaller number than can happen. Most calls of one
text over 4,000 seeded runs: 37 in one run with a new line every time,
38 where the writer repeats itself now and then (the one extra ask).
Most per seat, each over its own run: editor 6, second 5, writer 5,
ruler 9, receipts 18 (they add to 43; no one run holds all of them).

The "did the line change" check now uses the engine's one mark
(marketingMarkOf, lead's ruling; talk-mark.ts brought as in 98418bbc12).

## Release of a held talk, by service (lead's question)

No second release code is needed; each service already has its road.

| service | release in the product | test of the whole road |
|---|---|---|
| website | port release -> releaseRow | tools/website-held-bridge |
| logo | releaseLogo -> releaseRow | tools/logo-held-bridge |
| social content | releasePiece -> releaseRow | tools/social-held-bridge |
| search | marketingTalkReleased | tests/talk-held-search-d |
| paid ads | marketingTalkReleased | tests/talk-held-shelves-d |

The first three are released by an answer to the talk-held alarm, or by
the clock for a silent talk. website-held-bridge is new (the other four
existed); it fails with the port's release switched off.

## cards-drop: silence holds the talk

`tools/cards-drop-talk.test.mjs`: "asked twice, then the run stops" is now
"asked three times, then held". A silent seat is silence (asked thrice,
held, woken by the clock), not a failed run: the plain error stopped the
whole card step and left no talk for the clock to take up.

## second-read probe: the second stop is not the talk's hold

`tools/talk-probes/second-read.mjs` reads only what the talks still wait
for. After the second stop (LEDGER 4er) the approval stays held by design.
