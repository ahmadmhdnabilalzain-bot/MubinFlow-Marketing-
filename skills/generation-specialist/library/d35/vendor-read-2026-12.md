# Vendor settings read on 14 December 2026

The settings below were read from each vendor's own page on
14 December 2026; the source id gives the page. Files in this pack
that name these vendors take their figures from here. A figure a
vendor page later changes is changed here once.

- Errors: 400 fix the request; 401 stop; 403 balance; 404 not found for the
  account; 409 still running; 422 validation or key reuse; 423 model blocked;
  429 wait Retry-After; 500 and 503 retry with backoff and jitter. Poll from 2
  s up to 10 s with a total deadline; keep the X-Correlation-ID with the
  request_id [S16403].
- Billing: only successful requests are charged; failed and nsfw are not, and
  a reserved amount is refunded. Cancel works only while every job is queued,
  and is refunded. Funds added to the balance expire one year later. Estimate
  with the same parameters first [S16401].
- Retention: files are kept seven days after the request ends; Hf-Expires-
  After (one hour or more) shortens it; DELETE removes a finished request's
  files and prompt at once, a running one returns 409; billing records stay
  [S16401]. Download what must last.
- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Kling 3.0 image to video: prompt shots as shot n, seconds, words; 1 to 6
  shots, each at least 1 s, summing to the total, 512 characters a shot; up to
  3 Elements written @name, no name inside another; first frame at least 300
  px, up to 50 MB, ratio 1:2.5 to 2.5:1; a last frame needs a first; 720p,
  1080p or 4k, 3 to 15 s, audio native or off [S16410].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
- Runway's page lists Nano Banana 3 at 4 credits for 1K, 6 for 2K, 12 for 4K
  and 35 for 8K, a credit costing $0.01; a second vendor's price for
  comparison, not the product's [S16408].
- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
- Limits and queue: concurrency is set per account and per model; a request
  over it is still accepted and waits as queued. The waiting queue is a
  multiple of concurrency and each output of a batch counts alone; when full,
  a new request is refused with 429 and Retry-After, and nothing is created or
  charged. A 503 with code admission_control_unavailable is retryable
  [S16400].
- Idempotency-Key: 1 to 255 visible ASCII characters, a UUID is advised. Reuse
  it only with the same endpoint, body, webhook and Hf-Expires-After; array
  order and null fields count. A changed body is 422; do not mint a new key to
  get round that. A replay returns the first request_id and may say queued
  after the job finished: read status_url [S16402].
- Inputs: a presigned upload URL lasts one hour; allowed types are JPEG, PNG,
  WebP, GIF, WAV and MP4, and the type must match the one the URL was made
  for; never send the API key to the storage URL. The Authorization header
  carries the key id and secret; the old hf-api-key headers still work
  [S16404].
