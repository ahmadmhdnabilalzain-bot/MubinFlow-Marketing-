# Finishing tools from the maker: Topaz Labs (KT4)

Read on 2026-12-11 from the maker's own developer pages,
`developer.topazlabs.com` (overview, model pricing, request
parameters, FAQs). No sign-up, no key, no paid call, no generation
(`LEDGER.md` 4cy). A fact the pages do not state is marked "not
found". The plan page `topazlabs.com/api` would not load on the day,
so the price of a credit on each plan is not found.

## What the API is

- One host, `api.topazlabs.com`, one key in the `X-API-Key` header.
  Two families: an Image API under `/image/v1/` and a Video API under
  `/video/`. There is no command-line tool and no free tier or sandbox;
  a small one-time credit pack is the only way to test.
- Every job is paid in credits. The model family sets the base rate;
  the job's output size sets the cost. Failed, timed-out and cancelled
  jobs are rolled back before processing. A finished job is charged
  even if nobody downloads it.
- Models named on the overview page: video Starlight 2.7, Starlight
  Fast 3, Hyperion 3 (SDR to HDR), Proteus; image Wonder 4, Bloom 2,
  Denoise Max, Standard 2. Pages elsewhere name Chronos, Chronos Fast,
  Apollo, Apollo Fast and Aion for frame rate, Nyx for denoise and
  Themis 2 for motion blur. Two model codes appear in worked examples:
  `prob-4` (Proteus) and `chf-3` (Chronos Fast); `apo-8` is Apollo.

## Image API

- Calls: POST, multipart form, to `/image/v1/<tool>/async`. Tools:
  `enhance` (upscale), `enhance-gen`, `sharpen`, `sharpen-gen`,
  `denoise`, `denoise-gen`, `restore-gen`, `lighting`, `matting`,
  `tool`. Only `enhance`, `enhance-gen` and `tool` take an output size.
- Source: exactly one of `image` (file), `source_id` (an earlier
  upload, reusable for a second model), `source_url` (public).
- Common fields: `model` (each tool has a default), `output_format`
  (`jpeg` default, `png`, `tiff`), `webhook_url`. Size fields:
  `output_width`, `output_height` (1 to 32,000 each; one alone keeps
  the ratio), `crop_to_fill`. Model settings go in as extra snake_case
  form fields.
- Reply: `process_id`, `source_id`, `eta`. Poll `GET /status/{id}`;
  fetch `GET /download/{id}`; the download link lasts one hour.
- `matting` gives PNG only: a Topaz route for background removal.
  The page read says nothing of edge quality on hair or glass.
- Limits: most models take 256 MP in and out. Input JPEG, PNG, TIFF;
  16-bit TIFF is kept at 16-bit; ICC profiles are kept.
- Price: by output megapixels, `credits = ceil(output MP / MP per
  credit)`. Page example at 24 MP per credit: 4K (8.3 MP) is 1 credit,
  8K (33.2 MP) is 2. The MP per credit of each model sits on its own
  page, not read. Time limits: about 90 minutes (GAN models), 20
  minutes (generative).

## Video API

- Two ways in. `POST /video/` takes full source facts (container,
  size, duration, frame count, frame rate, resolution) and returns a
  credit estimate before upload; then `PATCH /video/{id}/accept` and
  `PATCH .../complete-upload/`. `POST /video/express` needs only the
  container but works for GAN models, Starlight 2.7, Hyperion 3 HDR and
  Hyperion 3 Bit-Depth, and "most other creative and generative models"
  are refused.
- Body: `source`, `filters` (a list applied in order, each with a
  `model` and its settings, so an upscale can be followed by a frame
  rate step), `output`, optional `destination` (own S3) and
  `notifications.webhookUrl`.
