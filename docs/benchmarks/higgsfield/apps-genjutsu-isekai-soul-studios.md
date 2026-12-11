# Presets and studios: Genjutsu, Isekai, Soul styles, studio tools

Read 2026-12-11 from the read-only connector: `get_presets` (listings
and one detail each) and the published tool schemas for the studio
and finishing tools. Nothing run, nothing generated, no key in any
file. Prices are "not found" unless a page line gives one.

## Genjutsu (motion and style, built on a driving or source video)

- Motion presets (`genjutsu:<id>`, kind genjutsu-motion): examples
  Countryside Duo, Orange Jacket, Dance Duo. Each is an object
  replacement reference with a fixed driving video. Inputs read for
  Orange Jacket: character_sheet (one reference image, required) and
  resolution 480p, 720p (default), 1080p (required). Categories:
  genjutsu, genjutsu-trending, genjutsu-new, genjutsu-styles. Count
  of motion presets: "not read" (the listing is paged; only three
  were read).
- Two operations sit behind it: copy actions or camera move uses the
  motion-control model; replacing a subject uses the replace-object
  model. The preset text says to choose by the request, not by the
  example's model.
- Styles (`genjutsu-style:<id>`, "Restyle"): redraw the user's own
  video in a look; motion, camera and framing stay as filmed. Read:
  20 names on the first page, among them Mission, Classic Cel,
  Knitted, Bold Toon, Vinyl Toy, Felt Puppet, Street Doll, Soft 3D,
  Graphic Cel, Gouache, Sculpted, Low-Poly, CG Anime, Painted 3D,
  Flat Cel, Oil Paint, Neon Graphic, Rough Gouache, Comic 3D, Retro
  Game. More pages exist (next cursor 2). Inputs per the tool text:
  a video, optional references, resolution (detail not opened).
- Direct motion tool (`motion_control`, Kling 3.0 Motion Control):
  image_id (character still, required), motion_video_id (reference
  motion, required), resolution 720p (default, cheaper) or 1080p,
  scene_control image (default) or video (where the background
  comes from). No prompt, no count.

## Isekai (templates that swap in the user's photos)

- 134 templates in 5 groups: Higgsfield all, Individual, Couple,
  Family, Friends, plus Community. Read: Little Reminder, Soft Life,
  First Choice (all "Individual" style stories of about 26 to 34 s).
- Inputs read for Little Reminder: media.s1 "You", exactly one image,
  required. Other templates ask for more people (couple, family,
  friends): slot counts "not read".
- Price line on the page: seconds of the template times the MAGI-2
  per-second credit rate (34 s, 31 s, 26 s for the three read).
  The per-second rate itself is in `credits-at-defaults.md`.
- Never for: a real person's likeness without recorded consent. The
  template voices and songs: language "not found".

## Soul 2.0 styles (pictures)

- 33 curated styles, plus the user's own moodboards first. Read:
  General, Warm ambient, Y2K studio. Each style id is the style_id for
  `generate_image` with model soul_2; do not call execute_preset for
  them. A style can combine with a Soul ID but not with image
  references (tool text). The detail view returns the name and
  preview only: no further inputs.
- Recraft saved styles: personal only, browsed with source recraft;
  catalogue is the user's own, so empty for us until created.

## Studios and studio tools (schemas read, none run)

- Ads Studio (`ads_studio_quote`, `ads_studio_generate`): inputs
  brand_id, product_ids (up to 24) or allocation (product_id and
  count 1 to 10 per product, up to 24 entries), prompt up to 2,000
  characters, images up to 4 (role style or product, https only),
  total concepts 1 to 100, objective sales, leads, engagement,
  traffic, awareness, aspect_ratio 1:1 (default), 9:16, 16:9, 3:4
  (4:5 is not offered), brand_kit on or off, include_brand,
  idempotency_key (required). The quote is free; generate spends
  credits and needs expected_credits equal to the approved cost.
  The brand kit reaches only that brand's own products.
- Marketing Studio v2 (`show_marketing_studio_v2`): a gallery
  widget; category all, ugc, product-shot, motion, ads, posters,
  marketplace. Preset inputs are in `apps-marketing-studio-presets.md`.
- AI Influencer (`ai_influencer_prepare`): quotes a design without
  spending. Inputs: tier normal, freak, total or an animal tier
  (insects, frogs, cats, dogs, capybaras, birds), brief up to 4,000
  characters, seed 1 to 1,000,000, batch_size 1 to 4, one identity
  image, up to 3 style images, randomize, trait choices, animal
  look fields (aesthetic casual, sporty, streetstyle, y2k, retro,
  goth, theatrical, suits). Free until the generate call.
- Editing Room (`editing_room_create_project`): video_input_id
  (required), name 1 to 100 characters, autocut true by default
  (scene cuts at shot changes). Timeline, trim and render tools
  exist; their inputs were not read.
- Canvas (`canvas_run`): room_id, node_ids (1 to 50), confirm false
  gives a price list and starts nothing; confirm true starts it.
- Reframe (`reframe`): one source video, target 16:9, 9:16, 4:3, 3:4,
  1:1 or 21:9, optional start image and 1 to 2 reference images,
  resolution 480p, 720p, 1080p; over 15 s needs resolution and
  duration_seconds, to a maximum of 60 s; `get_cost` true returns the
  price with no job.
- Outpaint (`outpaint_image`): image_id, aspect_ratio auto, 1:1, 3:2,
  2:3, 4:3, 3:4, 4:5, 5:4, 9:16, 16:9, 21:9 (default 21:9), optional
  width and height together, `get_cost` true for a free quote.
- Remove background (`remove_background`): media_id and media_type
  image or video. Nothing else.
- Upscale video (`upscale_video`): provider bytedance (preset common,
  aigc, short_series, ugc or old_film; target 1080p, 2k, 4k; fps 24,
  30 or 60, and above 30 doubles the cost; source width and height
  required) or topaz (aspect_ratio, resolution 1080p or 2160p). No
  cost preflight for this tool.
- Voice change (`voice_change`): video_id, voice_id, voice_type
  preset or element. Keeps timing and picture. Arabic voices: "not
  found" in the schema.
- Stems (`separate_stems`): a file in the Higgsfield sandbox, up to
  60 minutes, mode two (vocals, no vocals) or four (vocals, drums,
  bass, other); FLAC output.
- Virality Predictor: action create (video ids) or preview (job id);
  fixed model name virality_predictor. Returns a dashboard, not a
  promise: treat the score as one more input.
- Faceless, Shorts Studio, What If (Content Factory), Short Drama,
  Musical Cards, Katana: browsed through `get_presets` sources of the
  same names; their gallery widgets take a topic or script in the
  user's own words. Inputs and counts: "not read".

## Gaps

- App pages named in `tools-and-apps.md` (Angles, Shots, Relight,
  Click to Ad and others) are not in the connector's app list: inputs
  "not found" by this route.
- Preset details for the other 86 viral and 640 Marketing Studio
  entries: not opened; see the two sibling files for the schemas read.
