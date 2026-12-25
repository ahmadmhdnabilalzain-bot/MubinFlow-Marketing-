# Higgsfield tools and editing features (HS1)

Dated 2026-12-10. Read from the public site, `open.higgsfield.ai` (the
API's own explore and pricing pages) and the names of the tools in the
read-only and full Higgsfield connectors. No sign-in, no paid call, no
adapter code (`LEDGER.md` 4dh, 4cn). Where a page shows nothing, the
row says so; a missing price is "not published", never a guess.

This records what the site offers, not what we use: we use no upscaler and
no lip-sync tool, film is Muse Video 2 or Happy Wan only, and pictures are
Nano Banana 3, Flux 3.1 or Muse Image 2.
How to read the columns:

- Does: what the page says, in our words.
- In / out: inputs and outputs as the page or tool name shows them.
- Price: published figure only. Credits per use of a tool are shown in
  the app after an upload, not on a public page.
- API: `open.higgsfield.ai` lists models and workflows only. A tool
  marked "connector only" has a tool name in the Higgsfield connector
  (MCP, CLI) but no row on the API's explore page.
- Closes: the gap number in `docs/assessment/code-coverage/CC1.md`.

## Plans and free allowances (public pricing page)

- Plan page read 2026-12-11: Plus USD 49 a month for 1,000 credits
  (0.049 a credit); Ultra USD 129 for 3,000 (0.043). Starter not
  re-read. Superseded 2026-12-11: the earlier reading of Starter USD
  19, Plus USD 45 (list 59), Ultra USD 90 (list 129) billed yearly
  with 270, 1,200 and 3,000 credits.
- Free generations on all plans: Happy Wan 1080p (4), Genjutsu 720p
  (3), Soul V2 and Cinema (300 on Starter, 5,000 on Plus).
- Seedance 2.5 and all Seedance models from Plus; Starter gets
  Seedance 2.0 Fast and 2.0 Mini.

## Generation models, with the API price (open.higgsfield.ai)

- Video, per second from: Happy Wan 0.050 (up to 45 s, 5 modes);
  Wan 3.0 0.038 and Wan 3.0 Prime 0.051 (2-30 s, 1080p); MiniMax H3
  Highspeed 0.040 (4-15 s, 768p); Seedance 2.0 0.080 (4-15 s, up to
  4K); Seedance 2.5 0.118 (4-30 s, 1080p); Kling 4.0 0.126 (up to
  30 s); Kling 4.0 Flash 0.094 (720p); MAGI-2 "contact sales";
  Genjutsu 0.154 and Genjutsu Light 0.074.
- Image, per image from: Soul 2 0.003; Marketing Studio Image 0.016
  (up to 4K); Z-Image Turbo 0.015; Ideogram 4.0 0.030; Recraft 4.1
  0.035; Grok Imagine 2.0 0.040; Qwen Image 3 0.040; Seedream 5.0 Pro
  0.054; Kling Image 4.0 0.063 (up to 8K); Soul Standard 0.094; AI
  Influencer sheet 0.05; Product shots and Graphic ads 0.016; Ads
  Studio 0.084.
- The site's own model menu adds Veo 3.1, Gemini Omni Flash, Grok
  Imagine 1.5, Nano Banana 3, GPT Image 2.6, Seedream 5.5, Flux 3.1
  Image: no API row for these on the explore page.

## Editing and finishing tools

### Editing Room (video up to 10 minutes)

- Does: edits a part of a video you pick, rest untouched. Modes and
  limits as the page states them: Upscale and FPS Boost (1 s to
  10 min, across cuts); Swap person, object or style and Change
  location (2-30 s, across cuts); Move camera (dolly, pan or orbit on a
  locked-off shot), Change angle (a second camera), Edit with prompt
  (paint over one thing), Relight (2-45 s, one cut only).
- In / out: video plus a picked range and a prompt; video out.
  Connector tools: `editing_room_*` (project, cuts, timeline, render,
  prices), `export_editing_room`, "Edit in Claude" on the page.
- Price: not published; `editing_room_get_prices` exists.
- API: connector only.
- Closes: 5 (enlargement and added frames), 8 (relight; swap or remove
  an object), 12 (omni edit). Part of 7 for noise only if Upscale
  cleans it; the page does not say.

### Upscale (images and videos)

- Does: raises resolution. The feed shows Topaz image and Topaz video
  and a ByteDance video upscaler among the engines used.
- In / out: file in, larger file out. Connector: `upscale_image`,
  `upscale_video`.
- Price: not published. API: connector only.
- Closes: 5. Evidence: see "Quality against what we build".

### Expand image, Reframe, Outpaint

- Does: extends a picture beyond its edges; `reframe` changes the
  ratio. Apps page: "Expand image".
- Connector: `outpaint_image`, `reframe`. API: connector only.
- Closes: nothing ranked in CC1; useful for 9:16 from 4:5 stills.

### Relight (image) and Layers

- Relight: moves the light position, colour and brightness of a
  picture (apps page; the feed has a `nano_banana_2_relight` model).
- Layers: Layer decomposition (split a flat picture into editable
  layers), Inpaint, Edit text, Relight, Effects.
- API: connector only. Closes: 8 (relight, removal by inpaint). The
  page offers no Arabic claim for Edit text; treat Arabic as untested.

### Background Remover and Video Background Remover

- Does: strips the background from a picture or a whole video, "frame
  perfect" as the page puts it. Connector: `remove_background`.
- Price: not published. API: connector only.
- Closes: 3 (cut-out and matte) if edges hold on a real product.
  No public before and after exists, so quality is unproven.

### Genjutsu (motion transfer and replacement)

- Does: swaps characters, locations or styles in a video while keeping
  its motion; Genjutsu Light keeps the first 15 s and the source audio.
  Connector: `motion_control`, and `generate_video` models
  `hf_mult_motion_control` and `hf_mult_replace_object`.
- Price: API 0.154 and 0.074 a second. API: yes.
- Closes: part of 12 (a character held across shots), 10 (not lip
  sync). It can carry an actor's performance onto a client's mascot.

### Audio: speech, voice change, translate, stems, effects

- Text to Speech models on the page: Seed Audio 1.0 and 1.5,
  ElevenLabs v4 and v4 Turbo, Qwen Audio, MiniMax, Seed Speech.
- Voice Change and Translate (dubbing) have their own tabs; connector
  tools `voice_change`, `separate_stems`, `create_voice`,
  `search_sound_effects`, `download_sound_effect`.
- Price: not published per use. API: connector only.
- Closes: 6 (isolation, voice changer, dubbing). No Arabic sample is
  shown on any of these pages.
- Not found anywhere on the site: speech to text with word times, or
  caption files. CC1 items 1 and 2 stay ours.

### Presets, Apps and Studios

- Presets (`/effects`): about fifty named effects (Floating Fall,
  Bullet Time, Comic, Scrapbook Collage, Particles, Lidar Transition
  and others); each has an example page.
- Apps (`/apps`): Angles 2.0, Shots (nine shots from one image),
  Transitions, Skin Enhancer, Relight, Face Swap, Recast, Click to Ad
  (product link to UGC or ad), Bullet Time, Virality Predictor and
  more.
- Studios: Cinema Studio, Marketing Studio (UGC, product shot, motion,
  ads, posters, marketplace, TikTok), Ads Studio (Meta, ad multiplier),
  Shorts Studio, Short Drama, Faceless Studio, Content Factory,
  Lipsync Studio, Canvas, Moodboard, Mangaka.
- Closes: 14 (variant matrix: ad multiplier), 10 (lip sync studio),
  partly 12. Marketing Studio Image and Product shots have API rows.

### Reach tools

- MCP and CLI (`npm i -g @higgsfield/cli`), plugins for After Effects,
  Premiere Pro, Photoshop, DaVinci Resolve, Figma and Blender; a GPU
  rental and a "supercomputer" agent; 3D (`generate_3d`, a scene
  builder) which touches CC1 item 9.

## Quality against what we build

- Cut-out (we build an adapter for a matting service): Higgsfield's
  remover has no public sample to judge. Not better, not worse:
  unproven. Test: our tin on white, edge and shadow, same clip both ways.
- Captions and word times (we build): Higgsfield has nothing here.
  Ours is the only route.
- ElevenLabs (round 1): Higgsfield resells ElevenLabs v4 but a direct
  call keeps voice settings, pronunciation and the Arabic checks that
  CC1 item 6 asks for. Keep direct for voice-over. Voice Change and
  Translate stay candidates; run our Arabic script through both first.
- Upscale: in the community feed, ten Topaz outputs were viewed (seven
  pictures, three films). Pictures scored 5-6 of 10 with smoothing and
  limb faults carried over from the source; two of the three films
  showed flicker or texture instability on a moving subject. Evidence says an
  upscaler repairs size, not faults; it is not a repair tool.
- Genjutsu and Editing Room swaps: the nearest thing to repairing a
  generated shot short of a reshoot (CC1 item 8). No public sample
  isolates the repair, so the proof clip is our own, on one failed shot.

## What we would adopt first (for a later unit, not built here)

1. Editing Room "Move camera" and "Relight" and Genjutsu: proof clips.
2. Video background remover: against our cut-out on one real product.
3. Voice Change and Translate: against ElevenLabs on one Arabic script.
4. Nothing from the audio or caption list replaces speech to text.

Sources: `higgsfield.ai/apps`, `/effects`, `/editing-room`, `/layers`,
`/upscale`, `/audio`, `/pricing`, `/mcp`, `open.higgsfield.ai/explore`
and `/pricing`, read 2026-12-10.

## Update after the catalogue read (2026-12-10)

Exact inputs and outputs for every tool are now in
`higgsfield/video-tools-and-editing.md`,
`higgsfield/image-tools-and-studios.md`, `higgsfield/audio-models.md` and
`higgsfield/tools-and-apps.md` (free catalogue schemas). What changed:

- Cut-out: there are three routes, not one: Image Background Remover,
  Video Background Remover and `sam_3_video` (Remove Background, with a
  mask applied or not, for any frame count). Still no public before and
  after; the bottle test decides (CC1 item 3).
- Isolation and dubbing: Seed Audio 1.5 does stem separation and video
  translation (30 languages incl. Arabic) and ElevenLabs dubbing is
  offered (CC1 item 6); Arabic quality has no public sample.
- Enlargement and frames: Topaz image (five variants, face and sharpen
  controls), Topaz generative (six variants, creativity 1 to 6), Topaz
  video, Bytedance video upscale (presets incl. `aigc`), FPS Boost 16 to
  120 fps, deflicker (CC1 item 5 and 7, in part).
- Repair: Editing Room Edit, Relight, Camera Move and Genjutsu act on
  a clip of 0.5 to 30 s; this is the nearest route to repair a shot
  short of a reshoot (CC1 item 8). Proof clip still to make.
- Lip-sync: Sync Lipsync 3 (segments, speaker detection) and Intone
  (talking head) exist (CC1 item 10); no Arabic sample.
- API: the public API list still shows models and workflows only; the
  editing tools appear in the connector catalogue. Say "connector" until
  an API row exists.
