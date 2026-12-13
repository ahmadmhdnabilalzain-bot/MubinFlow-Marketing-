# Example: expected attempts for a sweets film (fictional)

Verified: 2026-12-13

Client: Zahrat Al Lamar Confectionery, an invented sweets maker in
Sharjah. A film of three shots. Figures are invented.

## Method, step by step

1. Take p for each shot as the share accepted first time x the share
   that survives later steps. The audit records later failures only
   for shot 2.

| Shot | First time | Survives later | p |
|---|---|---|---|
| 1 box on a table, reference photo | 0.9 | 0.9 | 0.81 |
| 2 syrup pour, redesigned | untested | not measured | re-pilot |
| 3 hand lifts a piece, 6 tries | 0.5 | not measured | 0.5, bound |

2. Shot 2 was redesigned, so its old rate is untested: re-pilot it
   before it enters the plan. Shot 3 rests on 6 tries, under ten:
   write "3 of 6, exact 95 per cent lower bound 0.12", not 0.5. "Not
   measured" later failure means the stricter reading: use 0.5 x 0.8.
3. Stop numbers use the full p, written before the first attempt. Shot
   1: 1 - 0.19^n reaches 0.9 at n = 2; stop after 2. Shot 3: p = 0.4,
   1 / 0.4 = 2.5, above 2: not ready; take the hand out of shot.
4. Upload tool per shot: only shot 1 uploads a reference photo and
   needs the file tool. Shots 2 and 3 need no upload.

## The finished output

Plan note: shot 1 ready, attempts 2, stop after 2, file tool. Shot 2
held for a re-pilot. Shot 3 not ready; reframed without the hand. A
later failure for shots 2 and 3 is "not measured".
