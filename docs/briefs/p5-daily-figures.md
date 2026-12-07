# Phase 5: figures every day, each post at 72 hours, and alarms

ROLE: WORKER

Two parts, one after the other by one worker or two as the kickoff
says. `docs/briefs/p-common.md` binds you (how you work, no live
call, checks, rules, report). Report to the lead (the session
named in your kickoff message).

| Part | What | Branch |
|---|---|---|
| D | daily store, 72-hour read, alarms, the hour | `claude/p5-figures` |
| S | the client's dashboard, the operator's view | `claude/p5-dashboard` |

Part S starts when the lead says part D is merged; until then it
may build against part D's record shapes as the lead sends them.

Read first: `docs/briefs/p-common.md` and what it names;
`docs/plan/phases.md` (5.2 to 5.4); `LEDGER.md` 4be (targets are
required, with a baseline and a low and high figure at 30, 60 and
90 days), 4bk; the contract's targets record and the engine's
targets rules; the connector port's `read` and the public figures
port; `packages/worker-service/` (how due work runs and what it
reads from a client's settings); the engine's measures; the
social media manager's and the marketing analyst's packs on
reading results and posting hours; `apps/web/src/client/`
`figures.ts` (what the client's screen says it needs).

## Goal

Every linked account's figures are read each day and kept; every
post is read at 72 hours and judged against what was expected;
what is learned reaches the next plan as data; a post or a week
behind its target raises an alarm that a named agent must answer;
and the client sees, each day, where they stand against the
targets they chose.

## Decisions already made, part D

1. **A daily reading** is a record: client, platform, the day in
   Gulf time, each figure the platform gives for the account
   (reach, views, profile visits where given, followers,
   interactions by kind, link taps), each "not given" where the
   platform gives none, the reading's time and source. Written
   once a day for each linked platform by a due action of the
   worker service; a failed read is kept as a failed reading with
   the reason and tried again on the service's own back-off; a day
   that could not be read is shown as not read, never as zero and
   never filled in.
2. **A post reading**: each published post is read at 1, 24 and
   72 hours and at 7 days: its figures by name, and "not given"
   where the platform gives none.
3. **The 72-hour judgement** is the engine's, never an agent's
   arithmetic: the post against the median of the client's own
   last posts of the same kind and platform (at least five, else
   "too few to judge"), and against the expectation its plan
   stated. The result is one of: ahead, as expected, behind, too
   few to judge; with the figures it rests on.
4. **What is learned is a document**: each week the marketing
   analyst makes a learning note from the judgements (which hooks,
   kinds, lengths and hours did better or worse, each resting on
   named posts and figures; nothing stated from fewer than five
   posts except as "early sign"); the social media manager's next
   calendar and the copywriter's next hooks must cite it or say
   why not, and a host check holds a calendar that ignores a
   signed note.
5. **Alarms.** A post judged behind, a week whose reach or visits
   run under the low line of the target's path, a day not read
   three times running, or a platform's grant about to lapse: each
   raises a task for the account manager with the figures, who
   must answer within one business day with an action or a reason;
   an unanswered alarm escalates to the operations manager. The
   client sees an alarm about its targets in plain words with what
   the agency is doing.
6. **The hour to post** is computed, not guessed: from the
   account's own audience hours where the platform gives them,
   else its own posts' results by hour (at least ten posts), else
   the leaders' posting hours from public figures, else the pack's
   default for the platform in Gulf time, and the answer says
   which of the four it used.
7. **Targets against actuals**: for each chosen target, the path
   from the baseline to the low and high figures at 30, 60 and 90
   days as daily lines; the actual from the daily readings; a
   standing of ahead, on the path, or behind, computed by the
   engine with its reason.
8. **Stores**: the records exist in the contract, the memory
   store, the file host and the PostgreSQL host, each client
   apart; a year of days for a hundred clients is read for one
   client and one platform by an index, with a test that proves
   the query stays bounded.
9. **Proof, scripted, no model**: thirty days of a made-up
   client's readings through a scripted connector with two days
   failing; twelve posts read on schedule; judgements of each
   kind; one learning note held to its evidence; each alarm raised
   once and answered or escalated; the hour answered by each of
   its four routes; targets against actuals with a behind week.

## Decisions already made, part S

1. **The client's figures screen** in `apps/web` shows real
   records in place of the made-up series: today against the
   path for each target, the last 30 and 90 days, each post with
   its figures and judgement, days not read marked as such, the
   week's learning in plain words, any alarm and what is being
   done. On a phone first; English and Arabic.
2. **The operator's view**: every client's standing on one
   screen (ahead, on the path, behind, not read), open alarms and
   their age, and a client's page with the same figures the
   client sees plus the readings' sources and failures.
3. A client never sees another client's figures, a rival's name
   or a model's name; tests prove each.
4. **Proof**: browser tests on the scripted thirty days; pictures
   at phone and desktop width in both languages, looked at by you.

## Out of scope

Publishing; campaigns; the connectors themselves;
`HANDOVER.md`, `LEDGER.md`.
