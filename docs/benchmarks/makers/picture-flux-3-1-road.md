# Flux 3.1 Image on fal: fields and limits

Read 2026-12-24 (5aw). Sources: fal's two endpoint pages and BFL's
FLUX 3.1 Image pages.

## Fields on fal

- Official: text to image and edit endpoints; prompt, aspect ratio
  (auto, 21:9 to 1:2), resolution 1k, 2k or 4k, JPEG or PNG.
- Official: the edit endpoint takes 1 to 10 image_urls, at least 256
  pixels a side; larger ones are scaled to 4 megapixels.
- Official: with auto, the first picture sets the shape; a text request
  that is not square needs its ratio set.
- Official: bounding_boxes are fractions of the picture, origin top
  left; BFL's own FLUX 3 prompt pages use a 0 to 1000 grid, so never
  copy those numbers to fal.
- Official: no seed, negative prompt or mask field on fal; an unknown
  field on BFL's own API is refused.
- Official: prompt expansion is off by default.
- Official: price a picture USD 0.03 at 1k, 0.06 at 2k, 0.28 at 4k.

## Safety and keeping

- Official: safety_tolerance 0 (strictest) to 4, default 2.
- Official: a moderated prompt or picture must be changed, not resent.
- Official: BFL's own result links expire after an hour; save at once.
- Official: web grounding, painted masks and fast or quality modes are
  on BFL's API, not fal's endpoints.
