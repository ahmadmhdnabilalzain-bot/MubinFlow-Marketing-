# App clock: how the 24 app talk channels start again today

Read from the code of claude/w-app-clock (core b7807e686e with the web
head 568cb3ba8d). Paths are under packages/. No asking side is a person:
every opener in org/talk-channels.json is an agent or a code watch, so
no channel is exempt.

## Own host timer (3)

| channel | restarted by |
|---|---|
| reader-panel | host-prod/src/gate-talks-step.ts:9, 10 min |
| arabic-approve | host-prod/src/gate-talks-step.ts:9, 10 min |
| team-queue | host-prod/src/team-decide-step.ts, 5 min |

## A walk of the client only (14)

The turn is a task (marketingTalkFollow). It is taken up only when an
order walks that client: orchestrator-meeting.ts:93 (side's task done or
cancelled) and host-prod/src/service-host.ts:43 (queued or failed turn
of an unpaid client). No walk, no asking; a blocked task stays.

| channel | where the turn is placed (marketing/.../services/) |
|---|---|
| consult | toolhost-consult.ts:220 |
| alarm-up | talks-alarm.ts:78 |
| hand-over | talks-a.ts:242 |
| review-point, override, return | talks-b.ts:55 |
| council | talks-c.ts:61 |
| escalation, lesson, build-review | talks-s.ts:48 |
| support | talks-s.ts:48, support-reask.ts:63 |
| intake-review, attempt-judge | talks-n.ts:158 |
| intake-watch | intake-watch-talk.ts:94 |

## Inside another service's run (3)

| channel | runs in | restarted when held |
|---|---|---|
| read-back-page | host-prod/src/read-back-talk.ts:63 | read-back step, 60 s |
| search-change-set | worker-service/src/search-talk.ts:25 | order-held.ts:66 |
| ad-reading | worker-service/src/ads-talk.ts:84 | order-held.ts:66 |

## Not traced yet (4)

floor-guide and floor-judge (run inside their own act; no restart
found), meeting-decisions and meeting-action (the meeting's own tasks;
not yet read).
