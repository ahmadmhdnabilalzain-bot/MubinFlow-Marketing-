# Rate card

Rates read: 2026-12-14 (earlier readings kept as dated lines; the newest
reading governs), from each provider's own published page or price
response. Re-read a line when it is older than 30 days
([refresh](../playbooks/refresh-rate-card.md)). USD unless stated; the
dirham rate is in [currency](currency-and-rounding.md). Columns per
line: provider, model, unit, unit price, currency, date, source, page
address, time read, role that read it, SHA-256 of the page text, expiry
(date + 30 days) ([keep the card honest](
../playbooks/refresh-rate-card.md)).
Owner rules: best model for the kind of step (4db); platform delivery
size; films 1080p or 720p only, never 4K (5ay).

## Claude (Anthropic API)
- Claude Sonnet 5.6, per million tokens: input USD 2, output USD 10,
  2026-12-21 [S1]. The model `org/runtime.json` gives every agent it
  does not put on Opus (LEDGER 4hg).
- Claude Opus 5.6: input USD 4, output USD 20, 2026-12-21 [S1]. The
  model of Managing Director, Client Onboarding,
  Creative Director, Generation Specialist, Sound Designer and
  Graphic Designer (4hg, 4lf, 4na).
- Claude Fable 5.2, input USD 8, output USD 40, 2026-12-14 [S1];
  superseded: no agent runs it after LEDGER 4hg; kept only as the
  worst-case ceiling shown in [service costs](service-costs.md).
- 2026-12-14, reference, not used [S1]: Haiku 5.5 0.10 / 0.50 up to
  100,000 prompt tokens, 0.50 / 2.50 above. Fable cache writes 10 (5
  minutes) and 16 (1 hour), cache hit 0.20 (0.025 x); batch 50% off;
  fast mode at a premium price. None of these is taken: the sheet
  prices plain input and output.
- 2026-12-14, earlier, past runs: Sonnet 5.5 2 / 10; Opus 5.5 4 / 20.
- 2026-12-10, earlier: Opus 5.5 4 / 20; Sonnet 5.5 2 / 10; cache read
  0.20 and batch 50% off, not taken. Fable 5.1 (10 / 50) is listed as
  an older model; never used.

## Video, pictures and music: costing rates (LEDGER 4hi, 4pa)
Sheets cost each kind on the dearer of the allowed models. Flux 3.1 and
Muse Image 2 are also allowed (4zm); no rate is read here [unverified].
- Happy Wan, 1080p: USD 0.20 a second (fal's page, 2026-12-18; 480p
  0.05, 720p 0.10). Muse Video 2.0: USD 0.08 a second. Both on fal.
- Nano Banana 3, 2K: USD 0.059 an image on fal (4K, for print only:
  USD 0.133) (35.294 a million
  image tokens, 2026-12-18), the route for this model (4pc; kept in
  `org/packages.json`). Google's own list, not our route: 1K 0.0336,
  2K 0.0504, 8K 0.3402 [S35494].
- Music: the one published ElevenLabs rate, 0.15 a minute [S4], below.
- Delivery is 1080p, the vertical size 1080 x 1920 (4dc). A 4K film is
  never priced. Failed and moderated requests
  are not charged. Seconds billed are seconds generated: takes and
  the first-pass allowance are counted before the rate is applied
  ([coverage](coverage-and-film-seconds.md)).
- Video outpaint or extension of a finished master: priced per output
  second at 0.20 / 0.9, the extend endpoint keeping the source framing.

## Gemini (Google AI Studio, paid tier)
- Gemini 4 Carbon, per million tokens, used for film reads: input USD
  4.00, output (thinking included) 20.00, 2026-12-14 [S5][S12600], read at
  the vendor's developer pricing page; same on 2026-12-10. Context caching
  0.20; Google Search grounding 14 per 1,000 queries after 5,000 free a
  month, not used. Gemini 4 Argon is deprecated: from 2026-12-15 its
  requests route to Carbon, so no sheet names Argon.
- Film input is 100 tokens a second at the default resolution [S5].
- Reference only: Hydrogen 1.50 / 7.50, Omni 1.2 Flash per second
  720p about 0.07 [S5].

## ElevenLabs (API)
- Eleven v4 speech, per 1,000 characters, USD 0.08, 2026-12-14 [S4];
  same on 2026-12-10. v3 and Multilingual v2 are also 0.08; the Turbo
  and Flash models are 0.04. The page equates v4 to about USD 0.08 a
  minute, so 1,000 characters is a minute of speech [S4]. Largest
  request 10,000 characters on v4.
