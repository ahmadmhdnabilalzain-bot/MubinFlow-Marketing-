# Task 4 and proof: state at hand-over (27 Dec 2026)

## Branches not yet in core 442394c00f

| branch | head | what | merge onto 442394c00f |
|---|---|---|---|
| claude/w-every-task | 4c2ae234f9 | every task has an agent | conflicts |
| claude/w-silent-talks | 57bcea139b | silent talks, floor parts | conflicts |
| claude/w-road-alarm | e3da7a4af9 | tier order alarm | clean |
| claude/w-prove | (this one) | runner and rigs | runner only |
| claude/w-step2-tests-list | edab0d6c50 | tests list | list only |

Conflicts, w-every-task: host-prod ads-replies-door.ts, runner-steps.ts,
marketing talks-held.ts, worker-service package.json, jobs.ts, stops.ts,
tools/lib/held-row.mjs.
Conflicts, w-silent-talks: org/client-arabic held.json and held-list.json,
host-prod job-rows-step.ts, reply-wait-step.ts, team-queue.ts.

## Open

- social rig: its go-on now sends the round (ca7cac0ac1); not run to the
  end since. On P its picture and lost cases were red.
- social-forty: 10 of 10 on P with 2b50253798.
- proof on P stopped at 14 parts: 12 passed, the two above red.
- the kill -9 check of the app (app reader 2's outline) is not built.
- paid sector video notes are still written into the code folder.
- the floor go-on's lock across two containers waits for file-lock.mjs.
