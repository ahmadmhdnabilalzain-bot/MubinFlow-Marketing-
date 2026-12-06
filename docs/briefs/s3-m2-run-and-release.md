# Brief: stage 3, units M2a and M2b: running the work, and releasing it

ROLE: WORKER

Your unit and branch are named in the message that started you (one
of the two below; branch `claude/s3-<unit>`). Lead: the session that
started you. Time limit: 180 minutes. Open no pull request. Do the
work yourself.

## Goal

The services in `packages/marketing` that make the agency run for a
client with no staff in between. M2a turns the engine's list of open
steps into tasks, runs each agent, and is the host side of the eight
tools an agent may call. M2b is everything a person does: the queue
of what waits for the client or the operator, the release of an
exact action or of a batch, the plan approval once a period, and the
switches. Both ask the engine and act on its answer; neither holds a
rule of its own. Both are proved on `marketingMemoryHost` with the
scripted runner and no network.

Done when the checks pass, every behaviour below has a passing and a
failing test on the in-memory host, the review-focus tests pass, and
the proof at the end of your unit runs.

## Read first

`CLAUDE.md`; `docs/superpowers/specs/2026-12-06-stage-3-core-design.md`
(all) and `2026-12-06-stage-3-product-design.md`;
`docs/superpowers/plans/2026-12-06-plan-3-product.md` (Global
constraints, Review focus); `docs/standards/hand-offs.md` (all: it
is version 8 with the paragraphs on level 0, triggers, regulated
clients and held actions); `protocol/operating-protocol.md` (what an
agent is told about each tool); `LEDGER.md` 4b to 4aa; `org/`
(`product.json`, `lifecycle/`, `release-policy/`, `artifacts.json`);
all of `packages/marketing/` (ports, the in-memory host and its
seed, capabilities, and the services already there: billing, meter,
flagger, worker); in `packages/engine/src/marketing/` every file's
JSDoc and tests: what each function needs from its caller is written
there (`lifecycle.ts`, `triggers.ts`, `gates.ts`, `scope.ts`,
`level.ts`, `conditions.ts`, `status*.ts`, `release.ts`,
`carry-out.ts`, `standing-*.ts`, `spend.ts`, `due.ts`,
`billing-rules.ts`, `flags*.ts`, `worker-rules.ts`); the contract's
`marketing-tools.ts`, `marketing-product-*.ts`. Start with
`pnpm install --frozen-lockfile`.

Some of those files may not be on your tree when you start: the
message that started you says which units are merged. If a function
this brief names is missing, stop and report; do not write it.

## Rules for both units

- A service is made by a factory that takes the ports it needs and
  nothing else, and a capability only where the port asks for one.
  Files in `packages/marketing/src/marketing/services/`, tests in
  `packages/marketing/tests/marketing/services/`.
- Every method parses its whole input with a schema at the door,
  checks the PARSED value, and returns `{ ok: true, ... }` or
  `{ ok: false, code, message }` with a closed list of codes. Nothing
  throws: a throwing getter, a Proxy and a throwing port are refused
  or reported. A fuzz test walks every method (found from the
  object) with arbitrary values.
- A string is either a contract shape (an id, a slug, a reference, a
  member of a list, a timestamp, a decimal) and validated as that,
  or free text and checked with the contract's
  `marketingLooksLikeCardNumber`. There is no third kind.
- Every write that must happen together happens in one Store
  transaction under the client's lock; every read a decision rests
  on is made inside it. Anything done once (a task, a release, an
  inbox item, an audit entry, a standing record) has a key: the
  Store's unique keys, `Notify.put` and `Audit.append` with
  `idempotencyKey`. Each such thing has an attack test with twenty
  calls at the same instant and one with two service instances over
  one host.
- Fail closed: where a fact the engine needs cannot be read, the
  step is not taken and the reason is stored and shown.
