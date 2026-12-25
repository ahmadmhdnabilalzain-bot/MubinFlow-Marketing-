# Stage 3 scout, media (part 2): Higgsfield

Since ruled: the other video and image models listed here are not used.
Films are Muse Video 2 or Happy Wan only, never 4K; pictures are Nano
Banana 3, Flux 3.1 and Muse Image 2 via fal.

Prefix H: = https://docs.higgsfield.ai/docs/
Prefix W: = https://higgsfield.ai/
All pages read 2026-12-06 (docs pages in their `.md` form). Numbering
follows the brief (1 to 6). "The docs" means the API docs at H:.

## 1. What the interface produces

Catalogue (verified, H:models.md): "84 entries: 17 Image and 67
Video"; video has 22 model families, image has Soul, Soul ID
training, Marketing Studio, Ads Studio, Grok, Recraft, Qwen Image,
Ideogram and Z-Image. Availability depends on the account; the page
says to check the console. Model list: H:models/video-generation.md,
H:models/image-generation.md.

Video from text and from an image (verified, model pages under
H:models/): Kling 2.5 Turbo, 2.6, 3.0 (standard, pro, 4K, turbo),
Kling O3 and Omni (first and last frame, image and video reference,
video edit), Seedance 2.0 and 2.5, Wan 2.6, 2.7, 3.0, 3.0 Prime, Happy
Horse 1.0 and 1.1, MiniMax H3, Hailuo 2.3, LTX-2.5, PixVerse V6, Grok
Imagine Video 1.5, Cinema Studio 4.0, Genjutsu (motion transfer,
object swap, restyle).

Length, resolution, aspect ratio, sampled from the pages (verified):
- Seedance 2.0 text to video: 480p, 720p, 1080p, 4k; aspect 16:9,
  4:3, 1:1, 3:4, 9:16, 21:9; `duration` integer, default 5.
- Seedance 2.5 text to video: 480p to 1080p; same aspect set; mp4 or
  mov output; video-extend `duration` 4 to 30 seconds.
- Kling 3.0 pro and 4K text to video: aspect 16:9, 9:16, 1:1;
  multi-shot with 1 to 6 prompts, each 1 to 15 seconds.
- Wan 3.0 text to video: 480p, 720p, 1080p; aspect adds `adaptive`.
- MiniMax H3: resolution fixed "2K"; aspect auto to 21:9 to 9:16.
- PixVerse V6: 360p to 1080p; aspect 16:9, 4:3, 1:1, 3:4, 9:16.
- LTX-2.5 pro: 720p, 1080p; 16:9 and 9:16; length 6, 8 or 10 seconds.
- Cinema Studio 4.0: 480p, 720p; up to 30 images, 10 videos and 10
  audio references (at most 50 items).
- Maximum duration of every other model: not found: duration fields
  were read only for the models above; not all were opened.

Images (verified):
- Soul 2: aspect 9:16, 16:9, 4:3, 3:4, 1:1, 2:3, 3:2; 720p or 1080p;
  batch 1 or 4.
- Marketing Studio image: 1k, 2k, 4k; aspect auto to 21:9; needs a
  preset id for the enhanced mode.
- Grok Image 2: low or medium quality; 1k or 2k.
- Soul ID: "a training workflow" (character creation), H:models.md.

Speech from text, voice cloning, sound effects, music, speech to text,
dubbing: not found: the docs catalogue (sitemap of 122 model pages,
index at H:llms.txt) lists image and video models only. The request
lifecycle page does show an `audio` output type
(H:concepts/requests.md), but no audio-generating model page was seen.
Arabic or dialects: not found for the same reason.

Lip-sync or talking avatar:
- In the product, "Lipsync Studio" is described as "talking avatar,
  lip-sync, and UGC-style speaking clip generation"
  (W:llms.txt). An API endpoint for it: not found: no sitemap page
  names lip-sync.
- Some video models accept an audio reference: Seedance 2.0 ("image,
  video and audio references", H:models/video-generation.md), Grok
  Imagine Video 1.5 ("an audio reference"), Wan 3.0 (WAV or MP3,
  total at most 30 seconds, H:models/wan-3/reference-to-video.md).
  Whether these lip-sync a face: not found: pages say reference only.

## 2. How a job runs

Verified, H:concepts/requests.md, polling, webhooks, rate-limits.
- Base URL `https://api.higgsfield.ai`. Generation is always
  asynchronous: submit returns `request_id`, `status_url`,
  `cancel_url`, `expires_after`.
- Statuses: `queued`, `in_progress`, `completed`, `failed`, `nsfw`,
  `canceled`. Cancel only while queued (`202`); otherwise `400`.
- Result by polling `status_url`, or a webhook: pass an HTTPS URL as
  query `hf_webhook`; POST on `completed`, `failed`, `nsfw`; endpoint
  must answer within ten seconds. Signed per Standard Webhooks
  (`webhook-id`, `webhook-timestamp`, `webhook-signature`); one
  account-wide signing secret (`whsec_...`) from the console; five
  minute timestamp tolerance (H:how-to/webhooks.md).
- `Idempotency-Key` header (1 to 255 characters) on submissions
  (H:api-reference/headers.md).
- Retention of results: files kept seven days after the request
  finishes, then deleted; `expires_at` is returned. Account retention
  can be 1 hour to 7 days (set by Higgsfield on request); a request
  can shorten it with header `Hf-Expires-After` (minimum 3600 seconds);
  `DELETE /requests/{id}` removes files, prompt and parameters at once;
  billing records stay (H:enterprise/data-retention.md).
- Uploaded input files are stored independently and deleted within
  seven days (same page).
- Limits: the main limit is concurrency, per account and for some
  models per model. Above it, requests are still accepted and queue.
  The queue is capped at "a multiple of your account's concurrency
  limit"; a full queue returns `429` with `Retry-After` and code
  `account_queue_full`; nothing is created or charged. Limits "are
  shown in the console" (H:concepts/rate-limits.md,
  H:enterprise/capacity.md). The numeric limit by plan: not found:
  no figure on the docs pages; the pricing page at W:pricing is
  script-rendered and returned no plan text to `curl`.