- Music per minute USD 0.15; sound effects per minute 0.12, 2026-12-14
  [S4]; same on 2026-12-10. Music is priced by the minute generated,
  prorated by the second. Reference, 2026-12-14: Dubbing v2 USD 2.20 a
  minute; Voice Changer 0.12 a minute; transcription (Scribe v3 batch)
  0.20 an hour. Not in the default mix.
- The page shows a first-month USD 1 offer on plans: introductory, never
  used.

## Search visibility data fees, read 2026-12-14
- OpenAI web search USD 10 per 1,000 calls plus content tokens at the
  model rate; gpt-6.3-astra USD 8 in, 40 out per million [S35495].
- Perplexity web search USD 0.0025 a call [S35496].
- DataForSEO Google SERP from USD 0.0006 a SERP, AI Mode included;
  the AI Overview add-on not read `[unverified]` [S35497].
- Gemini grounding USD 14 per 1,000 after 5,000 free a month [S5].
- Resend (unused: order mail goes through the owner's Microsoft
  mailbox) Pro USD 20 a month, 50,000 emails [S35498]; Zernio Inbox
  10,000 outbound messages a month included, then USD 1 per 10,000
  [S23]; WhatsApp UAE per message in USD list rates,
  1 Oct 2026: marketing 0.0576,
  utility 0.0157, authentication 0.0157, service 0.0157 [S35499]:
  reference only, WhatsApp marketing is not offered (LEDGER 4ho).
- Cloudflare Pro USD 20 a month annual, 25 monthly, 2026-12-14 [S35500].

## Rivals' films read once
- A read is Gemini 4 Carbon on the film at 100 tokens a second plus
  1,115 tokens of method in, 988 out: USD 0.042 for 45 seconds, plus
  one ScrapeCreators credit, USD 0.0019, 2026-12-11 [S5][S8].

## ScrapeCreators (called directly)
- 25,000 credits for USD 47 = USD 0.00188 a credit, 2026-12-14 [S8];
  same on 2026-12-10. Business pack 500,000 credits for USD 497 =
  0.00099 a credit, a volume door the agency does not use. One credit
  is one request for most endpoints; cached hits cost 0. Credits do
  not expire.

## RunPod GPU time (Blender and other renders)
- Per hour, billed per second, 2026-12-14 [S6]: L40S 48 GB USD 1.09;
  RTX 4090 0.89; A40 0.59; RTX 5090 1.39. All four match 2026-12-10.
- Render cost = frames x seconds a frame / 3,600 x price an hour;
  seconds a frame come from [Blender](../../blender/SKILL.md).
- Billing is by the second from machine start to stop, boot and
  cold start included [S20][S21]; 20% boot and upload allowance
  [judgment] ([GPU lines](gpu-render-lines.md)). No 1 / 0.9.

## Cloudflare relays and hosting
- Workers Paid plan USD 5 a month for the account; 10 million
  requests and 30 million CPU milliseconds included; then USD 0.30
  per million requests and 0.02 per million CPU ms, 2026-12-14 [S9];
  same on 2026-12-10. Free plan 100,000 requests a day and 10 ms CPU
  an invocation: not used for client work.
- Shared by active clients: [shared costs](shared-and-fixed-costs.md).

## Google APIs
- Per product and request in the Maps Platform list, with a free
  monthly allowance, 2026-12-10 [S10]. No Google product is in the
  default package mix.
- 2026-12-14 [S10], read in a browser render (`tools/render-text.mjs`);
  USD per 1,000 calls in the first volume band, free monthly calls
  first: Dynamic Maps 10,000 free, 7.00; Static Maps 10,000 free, 2.00;
  Place Details Essentials 10,000 free, 5.00; Place Details Pro 5,000
  free, 17.00; Nearby Search Pro 5,000 free, 32.00. Lower bands fall
  with volume. Still not in the default mix, so no sheet line uses it.

## Scheduling API (posting a client's content)
- Per connected social account a month, read 2026-12-14 [S23] (bands
  as 2026-12-13: $6, $3 or $1 by band; 2 accounts included); the 12-13
  reading: the
  first 2 accounts free; accounts 3 to 10 USD 6; accounts 11 to 100
  USD 3; 101 and over USD 1. The bands stack by the agency's count of
  accounts, so the band is the agency's, not the client's.
- Per post: none published, USD 0 [S23]. Other meters on the page
  (inbox messages, ads at 0.01 per active ad, automations at 2 per
  1,000 runs) are unused.
- Sheets use the band the agency's account count is in on the sheet
  date, and never credit a free account to one client. While the
  agency holds fewer than 11 accounts that is USD 6; show the 11 to
  100 figure beside it, once. Re-read at each refresh.

