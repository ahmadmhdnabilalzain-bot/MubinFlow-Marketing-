# The road run that never ended (25 December 2026)

Seen on the loops run of the core and again here on 55f9957785:
`packages/road` passed steps 1 to 17, then one talk task was started
again and again (2,719 times in about five minutes) with no end.

Cause: the host's runner handed a task's finished run back when the task
was queued again, so the seat was never asked afresh. The replayed run
could not be stored twice, so the talk's three turns never counted up.
No model call is bought by a replay: nothing runs. The client's walk
does not end, so a real order would stand still.

Mend: a finished run already on record is used up; the next ask is a new
unit (`packages/host-prod/src/queue-runner.ts`). The road's scripted
seat now confirms a talk answered to it.

Live run (real host, queue and flow; scripted seats; no paid call):

    ✓ tests/road.test.ts > the road > 17 a learning note 6ms
    ✓ tests/road.test.ts > the road > 18 the next calendar 9699ms
    ✓ tests/road.test.ts > the road > 19 the month is invoiced 50ms
    ✓ tests/road.test.ts > the road > 20 every talk is confirmed, none left or b
    Test Files  4 passed (4)
    Tests  28 passed (28)

The silent seat is held by
`packages/host-prod/tests/talk-silent-seat.test.ts` (red before).
