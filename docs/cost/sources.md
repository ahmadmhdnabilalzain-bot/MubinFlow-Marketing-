# Paid call paths and where their prices come from (LEDGER 4ro)

Every paid API the code can call, its unit, and the dated public price
page its price row quotes. The rows live in `tools/lib/usage-prices.json`
(written by `tools/gen-usage-prices.mjs` from `packages/media-gen/src/
prices-*.ts`). The dates are when the repository last read the page; this
task did not re-read them, and a price changes without notice. A price
nobody read is marked unknown, never guessed. This file holds no figure
from a real order; the per-order report is `tools/cost-report.mjs`.

## Metered: the call files a line in usage.jsonl

| Service | Unit | Price source (read) |
|---|---|---|
| Claude, command line seats | USD the command reports | see note 1 |
| Claude Sonnet 5.5 | input token, output token | note 2 |
| Claude Opus 5.5 | input token, output token | note 2 |
| Claude Haiku 5.5 | input token, output token | note 2 |
| Gemini 3.8 Flash, 4 Carbon, 4 Neon | input, cached, output token | note 3 |
| Nano Banana 3 (Google) | input, text and image output token | note 3 |
| Nano Banana 3 (fal) | input, text and image output token | note 4 |
| Muse Video 2.0 (fal) | second of film | note 4 |
| Happy Wan (fal) | second of film, by 480p, 720p, 1080p | note 4 |
| Scribe v2 (fal) | second of audio | note 4 |
| ElevenLabs speech v4, v4 turbo | character | note 5 |
| ElevenLabs music, sound | minute | note 5 |
| ElevenLabs Scribe v3 | second of audio | note 5 |
| ElevenLabs dubbing, isolation, changer | source minute | note 5 |
| RunPod serverless GPU (24 GB) | second | note 6 |
| RunPod serverless GPU (24 GB PRO) | second | note 6 |

1. The Claude command line (`tools/claude-seat.mjs`,
   `tools/lib/claude-ask.mjs`, `tools/lib/make-host.mjs`) goes through
   `gatedCommand`. The cost is the figure the command reports for the
   call, so the report cannot say whether the seat is billed per token
   or covered by a subscription: that is a question for the account,
   not for the code.
2. https://platform.claude.com/docs/en/about-claude/pricing, read
   2026-12-14 and again 2026-12-20, the figures unchanged. Per million
   tokens: Sonnet 5.5 USD 2 in, 10 out; Opus 5.5 USD 4 in, 20 out;
   Haiku 5.5 USD 0.10 in, 0.50 out (up to 100,000 prompt tokens). Read
   2026-12-20: cache write 5 minutes USD 2.50, 1 hour USD 4 (Sonnet);
   USD 5 and 8 (Opus); USD 0.125 and 0.20 (Haiku). Cache read: Haiku
   USD 0.01; the page leaves the Sonnet and Opus cell blank and says
   "all other models use the standard 0.1x multiplier", so USD 0.20 and
   0.40. The Batch API is half rate: Sonnet USD 1 in, 5 out; Opus USD 2
   and 10; Haiku USD 0.05 and 0.25. Web search USD 10 per 1,000
   searches on top of tokens; web fetch has no extra charge.
3. https://aistudio.google.com/docs/pricing, read 2026-12-16 (paid
   tier, standard rate). Gemini 3.8 Flash is at half price to
   2026-12-31 and doubles on 2027-01-01: the row holds the dearer.
   Gemini Transcribe 1 (`stt-gemini.ts`): https://ai.google.dev/gemini-api/
   docs/pricing, read 2026-12-10, USD 1.25 in and 7.50 out per million.
4. https://fal.ai/models/<endpoint> for each model, read 2026-12-18:
   Muse Video 2.0 USD 0.08 a second; Happy Wan USD 0.05, 0.10, 0.20 a
   second at 480p, 720p, 1080p (the list price; a 50 per cent offer to
   2027-01-14 is not counted); Nano Banana 3 USD 1.764 in, 8.82 text out,
   35.294 image out per million tokens. Scribe v2: row `fal-ai/
   elevenlabs/speech-to-text/scribe-v2`, USD 0.000134 a second.
