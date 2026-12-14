# Genjutsu presets, Isekai, Soul styles and studio tools

Verified: 2026-12-11

Read this to choose a Genjutsu preset, an Isekai template, a Soul 2.0
style or a studio and finishing tool, and to know each tool's inputs.
Source: connector `get_presets` listings (one detail each) and the
published tool schemas, read 2026-12-11. Nothing run or generated.
Prices are not found unless a line gives one. For the Genjutsu API
workflows see genjutsu.md.

## Genjutsu presets

- Motion presets (`genjutsu:<id>`): examples Countryside Duo, Orange
  Jacket, Dance Duo. Each replaces an object using a fixed driving
  video. Orange Jacket takes one character image (required) and
  resolution 480p, 720p (default) or 1080p. Categories: genjutsu,
  trending, new, styles. Count: not read (listing is paged).
- Two operations: copy actions or a camera move uses motion control;
  swapping a subject uses replace-object. Choose by the request, not
  by the example's model.
- Styles (`genjutsu-style:<id>`, "Restyle"): redraw your own video in
  a look; motion, camera and framing stay as filmed. Twenty names on
  page one, among them Classic Cel, Knitted, Vinyl Toy, Felt Puppet,
  Soft 3D, Gouache, Low-Poly, CG Anime, Oil Paint, Retro Game. More
  pages exist; inputs: a video, optional references, resolution.
- Direct motion tool (`motion_control`, Kling 3.0): `image_id`
  (character still) and `motion_video_id` (both required), resolution
  720p (default, cheaper) or 1080p, scene_control image or video.
  No prompt, no count.

## Isekai (templates that put the user's photos in)

- 134 templates in groups Individual, Couple, Family, Friends and
  Community. Read: Little Reminder, Soft Life, First Choice (about 26
  to 34 s each). Little Reminder needs exactly one image of "You";
  slot counts for couple, family and friends templates: not read.
- Price: template seconds times the MAGI-2 per-second credit rate.
  Template voice and song language: not found.

## Soul 2.0 styles

- 33 curated styles, plus the user's own moodboards. Each style id is
  the `style_id` for `generate_image` with model soul_2; do not call
  `execute_preset` for them. A style can combine with a Soul ID but
  not with image references. Detail gives name and preview only.
- Recraft saved styles are personal; ours are empty until created.

## Studios and tools (schemas read)

- Ads Studio: `ads_studio_quote` is free; `ads_studio_generate`
  spends and needs `expected_credits` equal to the approved cost, and
  a required `idempotency_key`. Up to 24 products, prompt up to 2,000
  characters, up to 4 images, 1 to 100 concepts, ratios 1:1 (default),
  9:16, 16:9, 3:4 (no 4:5). Brand kit reaches only that brand.
- AI Influencer: `ai_influencer_prepare` quotes without spending;
  brief up to 4,000 characters, seed, batch 1 to 4, one identity
  image, up to 3 style images.
- Editing Room: needs `video_input_id`; name 1 to 100; autocut on by
  default. Timeline and render inputs not read.
- Canvas: `canvas_run` with `confirm` false gives a price list and
  starts nothing; true starts it.
- Reframe: targets 16:9, 9:16, 4:3, 3:4, 1:1, 21:9; 480p to 1080p;
  over 15 s needs duration, to 60 s; `get_cost` true quotes free.
- Outpaint: ratios auto to 21:9; `get_cost` true quotes free.
- Remove background: `media_id` and type image or video; nothing else.
- Upscale video: bytedance (presets common, aigc, short_series, ugc,
  old_film; 1080p, 2k, 4k; fps above 30 doubles cost). Topaz is
  dropped (4do). No cost preflight. Other routes: fal.ai (see
  `docs/benchmarks/makers/finish-upscale.md`).
- Voice change keeps timing and picture; Arabic voices: not found.
- Stems: up to 60 minutes, two or four stems, FLAC.
- Virality Predictor: a dashboard score; one input, not a promise.
- Faceless, Shorts Studio, What If, Short Drama, Musical Cards,
  Katana: inputs not read.

## Choosing: use it for, avoid it for

- Use Genjutsu styles to restyle a clip we already own; use Reframe
  and Outpaint for sizes only after one master piece exists.
- Avoid Isekai and AI Influencer for a real person without consent.
- Avoid the upscale tool without a quote in hand: it has none.

## Refuse

- A real person's likeness without recorded consent.
- Any spend call (`generate`, `confirm` true) before the quote is
  approved by the client.
