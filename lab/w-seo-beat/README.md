# w-seo-beat live run (LEDGER 4kg, 4nj), 2026-12-17

- `rivals/`: notes from the public pages read with `tools/web.mjs`.
- `measure-*.mts`: the run on the five rivals and mubinflow.ae
  (`node --import tsx lab/w-seo-beat/measure-run.mts`), output
  `measured.json`, table `measured.md` (`node lab/w-seo-beat/table.mjs`).
- `ai-run.mts`: the 10-question AI-answer run; `ai-answers.json`,
  `ai-usage.jsonl` (the metered gateway's lines: five Gemini calls
  refused with 423, no Gemini spend), `ai-run.log`.
- `planted-faults.md`: faults planted, seen failing, removed.
- `scorecard.md`: the report. `tools-tests.log`: the full tool tests.