- Rate-limit headers: "Successful responses do not yet include
  rate-limit headers" (rate-limits page).
- Model timeouts exist and are "model-specific" (H:help/faq.md); the
  values: not found.

## 3. Cost

- Unit: depends on the model and parameters (billing page). Ads Studio
  is token-priced with a published rate table; its charge "is an
  estimate reconciled to actual rendering usage on completion"
  (H:models/ads-studio/generate.md). Per-second
  pricing for video: Kling pages say custom-shot durations "are summed
  for generation and billing". Published price per unit
  per model: not found: no model page read shows a price table other
  than Ads Studio.
- Estimate before submitting: `POST /estimate/<same model path>` with
  the same body returns `{"usd": "0.094"}` (the page calls the number
  illustrative) (H:concepts/billing-and-retention.md).
- Cost after the fact: the status and completed responses shown on
  the pages contain no cost field (H:concepts/requests.md; response
  headers list `X-Correlation-ID`, `Retry-After`, `Cache-Control` only,
  H:api-reference/headers.md). A usage endpoint exists:
  `GET /models/usage` returns, per time bucket and model, `quantity`,
  `unit_price`, `cost`, `currency` USD, optional breakdown by API key
  id (`expand=auth_method`). The page warns it "is not a billing
  record", may lag and may omit requests (H:enterprise/usage-and-
  billing.md). Per-request actual cost: not found beyond that.
- Failed jobs: requests ending `failed` or `nsfw` "are not charged",
  and an amount reserved at acceptance is refunded; a queued request
  cancelled is refunded; a timed-out request is marked failed and not
  charged (billing page, FAQ). Verified.
- Balance: prepaid; funds expire one year after they are added; an
  invoice option exists for committed-use enterprise contracts
  (billing page, FAQ).
- Plan prices and credits in the app (W:pricing): not found: the page
  is rendered by script; `curl` returned 240 kB of markup with no
  price text, and the scrape service had no credits. The help-center
  plans and credits pages were script-rendered too.

## 4. Terms

Page: https://higgsfield.ai/terms, "Last updated: October 23, 2026".
Verified. Section numbers are the page's own.
- Output ownership and commercial use (4.4): the company "does not
  claim ownership of any of your Inputs or Outputs, nor does it
  restrict your commercial use of Outputs"; you "may transfer or
  sublicense your rights in Outputs to your clients". Which plans: not
  found: the terms state no plan condition; plan pages unreadable.
- Resale of the service (5, items (i)): no licensing, reselling,
  hosting or commercially exploiting "the Service". For the API
  (11.5): you "shall not sublicense, resell, redistribute, or make
  Developer Access available on a standalone basis to any third
  party, or act as a pass-through or service bureau for the Service
  with no independent value added". Section 1.2 allows use "to build
  and operate applications for your end users in accordance with
  Section 11". You answer for End Users' acts (11.5).
- Limits (1.5): no creating multiple accounts or spreading requests
  across accounts to avoid usage limits.
- Training (4.4): Inputs and Outputs "may be used by Company to train,
  develop, enhance" its models; under an Enterprise Agreement the
  company does not use content to train. The API docs add a console
  setting "Exclude data from training", off by default, covering
  inputs and outputs for every key of the account
  (H:enterprise/model-training.md). Both verified. See
  "Contradictions".
- Your use of outputs to train other models: barred, except models
  trained on your own inputs (5, item (iv)).
- Faces and voices (5.3): you may not submit biometric identifiers; if
  you submit images, video or audio of a face or voice, you warrant you
  hold "all consents, releases, and permissions required" from each
  person. No identification or authentication of individuals.
- Disclosure (11.7, 5): do not represent outputs as human-made;
  you give any legally required AI disclosures.
- Refused: the status `nsfw` marks input or output rejected by
  moderation (H:help/faq.md); content rules "may vary depending on the
  specific model". Circumventing filters is barred (5, item (xiii)).
  Non-consensual intimate imagery is barred (6.5). The full list of
  prohibited content: not found: sections 5 and 6 read in part.
- Third-party models carry the provider's own acceptable-use policy
  (section 8, first line read).
- Data kept: request files seven days by default (section 2 above);
  content removed from an account "may remain on our active servers for
  30 days" (privacy policy 5.9, https://higgsfield.ai/privacy).
  Face and voice templates: privacy policy says biometric information
  is not stored and is destroyed after processing.

## 5. Keys

Verified, H:authentication.md and H:enterprise/access-control.md.
- A credential is a key id plus a secret; header
  `Authorization: Key <id>:<secret>`. Server-side only.
- Per key: name, expiry date (expired key returns `403
  api_key_expired`), last-used time, tags ("group keys by team,
  product or environment"), disable or delete. Only organisation
  admins create or change keys. Rotation: create, deploy, delete old.
- Everything a key creates is billed to its account. Usage can be
  split by key id (`/models/usage`). Separate sub-accounts per
  customer: organisations exist (H:organizations.md, not read in
  detail). A per-request customer tag: not found: no request field
  seen.
- The terms require notice within 24 hours of suspected key
  compromise and allow the company to require periodic rotation
  (11.3, 11.4).

## 6. Availability in the UAE

Not found: terms, privacy policy, pricing and docs pages searched for
"United Arab Emirates", UAE and Dubai; no hit. Terms 19.12 bars use
from U.S.-embargoed countries (the UAE is not named).