- Output fields: `resolution` (rounded up to a multiple of 4; forced
  to the source size when no upscaler is in `filters`), `frameRate`
  (forced to the source rate when no interpolation model is in
  `filters`), `audioTransfer` (`Copy`, `Convert`, `None`), `audioCodec`
  (`AAC`, `AC3`, `PCM`), `videoEncoder` (`H265` default, `H264`, `AV1`,
  `ProRes`, `VP9`), `videoProfile`, `videoBitrate`,
  `dynamicCompressionLevel` (`Low`, `Mid`, `High` default), `cropToFit`,
  `container` (`mp4` default, `mov`, `mkv`).
- Encoder ceilings: H.264 4096 x 4096; H.265 and VP9 8192 x 8192; AV1
  16384 x 8704; ProRes 16386 x 16386. Above a ceiling is `400
  INVALID_INPUT`.
- Source container list is long (mp4, mov, mkv, webm, mxf, ts and
  others). Source under 100 GB; a URL upload at or under 500 MB, or
  500 MB parts above that. Some generative models take MP4 H.264 only.
- Time limits: about 4 hours (GAN video), 17 hours (generative video:
  Starlight, Astra, Nyx High Fidelity); over the limit is
  `TIMEOUT_PROCESSING` and a refund. Split very long films.
- Price: per output frame for most models, one rate for 1080p and one
  for 4K. Worked example: 300 frames at the Generative rate is 12
  credits at 1080p (26.0417 frames a credit) and 26 at 4K (11.9179).
  Precision upscalers, Nyx and Themis 2 are by gigapixels and a scale
  step (1x up to a ratio of 1.2, 2x up to 2.4, 4x above); 2 credits a
  gigapixel (Nyx Fast 1). Page table, 30 fps, H.265 default: 720p to
  1080p, 10 s is 3 credits, 1 min is 13; 1080p to 4K, 10 s is 5, 1 min
  is 29, 10 min is 290.
- Frame rate: Chronos Fast 1, Chronos 2, Apollo Fast 1, Apollo 2, Aion
  6 credits per generated gigapixel at no slow motion and a ratio of 2
  or less. Above that the rate is per input gigapixel: Apollo Fast 2,
  Apollo 8, Aion 48. Worked example: 24 to 30 fps on 10 s of 1080p with
  Chronos is 1 credit. In a chain, one rate bills every step (Aion 6;
  else 1 if Nyx Fast, Apollo Fast or Chronos Fast is present; else 2).
- A data charge of 1 credit per GiB of output file is added before
  rounding (10 s of 1080p H.265 high compression is about 0.048).

## Money and handling

- Credit to dollars: one top-up is stated, 750 credits for USD 49.75
  on a 3,000-credit plan, about USD 0.066 a credit. Plan prices and
  the price of a plain credit pack: not found. Enterprise starts at
  20,000 credits a month (USD 1,000, one year).
- Cancelling mid-job charges 1.1 times the share done. `GET
  /video/{id}/cancel-estimate` shows the split.
- Posts are not idempotent: a retry after a lost reply bills twice.
  Check `GET /status` (image) or `GET /video/history` before a retry.
- Unknown field names are accepted silently, return 200 and are
  charged, so a typo costs money. The adapter must use a closed list.
- A descriptive `User-Agent` is needed; default library agents are
  blocked by the firewall (Cloudflare 1010). `429` means back off.
- Files, inputs and outputs are deleted after 7 days. Outputs carry
  C2PA content credentials. Processing is in the United States only.
  Client data is not used to train models, per the FAQ.
- Balance: `GET /account/v1/credits/balance`. No low-balance alert.
- The API runs the one model asked for; the desktop apps chain several
  ("Autopilot"), so API output can differ from an app.

## For our system (UT2)

- Check the price before the call: estimate by the formulas above,
  then compare with the estimate `POST /video/` returns.
- Gulf and Arabic: the pages say nothing on Arabic type or faces.
  Upscaling can bend the strokes of small Arabic text; treat it as
  untested and compare before and after on a real piece.
