# Match Cut and Tracelab app

Verified: 2026-12-11

Read this to use the one marketplace app the connector exposes: short
typographic, kinetic-word and styled-image clips. Source: connector
calls `apps_search` and `apps_describe`, read 2026-12-11: one app,
"Match Cut + Tracelab", manifest v3, 28 actions. Nothing run. The other
apps on Higgsfield's public page (Angles, Shots, Transitions, Relight,
Click to Ad and others) are not callable by this route: inputs not
found. Price: not found; get a quote before any run (rule 4cy).

## How every action behaves

- Create actions are async and return video/mp4. Poll `get_render`
  with `render_id`; it gives status and, when ready, `result_url`.
- Each create action needs a `tool` field set to its own fixed value
  (shown as tool=...); a mismatch fails.
- Image inputs are direct HTTPS URLs, at most 20 MiB each. Redirects
  and private-network targets are refused; local files cannot be read.
- Common settings: `aspect_ratio` 9:16 (default), 16:9, 4:5 or 1:1
  where offered; `seed` 0 to 9999 (default 7), same inputs and seed
  give the same result; `grain` adds film grain.
- Not found: length for most actions, frame rate, resolution, audio,
  queue time, licence of bundled fonts, music and sound effects.
- `list_render_modes` lists modes with inputs; it was not invoked.

## Word-led actions (text in; images optional)

- word-reel (`create_render`): 3 s word reel; text 1 to 24 characters.
- searchcut: words as fast-cut search pages; text 1 to 140.
- notebook: type over a notebook desk; duration_seconds 3 to 10.
- notereel: handwriting over photo and paper cuts; 0 to 24 images;
  fonts Caveat, Marker, Poppins.
- stickercut: sticker words or one logo; text optional; 0 or 1 image.
- spherecut: words and photos on spherical stickers; 0 to 24 images.
- lenscut: single words through a chromatic fisheye lens.
- scrapboard: words and photos on a scrapbook board; 0 to 24 images.
- wordstack: words stacked in tilted depth.
- typewriter: type onto paper with shake.
- commentcut: words as social comments; platform youtube (default),
  instagram, tiktok or x; duration_seconds 2 to 10 in sentence mode.
- retropop: bright pop-art word cards.

Text is 1 to 140 characters unless stated. Each action has its own
settings (zoom, speed, theme, colours as hex); read the action's
schema before filling one, as ranges differ.

## Image-led actions

- tracelab: track objects in one image (`image_url`, a single string)
  and draw overlays: palette, box style, connections, tracking mode
  objects or objects_and_faces. No aspect ratio.
- facecut: align faces into a rapid portrait cut; 2 to 24 images.
- logocut: a logo over fast branded backgrounds; text 0 to 120; 0 to
  25 images (first is the logo); music off or v1 to v4; brand colours
  1 to 5 hex.
- productcut: cut out a product and move it across scenes; 1 to 25
  images (first is the product).
- crt: text or one image through a CRT screen.
- One-image treatments (exactly one image; grain 0 to 0.3, exposure
  0.2 to 4): nightvision, crtglitch, thermal, black-hot, white-hot,
  rainbow-thermal. Thermal says "selectable palette" but has no
  palette field: the choice is not found.
- glitch (flavour digital, analog, datamosh), vhs (tape wear), nokia
  (mono LCD video): one image each.

## Choosing: use it for, avoid it for

- Use it for a short kinetic-word clip for a social cut, a brand sting
  (logocut), a product beat (productcut) or a styled image loop. These
  are fixed templates of about three to ten seconds, with no camera
  plan and no model choice.
- Avoid it for Arabic or right-to-left text until proven: the schema
  names only Latin-style fonts and gives no language note. Plan the line
  as a post step; no paid test line.
- Avoid it for a film shot that needs direction: use a film model.

## Refuse

- A real person's face in facecut or tracelab without recorded consent.
- A run before the price is known and the plan row names the app.
- Skipping the `tool` value or HTTPS rule: the adapter must enforce
  both.
