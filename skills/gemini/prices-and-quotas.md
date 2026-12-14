# Prices and quotas

Verified: 2026-12-14 (pricing page re-read; Omni, Carbon, Transcribe
figures unchanged). Pages: [S3][S7][S8][S13]. Prices are USD, paid
tier, standard rate, per million tokens unless stated. AED figures use
the pegged rate 3.6725 per USD (Central Bank of the UAE, updated 10
Dec 2026).

## Omni 1.2 Flash

- Input USD 1.50 (text, image, video). Output USD 9.00 for text and
  thinking, USD 12.00 for video [S3][S8].
- Video output is billed at 5,792 tokens a second at 720p, 1,931 at 360p,
  8,688 at 1080p and 17,376 at 4K [S3].
- Cost a second: 360p USD 0.023; 720p 0.070; 1080p 0.104; 4K 0.209 [S3].
- A 10 s 720p clip is about USD 0.70 (AED 2.55); 15 s about USD 1.04
  (AED 3.83); 15 s at 4K about USD 3.13 (AED 11.50) plus a few cents of
  input and thinking tokens [S3]; quote 4K only when the client's brief
  asks for it in writing.
- 1080p and 4K are upscaled from the base render [S1]. Higher tiers cost
  1.5 and 3 times 720p without new detail, so render at 720p and upscale
  in the edit unless a test shows the upscale looks better [judgment].
- Free tier: not available. Rate limits per project: Tier 1 8 requests a
  minute and 40 a day; Tier 2 16 and 200; Tier 3 40 and 2,000. Daily
  quotas reset at midnight Pacific [S7].
- Tier 1 needs billing set up and USD 5 added (prepay); Tier 2 USD 100
  total; Tier 3 USD 1,000 total [S7].
- Spend limit on a rolling 10 minutes: Tier 1 USD 10, Tier 2 and 3 USD
  200; over it the API answers 429 RESOURCE_EXHAUSTED [S7]. Ten 15 s 720p
  clips in ten minutes (USD 10.4) would hit the Tier 1 limit [S3][S7].
- Not supported: provisioned throughput [S1]. Batch, flex and priority
  are not listed for Omni [S3]; do not assume them.

## Gemini 4 reading films

- Static mode: about 100 tokens a second at default (low) resolution,
  about 300 at high [S4]. A 60 s film is about 6,000 input tokens.
- Cost of one 60 s film at 100 tokens a second plus 2,000 prompt tokens
  and 2,000 output tokens: Hydrogen about USD 0.027 (AED 0.10); Neon
  0.054; Carbon 0.072 (8,000 input tokens at USD 4.00 and 2,000 output
  at 20.00; an earlier draft said 0.088) [S3][judgment, arithmetic].
  Long films, audio and thinking cost: `long-media.md`,
  `thinking-and-output.md`.
- Thinking tokens are output; a long thought can exceed the answer.
  Set a ceiling on output and read `usage` after the call [S3].
- Agentic mode cuts tokens up to 88 percent on long films but adds
  thinking and tool tokens on short ones [S4].
- Flex tier (`service_tier: "flex"`, preview): half the standard price,
  target latency 1 to 15 minutes, may be evicted with 503 or 429, no
  server fallback to standard, and clients should set timeouts of 10
  minutes or more. Carbon, Neon, Hydrogen and the 3.x text models support
  it; Omni is not listed [S19][S3]. Priority costs 75 to 100 percent more
  than standard for seconds-level latency [S19]. Good for overnight
  re-reviews of finished films [judgment].
- Batch: half price, target turnaround 24 hours, job expires after 48
  hours, input file up to 2 GB, available on `generateContent` only, not
  Interactions [S28][S6]. Nano Banana 3 supports Batch but not flex or
  priority [S22]. Omni's support is not stated: do not plan on it
  [S3].
- Priority: its own limit at 0.3 times the standard limit; overflow is
  downgraded to standard at the standard price, shown in the
  `x-gemini-service-tier` response header [S24].
- Implicit caching: Carbon USD 0.20, Neon 0.15, Hydrogen 0.075 per
  million cached input tokens (95 percent off), floor 4,096 input
  tokens, no storage fee, best-effort retention up to 24 hours; explicit
  caching is not supported on Gemini 4 [S3][S30].

