# Higgsfield picture tools, edits and studios

Dated 2026-12-10. Same sources as `image-main-models.md`. Prices: only
the API list figures are public (see `../higgsfield-tools.md`).

## Cut-out, outpaint, decompose

- Image Background Remover (`image_background_remover`): exactly one
  image in, the background removed. Seedream 5.0 Pro, Seedream 5.5,
  GPT Image 2.6, Nano Banana 3 and Ideogram 4.6 can also return a
  transparent background; Bytedance Image Upscale has `remove_bg`.
  Pick when: a quick cut-out to test against our own. Never for: edges
  that must be perfect (hair, glass) without a proof; no public
  before-and-after exists.
- Outpaint (`outpaint`): one image, expanded to a target ratio (auto,
  1:1 to 21:9). FLUX.2 Pro Outpaint gives pixel control per side (up to
  2,048 px; negative crops). Pick when: 4:5 to 9:16 or a wider banner.
- Image Decompose (`image_decompose`): split a picture into layers,
  `granular` (many fine layers) or `standard` (fewer). Pick when: a flat
  picture must be edited by part (also the Layers page).
- Nano Banana Pro "Shots" (`nano_banana_2_shots`): one source image
  becomes several shots. Angles (3D Jutsu): new views of an image.

## Enlargement

- Topaz image (`topaz_image`): target width and height (required);
  variants Standard V2, Low Resolution V2, CGI, High Fidelity V2, Text
  Refine; face enhancement (creativity and strength 0 to 1); sharpen,
  denoise 0 to 1. Generative (`topaz_image_generative`): Standard MAX,
  Redefine (default), Recovery, Recovery V2, Wonder 2, Wonder 3.5;
  creativity 1 to 6, texture 1 to 5, autoprompt. Bytedance Image Upscale:
  2k or 4k, `remove_bg`.
- Viewed: 7 Topaz stills, mean 5.9, 2.1 faults: limb faults carried over
  from the source, smoothing in hair and fabric. Pick when: a small
  client photo needs a larger placement (CC1 item 5): use Standard V2 or
  High Fidelity V2 and keep creativity low. Never for: repair, or faces
  with creativity above 0.3 without a person's check.

## Commands and studios

- Image Command (`image_command`): runs a named command such as
  `polish` on one photo; the host writes the prompt. Pick when: the
  command is exactly the job. Never for: a plan row that needs our
  prompt on file.
- Marketing Studio Product Shot (`marketing_studio_2_image`): types
  product_shots, product_shots_people, poster, ads, marketplace; one
  product photo; optional brand kit (name, tagline, colours, fonts,
  tone, logo and three key images sent as references); a generated or
  a given person for ads. API from USD 0.016.
- Cinematic Studio Image: requires camera body, lens and focal length
  ids (aperture optional); 1k to 4k; four references. Pick when: the
  look is named by camera and lens. Cinema Studio Soul Cast and
  Location: character and place for those stills.
- Property Studio stills and room pictures: only inside the property
  flow (Seedream 5.0 Pro, Seedream 5.5 and GPT Image 2.6 engines).
- MiniMax H3 Image: up to 16 ordered references; 4K default; no ratio
  field. Pick when: many ordered references. Never for: exact text.

## Which picture model for which job

Superseded: pictures are Nano Banana 3, Flux 3.1 or Muse Image 2 only, and
we use no upscaler (1080p at most). The table is the record as it stood.
| Job | Use |
|---|---|
| Product kept true, text, edits | GPT Image 2.6, quality high |
| A new photoreal person | Soul 2.0 |
| A trained character | Soul `soul_id`, or Kling elements |
| Character sheet, strict edit | Seedream 5.5 |
| Logo, icon, brand vector | Recraft V4.1 vector |
| Cartoon or illustrated character | Nano Banana 2.1 |
| Place an object in a photo | FLUX 3.1 with a box |
| Wider canvas | FLUX.2 Pro Outpaint |
| Infographic, diagram | OpenAI Hazel or GPT Image 2.6 |
| Bigger file | Topaz Standard V2 |