5. https://elevenlabs.io/pricing/api, read 2026-12-06 (speech, music,
   sound), 2026-12-10 (Scribe v3, USD 0.20 an hour) and 2026-12-11
   (dubbing, isolation, changer). List prices, not a plan's.
6. https://www.runpod.io/pricing, read 2026-12-10 (24 GB class, USD 0.75
   an hour) and 2026-12-14 (24 GB PRO, USD 1.34 an hour); billing per
   second per https://docs.runpod.io/serverless/pricing. The page does
   not say flex or active rate.

## Metered since the first cost task

The Claude Messages API was called by three seams outside the gateway:
`packages/package-plan/src/live.ts`,
`packages/rival-find/src/live-search.ts` and the default seams of
`packages/queue/src/metered-session.ts`. They call `gatedFetch`, and
`tools/lib/usage-anthropic.mjs` prices a call from the answer's own
`usage`: input, output, cache reads and writes, and web search, at the
rows of note 2. The Batch API path is metered when its results are
read: the usage of each result, at the half-rate rows (a result that
used the cache or a tool has no batch row, so its cost is "unknown").
Like every paid call, each needs a job number and a step.

## Metered since 2026-12-20 (W-T2)

Mailgun (an email sent: `api.mailgun.net`, `api.eu.mailgun.net`), X
(`api.x.com`: a read at the post-read row, a write at the post-create
row) and ScrapeCreators (one credit a request) now go through the
gateway (`tools/lib/usage-vendors.mjs`), so each call is a line in the
order's usage file at the rows below. Each needs a job number and a step.

## Priced, read 2026-12-20

The rows below are in `tools/lib/usage-prices.json`. WhatsApp (a Meta
host, LEDGER 4lh), Stripe (a share of each sale) and the object storage
are priced but not metered; the report lists their files and lines.

- **Mailgun**, per email at full use of a plan: Basic 0.0015 (USD 15
  for 10,000), Foundation 0.0007 (USD 35 for 50,000), Scale 0.0009
  (USD 90 for 100,000); the page gives no overage price.
  https://www.mailgun.com/pricing/
- **WhatsApp Business, UAE**, per message, rates effective 2026-10-01:
  marketing 0.0576, utility 0.0157, authentication 0.0157,
  authentication-international 0.051, service 0.0157 (as the sheet
  lists it). From the "USD list rates" sheet on
  https://developers.facebook.com/documentation/business-messaging/
  whatsapp/pricing
- **X API**: post read 0.005; post created 0.015, with a URL 0.200;
  direct message created 0.015.
  https://docs.x.com/x-api/getting-started/pricing
- **Zernio** (not in the price table: LEDGER 4lh keeps Zernio spend out of
  it), a connected account a month: first 2 free, 3 to 10 USD 6,
  11 to 100 USD 3, from the 101st USD 1; messages past 10,000 a month
  USD 1 per 10,000. https://zernio.com/pricing
- **Stripe UAE**: domestic cards 2.9% plus AED 1.00 a successful
  transaction; international cards not read.
  https://stripe.com/en-ae/pricing
- **ScrapeCreators**, per request (1 credit): 0.00188 at the 25,000
  pack, 0.00099 at the 500,000 pack; empty results are billed.
  https://scrapecreators.com/pricing
- **Object storage in host-pg** (S3 compatible): Standard 0.023 a GB a
  month (first 50 TB), 0.005 per 1,000 put, copy, post or list, 0.0004
  per 1,000 get. The page's default region; data transfer out was not
  read. https://aws.amazon.com/s3/pricing/

## Unknown, not priced

- **Higgsfield** (`higgsfield-ai/soul/v2/standard`, used by the
  image-effects run): https://open.higgsfield.ai/pricing, read
  2026-12-20, lists 10 of 41 models and Soul v2 is not among them.
- **Hosting and DNS** (Cloudflare, GoDaddy; `packages/site-deploy`): no
  plan chosen, no page read.

Telr is left out: it is being removed (LEDGER 4rj).

No price was read for the other connectors (Google figures, Meta,
Pinterest, Threads, TikTok, Snapchat, LinkedIn, WordPress, Shopify, CRM
and the web readers). They are treated as having no per-call charge;
that is not verified, and their quotas are the vendors' own.
