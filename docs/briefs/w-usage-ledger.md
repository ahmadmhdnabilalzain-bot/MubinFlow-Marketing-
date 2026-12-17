ROLE: WORKER

# Brief: every paid call recorded, from brief to final delivery

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch: `claude/w-usage-ledger`, from `claude/keen-hawking-l3f8cw`.
Push there only; no pull request. Time limit: 3 hours.

## Why

The owner (LEDGER 4la): "there should be someone recording the api
usage through the whole process all the way up to the final
delivery." Today, each worker logs spend by hand in its own
SPEND.md. One unit went over its cap and could not tell whether a
failed call was charged. Pictures were made through an ad-hoc
script in a scratch folder that nothing recorded.

## Goal and done-when

1. **One metered gateway.** Write `tools/lib/usage.mjs`. Every paid
   call goes through it: Gemini and Nano Banana via mf-gemini-relay
   and mf-google-relay, ElevenLabs, fal, Higgsfield and Runpod.
   - The callers are `tools/gemini-review.mjs` and the providers in
     `packages/media-gen`, `packages/media-studio` and
     `packages/edit-remote`. Find each call site and route it through
     the gateway. For the TS packages, a small shared recorder may
     sit in a package that they import.
   - For each call it records one JSON line: time (+04:00), job
     number, step artifact, role, provider, model, the unit counts
     (tokens in and out, images, seconds or characters), the price
     table used, cost in USD, the outcome (ok, error, timeout or
     unknown), and the request id.
   - A failed or timed-out call is still recorded, with cost
     "unknown". It is never left out.
2. **Where the lines go.** They are appended to the job folder's
   usage file, using the 4ki folder system already in the repo
   (find it). Nothing is ever deleted from that file.
3. **No call without a job.** The gateway refuses a paid call that
   has no job number and step. It also refuses a call that would
   take the job past its cap: the job's order file holds the cap,
   and the call's cost is estimated before it is sent. Lab and test
   runs use a named internal job.
4. **A named recorder.** The operations-manager is the usage
   recorder.
   - Add a `usage-report` artifact to the contract and org (producer
     operations-manager, reviewer quality-reviewer). At each signed
     step, and at final delivery, the report gives totals by step,
     role, provider and model. It flags calls with unknown cost, and
     compares the total with the provider balance wherever a provider
     exposes one.
   - Delivery (website-launch, and any final delivery) needs a signed
     usage-report in the lifecycle.
   - Update the operations-manager pack with a playbook, and the
     template, example and fixture for the artifact.
5. **No side doors.** Add a conflicts test that fails if any file
   under tools/ or packages/ calls a paid host without the gateway.
   The paid hosts are those listed in point 1. Remove or reroute any
   old hand-written SPEND logging rules from the playbooks. A
   `lab/*/SPEND.md` file may stay as history.
6. **Prices in one place.** Read the existing price tables
   (`packages/media-gen/src/*prices*`). Add Gemini and Nano Banana
   prices, citing their source pages with the date read. Use
   `tools/web.mjs` to read them.

## Live scenario (4kg)

Create an internal job. Make two real cheap calls through the
gateway: one Gemini text review, with `tools/gemini-review.mjs` on
any existing file, and one ElevenLabs or Gemini call of the smallest
size. Force one failing call, for example a bad model name. Then:
- show the usage file;
- show the refusal of a call with no job;
- show the refusal of a call over a tiny cap;
- have the operations-manager subagent write the usage-report.

File everything in `lab/usage-ledger/`. Spend at most 0.10 USD.

## Rules

- Lines of 80 characters or fewer; files about 300 lines;
  functions about 30.
- British spelling.
- Keys only through the proxy, never in files.
- No other change of behaviour.
- Do not touch `tools/visual-flow.mjs`, `tools/lib/step-loop.mjs` or
  website artifacts; another worker owns them.

## Checks

- `pnpm install --frozen-lockfile`
- `pnpm -r typecheck`
- `npx vitest run` in each changed package
- `node --test tools/*.test.mjs`
- `npm run -s check:a`
- `npm run -s gen:check`
- `node tools/check-lines.mjs`
- `node tools/validate-pack.mjs skills/operations-manager`

## Report

The files changed; every call site routed through the gateway; the
live run output; the checks; the cost.
