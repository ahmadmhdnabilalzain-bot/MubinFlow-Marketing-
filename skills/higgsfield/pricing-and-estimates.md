# Pricing and estimates

Verified: 2026-12-10

Read this to quote, budget or compare routes. Two price systems exist
and they do not reconcile: the API bills a dollar balance, the apps
and connector bill credits.

## API: dollars, quoted per request

- Charges come off the account balance; the cost depends on model and
  parameters [S9]. Funds expire one year after they are added [S9].
- Quote first: `POST /estimate/<endpoint id>` with the same body
  returns `{"usd": "0.094"}` (the page's illustration); the amount
  for the authenticated account is authoritative [S9].
- Failed and nsfw requests are not charged; a reserved amount is
  refunded; a cancelled queued request is refunded [S7][S9].
- Idempotent replay does not charge again [S11].
- A 429 queue-full rejection creates and charges nothing [S8].
- Whether `/estimate` itself is billed or rate-limited: not stated
  [S9]. Treat it as free but do not call it in a loop.
- Ads Studio bills the sum of the actual image charges, an estimate
  reconciled on completion, about USD 0.084 an image as a budgeting
  illustration [S29].

## Apps and connector: credits

Plans in the MCP set, monthly [S35]:
- Free: 0 credits. Plus: USD 49, 1,000 credits = USD 0.049 a credit
  (plan page read 2026-12-11). Ultra: USD 129, 3,000 credits = USD
  0.043 a credit (derived, 2026-12-11). Earlier readings (Plus USD 59
  for 1,200 credits, USD 0.0492; annual USD 0.0375) are superseded.
- Commercial use is listed as a feature of Plus and Ultra
  there, while the ownership article says commercial use is not tied
  to a plan [S35][S30]: ask Higgsfield in writing for a client with
  doubt [judgment].
- Concurrency (video): Free 1, Plus 6, Ultra unlimited; images: 1, 8,
  unlimited [S35].
Credits per generation (a 5-second film unless stated) [S35]:
- Seedance 2.5: 720p 35; 1080p 80.
- Seedance 2.0: 720p about 22; 1080p about 60; 4K about 110;
  Fast 720p about 12.
- Wan 3.0: 480p 3.75; 720p 7.5; 1080p 15. Prime: 6.25, 13.75, 27.5.
- Wan 2.7: 720p 7.5; 1080p 12.5. Kling 3.0 about 7 (720p), 8
  (1080p), 30 (4K). Kling 4.0: 12.5 (720p), 18.75 (1080p); Flash 7.5.
- Genjutsu 720p 35, 1080p 60; Lite 10 and 20.
- Veo 3.1 about 16 or 40 for 4 s; Hailuo 2.3 about 6 to 10 for 6 s.
- Pictures, the Generate button at default settings on the public
  model pages, read 2026-12-11 (the button, nothing generated; the
  host's quote at plan time decides): GPT Image 2.6 2 at 2K `high`
  (the 1.75 read on 2026-12-10 from the plan page [S35] gave no
  quality or size, and is superseded); Soul 2.0 0.125 (3:4, 2k);
  Seedream 5.5 1.5 (2K); Seedream 5.0 Pro 3 and 2.5; Nano Banana 3
  1.25 and 0.5; Nano Banana Pro 2 (1K; 4K read as 4 on 2026-12-10);
  Flux.2 Pro 1 (2026-12-10). Source:
  docs/benchmarks/higgsfield/credits-at-defaults.md.
- Picture sums: a still at 2K `high` on GPT Image 2.6 is 2 credits,
  USD 0.098 at USD 0.049 a credit (derived). Twenty-one keepers at
  1.5 tries each is 31.5 pictures, 63 credits, then 20 per cent
  reserve, 76 credits, provisional until the quote [judgment]. Every
  picture-cost line in the pack uses these figures.
Worked comparison for Seedance 2.5 720p, 5 s on Plus: 35 credits is
USD 1.715 at USD 0.049 a credit [S35] (derived); the API console's
"from USD 0.1177 a second" [S97] would give USD 0.59 for 5 s.
The two do not match: the credit price is a retail price for a
subscriber, the API rate a floor. Always quote the door you will use.

Tool prices (Remove Background, Outpaint, video upscale): not found
in a dated source, 2026-12-11. Outpaint quotes free with `get_cost`;
the upscale has no cost preflight (apps-genjutsu-and-studios.md).
Quote before use; do not assume a figure.

## Planning a budget

1. Count outputs: concepts x variants x retries (assume 1.5 attempts
   per keeper for stills, 2 to 3 for film) [judgment].
2. Price each render at the delivery tier and the real length; there
   is no draft pass (4db).
3. Quote each distinct body once with `/estimate`; multiply.
4. Add a 20 per cent reserve for re-runs [judgment].
5. State the total in AED at the rate the client's finance team
   uses; the pages price in USD.
6. Stop at the approved ceiling; ask a person to raise it.

## What the pages do not give

Dollar price per second by tier and length; whether audio, bitrate
mode or ratio changes the price; price of `mov` output; volume
discounts. Measure with `/estimate` and keep the table.
