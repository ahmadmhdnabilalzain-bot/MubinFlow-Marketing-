# Cache probe (17 Dec): raw output in probe-1.txt

Prompt about 15 200 tokens (larger than planned), one call a line,
cap USD 0.10 held by the meter (the 4th call was refused by it).

| Call | thinkingConfig | cachedContentTokenCount |
|------|----------------|-------------------------|
| A1 | none | absent (first sight) |
| A2 (same bytes, 4 s later) | none | 13 141 of 15 198 |
| B1 (new bytes) | thinkingLevel low | absent (first sight) |
| B2 (same bytes) | thinkingLevel low | not run: cap reached |

So: the relay passes `cachedContentTokenCount`, and implicit caching
works through it on a repeated prompt 4 s later. Whether
`thinkingConfig` defeats the cache is not yet shown (B2 not run).