## Pictures (Nano Banana)

- Nano Banana 3 and 2.1: input USD 1.50; output USD 7.50 text, USD 30.00
  images. Per image: 1K USD 0.0336 (1,120 tokens); 2K 0.0504 (1,680);
  4K 0.113 (3,780); Nano Banana 3 only, 8K 0.3402 (11,340) [S3][S13].
- Batch halves image output (USD 15 per million) [S3].
- Nano Banana 3 rate limits: Tier 1 100 requests a minute, 500,000 tokens
  a minute, 1,000 a day; Tier 2 1,000, 1,000,000, 15,000; Tier 3 5,000,
  10,000,000, unlimited; free not supported [S7].
- Grounding with Google Search or Maps: 5,000 free a month shared across
  Gemini 3 and newer, then USD 14 per 1,000; daily cap 1,500 [S3].

## Free versus paid

- Free tier content is used to improve Google's products and may be read
  by Google's own reviewers; paid tier is not (`terms-and-rights.md`) [S12][S3].
- A key is free or paid by project. Upgrading does not unlock free quota
  and a new key in a restricted project does not lift a restriction [S10].

## Budgeting a piece

1. Price the plan at the highest tier the brief allows, not the cheapest.
2. Count every call that makes or changes media as an attempt: first
   generation, each edit, each extension, each retry [judgment].
3. Keep the sum under twice the estimate, as the engine's rule requires
   (see `adapters-today.md`).
4. Compare the estimate with the `usage` the answer reports; a gap over
   20 percent means the table is stale (`adapters-today.md`) [judgment].

Worked example (Rimal Roastery, fictional): three 10 s 9:16 clips of
beans pouring, 720p, with two edits each: 3 x USD 0.70 + 6 edits x USD
0.70 = USD 6.30 (AED 23.14), 9 calls against a Tier 1 limit of 8 a
minute and 40 a day [S3][S7].

## Re-read 2026-12-14 [S14622]

- Omni 1.2 Flash: input USD 1.50; output USD 9.00 text, 12.00 video;
  5,792 video tokens a second at 720p, 1,931 at 360p, 8,688 at 1080p
  with upsampling, 17,376 at 4K with upsampling; the page's own
  worked figures are USD 0.07 a second, 0.70 for 10 s, 1.04 for 15 s.
- Gemini 4 Carbon input USD 4.00, output USD 20.00 with thinking,
  cache USD 0.20; not on the free tier; search grounding after 5,000
  free requests a month is USD 14 per 1,000.
- Transcribe 1: about USD 0.0032 a minute (25 audio tokens a second in,
  175 text tokens a minute out); Live variant about 0.0064; the
  previous 3.5 model about 0.005.
- Gemini 4 Argon is deprecated; from 15 December 2026 requests route
  to Carbon at Carbon rates, so any plan that costed Argon is
  re-costed at USD 4.00 and 20.00.

## Choosing

- Resolution of a film: 720p for approval and for most client
  deliverables; 1080p or 4K only if the brief names it in writing,
  because the extra tokens buy no detail.
- Which model reads a client's film: Hydrogen for a first pass and
  captions-style questions; Carbon only where a wrong answer is
  costly (a claims check); cost per 60 s film runs from about USD
  0.03 to 0.07 on the file's own arithmetic.
- Free or paid tier: paid for anything of a client's; the free tier
  uses prompts to improve products, and this pack's rule is never to
  use a free-tier key for client material (see
  [terms and rights](terms-and-rights.md)).
- A budget that nears the Tier 1 spend limit (USD 10 in a rolling 10
  minutes): space the generations; do not buy a higher tier for a
  burst the schedule can absorb. A tier purchase is the owner's
  decision.


Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.

## Traps

Re-read 2026-12-14 [S17417][S17420]:

- Carbon on the paid tier: USD 4.00 input and 20.00 output per
  million tokens, thinking included; not on Free [S17417].
- Grounding with Search: 5,000 free requests a month shared across
  Gemini 3 and newer, then USD 14 per 1,000 [S17417].
- Batch gives 50% off but is not for work a client waits on
  [S17417].
- Quotas are per project; a second key does not add headroom
  [S17420].
