# Spend: landing concepts (cap 1.00 USD)

Prices (Google prepay): Nano Banana 3 USD 1.5 per million input tokens,
30 per million image tokens, 7.5 per million thinking tokens. Gemini 4
Carbon USD 4 in, 20 out per million. Costs from reported usage.

| Call | What | USD |
|---|---|---|
| 1 | Distinctness check, round 1 (Gemini 4 Carbon) | 0.1544 |
| 2 | Distinctness check, round 2 (Gemini 4 Carbon) | 0.1509 |
| 3 | Picture c1 (Nano Banana 3, 2K, 16:9, thinking high) | 0.1146 |
| 4 | Picture c2 (Nano Banana 3, 2K, 16:9, thinking high) | 0.1032 |
| 5 | Picture c3 (Nano Banana 3, 2K, 16:9, thinking high) | 0.0896 |
| 6 | Picture c4 (Nano Banana 3, 2K, 16:9, thinking high) | 0.1334 |
| 7 | Picture c5 (Nano Banana 3, 2K, 16:9, thinking high) | 0.0894 |
| | Pictures subtotal | 0.5302 |
| 8 | Ranking, first try: relay HTTP 524, no answer (cost unknown) | ? |
| 9 | Ranking, retry (Gemini 4 Carbon, 40,206 in, 7,333 out) | 0.3075 |

Known total: 1.1430 USD (0.1544 + 0.1509 + 0.5302 + 0.3075), which is
0.14 over the 1.00 cap in the brief. Causes: pictures at thinking
"high" (as the generation specialist advised) cost 0.53, not about
0.35; the ranking with ten pictures cost 0.31. The failed ranking
call may also have been charged. The lead should check the relay.
