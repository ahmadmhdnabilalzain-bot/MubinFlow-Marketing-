# Operating AI agents

Verified: 2026-12-06

Use to run the agency's AI agents as a managed workforce: logs,
budgets, retries, release queue, release levels and audit. Not for choosing
what an agent should do (see the resource-models framework).

## Run log: one record per agent run

Required fields: run id, agent, client, task or artifact id, trigger,
start and end time, model, input, output and cache tokens, cost in
AED, tool calls (name, target, result), retries, outcome (done,
failed, escalated, cancelled), release state, releaser, output link.
Keep the run id on the artifact so a published item traces to its run.

The model provider returns a request id on errors; store it, because
support asks for it [S15]. Where Claude Code runs agents, its
OpenTelemetry export gives cost and token metrics by model and agent
name, and per-request events with token counts and duration [S16].
Prompts and tool details are redacted unless you opt in [S16]; opt in
only with a retention rule, because they can hold client data.
Metric names in the OpenTelemetry generative-AI conventions are in
development status, so pin the version you use [S50].

## Budgets and caps

1. Set a token and cost budget per run, per client per month, and per
   agent per day. Done when each has a number and an owner.
2. Price runs from the provider's price list, which changes: read
   input, output and cache prices from the live pricing page at each
   quarterly review [S13]. Prompt-cache reads cost a fraction of base
   input and batch processing is discounted by half for work that can
   wait [S13]; use them for bulk, non-urgent jobs.
3. Alert at 70 per cent of a budget, hard-stop the run at 100 per
   cent [judgment]. A runaway loop is the usual cause, not demand.
4. Account-level monthly spend caps exist by provider tier; a breach
   returns an error that cannot be retried until the next month [S14].
   Keep headroom and check the tier before a campaign burst.
5. Unbounded consumption is a named risk: set input size limits, rate
   limits, timeouts and monitoring [S49].

## Timeouts and retries

- Set a wall-clock timeout per run and a maximum number of steps; the
  vendor guidance on agents names stopping conditions such as a
  maximum number of iterations [S12].
- Retry only transient failures (timeouts, overload, rate limits) and
  idempotent steps. The provider's SDK retries twice by default with
  exponential backoff, and honours a retry-after header [S15].
- Do not retry a limit that will not clear (a spend cap) [S15].
- Add jitter to the delay so many agents do not retry together; it
  cuts contention substantially [S51].
- After three failures of one step, stop and escalate with the log;
  never loop silently [judgment].
- A step with side effects (post, email, spend) is never retried
  without first checking whether the first attempt happened.

## When a cap is crossed: the arithmetic

Spend is logged as cumulative AED at the end of each hour. Find the clock
time a control should have fired by linear interpolation inside the hour:

time = hour start + (limit - spend at start) / (spend at end - spend at
start) x 60 minutes.

Example, a budget of AED 12,000 and cumulative spend 5,600, 8,900,
13,700 at 03:00, 04:00, 05:00:
- 70 per cent is 8,400: (8,400 - 5,600) / (8,900 - 5,600) = 0.85, so
  about 03:51.
- 100 per cent is 12,000: (12,000 - 8,900) / (13,700 - 8,900) = 0.65, so
  about 04:39.
- Final 18,400 is 6,400 over, 53 per cent over the cap. If retries are
  70 per cent of runs (2,170 of 3,100) the cost of retries is about 70
  per cent of the spend: AED 12,880.

The cause is the retry loop, not demand: retries share of runs first,
then the error code (429 is a rate limit), then the provider's status.

### Account-level cap

Provider spend caps are for the whole organisation: reaching one pauses
every client's agents until the month turns [S14]. Project it:

- Headroom = cap - spent. USD 12,000 - 10,900 = USD 1,100 (AED 4,040 at
  3.6725).
- Days left of headroom = headroom / daily rate = 1,100 / 280 = 3.9, so
  day 22 + 3.9 reaches the cap near day 26.
- Need for the rest of the month = days x rate = 8 x 280 = USD 2,240;
  gap = 2,240 - 1,100 = USD 1,140 (about AED 4,190).
- Any request to raise one client's cap is checked against headroom: a
  rise to AED 25,000 (about USD 1,800 more than spent) exceeds USD 1,100
  and is refused.
- Options for the Managing Director: ask the provider for a higher tier
  or limit; throttle non-urgent work to the batch interface and the prompt cache
  [S13]; hold low-priority clients' runs; do not spend through the gap.

## Send steps: idempotency and delivery checks

We send no email or WhatsApp campaigns: this is for order service mail and
for advice on a client's own sends.

A timeout on a send is unknown, not failed: the provider may have accepted
it. Never retry a send on a timeout alone [S90][S91].

1. Give each message its own key: campaign id + recipient id + message
   version, one per recipient, not per batch. Store it with the run id
   before the call, and pass it to the provider where it takes one.
2. Before any repeat, look up the key: provider message id and delivery
   status from the provider's own status callbacks or the log. Accepted,
   sent, delivered or read means do not resend.
