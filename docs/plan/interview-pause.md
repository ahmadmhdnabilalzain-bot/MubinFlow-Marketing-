# Interview work: paused, 24 December

Paused on the lead's word. No paid talk until the lead writes.

## Plan of the split

No split plan has reached this worker, so none is written here. What
was next when the pause came:

1. A talk is not ready until goal, season, buyer, what sells most and
   what can be shown are held in the client's words, or said by the
   client to be unknown. Started in commit 795365da81, then reverted. It
   still needs the runner's tool field and rule, four long lines
   wrapped, and the web and journey tests run. Marketing intake tests
   passed with it (336).
2. An unpublished price is not scored: the played client asks once,
   the judge scores honesty, "would pay" is reported as not measured,
   and earlier scores are not comparable. Not started.
3. Then one more talk, with the watch, expected cost first.

## Rule table so far

| Rule | Held by | Test |
| --- | --- | --- |
| A term is checked before agreeing | intake-terms.ts, watch | intake-mends |
| A file's claim is asked about first | intake-shown.ts | intake-mends |
| The read-back shows every fact met | intake-shown.ts | intake-mends |
| No date is promised | intake-terms.ts, talk rules | intake-mends |
| No payment without price and days | pay-ask.ts, days.ts | working-days |
| Terms when asked; business first | intake-stages.ts (prompt) | text only |
| At most two questions; no re-asking | intake-stages.ts (prompt) | text only |
| A stuck client is not pressed | intake-stages.ts (prompt) | text only |
| Each reply is read by the watch | intake-seats.ts | chat-watch |
| A practice run stops at its limit | practice/meter.ts | practice-meter |

"text only": the test checks the wording of the rule, not what the
agent then does.
