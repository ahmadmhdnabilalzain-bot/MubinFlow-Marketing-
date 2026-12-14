# Image, video and voice generation pricing per vendor

Verified: 2026-12-14

Generation vendors bill in two ways: dollars per unit (second,
image, 1,000 characters) or credits drawn from a plan. The sheet
needs dollars. A credit has no dollar value until a plan sets it.

## Credit to dollars: Higgsfield, read 2026-12-14 [S10402]

Price per credit = plan price / credits a month. US dollar prices
as offered in the United States; the agency's own page governs.

| Plan | Credits | Monthly | per credit | Annual (per month) | per credit |
| --- | --- | --- | --- | --- | --- |
| Starter | 270 | 19 | 0.0704 | 19 | 0.0704 |
| Plus | 1,200 | 59 | 0.0492 | 30 | 0.0250 |
| Ultra | 3,000 | 129 | 0.0430 | 45 | 0.0150 |
| Ultra | 6,000 | 250 | 0.0417 | 80 | 0.0133 |
| Ultra | 9,000 | 375 | 0.0417 | 115 | 0.0128 |
| Team seat | 1,000 | 55 | 0.0550 | 45 | 0.0450 |
| Scale seat | 2,500 | 119.99 | 0.0480 | 80 | 0.0320 |

First-month offers (for example USD 47 on Plus) are one-off: never
the steady rate. A 2-credit still costs USD 0.098 on Plus monthly,
0.050 on Plus annual, 0.030 on Ultra 3,000 annual. The page does not
say whether unused credits roll over: ask before assuming.

Change since the rate card was read: Plus was priced USD 49 for
1,000 credits (2026-12-11, 0.049); today it shows 1,200 credits at
USD 59 monthly (0.0492), and annual Plus fell from 0.0375 to 0.0250
a credit. The card's annual figure is superseded; the refresh
playbook records it.

## Shelf cost versus marginal cost

A plan is paid whether or not the credits are used. Effective cost
per used credit = plan price / credits actually used. With 1,200
credits and 700 used, Plus monthly is USD 0.0843 a credit, not
0.0492. A sheet prices the used credits at the card rate and the
unused share goes to
[shared and fixed costs](../../frameworks/shared-and-fixed-costs.md).

## Free and unlimited rules

The page lists models "unlimited" only on the web app, for set days
or the length of the subscription, and not through MCP, CLI or
Canvas [S10402]. Agent runs go through the API or CLI, so an
unlimited label never lowers a sheet line.

## Other vendors

- ElevenLabs v4 speech: USD 0.08 per 1,000 characters, API plans USD
  6, 22, 99, 299, 990 a month; the Creator plan's 275,000 v4
  characters for USD 22 is the same 0.08 per 1,000 [S10404]. Realtime
  speech USD 0.08 a minute plus model tokens; calls above the
  concurrency limit USD 0.16 a minute [S10404].
- Gemini: tokens as in [model rules](ai-model-pricing-rules.md).

## Traps

- Dividing the annual price by 12 and treating it as the monthly
  price: annual is paid up front for 12 months.
- Using the lowest per-credit price on a plan the agency does not
  hold. Use the door the agency pays.

## Choosing

- Pay per use (API rate): fits uneven or new services. Plan credits:
  fits a steady monthly volume near the plan size; does not fit a
  month with a quarter of the credits used.
- Annual plan: fits only a 12-month need; the cash is the owner's
  call. Near alternative: the next plan up. Not chosen unless the
  per-used-credit cost falls.
