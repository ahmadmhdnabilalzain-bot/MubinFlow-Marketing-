# App clock: how the app talk channels are asked again

Read from the code of claude/w-app-clock. Paths are under packages/. No
asking side is a person, so no channel is exempt. A silent talk is due 10
minutes, 1 hour and 6 hours after it was held, then every 6 hours.

| channel | woken by |
|---|---|
| consult, hand-over, review-point, override, return | the talks clock |
| escalation (alarm-up is filed as this), council | the talks clock |
| intake-review, attempt-judge, intake-watch | the talks clock |
| lesson, build-review, support | the talks clock |
| team-queue | its team-decide step |
| reader-panel | the gate-talks step |
| arabic-approve | NOT woken: its talks are kept in job files |
| search-change-set | the search order's job (search-jobs.ts) |
| ad-reading | the ads order's job (ads-talk.ts) |
| floor-guide, floor-judge | not on this branch yet |
| meeting-decisions, meeting-action | not on this branch yet |
| read-back-page | left out: the read-back is to be removed |

The talks clock is host-prod/src/talks-wake-step.ts, each minute, over
marketing/src/marketing/services/talks-wake.ts and talks-ask.ts.

## What one asking costs

One seat call, except ad-reading: a reading of an ad is four calls, one
for each thing read. At the release gate a silent side is asked alone; a
disagreement goes to the manager, ruling and both words in one pass.

## Proved by the live path

app-clock-run.txt is a run in which no silence mark is written by hand: a
stand-in seat answers nothing, the product marks it, the clock comes back.
The meeting channels' own such run is talks-wake-meeting.test.ts.
