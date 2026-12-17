# Live run 3 (job INT-floor-guidelines-2, gemini-4-neon, role creative-director)

Date 2026-12-17. HELD, no guidelines written.

Study: 26 files, 89 sites, 22 sectors. Draft in parts: the general
guidelines, then 5 batches of sectors.

- Calls 1 to 3 (general, batch 1, batch 2) answered: USD 1.126.
- Batch 3 (7 sectors): four calls (two tries, twice) failed with relay
  HTTP 524, cost "unknown" in usage.jsonl. The run was held.
- Claude checker: never reached (no draft to check): USD 0.

Why: the model's answer for a batch is about 18k tokens (most of it
thinking), so a call runs past the relay's time limit. Smaller batches
and the thinking limit of w-gemini-cache are the fix; no code is wrong.
