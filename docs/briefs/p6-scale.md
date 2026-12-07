# Phase 6: fifty new clients a day

ROLE: WORKER

Three parts, one worker each, file sets apart; your kickoff
message names your part and branch. Time limit 240 minutes.
`docs/briefs/p-common.md` binds you (how you work, no live call,
keys only through the Secrets port, checks, rules, report). Report
to the lead (the session named in your kickoff message).

| Part | What | Branch |
|---|---|---|
| Q | the queue, the limits and the load proof | `claude/p6-queue` |
| O | what the operator sees of the machine | `claude/p6-watch` |
| B | sign-up, terms and payment as a seam | `claude/p6-signup` |

Read first, all parts: `docs/briefs/p-common.md` and what it
names; `docs/plan/phases.md` (phase 6); `LEDGER.md` 4be, 4bh,
4bk; `packages/worker-service/` and `packages/host-pg/` with
their READMEs; `packages/runner/` (how an agent's run is started,
bounded and costed); the engine's next steps and the
orchestrator's walk; `apps/web/` (the operator's console and the
client's set-up).

## Goal

The product takes fifty new clients in a day and carries every
client it already has, without one client's work delaying,
reading or spending another's, without passing any vendor's
limits, and with the operator able to see at any moment what is
running, waiting, failing and costing.

## Decisions already made, part Q

1. **Every agent run and every long job is a queued unit** in the
   PostgreSQL host: client, kind, priority, the earliest time, the
   attempts so far, a lease with a heartbeat. Workers take units
   with a lease (skip locked); a worker that dies loses its lease
   and the unit runs again exactly once more (acts-once keys make
   a repeat safe). Any number of worker processes may run.
2. **Fairness**: a cap on units running at once for each client
   and each kind; a client that floods waits behind others
   (round-robin by client within a priority); what a person waits
   for outranks background study.
3. **Vendor limits are data and are kept across workers**: for
   each vendor and key, the requests and tokens or units a minute
   and a day, read from the vendor's own page and dated; a shared
   counter in the database; a unit that would pass a limit is put
   back with its earliest time, never failed; a vendor's own
   "slow down" answer lowers the rate for a while.
4. **The agents run on the model provider's metered interface**
   through the runner's port, with the key from Secrets, a budget
   for each client and day (a unit over budget waits for the
   operator and says so), prompt caching used where the provider's
   page says how, and the cost of each run recorded as it is today.
   Where no key is stored, the present way of running stands and
   the answer says which is in use.
5. **Each client apart**: every query carries the client and the
   database enforces it (row-level rules in PostgreSQL, tested by
   a session that tries to read another client's rows); files in
   the object store under the client's own prefix with the same
   test.
6. **Load proof, scripted, no model**: fifty clients onboarded in
   one simulated day beside two hundred existing ones, with
   scripted agents whose runs take the time real runs took in the
   run records (state the distribution you used and where it came
   from); show the queue's depth over the day, the longest wait of
   a person-facing unit, that no vendor limit was passed, that no
   unit ran twice, and how many workers the day needs. State the
   numbers plainly, and what would break first at five hundred.

## Decisions already made, part O

1. **Health as data, shown in the operator's console**: the
   queue's depth and oldest unit by kind, runs by state, failures
   by cause in the last hour and day, each vendor's use against
   its limit, cost today by client and by vendor against budgets,
   each connector's grants about to lapse, each client's daily
   read state. One screen, and a page for a client.
2. **Alerts** are records with a severity, raised by rules that
   are data (a unit waiting past its bound, a failure rate, a
   budget at 80 and 100 percent, a vendor refusing, a grant
   lapsing in seven days); each is shown, and sent through a
   notifier port (a webhook adapter and a scripted one); none is
   raised twice for one cause.
3. **Logs** are structured, carry the client and the unit, and
   never a secret or a client's content beyond ids; a test greps
   for both.
4. **Proof**: browser tests on a scripted day with one vendor
   refusing and one budget passed; pictures looked at by you.

## Decisions already made, part B

1. **Sign-up is a flow of the client's app**: an email proved by
   a link or code through the Identity port's provider seam (the
   real provider stays behind its adapter; a scripted one for
   tests), the business's name, acceptance of the terms and the
   privacy notice by version and time (the texts are files the
   owner supplies; placeholders say so on screen), then the
   set-up that exists.
2. **Payment is a port** with a scripted adapter and one real
   adapter, for the provider you find serves UAE businesses in
   AED with cards and recurring charges and whose own pages show
   an interface with a hosted payment page (so no card number
   touches the product) and signed call-backs; say why you chose
   it and what a second needs. A client's chosen tier makes an
   order of lines (each kind of content with its count and price,
   boosting, each service) with VAT as the UAE pack states it; the
   charge is taken through the hosted page; the call-back is
   verified and acts once; work that spends starts only when the
   period is paid or the operator marks it so.
3. **Invoices** are records with numbers in sequence and the
   fields the UAE pack lists for a tax invoice; a PDF is built by
   code; nothing claims compliance.
4. **Proof, scripted**: a new client signs up, chooses a tier,
   pays through the scripted provider, work opens; a failed
   payment holds spending work and tells the client; a repeated
   call-back does nothing; a forged call-back is refused.

## Out of scope

The agents' own work; connectors; `HANDOVER.md`, `LEDGER.md`.
