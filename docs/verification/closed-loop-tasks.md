# Table 2: every app task kind, and the row that covers it

The independent reader's third search, part two, at 9b275577. "Host" means
the orchestrator makes the task from the rules, not an agent. Read from
the code; not run. "not built" is as the list marks the row.

| # | Task (step) | Who makes it | Who does it | Row |
|---|---|---|---|---|
| 1 | start | host, from needs | producer | hand-over for its inputs |
| 2 | submit, first | host | producer | hand-over for its inputs |
| 3 | submit, after changes | host | producer | review-point, return |
| 4 | review | host | reviewer | review-point, not built |
| 5 | sign-off | host | signer | return, override, not built |
| 6 | approve (major) | host | approver | NO ROW, note a |
| 7 | show | host | producer or AM | hand-over; client is told |
| 8 | release by a seat | host | releasing seat | hand-over |
| 9 | release, client-approve | host | a person | not an agent talk |
| 10 | start, source now reads | host | producer | no agent asks |
| 11 | start, assumption settled | host | producer | no agent asks |
| 12 | work-request | a client request | producer | client, not agent |
| 13 | escalation, outside event | host | escalation seat | note b |
| 14 | escalation by an agent | an agent | agent asked | escalation, built |
| 15 | escalation, open alarm | host | AM | no agent asks |
| 16 | escalation, sent up | host, on time | ops manager | NO ROW, note c |
| 17 | learning-log, weekly | host | analyst | no agent asks |
| 18 | trend-watch, weekly | host (study.ts) | trend analyst | hand-over |
| 19 | consult (answer it) | the asking agent | colleague | consult, built |
| 20 | consult (talk move) | host, per talk | either side | the talk itself |
| 21 | asker's task, taken up | host | asker | consult, built |
| 22 | meeting-r1, meeting-r2 | chair's call | attendees | meeting-decisions |
| 23 | meeting-close | host | chair | meeting-decisions |
| 24 | meeting-action | chair's close | action owner | meeting-action |
| 25 | judge's revision (same task) | judge loop | maker | floor-judge |

Rows 22 to 25 are not built.

Not tasks of the app: the rehearsal road (`packages/road`), the practice
intake sessions (`packages/e2e-agency`) and the exam runs
(`packages/eval-run`) make records of their own for testing.
`pay-period.ts` only changes a task.

Notes:

- a. `marketing-strategy` is approved by the managing director. A send-back
  there reaches the maker as `changes-requested`; the `return` row names
  "the signer that returns" only, not the approver, and no row asks the
  maker to confirm an approval.
- b. A platform event (deauthorisation, data deletion) opens it; no agent
  is waiting for an answer.
- c. An alarm the account manager has not answered is sent to the
  operations manager. No step found tells the account manager how it
  ended. Whether this is a talk is the lead's call: nobody asked.
