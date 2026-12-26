# Image, video and voice generation pricing per vendor

Verified: 2026-12-20

Generation vendors bill in two ways: dollars per unit (second,
image, 1,000 characters) or credits drawn from a plan. The sheet
needs dollars. A credit has no dollar value until a plan sets it, so
the agency's generation is costed on the per-unit dollar rate through
fal (4pc, 4ud): Happy Wan 1080p USD 0.20 a second, Muse Video 2.0 USD
0.08 a second, Nano Banana 3 USD 0.059 an image at 2K
([rate card](../../frameworks/rate-card.md)). Stills are never
costed on a credit.

## Shelf cost versus marginal cost

A plan is paid whether or not its allowance is used. Effective cost
per used unit = plan price / units actually used. A sheet prices the
used units at the card rate and the unused share goes to
[shared and fixed costs](../../frameworks/shared-and-fixed-costs.md).

## Free and unlimited rules

A model labelled "unlimited" on a web app, for set days or the length
of a subscription, does not apply to agent runs through the API. An
unlimited label never lowers a sheet line.

## Other vendors

- ElevenLabs v4 speech: USD 0.08 per 1,000 characters, API plans USD
  6, 22, 99, 299, 990 a month; the Creator plan's 275,000 v4
  characters for USD 22 is the same 0.08 per 1,000 [S10404]. Realtime
  speech USD 0.08 a minute plus model tokens; calls above the
  concurrency limit USD 0.16 a minute [S10404].
- Gemini: tokens as in [model rules](ai-model-pricing-rules.md).

## Traps

- Dividing an annual price by 12 and treating it as the monthly
  price: annual is paid up front for 12 months.
- Using the lowest per-unit price on a plan the agency does not
  hold. Use the door the agency pays.

## Choosing

- Pay per use (API rate): fits uneven or new services. Plan
  allowance: fits a steady monthly volume near the plan size; does
  not fit a month with a quarter of the allowance used.
- Annual plan: fits only a 12-month need; the cash is the owner's
  call. Near alternative: the next plan up. Not chosen unless the
  per-used-unit cost falls.
