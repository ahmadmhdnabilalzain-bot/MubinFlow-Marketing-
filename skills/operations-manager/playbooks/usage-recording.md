# Playbook: usage recording

Verified: 2026-12-16

## Trigger

A step of a job is signed off, or the job reaches final delivery
(`LEDGER.md` 4la). You are the usage recorder: no step closes and no
delivery goes out without a `usage-report` you wrote from the record.

## Inputs

The job's `usage.jsonl` in its folder (`LEDGER.md` 4ki), the cap in
the order record (`capUsd`, mirrored in `order-file/cap.json`), the
price file `tools/lib/usage-prices.json`, and, where a provider shows
one, its balance.

## How the record is made

Every paid call of the agency (Gemini and Nano Banana through the two
relays, ElevenLabs, fal, Higgsfield, Runpod) goes through the metered
gateway `tools/lib/usage.mjs`. Nobody logs spend by hand. The gateway:

- refuses a paid call with no job number or no step;
- refuses a call that would take the job past its cap, using the
  estimate it makes before sending;
- adds one line to the job's usage file for each call, whether it
  worked or not: time (UAE), job, step, role, provider, model, units,
  price table, cost, outcome and request id;
- writes cost `unknown` for a call that failed, timed out or got no
  answer, because the provider may still have charged it; the cap holds
  such a call at its estimate until a person resolves it.

The host hands the gateway each step's job number, step and role (the
runner wraps every task, with `jobs.root` in the host configuration),
and writes the order record's `capUsd` into the job folder before the
step starts. The file is only ever appended to. Lab and test runs use a named
internal job (`INT-<name>`), never no job.

## Steps

1. Read the whole usage file for the job, not a sample. Done when the
   number of lines is the number you will report as calls.
2. Run `node tools/usage-report.mjs --job <job> --root <jobs folder>
   --at step --step <artifact> --balance` (use `--at delivery` at final
   delivery). It gives the totals by step, role, provider and model,
   and a row for every call of unknown cost. Done when each group adds
   up to the total calls.
3. Read the unknown rows. A timeout may be charged: ask the provider's
   usage page or the relay's owner; until it is settled the row stays,
   and the report says so. A call failed with an error status is not
   assumed free either [judgment].
4. Compare the total with the balance the provider shows. ElevenLabs
   shows characters used on the whole account; Runpod shows a balance;
   the Google relay shows none. A gap is stated with its likely cause,
   for example other jobs on the same account. Never write "matches"
   without a reading.
5. Compare the total with the cap and with the cost model. Over the cap
   cannot happen through the gateway; if the file shows it, a call went
   round the gateway: raise it as an incident
   ([incident response](incident-response.md)).
6. Fill the [usage-report template](../templates/usage-report.md), send
   it to the `quality-reviewer` and then to the `managing-director` for
   sign-off. At delivery the `website-launch` needs it signed first.

## Failure modes

- Reporting from the step records' cost column instead of the usage
  file: the record can miss a call, the file cannot.
- Leaving out a failed call because no money was seen to leave.
- Writing "matches" for a provider that shows no balance.
- Raising a cap to let a refused call through without the owner's say:
  only the owner approves more money (`CLAUDE.md`).

## Effort

Fifteen minutes a step when the file is clean; an hour at delivery when
a call of unknown cost has to be chased.
