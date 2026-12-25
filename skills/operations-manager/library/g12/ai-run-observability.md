# Agent observability and cost

Verified: 2026-12-14

Read when running agents in production: you need to see what each run
did, what it cost, and when it went wrong. Not legal advice; logs may
hold personal data, so retention follows the contract and the data
protection law [S6714].

## Rule

Every agent run leaves a trace: run id, task, client, prompt version,
model id, tool calls with inputs and outputs (redacted), tokens,
cost, time, result and the sign-off outcome. If a run cannot be
traced, it cannot be fixed or billed.

## What to record and watch

- Per run: the fields above.
- Per day per task: runs, failures, retries, median and 95th percentile
  time, cost per run, share needing rework, sign-off pass rate.
- Alerts: cost per day over 1.5 times the 7-day average, retry loops
  (same call over 3 times in a run), failure rate over the error
  budget, a tool returning empty results, a model-id change.
- Cost dashboards by client and task feed
  [cost per piece](../../playbooks/cost-per-piece-and-messages.md).

## Tooling choices

Langfuse traces and evaluates LLM applications, tracks usage and cost,
and can be self-hosted by Docker Compose or Helm; the code is MIT
except its ee folders [S6704]. Settings: a project per client, API
keys per agent, a retention period, masking of personal data before
logging, a user and role list, backups of its database (see
[restore drill](restore-and-recovery-drill.md)). Uptime Kuma (MIT)
checks that services answer and alerts you [S6708]; point it at a
health page of each workflow and tool. Alternatives: write structured
JSON logs to files and query them with a script, which suffices for
one agent.

## Trace review routine

Daily, sample 10 runs plus every failed and every expensive one; weekly,
read 5 whole traces end to end; every miss becomes a test case in
[prompt and eval ops](prompt-and-eval-ops.md).

## Trap

Logging full client documents "to debug". Log ids and redacted
excerpts; keep raw text only in the client workspace.

## Choosing

- Self-hosted trace tool: fits 3 or more agents and a person who can
  run it. Not for one agent. Why not a hosted tracing service for
  client data: data leaves the agency; hosted plans need the owner.
- Plain structured logs: fit one or two agents. Why not beyond that:
  no cost views or search.
- Uptime checks: fit every workflow with an external trigger.
