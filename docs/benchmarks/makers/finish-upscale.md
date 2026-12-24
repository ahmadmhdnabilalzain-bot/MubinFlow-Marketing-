# Finishing tools: upscale and frame rate on fal.ai and Higgsfield (KT4)

Read on 2026-12-11 from fal.ai's own pages (its video-upscaler guide
and the FILM model page) and Higgsfield's own pages (upscale page and
its upscaler guides). Topaz is dropped by the owner's decision: it is
not covered, and its models are left out of every row below even where
a platform resells them. No sign-up, no key, no paid call. A fact the
pages do not state is "not found". Prices on fal's guide are fal's own
quotes; the guide ran its own test on one 720p clip, which is one
sample, not a ranking.

Record only. We use no generation upscaler and make no 4K: a 720p film is
enlarged to 1080p by a plain resize.

## fal.ai: one key, video in, video out

- Every endpoint takes a video URL and returns a video URL, so
  changing model is a change of endpoint name and a few field names.
  Pay per use, no subscription. Queue calls with a request id.

- FLUX 3 Video Upscaler (Black Forest Labs): faithful or creative on
  one endpoint. MP4 only, 20 s, 50 MB. Precise USD 0.14, 0.25, 0.55 a
  second at 1080p, 2K, 4K; creative 0.20, 0.35, 0.79.
- Crystal Video Upscaler: stays near the source, up to 5K; field
  `scale_factor` only (default 2). USD 0.10 per megapixel-second,
  times 1 up to 30 fps, 2 up to 60, 3 up to 90.
- Bria Video Upscaling (`bria/video/increase-resolution`): licensed
  training data, up to 8K. Input under 7680 x 4320 and under 30 s.
  USD 0.14 a second.
- FlashVSR: fast pass with encode control. USD 0.0005 per MP.
- SeedVR2: factor or target resolution (720p to 2160p), temporal
  consistency. USD 0.001 per MP.
- ByteDance Video Upscaler: presets; tiers fast, standard, pro; up to
  8K; `scale_ratio` 1.1 to 10, valid to 4K. Standard USD 0.0072,
  0.0144, 0.0288 a second at 1080p, 2K, 4K at 30 fps; 60 fps
  doubles it; pro is ten times standard.
- RealESRGAN Video: frame by frame enlargement, two fields. USD
  0.0008 per MP.

- "MP of video data" is width times height times frames, per fal. A
  15 s 1440p clip at 24 fps: about USD 0.66 (FlashVSR), 1.33 (SeedVR2).
- FLUX 3 fields: `creativity` 0 (faithful) to 1 (creative, default),
  `upscale_factor` default 2, optional `prompt`, `safety_tolerance`
  default 2. A bare call is a 2x creative pass, so always set it.
- SeedVR2: `upscale_mode` factor or target (default factor; set it),
  `target_resolution`, `seed`, `sync_mode`. FlashVSR and SeedVR2 output
  x264 mp4, VP9 webm, ProRes 4444 mov or GIF; FlashVSR `quality` 0 to
  100, default 70.
- ByteDance: `target_fps` default 30; `target_resolution` 1080p to 8K.
  Only the pro tier gives 10-bit or 12-bit output.
- Not found: maximum clip lengths for FlashVSR, SeedVR2, ByteDance,
  RealESRGAN, Crystal; faults of each beyond the guide's one test.

## fal.ai: frame rate

- FILM (`fal-ai/film/video`), "Frame Interpolation for Large Motion".
  Inputs: video URL (mp4, mov, webm, m4v, gif) and a number of frames
  to add; more settings sit under "Additional Settings", not read.
  Output: one video URL. Commercial use is stated. Price: USD 0.0013
  per compute second; the seconds a clip takes: not found, so a job's
  cost cannot be forecast from clip length alone.
- Crystal and the ByteDance upscaler also set an output frame rate
  (the bill rises with it; see the table). The FLUX 3, Bria, FlashVSR,
  SeedVR2 and RealESRGAN rows show no frame-rate field.

## Higgsfield: upscale and frame rate inside the app

- The upscale page lists, besides Topaz presets (left out here), two
  other engines: ByteDance Upscale (video up to 8K; export 30 or 60
  fps; above 30 fps doubles the cost) and FLUX.3 Upscale (no frame
  rate setting). Image upscale takes the same engines, from 2 credits;
  a 4x upscale on the guide's file cost 2 credits (about USD 0.15).
- Editing Room has Upscale and FPS Boost for 1 second to 10 minutes of
  video across cuts (from `higgsfield-tools.md`). Its credit price:
  not published. Connector tools `upscale_image`, `upscale_video`; no
  row on the public API explore page, so these are connector only.
- Credits to dollars in Higgsfield's own guide: Plus at USD 59 for
  1,200 credits, about USD 0.049 a credit. The plan page read on
  2026-12-11 gives USD 49 for 1,000 monthly, also 0.049; 0.049
  holds (see `../higgsfield/credits-at-defaults.md`). The credit count
  differs (1,000 against 1,200); the price per credit does not.
  The ByteDance credit prices
  per resolution: not found (the table read was for a Topaz preset).
- A free allowance: 10 credits once at sign-up on a new account.

## Which route, for what

- Cheapest per second read: ByteDance on fal at 30 fps (USD 0.0072 a
  second at 1080p). Most faithful named: FLUX 3 precise, or Crystal.
- Generated clips arrive at 720p to 1080p; for Reels a 1080p pass is
  the one that matters. Do not stack passes: each re-enlarges flaws.
- Frame rate: FILM on fal for interpolation alone; ByteDance for a
  pass that does both. Check mouths and hands after any frame
  synthesis, and never run it on a lip-synced clip before the sync.
- Arabic text in a frame and fine logos: no page speaks of them. Use
  the faithful setting (creativity 0), and compare before and after,
  because creative modes can redraw the strokes.
