# Model facts: the dated table

Verified: 2026-12-10

What the host's catalogue listed for each model on the date above, so a
plan names a field that exists. Source: the read-only model catalogue of the
host [S31]. It is a snapshot: re-read it every month and on any model
change, and change the date only for the rows you re-read
([audit](../playbooks/audit-first-attempt.md), step 7). A model's absence
here is not proof it is unavailable [S36]. Prices are not in this table: see
[unit prices](unit-prices.md) for the dated planning sheet; the estimate
comes from the host per exact request.

## How to re-read it (monthly, 20 minutes)

1. Ask the host for the model list for each kind (image, video, audio) and
   open each model you used in the last month. Done when every used model
   has a re-read date.
2. Compare four things per model: the modes, the duration range, the
   resolutions, the media roles and their caps. A change in any is a new
   contract; the prompts for that model are re-tested on one asset before
   the next plan uses them [S23].
3. Read the model's `purpose` line. The host states there when a model is
   its default and when it is "only for" a job. A purpose line outranks
   this pack's table for routing [S31].
4. Write the date and what changed under "Change log". Tell the Creative
   Director if a plan already signed names a field that went.

## Pictures [S31]

- GPT Image 2.6 (Sunburst, the base; id `gpt_image_2_6`): the host's
  default image model. Quality auto to max (default low); 1k, 2k, 4k;
  background auto, opaque, transparent; batch 1 to 4; output png, jpeg,
  webp, gif, svg; up to 16 references; 15 ratios incl. 4:5, 9:16, 21:9.
- GPT Image 2.6 Flare: same fields; by the host only when asked for by
  name. This pack does not use it: it ranks below Sunburst (1227 against
  1266 on the text to image board).
- Nano Banana 3: 1k to 8k; png, jpg, webp, svg; transparent background;
  up to 14 images with a mask (white edits, black keeps), or up to 10
  reference videos with no mask; batch 1 to 4; ratios to 4:1 and 1:8.
- Nano Banana 2.1: 1k to 4k; mask role; up to 14 images; seed field. The
  host's purpose line: only for a new cartoon or illustrated character, or
  by name; not photos, product shots, photo edits or exact text.
- Soul 2.0 (`soul_2`, `soul_v2`): 1.5k or 2k; style id; Soul ID field; one
  image. Purpose: a new photorealistic person from text; not for keeping a
  face from a reference.
- Seedream 5.5: 1k to 4k; PNG only; up to 10 references. Purpose: a
  character sheet or an edit that keeps everything else unchanged.
- Recraft V4.1: vector, utility, standard types; palette up to 10 hex
  colours. Purpose: logos, icons, brand marks; not photos or people.
- Also listed: Soul Cinema, Cinema Studio Image 2.5, GPT Image 2, Nano
  Banana, Nano Banana Pro, Marketing Studio Image, DTC Ads, Z Image.

## Film [S31]

- Seedance 2.5: modes t2v, omni_reference, video_edit, video_extension; 4
  to 30 s (default 5); 480p to 4k (default 720p); audio on by default;
  a draft flag exists; this pack does not use it (4db);
  start and end images: the API has `end_image_url` on image-to-video;
  the host has `end_image` in `omni_reference` only (2026-12-10, as in
  `seedance-2-5.md`); up to 30 images, 10 videos,
  10 audio files; ratios 21:9 to 9:16 and auto.
- Seedance 2.5 Flash (not used, 4db): same modes; 480p, 720p only;
  10 images, 5 videos, 5 audio. Seedance 2.0 (4 to 15 s, 9 images,
  3 videos, 3 audio; std and fast modes) and 2.0 Mini (480p, 720p) are
  also listed.
- Kling 4.0: text, image, reference, edit modes; 3 to 30 s; 720p to 4k;
  HDR option at 1080p or 4k; up to seven element ids; up to 10 images.
  Kling 4.0 Flash: 720p, 3 to 20 s. Kling 3.0 and Omni variants, Kling 3.0
  Turbo, Kling 2.6 and Kling 3.0 Motion Control are listed.
- Google Veo 3.1: 4, 6 or 8 s; quality basic, high, ultra; ratios 16:9 and
  9:16 only; one start image. Veo 3.1 Lite: start and end images; audio
  off by default; 4, 6, 8 s.
- Gemini Omni Flash 1.2: text, image, reference, edit and extend modes; 3
  to 15 s; 360p to 4k; 16:9 and 9:16 only; up to 7 images, 3 videos.
- Wan 3.0 and Prime (2 to 30 s, 480p to 1080p), Happy Wan (2 to 45 s,
  50 image references), MAGI-2 (1080p only, seed field), FLUX 3 Video (5
  to 20 s, 720p to 4k), MiniMax H3 (4 to 15 s, 2K), Grok Video 1.5 (2 to
  15 s) and Cinema Studio 4.0 (4 to 30 s, camera, lens, light controls).