3. A key with no accepted record is a candidate for resend, nothing more.
4. Resends go in rate-limited batches under the release of the client's
   authorised user (level 1) and a stated budget in AED.
5. Reconcile after the run: contacts targeted = received once + received
   twice or more + never. In the example: 2,600 = 2,006 + 214 + 380.

Those received once are not touched. Those received twice or more go to
the account manager for the client; no automatic apology. Watch opt-outs
and the platform's quality rating for the next days after a duplicate
send, and report both to the account manager.

## Controls that stop a run

- Caps per run, per agent per day and per client per month, enforced
  before the call, not only alerted.
- Alerts at 70 per cent go to a named on-call agent by app alert and
  email, not a shared
  mailbox (see [watch rules](../playbooks/watch-rules.md)).
- The 100 per cent stop is a kill switch: the run stops by itself.
- Retry only transient, idempotent steps; backoff with jitter; stop
  after three failures; never retry a limit that will not clear [S14].
- After a material error the sending agent is demoted to level 0 until
  review; severity as S2 or higher, blameless review in five working days
  with dated actions [S52]. Log what was stopped; tell the manager and
  account manager at once.

## Before an agent may change spend

An agent that moves money (raises or lowers a budget, changes a bid,
shifts spend between campaigns) passes every gate below, in order,
before it runs live. Rule: a failed gate stops the agent; it does not
alert and carry on. An alert is for a human to read later; a stop
holds the money where it is.

1. **Dry run:** the agent writes the change it intends, without
   applying it, and the run is compared with a human-readable expected
   change (campaign, from, to, reason). Mismatch means no live run.
2. **Input data-quality gate:** data is fresh (stated maximum age),
   the conversion feed has no gap, currency and time zone are stated
   (AED, UAE time). Fail means no change this run.
3. **Step size and daily cap,** enforced before the call, not only
   alerted: for example no single move above the stated share of a
   daily budget, and a cap on the total moved in a day.
4. **Pace alarm:** spend against the expected curve for the day; alert
   at a set share, stop at the cap.
5. **Rollback:** the previous settings are exported and restorable in
   minutes; test the restore once before go-live.
6. **Log of every change** with its reason, the inputs read and the
   gate results (see "Audit trail").
7. **Demotion to level 0** on a material error (see "Controls that
   stop a run").

The release level, limits, owner and end date come from the standing
release (LEDGER 4a). The performance side of the same question is in
`skills/performance-lead/playbooks/accept-or-constrain-automation.md`
(named only; this pack does not copy it).

## Release queue

Every agent output that leaves the agency or touches a client system
waits in one queue with: item, client, risk class, submitted time,
releaser, deadline.

- Service levels [judgment]: urgent client-facing, 1 working hour;
  standard, 1 working day; internal, 2 working days.
- Track queue age and release turnaround as flow metrics (see
  flow-metrics). An aged queue is the usual real bottleneck of an AI
  workflow.
- Releasers get the evidence: the brief, the output, the checks run.
  A release with no evidence is rubber-stamping.
- At breach, escalate to the releaser's manager; never auto-release.

## Release levels

The client's switch sets the level; the default is level 1.

- **Level 0:** agents draft only; nothing leaves the agency.
- **Level 1:** agents prepare; the client's authorised user makes every
  release (the review button is the release level, LEDGER 4a). Social
  content is also released by 48 hours of silence after the preview
  email, never for a regulated client.
  Standing releases are allowed for flows the client signed.
- **Level 2:** agents act alone inside standing releases with
  limits (budget, rates, templates, a maintenance mandate). Needs a
  written scope, caps, a kill switch and the client's
  signature on the standing release.

Never automatic at any level: spend above a limit; a reply to a
complaint or to a medical, legal or financial question; an advert in
a regulated sector without client approval on record; a change to
consent records; a contract term or a price.

Moving up a level needs 30 consecutive runs, or four weeks, with no
material error, a written scope and a rollback [judgment]. Any
material error demotes one level until reviewed. Excessive agency
comes from too many functions, too many permissions or too much
autonomy [S17]; keep tools narrow, permissions least-privilege,
releases by a person for high-impact actions, and enforce authorisation
in the downstream system, not in the model [S17].

## Audit trail

Keep for each external action: who or what acted, releaser, time,
evidence, result. Logs are append-only and readable by the Managing
Director. Retention follows the client contract and data law (see
uae.md); store references to client data, not copies, where you can.

A governance frame to cite when a client asks: Govern, Map, Measure,
Manage [S18]. Govern is cross-cutting; Map sets context and a go/no-go;
Measure monitors risk; Manage allocates resources and plans
recovery [S18].

## Failure modes and detection

- Silent cost creep: daily cost per run rising with flat output. Check
  token counts per run and cache hit rate first.
- Retry storm: many runs with the same error in minutes. Check the
  error code and the provider's status before touching the agent.
- Stale instructions: output drifts after a brand or policy change.
  Re-run the agent's test scenarios after every pack update.
- Releaser overload: queue age rises while agent output is steady.
  Reduce volume or add a releaser; do not loosen the gate.
