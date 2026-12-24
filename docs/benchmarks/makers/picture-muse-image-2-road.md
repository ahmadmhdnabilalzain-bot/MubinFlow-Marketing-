# Muse Image 2 on fal: fields, sizes and price

Read 2026-12-24 from fal's two endpoint pages, Meta's Muse Image page,
pricing page and Images API reference. `official` = the maker's or fal's
page says it; `reported` = our own tests or practice. Writing:
[picture-muse-image-2.md](picture-muse-image-2.md).

## Fields on fal

- Official: endpoints `meta/muse-image-2` and `meta/muse-image-2/edit`.
- Official: `prompt` is required, at least 1 character; fal states no
  upper length.
- Official: edit needs `image_urls`, 1 to 10, HTTP or data addresses.
- Official: `image_size` is {width, height} or a preset (square_hd,
  square, portrait_4_3, portrait_16_9, landscape_4_3, landscape_16_9);
  it wins over `aspect_ratio`.
- Official: `aspect_ratio` is "w:h", 1:4 to 4:1; only the shape is used,
  at about 2.4 megapixels; left out, the model picks.
- Official: `num_images` 1 to 10, default 1.
- Official: `output_format` webp (default), jpeg or png.
- Official: `sync_mode` returns a data address and keeps no history;
  default false.
- Official: fal takes no negative prompt, seed, quality, search or
  reasoning field.

## Sizes

- Official: each side rounds up to a multiple of 16; 262,144 to 4,608,000
  pixels, shape 1:4 to 4:1.
- Official: set `image_size` on an edit to keep the input's size, else it
  may come back larger.
- Official: the maker's own API takes "WxH" and returns that size; a
  ratio there is refused. fal takes the shape as above.

## Price and safety

- Official: USD 0.01 a picture, on fal and from the maker.
- Official: famous people and studio characters are blocked, as are
  sexual or humiliating pictures of real people, fake endorsements and
  content sexualising minors.
- Official: an input picture file is at most 50 MB (maker's API).
