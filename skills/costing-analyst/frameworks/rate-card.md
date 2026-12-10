# Rate card

Rates read: 2026-12-10. Re-read a line before use when it is older
than 30 days ([refresh](../playbooks/refresh-rate-card.md)). All
prices are US dollars unless stated; the dirham rate is in
[currency](currency-and-rounding.md). Columns per line: provider,
model, unit, unit price, currency, date read, source.

## Claude (Anthropic API)
- Anthropic, Claude Fable 5.2, per million input tokens, USD 8,
  2026-12-10 [S1]. Output per million: USD 40 [S1]. This is the model
  `org/runtime.json` gives every agent.
- Anthropic, Claude Opus 5.5, per million tokens: input USD 4, output
  USD 20, 2026-12-10 [S1]. Sonnet 5.5: input USD 2, output USD 10
  [S1]. Listed for reference only: a step is never costed on a lower
  model than the best for its kind (LEDGER 4db).
- Cache read, Fable 5.2, per million: USD 0.20; five-minute cache
  write USD 10 [S1]. Batch API: 50% off input and output [S1]. The
  sheet takes neither unless the run log shows it (conservative).
- Newer models use a tokenizer producing about 30% more tokens for the
  same text [S1]; token budgets are counted on that tokenizer.

## Higgsfield (API, dollars)
- Seedance 2.5 film, per second, USD 0.1177, 2026-12-10 [S2]. The
  catalogue does not state the resolution tier for that figure
  [unverified]; the credit table gives 720p as 35 credits for 5 s and
  1080p as 80 [S3]. If the delivery size needs the 1080p tier, film
  lines rise by up to about 2.3 times [judgment, from the credits].
  Never price 4K unless the brief asks in writing.
- Other films, per second [S2]: Seedance 2.0 0.0804; Kling 4.0
  0.1257; Kling 3.0 0.0714; Wan 3.0 0.0375; Happy Wan 0.05; Genjutsu
  0.154; Cinema Studio 4.0 0.2057.
- Pictures, per image [S2]: Seedream 5.0 Pro 0.054; Soul 2.0 0.0032;
  Kling Image 4.0 0.063; Qwen Image 3 0.04.
- GPT Image 2.6, per image: not in the API catalogue read [S2]. Priced
  from credits: 1.75 credits (generation pack, 2026-12-10) at USD
  0.0492 a credit (Plus, USD 59 for 1,200 credits monthly [S3]) =
  USD 0.0860 [unverified, derived]. Annual billing gives USD 0.0375 a
  credit [S3]; use the door the agency actually pays through.
- Failed and moderated requests are not charged; a cancelled queued
  request is refunded [S11].

## Gemini (Google AI Studio, paid tier)
- Gemini 4 Carbon, per million tokens, the model used for film reads:
  input USD 4.00, output (thinking included) USD 20.00, 2026-12-10
  [S5]. Hydrogen 1.50 and 7.50 [S5] is not used (best model rule).
- Gemini Omni 1.2 Flash film, per second at 720p, about USD 0.07 [S5]:
  listed for reference; the sheet uses the best film model, Seedance.
- Nano Banana 2.1 picture, per image: 1K USD 0.0336; 2K 0.0504; 4K
  0.113 [S5].
- Search grounding: 5,000 free a month, then USD 14 per 1,000 [S5].

## ElevenLabs (API)
- Eleven v4 speech, per 1,000 characters, USD 0.08 (about USD 0.08 a
  minute), 2026-12-10 [S4]. Turbo-class models are not used.
- Music, per minute, USD 0.15; sound effects, per minute, USD 0.12
  [S4]. Whole minutes are billed per take for a short clip
  [judgment]: a 20-second track is costed as one minute.

## ScrapeCreators
- Credits, 25,000 for USD 47 = USD 0.00188 a credit; 500,000 for
  USD 497, 2026-12-10 [S8]. One request is usually one credit [S8].

## Firecrawl
- Standard, USD 99 a month monthly billing for 100,000 credits, USD
  0.00099 a credit; annual USD 83 [S7]. One credit a scraped page;
  two per ten search results [S7].

## RunPod GPU time (Blender and other renders)
- Per hour, billed per second [S6]: L40S 48 GB USD 1.09; RTX 4090 24 GB
  0.89; A40 0.59; RTX 5090 1.39; RTX Pro 6000 2.69, 2026-12-10.
- Render cost = frames x seconds a frame / 3,600 x price an hour;
  seconds a frame come from [Blender](../../blender/SKILL.md).

## Cloudflare relays and hosting (shared across clients)
- Workers Paid plan USD 5 a month for the account; 10 million requests
  and 30 million CPU milliseconds included; then USD 0.30 per million
  requests and USD 0.02 per million CPU ms, 2026-12-10 [S9].
- The agency's own allocation per client: see
  [shared costs](shared-and-fixed-costs.md).

## Google APIs
- Priced per product and request in the Maps Platform list; a call
  count is costed from the list's free monthly allowance and the first
  paid tier, 2026-12-10 [S10]. No Google product is in the default
  package mix.

## Lines with no rate read
Any service added later, any plan or model not above: write the line,
price it at the highest figure seen, tag `[unverified]` and say so on
the sheet.
