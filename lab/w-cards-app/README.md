# Card path in the live app: rehearsal proof

Free run (USD 0) of the real app and worker over a real PostgreSQL, from
a signed brief to the concept written for the client's pick.

## Real

Sign-up, intake chat, confirmed brief, signed payment event, order file
opened by the flow's `init`, worker order machines, card code gates,
store documents, the sign-in and pick pages in a browser, the flow's
`make website-concept` for the pick.

## Result

- Signed brief to a stored pick: passes. The worker was killed with two
  pictures done and three in flight; the writers, the ranking and the two
  finished pictures and their readings were not asked again. The three in
  flight were asked again (with a real provider they could be charged
  twice).
- Expansion of the pick: passes on the client order after the fixes in
  `run/expansion-refusals.txt`; the concept is filed.
- Director's sign-off: the worker now files it itself after an approved
  review. In this run the flow holds it under the owner's judging hold
  (4oj), so the order waits there (`run/sign-off-held.json`). Nothing
  was lifted. The signing itself is proven by unit tests only, not live.
- The reruns restored the order file and cleared job rows and a refused
  journal entry by hand.

## Stand-ins

- Writers, ranking and picture reader: recorded answers.
- Pictures: made-up pages drawn by code, 3 s apart.
- Concept writer and its review: the `cards-expand --rehearse` answers.
- Payment provider: its one outside call.

## Done by hand by the harness

- The brief read-back is confirmed by `tests/readback.ts`. The app has
  no page for it on a website order.
- The first tick meets that hold and backs off 15 minutes;
  `tests/start.sh` drops that one job row (an operator's retry).

## Run it

PostgreSQL on 127.0.0.1:5439, then from the repository root:

    bash lab/w-cards-app/tests/start.sh
    bash lab/w-cards-app/tests/kill-run.sh
    bash lab/w-cards-app/tests/web.sh &
    npx tsx lab/w-cards-app/tests/shots.ts before-pick --pick
    npx tsx lab/w-cards-app/tests/shots.ts picked

The pick is final at once (4yc); the running worker starts the
expansion. The first run here predates that and waited 5 minutes.

## Files

- `run/`: stand-in call log, the log at the kill, the pick, the order's
  records and the store's documents.
- `shots/`: pick page before and after the pick, 1440 and 390 px,
  English and Arabic.