- Finishing and edit tools listed: Sync Lipsync 3 (modes bounce, loop,
  cut_off, silence, remap; up to 100 segments; speaker detection), Higgsfield
  Intone (talking head, one or two characters, voices 2 to 30 s in all),
  dubbing (ElevenLabs or Seed Audio; Arabic `ara` listed), Reframe, HDR,
  Bytedance upscale (presets incl. aigc; Topaz dropped, 4do), Video Deflicker,
  Genjutsu motion transfer and object replacement, Isekai (replaces people
  with the people in photos; consent first), Ad Multiplier (hook or CTA
  only, or whole recreate, 4 to 30 s source) [S31].

## Where each model stands (boards, 2026-12-10, 4db)

From `docs/benchmarks/best-tools.md`. Elo from Artificial Analysis.
- Pictures: GPT Image 2.6 Sunburst 1266; Nano Banana 3 1212; Nano
  Banana 2.1 1171. Editing: GPT Image 2.6 Sunburst 1211; Seedream 5.5
  1157.
- Film, image to video: MAGI-2 1162, Seedance 2.5 1160 (tied); Kling 4.0
  1140. Text to video: Wan 3.0 1171, Seedance 2.5 1150, Kling 4.0 1144.
- Speech: Eleven v4 1341 and Turbo 1347, tied with the top (1355).
- The catalogue calls MAGI-2 "lower-cost": judged here on its board row.
- Not in the catalogue read: Agnes, Utopai X, Boreal-H3, HeyGen Video 1.

## Conflicts between this table and other pack files

- Resolved 2026-12-10: `choose-the-model.md` and the examples now route
  photos, product shots, edits and text to GPT Image 2.6, character
  sheets and strict edits to Seedream 5.5, and only new cartoon
  characters to Nano Banana 2.1, as the host's purpose lines say [S42].
- The developer interface (`packages/media-gen`) lists its own subset and
  may differ from this catalogue: they are different routes. A plan names
  the route it uses.
- Nano Banana 3 (8k, masks, video references) is not in
  `model-families.md`. A plan may use it only after its page is read
  ([S3][S30] name it the maker's latest); until then it is "not read".
- Kling 3.0 and 4.0 and Veo 3.1 (full) are in the catalogue; the pack
  only procedures Seedance in depth. Their fields above are enough to
  plan; their prompt guides are not yet read [unverified].

## Change log

- 2026-12-10: best-model pass (4db); draft and Flash rows marked not
  used; board standing added.
- 2026-12-10: picture routing re-read against the purpose lines; the
  Nano Banana 2.1 conflict closed [S42].
- 2026-12-10: first table, from the host catalogue [S31]. Not read: the
  maker pages for Kling 4.0, Veo 3.1, Gemini Omni, Wan 3.0, Nano Banana 3.

## Choosing

Pick what to trust by age and by what the field is for:

- A field a plan will name (mode, duration, ratio, resolution, number
  of references): this table, if the row's date is within a month;
  otherwise re-read the host's catalogue first.
- A routing question ("which model for this job"): the host's
  `purpose` line outranks this table [S31]; then `choose-the-model`.
- A price: never this table; use unit prices and the host's estimate.
- A rank ("which is best"): a board is a general score, not a
  verdict on your brief; test one asset.
- Near alternative: remember a field. Wrong; fields change by model
  update and a plan that names a removed field fails at submit.

## Traps

- A model's absence from the table is not proof it is unavailable.
- Updating the date for rows you did not re-read.
- Planning a four-reference shot on a model that caps at three.

## Decision rule

No plan is signed on a row older than a month. If a field the plan
needs is not in the row, the plan changes, or the host is asked.

## Vendor read, 2026-12-14

Read today from the vendor's own pages:

- Nano Banana on the Gemini API: Nano Banana 3 (gemini-nano-banana-3) adds
  native alpha PNG, 3 to 6 layers, object segmentation, depth and normal maps,
  and upsampling to 2K, 4K or 8K; 2.1 covers 1K to 4K; 2 Lite is fastest and
  cheapest but weak with many references or multi-turn edits; every image
  carries SynthID [S16405].
- Veo 3.1 preview models (veo-3.1-generate-preview and the fast and lite ones)
  were shut down on 22 October 2026 in the Gemini API; Google points to Gemini
  Omni Flash (gemini-omni-1.2-flash), 3 to 15 s with native audio [S16406].
- Runway lists 78 models by id, among them kling_4 (3 to 30 s, 720p or 1080p)
  and gemini_omni_flash_1.2 (360p to 4K) [S16409]; per-second credits include
  kling3.0_pro 12 (17 with audio), veo3.1 20 (40 with audio), seedance2_5 480p
  20 [S16408].
- ElevenLabs text to speech limits per request: eleven_v4 100,000 characters,
  flash_v2_5 40,000, flash_v2 30,000, multilingual_v2 10,000, eleven_v3 5,000;
  v4 lists 90+ languages, multilingual_v2 lists ar; the turbo ids are the
  older, slower twins of flash [S16407].
