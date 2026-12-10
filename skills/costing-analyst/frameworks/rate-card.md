# Rate card

Rates read: 2026-12-10, from each provider's own published page or
price response. Re-read a line when it is older than 30 days
([refresh](../playbooks/refresh-rate-card.md)). USD unless stated; the
dirham rate is in [currency](currency-and-rounding.md). Columns per
line: provider, model, unit, unit price, currency, date, source.
Owner rules: best model for the kind of step (4db); platform delivery
size, never 4K without a written brief (4dc).

## Claude (Anthropic API)
- Claude Fable 5.2, per million tokens: input USD 8, output USD 40,
  2026-12-10 [S1]. The model `org/runtime.json` gives every agent.
- Listed for reference, not used: Opus 5.5 4 / 20; Sonnet 5.5 2 / 10
  [S1]. Cache read (Fable) 0.20 and batch 50% off [S1] are not taken.

## Higgsfield film: Seedance 2.5 (API)
- Published self-serve rates per video second: 480p USD 0.1177; 720p
  0.2647; 1080p 0.6518, 2026-12-10 [S2][S12]. Total = rate x output
  seconds [S12]. The catalogue's "from 0.1177" is the 480p rate [S2].
- Sheets use 1080p, USD 0.6518 a second: the vertical delivery size
  is 1080 x 1920 (4dc). 4K is never priced without the client's brief.
- Other models, per second [S2]: Seedance 2.0 0.0804 (from); Kling
  4.0 0.1257 (from); Genjutsu 0.154; reference only.
- Failed and moderated requests are not charged [S11].

## Higgsfield pictures: GPT Image 2.6
- Not in the API catalogue [S2]. Quoted in credits: 2 credits for a 2K
  picture at high quality, 0.75 at the default, 2026-12-10 (the
  host's cost estimate for the request, [S3]). Sheets use 2 credits.
- Credit price: Plus plan USD 59 a month for 1,200 credits = USD
  0.0492 a credit, monthly billing [S3]. A still = USD 0.0983. Annual
  billing is USD 0.0375 a credit [S3]; use the door the agency pays.

## Gemini (Google AI Studio, paid tier)
- Gemini 4 Carbon, per million tokens, used for film reads: input USD
  4.00, output (thinking included) 20.00, 2026-12-10 [S5].
- Film input is 100 tokens a second at the default resolution [S5].
- Reference only: Hydrogen 1.50 / 7.50, Omni 1.2 Flash per second
  720p about 0.07, Nano Banana 2.1 1K 0.0336 [S5].

## ElevenLabs (API)
- Eleven v4 speech, per 1,000 characters, USD 0.08, 2026-12-10 [S4].
  The page equates it to about USD 0.08 a minute, so 1,000 characters
  is a minute of speech [S4].
- Music per minute USD 0.15; sound effects per minute 0.12 [S4].
  Music is priced by the minute generated, prorated by the second.

## ScrapeCreators
- 25,000 credits for USD 47 = USD 0.00188 a credit, 2026-12-10 [S8].

## Firecrawl
- Standard USD 99 a month monthly billing for 100,000 credits = USD
  0.00099 a credit, 2026-12-10 [S7]. One credit a scraped page [S7].

## RunPod GPU time (Blender and other renders)
- Per hour, billed per second, 2026-12-10 [S6]: L40S 48 GB USD 1.09;
  RTX 4090 0.89; A40 0.59; RTX 5090 1.39.
- Render cost = frames x seconds a frame / 3,600 x price an hour;
  seconds a frame come from [Blender](../../blender/SKILL.md).

## Cloudflare relays and hosting
- Workers Paid plan USD 5 a month for the account; 10 million
  requests and 30 million CPU milliseconds included; then USD 0.30
  per million requests and 0.02 per million CPU ms, 2026-12-10 [S9].
- Shared by active clients: [shared costs](shared-and-fixed-costs.md).

## Google APIs
- Per product and request in the Maps Platform list, with a free
  monthly allowance, 2026-12-10 [S10]. No Google product is in the
  default package mix.

## Lines with no rate read
A service added later: read its page, write the line with its unit
price and date. A price that cannot be read is `[unverified]`, used at
the highest figure seen, and named on the sheet.
