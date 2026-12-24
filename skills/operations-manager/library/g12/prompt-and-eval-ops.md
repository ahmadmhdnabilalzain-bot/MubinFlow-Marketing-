# Prompt, model and evaluation operations

Verified: 2026-12-14

Read when an agent's prompt, model, tool or knowledge changes, when
quality drifts, or when a new model is offered. Not legal advice.

## Rule

A prompt, a model name, a temperature and a tool list are code. They
get a version, a change note, a test set and a rollback. No change
reaches production without passing the test set the old version passed.

## Versioning

- One folder per agent task: `prompt.md`, `config.json` (model id,
  settings, tools), `tests/`. Version by git commit; tag each
  release `agent-task-vN`. Pin the exact model id; never "latest".
- Change note: what changed, why, which tests moved, who approved.
- Rollback: re-deploy the previous tag; test that the rollback path
  works once a quarter.

## Regression evaluation

1. Build a test set from real work: start with 30 cases, covering
   normal, hard, edge and known past failures; add every production
   failure as a case [judgment].
2. For each case write the check: exact (a format or a fact), rule
   based (a script), or graded by a rubric (a second model or a person
   using the rubric). Prefer the first two.
3. Run old and new on the same cases; compare per case, not only the
   average. A new version that fixes five and breaks one needs the one
   looked at.
4. Gate: no case that passed before may fail; the pass rate on the
   fixed core is 100%, on the graded set at least the old rate.
5. Model-graded checks: calibrate against a person on 20 cases; if they
   agree less than 80% of the time, do not trust the grader [judgment].

Tool: promptfoo (MIT licence) runs a test set against several prompts
or models from a config file and compares the outputs [S6705]. Write
the cases and assertions in the config file, keep it in the task
folder, and run it in CI before merge. Settings to fix: the model id,
temperature 0 for checks that need repeatability, a case timeout,
a cap on cost per run.

Trap: tuning the prompt to pass the test set (overfitting). Keep a
hold-out third of the cases that nobody tunes against.

## Error budgets and drift

Set a quality target per task (for example 95% of outputs pass the
sign-off check first time). The budget is the allowed misses per
month. Spend it on changes; when it is used up, freeze changes
and fix. Run the fixed test set weekly against the live model id:
vendors change models behind a name, so a drop with no change of
yours points to the model.

## New model checklist

Cost per task on the test set; pass rate against the old; latency;
data terms (where data goes); behaviour on Arabic cases; rollout to
one client's work for a week before all.

## Choosing

- Exact and rule checks first: fit format, numbers, banned words. Not
  for tone. Why not model grading everywhere: it drifts and costs.
- Rubric grading by a model: fits tone and completeness once calibrated.
  Why not without calibration: it rewards length.
- Second-agent review: fits the 20-case calibration and new task types.
- Shadow run (new version beside old, only old is used): fits risky
  changes. Why not a straight switch: no safe comparison.
