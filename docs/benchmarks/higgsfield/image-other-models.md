# Higgsfield picture models: the rest

Dated 2026-12-10. Same sources as `image-main-models.md`.

A record only: we make pictures with Nano Banana 3, Flux 3.1 or Muse Image 2,
whatever a "pick when" line below says.

## FLUX (Black Forest Labs)

- FLUX 3.1 Image (`flux_3_1_image`): mode fast (volume) or quality (text,
  fine detail, many references); 1k to 4k; jpeg or png; up to 10
  references (9 with a mask: the first is the image edited); bounding
  boxes (up to 32) to place or move an object; ratio `match_first_image`.
  Pick when: an object must be placed or moved inside a supplied image.
- FLUX 3 Image: 768sq to 4k, up to 10 references. FLUX.2 (pro, flex,
  max): 1k or 2k, five ratios. FLUX.2 Pro Outpaint: expand each side by
  up to 2,048 px, or crop by a negative value (an all-crop is free);
  Pick when: a picture must become wider. Flux Kontext: edits with up to
  4 images. Samples: FLUX.2 3 viewed, mean 6.4.

## Kling

- Kling Image 4.0: 2k, 4k, 8k; image references addressed `@image_N`;
  element ids `@element_N`; API from USD 0.063. Kling O1 Image: 1k or 2k,
  up to 10 references. Pick when: 8K, or a held element.

## Grok (xAI), Ideogram, Z Image

- Grok Image 2.0: 1k or 2k; quality low or medium; three references;
  API from USD 0.040; bold, high-contrast. Grok Image: std or quality.
- Ideogram 4.5 (and 4.6, Precise Edit, Vector): up to five source
  images and a mask (black edits, white keeps); quality very_low to
  high; seed; many odd ratios (to 23:9); API 0.030. Pick when: type
  in layouts (Latin only; never Arabic). Ideogram Vector 1.0: SVG.
- Z Image: instant stylised and fast; no controls; API 0.015.

## Marketing and auto

- Marketing Studio Image: one-click product ads; 1k to 4k; API from
  USD 0.016. DTC Ads (`ms_image`): needs a style id; brand kit (logo,
  colours, fonts, tone); quality low to high; up to 4 products and 14
  images; batch up to 20. Auto (`image_auto`): the host picks the model
  from the prompt: never for a plan row (name the model).
- Cinema Studio Image 2.5: cinematic stills to 4K, one image input.
- Pick Marketing Studio when: a product ad set from a photo and a
  brand kit. Never for: exact product fidelity without checking it
  against the real photograph.
