# AI model pricing mechanics

Verified: 2026-12-14

Rates are read on the day from the vendor's page and dated; the
[rate card](../../frameworks/rate-card.md) holds the ones the sheets
use. This file holds the rules that change what a token costs, and
how to follow a price that moves.

## Anthropic rules, read 2026-12-14 [S10401]

| Rule | Effect |
| --- | --- |
| Base | Fable 5.2 USD 8 in, 40 out per million tokens |
| 5-minute cache write | 1.25x base input (USD 10) |
| 1-hour cache write | 2x base input (USD 16) |
| Cache hit | 0.025x Fable 5.2 (USD 0.20); 0.05x Opus, Sonnet 5.5; 0.1x rest |
| Batch | 50% off input and output; no fast mode in batch |
| US-only inference | 1.1x on every token category |
| Long context | 1M tokens at standard rate; Haiku 5.5 dearer over 100,000 |
| Tokenizer | models from 4.7 up: about 30% more tokens per text |
| Free tier | none |

The multipliers stack: cached and batched, a hit costs the batch
rate times the hit multiplier [S10401].

## Worked (Fable 5.2)

A run sends 50,000 input tokens, 40,000 of them a stable pack, and
returns 5,000. Uncached: 50,000 x 8 / 1e6 = USD 0.40, plus 5,000 x
40 / 1e6 = 0.20: USD 0.60. With the pack cached and hit: 10,000 x 8
/ 1e6 = 0.080, 40,000 x 0.20 / 1e6 = 0.008, output 0.20: USD 0.288,
52% lower. The first run writes the cache: 40,000 x 10 / 1e6 = 0.40
extra at the 5-minute rate, so the write is repaid by the first hit
(saving per hit 0.312 against an extra 0.08 on the write).

## What the pack's sheets take

The card does not take cache or batch credit unless the run is
shaped for them. Take cache when the same pack is sent within 5
minutes (or within the hour at the 2x write) at least twice. Take
batch for work the client does not wait for. State the choice on
the sheet; never both without the run log showing the pattern.

## Gemini and other vendors [S10403]

Gemini 4 Carbon: standard USD 4 in, 20 out; batch and flex 2 / 10;
priority 7.20 / 36; implicit cache read 0.20, no explicit cache.
From 12 January 2027 cache writes cost 1.25x the tier's input rate,
announced on the page [S10403]. Search grounding: 5,000 free
requests a month shared, then USD 14 per 1,000 and a daily cap.
Thinking tokens bill as output. A sheet that uses Gemini for film
reads counts thinking in the output estimate.

## Price-change tracking

1. Re-read each used page at the refresh date and on any vendor
   announcement; log the figure, the date and the old figure.
2. Compute the move: (new - old) / old. At 10% or more, or any new
   model, reprice open sheets and tell the Managing Director.
3. A dated future change (the Gemini cache write) goes in the log
   with its date, and the sheets that run past it carry the new rate.
4. Never average old and new; an old reading is superseded.

## Traps

- Reading a price multiplier from one model and applying it to another:
  the hit multiplier differs by model.
- Counting tokens with an older tokenizer: add 30% if unsure
  [S10401] and say so.
- Taking the "from" price of a page as the price of the product.

## Choosing

- Cache: fits a stable pack sent repeatedly; does not fit one-off
  prompts. Batch: fits overnight bulk; does not fit a live client
  call. Priority tier: fits nothing the agency does today; a
  doubled rate is waiting the client has not asked for.
- Near alternative: a cheaper model. Chosen only by the quality
  gate, never by price alone
  ([vendors](../../frameworks/vendor-benchmarking.md)).
