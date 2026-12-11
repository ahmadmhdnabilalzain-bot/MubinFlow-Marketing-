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
  release (the review button is the release level, LEDGER 4a).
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
