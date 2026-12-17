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

## Why 0% cached (probe, 17 Dec; raw in probe/probe-1.txt, probe-2.txt)

- The relay passes `cachedContentTokenCount`; implicit caching works
  on a repeated prompt 4 s later (13 141 of 15 198) and 1 s later
  (3 810 of 5 867) when the request has no `thinkingConfig`.
- With `thinkingConfig {thinkingLevel: low}` the same repeat read
  nothing from the cache. So the council's 0% comes from the thinking
  limit, not from the order of the prompt or the gap between rounds.
- Kept: the limit. Low thinking saves about USD 0.15 a call on Neon
  (about 9 900 thinking tokens at USD 15 a million); the cache would
  save about USD 0.03 a call on an 11k-token packet. The stable-first
  order stays, so the cache works the day the model allows both.
- Probe cost: USD 0.18 of the job's USD 0.20 cap.

## The choice per call (lead's rule, in code)

`reviewConfig` (packages/media-gen/src/review-config.ts): a call goes
without `thinkingConfig` when the start it shares with a request of
the last 5 minutes is at least 4 096 tokens and reading it from the
cache saves more than the thinking limit does:
prefix tokens x (3.00 - 0.15) micros > 148 500 micros (9 900 thinking
tokens x 15). Break-even: about 52 000 prefix tokens. The council's
11k packet saves about 31 000: thinking limit. The floor study
(about 78 000) saves about 222 000: cache. The figure, the minimum
and the window are in org/gemini-limits.json. Tests pin both cases.
Probe numbers: above and probe/probe-1.txt, probe-2.txt.

## Creative work keeps default thinking (lead, 17 Dec)

`org/gemini-limits.json` lists `creativePhases` (brainstorm, draft,
concept-draft) and `checkingPhases` (review, refill-review, distinct,
bench, floor-judge, media-review, concept-bench, floor-guideline).
Every `geminiReview` call names its phase; a creative phase is sent
with the output limit only, never `thinkingConfig`; a checking phase
follows the price rule; a phase in neither list throws. Note: the
code's `concept-bench` call scores our five against the owner's (a
check), so it is listed under checking; if a drafting call is added
under that name, move it by editing the list.
