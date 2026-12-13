# Rate card

Rates read: 2026-12-10, from each provider's own published page or
price response. Re-read a line when it is older than 30 days
([refresh](../playbooks/refresh-rate-card.md)). USD unless stated; the
dirham rate is in [currency](currency-and-rounding.md). Columns per
line: provider, model, unit, unit price, currency, date, source, page
address, time read, role that read it, SHA-256 of the page text, expiry
(date + 30 days) ([keep the card honest](
../playbooks/refresh-rate-card.md)).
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
- Seconds billed are seconds generated: a film's takes and the first-
  pass allowance are counted before this rate is applied
  ([coverage](coverage-and-film-seconds.md)).
- 4K video, Seedance 2.5: not published; tiers stop at 1080p
  [S12]. Priced only on a written client ask for YouTube, at 4 x
  0.6518 = USD 2.6072 a second `[unverified]`, 2026-12-11
  ([resolution](resolution-and-resizes.md)).
- Video outpaint or landscape extension of a finished master: no
  rate is published; the edit and extend endpoints keep the source
  framing [S19]. Priced per output second at 0.6518 `[unverified]`,
  x 1 / 0.9, 2026-12-11.

## Higgsfield pictures: GPT Image 2.6
- Not in the API catalogue [S2]. Quoted in credits: 2 credits for a 2K
  picture at high quality, 0.75 at the default, 2026-12-10 (the
  host's cost estimate for the request, [S3]). Sheets use 2 credits.
- Credit price: Plus plan USD 49 a month for 1,000 credits = USD
  0.049 a credit; Ultra USD 129 for 3,000 = USD 0.043; plan page read
  2026-12-11. A 2-credit still = USD 0.098 on Plus. The earlier
  reading (USD 59 for 1,200, USD 0.0492; annual USD 0.0375, 2026-12-10)
  is superseded. Use the door the agency pays.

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

## Rivals' films read once
- A read is Gemini 4 Carbon on the film at 100 tokens a second plus
  1,115 tokens of method in, 988 out: USD 0.042 for 45 seconds, plus
  one ScrapeCreators credit, USD 0.0019, 2026-12-11 [S5][S8].

## ScrapeCreators (called directly)
- 25,000 credits for USD 47 = USD 0.00188 a credit, 2026-12-10 [S8].

## RunPod GPU time (Blender and other renders)
- Per hour, billed per second, 2026-12-10 [S6]: L40S 48 GB USD 1.09;
  RTX 4090 0.89; A40 0.59; RTX 5090 1.39.
- Render cost = frames x seconds a frame / 3,600 x price an hour;
  seconds a frame come from [Blender](../../blender/SKILL.md).
- Billing is by the second from machine start to stop, boot and
  cold start included [S20][S21]; 20% boot and upload allowance
  [judgment] ([GPU lines](gpu-render-lines.md)). No 1 / 0.9.

## Cloudflare relays and hosting
- Workers Paid plan USD 5 a month for the account; 10 million
  requests and 30 million CPU milliseconds included; then USD 0.30
  per million requests and 0.02 per million CPU ms, 2026-12-10 [S9].
- Shared by active clients: [shared costs](shared-and-fixed-costs.md).

## Google APIs
- Per product and request in the Maps Platform list, with a free
  monthly allowance, 2026-12-10 [S10]. No Google product is in the
  default package mix.

## Scheduling API (posting a client's content)
- Per connected social account a month, read 2026-12-13 [S23]: the
  first 2 accounts free; accounts 3 to 10 USD 6; accounts 11 to 100
  USD 3; 101 and over USD 1. The bands stack by the agency's count of
  accounts, so the band is the agency's, not the client's.
- Per post: none published, USD 0 [S23].
- Sheets use the band the agency's account count is in on the sheet
  date, and never credit a free account to one client. While the
  agency holds fewer than 11 accounts that is USD 6; show the 11 to
  100 figure beside it, once. Re-read at each refresh.

## Lines with no rate read
A service added later: read its page, write the line with its unit
price and date. A page that cannot be read leaves the price empty, tagged
`[unverified]` with the reason and the date tried; the old figure
stays in a history note only. A sheet using the row is incomplete: not
priced, not issued, listed to the Operations Manager (Managing
Director when the row is above 10% of the total)
([refresh](../playbooks/refresh-rate-card.md)).
