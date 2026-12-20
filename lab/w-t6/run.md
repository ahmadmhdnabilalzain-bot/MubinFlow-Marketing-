# W-T6: the rules block as a cacheable prefix, 2026-12-20

`node lab/w-t6/live.mjs` made three real Sonnet calls (cap USD 0.3,
about USD 0.18 spent). `trace.txt` is the gateway's usage lines.

| Call | Agent | Cost USD | Read from cache | Written to cache |
|---|---|---|---|---|
| 1 | copywriter | 0.0820 | 0 | 20490 |
| 2 | copywriter | 0.0166 | 16770 | 3721 |
| 3 | web-developer | 0.0820 | 0 | 20489 |

- Before (W-T5, rules after the call's own system, same Sonnet, a
  one-line task): USD 0.0678 for the reader, and every call paid full
  price.
- After: the first call of an agent pays full price; its next call read
  16,770 of 20,493 input tokens from cache and cost 80 per cent less.
- The Claude command line puts the whole system text in one cached
  block, so a different agent (a different pack list at the end) does not
  hit the cache of another. The HTTP path marks the rules block as a block
  of its own (`cache_control` ephemeral), first, so there the rules are
  shared across agents on the same order.
