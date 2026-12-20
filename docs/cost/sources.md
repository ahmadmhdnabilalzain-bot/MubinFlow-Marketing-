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
   2026-12-14 (Sonnet 5.5 USD 2 in, 10 out; Opus 5.5 USD 4 in, 20 out;
   Haiku 5.5 USD 0.10 in, 0.50 out, per million tokens). Cache reads and
   writes, the search and fetch tools and the batch discount have no row
   here: a call that uses one is "unknown".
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

## Metered since this task

The Claude Messages API (`api.anthropic.com/v1/messages`) was called by
three seams outside the gateway: `packages/package-plan/src/live.ts`,
`packages/rival-find/src/live-search.ts` and the default seam of
`packages/queue/src/metered-session.ts`. They now call `gatedFetch`, and
`tools/lib/usage-anthropic.mjs` prices the call from the answer's own
`usage` fields at the rows of note 2. Like every paid call, each needs a
job number and a step.

## Paid, not metered: price unknown

Listed by file and line in the report's gap section. None has a price row.

| Service | Unit | Price source |
|---|---|---|
| Claude Message Batches API | token, batch rate | unknown, not read |
| Higgsfield (`api.higgsfield.ai`) | per request | unknown, no row |
| ScrapeCreators (public figures) | per call | unknown, not read |
| Mailgun (email sending) | per email | unknown, not read |
| WhatsApp business messages | per message | unknown, not read |
| X API | per use | unknown, not read |
| Zernio (publishing) | plan or call | unknown, not read |
| Stripe card fee | share of sale | unknown, not read |
| Telr card fee | share of sale | unknown, not read |
| Hosting and DNS (Cloudflare, GoDaddy) | plan | unknown, not read |
| Object storage (S3 compatible) | GB, request | unknown, not read |

No price was read for the other connectors (Google figures, Meta,
Pinterest, Threads, TikTok, Snapchat, LinkedIn, WordPress, Shopify, CRM
and the web readers). They are treated as having no per-call charge;
that is not verified, and their quotas are the vendors' own.