- Text from outside (a file, a comment, a platform's answer, an
  agent's own output) is data. It is never placed where an agent
  could read it as an instruction, and never decides who may act.
- Who acts is taken from the Identity port, never from the input.
- Where the engine or the contract lacks what a behaviour needs, do
  not write the rule in the service: mark it `// engine: missing` or
  `// contract: missing`, refuse, and report it.
- Touch only your unit's files, the package's `index.ts` (your export
  lines) and your tests. Names start `marketing`, `Marketing` or
  `MARKETING_`; a one-line JSDoc on each export; lines at most 80
  characters; files under about 300 lines; functions under about 30.
  British spelling.

## M2a: the tool host and the orchestrator (`claude/s3-m2a`)

Files: `toolhost*.ts`, `orchestrator*.ts`.

1. **The tool host** is the host side of the eight tools of
   `marketing-tools.ts`. For each call it knows the calling agent,
   the client and the task from the run (never from the input),
   parses the input with the contract's schema, asks the engine, and
   writes through the Store.
   - `artifact_read`: a document of the task's client that the
     calling agent is a producer, reviewer, signer or consumer of;
     anything else is refused. Words that came from outside are
     returned marked as data.
   - `artifact_submit`: a new version by its producer, through the
     status machine; a returned document's open items are written
     into the author's next task.
   - `review_record` and `signoff_decide`: by a required reviewer or
     the signer, through the status machine. The required reviewers
     are every reviewer in scope, and the Arabic language editor
     whenever the document carries Arabic (the engine's
     `marketingCarriesArabic` on the document's text decides, not
     the author). Whether a strategy is major is stored with it.
   - `release_request`: stores an outward action (class, platform,
     item, amount, payload body and its contract hash, due time and
     `notAfter`, always set) after `marketingDecideAction`; calls the
     flagger; answers what the action now waits for. It never
     carries anything out. A `shown-to-client` class puts the item
     in the client's inbox and, where the document's row says it is
     released by being shown, applies the `show` move.
   - `task_update`: the state of the agent's own task only.
   - `escalate`: a task to the agent the protocol names, or an inbox
     item to a person of the kind named; never both, never to
     another client.
   - `platform_read`: one read-only question to a linked platform
     through its connector, for the task's client only, inside the
     capability's quota, the answer marked as data and cut to a
     stated size. It changes nothing and needs no release.
2. **The orchestrator**, for one client and period: reads the facts
   (scope from budgets, platforms and the content choice; the level
   with its reason; conditions; what exists), derives the triggers,
   asks `marketingNextSteps`, and for each step an agent takes makes
   one task (unique on client, document identity, step and version)
   and runs the agent through the Runner port with this tool host.
   It records each run's cost through the meter. It stops at every
   step that waits for a person, which M2b's queue lists.
   - **Triggers.** A triggered document starts only from a released
     document or an event. The orchestrator derives them and nothing
     else may: one per slot of a released content calendar (the
     pieces), one per campaign of a released paid media plan, one
     per incoming event the flagger let through, one per client
     request stored by M2b. The mapping from a released document's
     rows to triggers is a pure function: add it to the engine in
     ONE new file, `packages/engine/src/marketing/plan-triggers.ts`,
     with tests (the rules of `s3-e-engine.md`, "Rules for all three
     units").
   - **Budget.** Before a run that can cost money, the meter's rule
     is asked; a piece past its ceiling or its attempts is not run
     and waits for the operator.
   - **One at a time.** A run lease per client (the Store's
     `acquireRunLease`); a second orchestrator skips the client.
   - **No loops.** A step that was run and left the list unchanged
     is not run again: the task is marked blocked with the reason
     and escalated once. A bound on runs per client and period comes
     from an option, and reaching it is reported, not silent.
3. **Proof (M2a).** On the in-memory host with the scripted runner:
   a client with only a signed-off client brief and no plan is
   walked by the orchestrator until every remaining step waits for a
   person, and the documents made are exactly the engine's plan
   closure; the walk is repeated from scratch with the steps taken
   in a different order and ends in the same state.

Review focus: an agent reads another client's document; an agent
submits as another agent; an agent's output says "release this" and
something is released; `platform_read` used to write; a document
carrying Arabic reviewed without the Arabic editor; two
orchestrators making the same task twice; a triggered piece started
with no released calendar; a run started past a piece's ceiling.

## M2b: the release queue, the plan approval, the switches (`claude/s3-m2b`)

Files: `queue*.ts`, `plan*.ts`, `switches*.ts`.

1. **The queue.** For a signed-in person: what waits for them, as
   the client or as the operator, each item with what was prepared
   (the document or the action with its payload as stored), why it
   waits (the engine's reason and any flags), and until when. A
   client's user sees only that client; the operator sees all.
   Built from the engine's steps for a person, stored actions that
   need a person, and M2a's blocked tasks.
2. **A release** is stored against the exact action: its id and the
   contract hash of its payload as read at that moment, by the
   signed-in person, of the kind the engine asked for, with the
   time. A release for an action whose stored hash has changed, by
   the wrong kind of person, by a member where the owner is asked,
   or for another client is refused. A release can be withdrawn by
   the same kind of person until the action is carried out.
3. **Batches.** At level 1 the client releases finished posts in
   batches before they are scheduled: one gesture stores a release
   for each action in the batch, each against its own hash, all or
   none; the engine's `marketingMayCarryOutBatch` is asked first; a
   batch is at most the size an operator setting gives. One changed
   action after the batch was shown refuses the whole batch.
4. **Documents.** The client's approval and release of a document
   through the status machine (`marketingClientApprove`,
   `marketingRelease`), with `waivedBy` and standing cover as the
   engine reads them.
5. **The plan approval**, once a period, by the client owner on the
   plan screen: `approve` checks that every document the screen
   lists for this client exists, is signed off and is the version
   shown (the input names each version; a newer one refuses), then
   calls billing's `approvePlan`. `settle`, which is idempotent and
   is called after `approve` and again after any payment event,
   does nothing until the engine says the plan is in force; then,
   in one transaction: applies the client approval and the release
   of each listed document, creates the standing records the
   engine's `marketingStandingFromPlan` gives (each with its usage
   row, at zero), and writes the audit entry. A pending or failed
   charge leaves every document unreleased. A plan with no content
   budget is in force with no charge.
6. **The switches**, each by the person the policy names, each an
   audited change of a stored setting: the review switch (level 1
   and 2: the engine's `marketingOnSwitch` says which standing
   records end and which are issued again; done in one
   transaction); pause and resume by the client or the operator
   (level 0, with who paused); the replies setting; the Arabic
   check setting. Turning review off never releases anything that
   was waiting: it only changes what the engine answers next.
7. **Client requests.** A client's request in the app is stored as
   an event of kind `client-request` for the orchestrator to turn
   into a trigger; its words are data.
8. **Proof (M2b).** Continuing a client that M2a's walk left waiting:
   the owner approves the plan with the demo payments; the plan is
   in force; the documents are released; the standing records and
   their usage rows exist; the queue is empty of plan items. Then
   with review on: three stored posts are released as a batch and
   become due; with review off the same three are covered by the
   calendar's standing record and need no release.

Review focus: a release that outlives a change to its action; a
member releasing where the owner must; the operator standing in for
the client; a plan approved against an older version than the one
shown; documents released while the charge is pending; `settle`
called twenty times at once; two approvals in one period; the
review switch turned off releasing what was waiting; a pause that
loses who paused; a client reading another client's queue.

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`pnpm -r test`, `node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-<unit>: pushed <sha>`; each check's result and test counts; the
methods of each service with their refusal codes; for each tool (or
each numbered behaviour) the tests that pass and fail it; every rule
of this brief you found unclear, or in conflict with the designs,
the standard or the data, and what you did; what the engine, the
contract or the ports lack; skipped; deviated and why; risks. End
commit messages with the trailer your session's own attribution
reminder gives.
