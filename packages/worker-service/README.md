# @payroll/marketing-worker-service

One long-running process that takes every client forward. It does the
agents' steps for each client, never a person's part, and can be killed
and replaced or run several times at once.

## What a tick does

1. For each client, in the order they were last served (the longest
   waiting first): approves by silence the pieces whose preview has
   waited past the client's window; runs the jobs that are due.
2. Walks each client that has steps for an agent with the
   orchestrator, several clients side by side, within the limits.
3. Runs what the action worker has due.
4. Writes the heartbeat and each client's status.

`createService({ host, jobs, records })` gives `tick()` and
`run(signal)`. `pilotHost(pilot)` is the host over the pilot's
folder; `pnpm --filter @payroll/marketing-worker-service serve <folder>`
runs it until SIGINT or SIGTERM.

## Limits (settings, `src/settings.ts`)

Steps at once for a client 6, in all 12; agent runs a day for a client
100 (by the Gulf date); runs in one turn of one client 24, so that one
client cannot hold the process while another waits. Past a limit the
rest waits and the status says why. The turn's cut is made quietly: a
bound the service chose tells the operator nothing.

## Safe with several processes

The orchestrator holds a client for a walk by a run lease (purpose
`orchestrator`), renewed while the walk runs. A second process finds it
held and leaves it (`held by another process` in the report); a lease
whose holder died is taken after it lapses and the step runs once more
from its start. Each job holds a lease of its own (`job-<id>`), so one
process runs a job at a time. The lease is the client's, not each
step's: the orchestrator's lease is per client.

A search order has one holder at a time (`src/order-lock.ts`), so the
tick and a client's act never write over each other. A campaign start is
on record before it is sent; one with no answer is not sent again and is
filed for the account manager to look up.

## Approved pieces become posts (`src/approved-posts.ts`)

Each released design or video deliverable with a rendered file becomes a
post at its calendar slot, with an action held for the client. The
words are the released copy, whole; a set goes whole or not at all. A
newer release moves a post nobody has answered; after an answer it needs
a new hold. A slot just past moves to the next day at the same hour. A
piece that cannot be a post is filed once for the account manager.
Nothing is sent from this step.

## Silence approves a piece

The rule is the engine's, `marketingSilenceVerdict`: a piece whose
preview waited longer than the client's window (24 hours unless the
client changed it; `"never"` allowed) is approved. Never: the
recommendation, a budget, the plan, a document that is not a piece, a
client whose public pieces a person must release. The service makes the
move on the document with the name "Silence rule", the proof
`approved-by-silence: window W h, waited H h`, an audit entry, and a
notice to the client's owner. The document's release that follows an
approval by silence is made the same way; the release of an action on a
platform is never touched.

The wait is counted from `shown` (a record the application writes when
it shows the preview, see Joins), else from the first moment the
service saw the piece wait, whichever is later.

## Jobs by the clock (`src/jobs-table.ts`)

Read each linked platform's figures of the day before (6:00); read a
post's figures 72 hours after it went out; start the weekly trend watch
(Mondays, 7:00); refresh the rivals' study each quarter (5:00); run the
action worker's due actions every tick. Hours are the client's own
(`client-rules`, default Asia/Dubai). A missed slot is made up when the
service is back. A failed job is tried again after 15, then 60 minutes;
the third failure is reported to the operator and the slot is given up
until the next. "Not connected" is a state of its own, not a failure.

## What the console reads (`ServiceRecords`)

`heartbeat/<process>` (running, waiting and why, last error, alive
for), `client-status/<client>`, `job-state/<client>/<job>` (state, last
run, last error, next try). `fileRecords(folder)` keeps them as files
written whole then renamed.

## Joins other units must make

- `JobPorts` (`src/types.ts`): platform readers and the store of daily
  figures. `unjoinedJobs()` answers "not connected" until then.
- The window is read from the client settings field
  `silenceApprovesAfterHours` (1 to 720, null never, absent 24) once the
  contract holds it; until then `client-rules/<client>` `{ silenceHours,
  timeZone }` stands in (and gives the time zone).
- `shown/<client>/<artifact>/<version>/<key>` records `{ at }`, written
  by the application when a preview is shown.
- A host over the application's store instead of the folder host
  (`ServiceHost`).