## WhatsApp messages (Meta, UAE numbers)
Reference only: we send no WhatsApp campaign for anyone (4uf).
- Per delivered message in AED, UAE (+971) row, read 2026-12-14 from
  Meta's own pricing page and its dirham workbook, effective 1 October 2026
  [S16900][S16901]: marketing 0.2115; utility 0.0576; authentication
  0.0576; service 0.0576; authentication-international 0.1872 (a UAE
  small business never meets it). The 1 January 2027 dirham card has the
  same five UAE figures [S16902]. A message not delivered costs nothing;
  a message from the customer costs nothing [S16900].
- Utility and authentication fall with monthly volume, by business
  portfolio, charged messages only: utility list rate to 100,000 a
  month, then 0.0547, 0.0518, 0.049, 0.0461, 0.0432 at 100,001, 1,000,001,
  4,500,001, 40,000,001 and 80,000,001; authentication the same rates
  from 300,001, 2,000,001, 10,000,001, 20,000,001 and 40,000,001
  [S16902]. A small client never leaves the list rate: price at it.
- Free by rule, not by rate [S16900]: every message inside a free entry
  point window (a person who messages from a click-to-WhatsApp ad on
  the Android or iOS app; the first business reply opens it for up to
  7 days; marketing, utility, authentication and service are free in
  it); and the first 1,000 service messages a month per business phone
  number, charged from the 1,001st since 1 October 2026. Service is
  charged again, and so is a utility message sent in an open service
  window. Cost lines carry the rule beside the rate.
- Meta Business Agent: USD 2.00 per million tokens, about 20,000 to
  25,000 tokens a message, so USD 0.04 to 0.05 a message; charged even
  inside a free window; convert at the day's rate, see
  [currency](currency-and-rounding.md) [S16900].
- Meta's marketing site still shows four categories, free service
  messages and a 72-hour window; it lags the developer page, so the
  sheet follows the developer page and the workbook [S16903].
- Line formula: delivered marketing x 0.2115 + charged utility x 0.0576
  + charged service x 0.0576 (service beyond 1,000 a number a month).
  Requests run above delivered: cost the delivered count, plan on 80 to
  90 per cent of requests [judgment].
- The platform provider's fee, seats and mark-up are a separate line from
  the provider's own quote; never fold them into Meta's rate.
- Meta changes rates only on 1 January, 1 April, 1 July and 1 October,
  one month's notice; re-read before each [S16900].

## Lines with no rate read
A service added later: read its page, write the line with its unit
price and date. A page that cannot be read keeps the row's last reading with its
own date, tagged `[unverified]` with the reason and the date tried; a
row never read has an empty price and a sheet using it is incomplete:
not priced, not issued. Either way the row is listed to the Operations
Manager (who passes it to the Managing Director when it is above 10%
of the total)
([refresh](../playbooks/refresh-rate-card.md)).

## Choosing
- Page against provider estimate: the provider's own estimate governs
  when readable; otherwise the page.
- Reading kept against re-read: keep the last reading dated and
  marked `[unverified]` when the page cannot be read, never an empty
  guess. Over 30 days, treat as unreadable.
## Readings of 2026-12-14
Page text saved as plain text; SHA-256 of that text; read by the Costing
Analyst role; expiry 2027-01-13. Google's pages were read at the developer
address ai.google.dev/gemini-api/docs/pricing, not the S5 address.
- Claude [S1] platform.claude.com/docs/en/about-claude/pricing
  b916691ced695884d018a6e6d1ccf45e1b079d6c7948307f3d035b081c389b5d
- ElevenLabs [S4] elevenlabs.io/pricing/api
  eef6af4d1405a88a09ba8a74bba27f1b266e8de95617c7315fdd12abe29f056b
- Gemini [S5] ai.google.dev/gemini-api/docs/pricing
  c7ac6d7f12067e879b21e667798134c8a71c815f29dc67bbd6c0252fa040ae25
- RunPod [S6] runpod.io/pricing
  a3f45927013db4898b3075b1e99da914f4e422e3c618fb486b055127e20cdd77
- ScrapeCreators [S8] scrapecreators.com
  64ede01ca27eb13700c358764b5f6c1f63a1b09974ae823bcf82f08d10896e31
- Cloudflare [S9] developers.cloudflare.com/workers/platform/pricing
  f589bb9947e536e8753d7ddbe934bc17c0ce148c7fc6a2c252e278f32367823b
- Scheduling API [S23] docs.zernio.com/pricing
  bf4b9c0ffaf4e8ae765ff18149be233fc6ed29087e59f0a51c94a36968205ba9
- Read today by browser render: Google Maps price list [S10]
  (sha256 0d38a0cd13cb1a2e6ce9053b6e7e28901a0dc562d3ac7466aca4526b78e95f15)
- Not read today: the Central Bank dirham page [S7] (the request was
  refused, HTTP 403); it keeps its last reading, see
  [currency](currency-and-rounding.md).
