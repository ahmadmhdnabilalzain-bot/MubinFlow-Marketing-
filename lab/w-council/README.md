# w-council: the concept council (LEDGER 4lm steps 3 and 4, 4lp)

Entry point: `marketingRunCouncil(input, members, options)` in
`packages/marketing/src/marketing/services/council-run.ts` (exported by
`@payroll/marketing/marketing`). It always returns a record
(`MarketingCouncilRecord`, `packages/contract/src/marketing-council.ts`):
`accepted` with the five, or `refused` with the reason.

- Members: `marketingClaudeCouncilMember` (`packages/runner`, over an
  agent's own `agent.md`; model chosen by the council's seat),
  `marketingGeminiCouncilMember` (`packages/media-gen`, over the relay).
- Core: `marketingReadCouncilCore(root, { sector, stage })` (runner)
  reads `skills/website-guide` and `marketingBuildCouncilCore` chooses.
- `run.mts <client-zero|invented>`: the live run. `inputs.ts`: its two
  inputs. `runs/<name>/`: record, the five, per-member answers, the
  agents' own events. `attempts/`: earlier live runs that were refused
  (kept: they are what showed the faults that were then fixed).
- `faults/run-faults.mjs` plants one fault at a time and runs the
  council tests; `faults/faults.md` is its last output.
- `jobs/internal/INT-council/usage.jsonl`: every metered Gemini call.
  Claude costs are those the Agent SDK reports, in each `record.json`.

Run: `NODE_USE_ENV_PROXY=1 MF_JOBS_ROOT=$PWD/lab/w-council/jobs node
--import tsx lab/w-council/run.mts client-zero` (the job's cap file is
`jobs/internal/INT-council/order-file/cap.json`).
