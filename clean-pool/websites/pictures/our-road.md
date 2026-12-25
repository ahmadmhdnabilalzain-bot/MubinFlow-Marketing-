# Pictures: the exact fields on our road

`media_make` with a site picture reaches `google/nano-banana-3` on fal. [C]
It sends only these (`packages/media-gen/src/fal-picture.ts`): [C]

| Field | Value |
|---|---|
| `prompt` | your text; refused if it holds Arabic |
| `aspect_ratio` | from the width and height asked |
| `resolution` | `1K` or `2K` from them; 4K refused |
| `num_images` | 1 unless the sheet says more |
| `thinking_level` | `high` for site and concept pictures, else `medium` |
| `background` | `transparent` when the plan sets it: a cut-out |
| `seed` | only if set |
| `output_format` | `jpeg` for jpg, else `png` |
| `image_urls` | edit only: references as data, mask apart |
| `mask_url` | edit only, when a reference has role `mask` |

- A site picture is one whose `need` is `site-imagery`. Thinking is billed
  as output text: the estimate holds 12,000 tokens at high, 2,000 else. [C]
- A cut-out: set `background` to `transparent` in the plan, format png.
  Write "isolated on a transparent background"; never "white", "solid" or
  "checkerboard"; say "no cast shadow" or "soft semi-transparent contact
  shadow", how glass and smoke let light through, and keep gaps in handles
  clear. Stickers: "thick even white die-cut border, generous margin". [M]
  The road refuses a file with no alpha, none clear or all clear (alpha
  under 16 counts as clear); look at the edges yourself. [C] [J]
- Not sent today: `system_prompt`, search, `safety_tolerance` (1 strictest
  to 6, fal's default 4), `image_size`, `limit_generations` (on: one a
  round). [C] [M]
- Other fal fields and tools, for when the road carries them: [M]
  - `image_size`: exact pixels on edit, up to 2048 x 2048, never with a
    mask. Large or layered calls: allow 300 seconds or more.
  - `system_prompt`: a shared look for a line of pictures.
  - `layer-decomposition`: see `layers.md`.
  - `segment`: cut named things; a second copy with a red box as image 2 for
    look-alikes, clean original as image 1.
  - `dense-perception`: depth, normals or segmentation; say the colour code,
    how to treat mirrors, glass and pictures within the picture (name one
    by box or point where words fail); PNG. We ran depth at 1K once
    [T: `docs/verification/cap-depth-relight.txt`].
  - `upsample`: 1 to 14 pictures, no prompt; 8K needs 2K first (print only).
  - `video_url` or `pdf_url` (15 MB): say what to take, and in what form.
- Every picture carries a SynthID watermark and content credentials. [M]
  fal's links expire: keep the approved file at once. [M]
