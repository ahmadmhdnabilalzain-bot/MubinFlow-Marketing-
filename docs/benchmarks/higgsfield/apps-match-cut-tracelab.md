# Apps: the one marketplace app (Match Cut + Tracelab), full inputs

Read 2026-12-11 through the read-only connector calls `apps_search` and
`apps_describe`. Nothing was run, nothing generated, no key in any file.
`apps_search` returned one app only (no further page): "Match Cut +
Tracelab", manifest revision v3, 28 actions. The other apps named on
the public `/apps` page (Angles, Shots, Transitions, Relight, Click to
Ad and the rest, see `tools-and-apps.md`) are not callable here: their
inputs are "not found" by this route. Price: "not found" (the schema
gives none; use `estimate_*` or the page before any run, rule 4cy).

## How every action behaves

- Every create action is async, output video/mp4, and is polled with
  `get_render` using `render_id` (the schema's poll argument).
  `get_render` gives status and, when ready, `result_url`.
- `list_render_modes` is a sync listing of modes with inputs; the
  schema takes no input. We did not invoke it.
- Each create action needs a `tool` field set to its fixed value
  (shown below as tool=...). The value must match the action.
- Image inputs are direct HTTPS URLs, at most 20 MiB each (20971520
  bytes). Redirects and private-network targets are rejected.
- Common settings: `aspect_ratio` is one of 9:16, 16:9, 4:5, 1:1
  (default 9:16) where offered; `seed` is an integer 0 to 9999
  (default 7) and gives the same result for the same inputs; `grain`
  adds film grain (range differs per action).
- Not found in the schema: video length for most actions, frame rate,
  resolution, audio, price, queue time, licence for bundled fonts,
  music and sound effects.

## Word-led actions (text in, no image needed)

- `create_render`, tool=word-reel: a 3 s animated word reel. text
  1 to 24 characters (required). settings: paper White (default),
  Sunlight, Newspaper, Craft, Black, Dark Book, Magazine;
  aspect_ratio.
- `create_searchcut`, tool=searchcut: words as fast-cut search pages.
  text 1 to 140 (required). settings: seed; zoom 0.8 to 1.4 (1);
  grain 0 to 2 (0); speed 0.4 to 3 (1); theme dark or light; vignette
  0 to 100; word_gap 0 to 40 (12); edge_blur 0 to 100; looseness 0 to 1;
  box_corners 0 to 40; flip_frames 0 to 3; accent_color hex (#ea201e);
  aspect_ratio; pages_per_word 1 to 6 (3); highlight_padding 0 to 30
  (8).
- `create_notebook`, tool=notebook: type over a photographed notebook
  desk. text 1 to 140 (required). settings: blur 0 to 20 (5); grain
  0 to 2; sound pistolsafety (default) or off; speed 1 to 8 (6);
  highlight true; looseness 0 to 1 (0.25); text_size 1 to 4 (2);
  word_hold 1 to 10 (2); zoom_mode smooth, steps, none; words_mode
  together or one-by-one; zoom_depth 1 to 6 (3); aspect_ratio;
  pill_roundness 0 to 1; highlight_color hex (#e9ff5b);
  duration_seconds 3 to 10 (3).
- `create_notereel`, tool=notereel: handwritten text over themed photo
  and paper cuts. text 1 to 140 (required). image_urls 0 to 24
  optional. settings: font Caveat, Marker, Poppins; seed; vibe night,
  travel, summer, fashion; grade 0 to 2 (1); grain; paper notebook,
  receipt, craft, newspaper; palette all, warm, cool, mono;
  aspect_ratio; ticks_per_frame 1 to 8 (2).
- `create_stickercut`, tool=stickercut: sticker words or one logo
  through object cuts. text 1 to 140 (optional); image_urls 0 to 1
  (the logo). settings: cuts 4 to 24 (12); font Marker, Caveat,
  Poppins; seed; grain; fisheye 0 to 1 (0.5); vignette 0 to 1 (0.85);
  edge_blur 0 to 12 (6); looseness; word_size 0.7 to 1.6 (1.15);
  aspect_ratio; sticker_size 0.25 to 0.6 (0.46); frames_per_cut 3 to
  18 (9).
- `create_spherecut`, tool=spherecut: words and photos on spherical
  stickers. text 1 to 140 (required); image_urls 0 to 24. settings:
  seed; grain; orbify 0 to 1 (0.35); timing auto or uniform; backing
  none, white, black; fisheye 0 to 1 (0.55); edge_blur 0 to 12;
  looseness (0.35); label_size 0.3 to 1 (0.66); text_color hex
  (#111111); aspect_ratio; border_color hex (#ffffff); sticker_style
  tag, label, plain.
- `create_lenscut`, tool=lenscut: isolated words through a chromatic
  fisheye lens. text 1 to 140 (required). settings: seed; zoom 1.1 to
  4 (3.4); grain; speed 0.6 to 1.5; fisheye 0 to 1 (0.1); font_size 34
  to 80 (52); lens_size 0.12 to 0.3 (0.19); aspect_ratio;
  chromatic_fringe 0 to 8 (3).
- `create_scrapboard`, tool=scrapboard: words and photos on an animated
  scrapbook board. text 1 to 140 (required); image_urls 0 to 24.
  settings: hold 0.2 to 3 (1.2); seed; grain; travel 0.1 to 1.5
  (0.4); wobble 0 to 3 (1); stagger 0.05 to 0.5 (0.13); strings 0 to
  30 (10); photo_beat 0.2 to 2 (0.85); scrap_size 0.5 to 1.8 (1);
  paper_color hex (#e8c95a); aspect_ratio.
- `create_wordstack`, tool=wordstack: words stacked in tilted depth.
  text 1 to 140 (required). settings: seed; tilt -20 to 20 (7); grain;
  shrink 0.6 to 0.95 (0.82); hold_frames 2 to 30 (7); tail_frames 15
  to 90 (45); accent_words 0 to 6 (3); aspect_ratio; travel_frames 2
  to 30 (8).
- `create_typewriter`, tool=typewriter: type onto paper with shake.
  text 1 to 140 (required). settings: seed; zoom 0.9 to 1.3 (1.07);
  grain; shake 0 to 5 (1.5); font_size 20 to 72 (34); paper_width 0.35
  to 0.85 (0.56); tail_frames 15 to 90 (45); aspect_ratio;
  characters_per_second 2 to 20 (7).
- `create_commentcut`, tool=commentcut: words and reactions as social
  comments. text 1 to 140 (required). settings: dim 0 to 1 (0.7); blur
  0 to 20 (7); mode word or sentence; seed; grain; platform youtube
  (default), instagram, tiktok, x; dark_mode false; uppercase false;
  word_size 24 to 84 (46); icons_only false; scroll_blur 0 to 40 (18);
  aspect_ratio; cuts_per_word 1 to 6 (3); frames_per_cut 2 to 12 (4);
  duration_seconds 2 to 10 (4, sentence mode only).
- `create_retropop`, tool=retropop: bright pop-art word cards. text 1
  to 140 (required). settings: seed; grain; pop_frames 4 to 16 (8);
  hold_frames 4 to 30 (12); tail_frames 15 to 90 (40); accent_words 0
  to 3 (1); aspect_ratio.

## Image-led actions

- `create_tracelab`, tool=tracelab: track objects in one HTTPS image
  (field `image_url`, a single string, required) and draw overlays.
  settings: palette single, neon, pastel, acid, mono, warm;
  box_style corners, full, dashed, none; connections none,
  sequential, star, full, mst; tracking_mode objects or
  objects_and_faces. No aspect_ratio setting.
- `create_facecut`, tool=facecut: align detected faces into a rapid
  portrait cut. image_urls 2 to 24 (required). settings: eye_y 0.25
  to 0.65 (0.426); grain 0 to 2; layer pile or cut; speed 0.5 to 2;
  rhythm uniform or arc; face_size 0.08 to 0.35 (0.17); background
  dark, light, black, white; aspect_ratio; frames_per_cut 1 to 6 (3).
- `create_logocut`, tool=logocut: a logo over fast-changing branded
  backgrounds. text 0 to 120 (optional brand name); image_urls 0 to
  25 (first is the logo, the rest custom backgrounds). settings: seed;
  grain; music off, v1 (default), v2, v3, v4; speed 2 to 15 (4);
  corners 0 to 80; logo_size 0.1 to 0.8 (0.34); brand_mode off
  (default), auto, custom; brand_colors 1 to 5 hex (#e11000);
  logo_opacity 0.1 to 1; blend_strength 0 to 2; brand_coverage 0 to 1
  (0.5).
- `create_productcut`, tool=productcut: cut out a product and move it
  across scenes. image_urls 1 to 25 (first is the product, rest
  optional backgrounds). settings: cuts 4 to 24 (12); seed; grain;
  pin_x 0 to 1 (0.5); pin_y 0 to 1 (0.55); speed 0.5 to 3 (1.65);
  shadow 0 to 1 (0.4); looseness; object_size 0.15 to 0.7 (0.38);
  scene_light 0 to 1; aspect_ratio.
- `create_crt`, tool=crt: text or one image through a CRT screen. text
  1 to 140 optional; image_urls 0 to 1. settings: glow 0 to 4 (0.6);
  seed; curve 0 to 1; grain 0 to 1; flicker 0 to 1; word_pace 4 to 30
  frames (12); word_size 0.6 to 1.6; aberration 0 to 10 (4);
  image_cuts 2 to 12 (6); pixel_grid 0 to 1; text_color hex
  (#d8ffc8); aspect_ratio.
- One-image treatments (image_urls exactly 1, required), each with
  grain 0 to 0.3 and exposure 0.2 to 4: `create_nightvision`
  (tool=nightvision; grain 0.075, exposure 1.52), `create_crtglitch`
  (crtglitch; 0.06, 1.1), `create_thermal` (thermal; 0.05, 1.5;
  "selectable palette" but no palette field is in the schema, so the
  choice is not found), `create_black_hot` (black-hot),
  `create_white_hot` (white-hot), `create_rainbow_thermal`
  (rainbow-thermal), all 0.05 and 1.5.
- `create_glitch`, tool=glitch: one image, bursts of glitch. settings:
  rate 0.2 to 3 (1.1); seed; grain; flavor digital, analog, datamosh;
  slices 2 to 40 (14); intensity 0 to 2; rgb_split 0 to 1 (0.35);
  block_noise 0 to 1 (0.5); aspect_ratio; burst_length 0.05 to 0.8
  (0.22).
- `create_vhs`, tool=vhs: one image with tape wear. settings (all 0 to
  1, default 0.5 unless noted): wear 0.6, bleed, wobble, flicker,
  dropouts, softness, tracking; grain 0 to 2 (0); aspect_ratio.
- `create_nokia`, tool=nokia: one image as a mono LCD video. settings:
  cells 24 to 240 (120); grain; dither 0 to 2 (1); invert off or on;
  contrast 0.5 to 2.5 (1.35); ghosting 0 to 1; brightness -1 to 1;
  dark_color hex (#0f380f); light_color hex (#9bbc0f).

## What this means for us (verdicts)

- Pick when: a short typographic or kinetic-word clip for a social
  cut, brand sting (logocut), product beat (productcut) or a styled
  image loop. These are templates, not film models: they render a
  fixed look, three to ten seconds, no camera plan.
- Never for: Arabic or right-to-left text until proven. The schema
  names only Latin-style bundled fonts (Caveat, Marker, Poppins) and
  gives no language note, so Arabic support is "not found": test on
  one short line and view it before any client use (also see the
  Gulf method pack).
- Music: set it off (logocut `music`); no music of unproven licence goes in
  a client piece.
- Never for: a real person's face in facecut or tracelab without
  recorded consent (house rule). Public-image URLs must be HTTPS and
  hosted; the connector cannot read local files.
- Plan note: the `tool` field and the HTTPS-only image rule must be
  enforced in our adapter, and the price checked before the call.
