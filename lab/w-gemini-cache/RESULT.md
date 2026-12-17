# Live council run: invented physio clinic, 17 Dec 2026

Command: README steps of lab/w-council, job C-0001-J001, cap USD 1.50
(order scenario set to "new": the clinic has no site).

Two councils ran, not one: the first ran to the end and was refused at
the record step ("assessment-website is not signed off", because the
stand-in intake said "upgrade" for a clinic with no site). I fixed the
intake (scenario "new") and ran again; that one was accepted.
usage.jsonl holds both (calls 1-6 the first, 7-12 the second).

| Run | Gemini calls | Input tokens | Cached | Output+thinking | Gemini USD |
|-----|--------------|--------------|--------|-----------------|------------|
| 1 (refused at record) | 6 | 43 825 | 0 | 8 997 | 0.2735 |
| 2 (accepted) | 6 | 44 499 | 0 | 8 171 | 0.2490 |

Claude seats in run 2 (Agent SDK figures): USD 0.524; run 2 total 0.78.
Cached share: 0% on both, against the 10% baseline. No call logged
`cachedTokens`. Thinking tokens: not split out in the log (they are in
the output column).
