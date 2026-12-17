# Ceilings measured for the council's seats (LEDGER 4mq)

Sources: `members.jsonl` of lab/lead-family-council, lead-family-council2,
lead-family-council3 and lab/w-gemini-cache/runs/invented, joined to the
`usage.jsonl` of each run by cost (the Gemini seat). Ceiling = 1.5 x the
largest measured.

| Phase | Gemini out tokens (max) | Run | Ceiling | Claude ask USD (max) | Run | Ceiling |
|---|---|---|---|---|---|---|
| brainstorm | 5753 | lead-family-council | 8630 | 0.1176 | lead-family-council3 | 0.1764 |
| draft | 11764 | lead-family-council | 17646 | 0.1524 | lead-family-council3 | 0.2285 |
| review | 5520 | lead-family-council | 8280 | 0.1163 | lead-family-council | 0.1745 |
| distinct | 9505 | lead-family-council | 14258 | none (judge is Gemini) | | 0.1745 (review's) |
| bench | 620 | w-gemini-cache | 930 | 0.0112 | w-gemini-cache | 0.0169 |

The runs before the thinking limit (lead-family-council) are kept for the
checking phases: a call that wins the cache goes without a thinking limit
(review-config.ts), so those are the sizes it can write.

Preflight of the family order (lab/lead-family-council3/run/order.json,
job INT-council, 17 Dec): total USD 5.78 (Gemini seat 2.34, each Claude
seat 1.40, two slips 0.63; both refill rounds are USD 2.61 of it).
