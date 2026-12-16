# Live run: the usage gateway (LEDGER 4la, 4kg)

Run on 16 Dec 2026, internal jobs, keys through the proxy.

- `run-1.txt`: refusal with no job; refusal over a tiny cap
  (USD 0.0001); a forced failing call (bad model name, HTTP 404); one
  ElevenLabs call of one short phrase.
- `run-2.txt`, `review-ok.md`: Gemini review through
  `tools/gemini-review.mjs` (role operations-manager, one word asked).
- `jobs/internal/INT-usage-ledger-lab/usage.jsonl`: the three lines the
  gateway wrote. `jobs/internal/INT-usage-ledger-tiny/`: nothing sent.
- `usage-report-tool-output.md`: `tools/usage-report.mjs` output.
- `usage-report.md`: the operations-manager subagent's report, which
  checked the tool's sums against the file.

Cost: USD 0.0163 (review) + 0.00004 (voice); the failed call 404, cost
unknown, held nothing. Total well under the USD 0.10 allowed.
ElevenLabs' subscription read answered 401, so no balance was compared.
