# Muse Image 2: fields and limits

fal's two endpoint pages and Meta's API pages, read 2026-12-24.

## Fields on fal

- Official: two endpoints: text (`meta/muse-image-2`) and edit
  (`.../edit`), which needs 1 to 10 `image_urls`.
- Official: `prompt` at least one character; no stated cap.
- Official: `image_size` in exact pixels or a preset; each side rounds up
  to 16; 262,144 to 4,608,000 pixels.
- Official: `aspect_ratio` any from 1:4 to 4:1, about 2.4 megapixels.
- Official: `num_images` 1 to 10; `output_format` webp (default), png or
  jpeg; `sync_mode` returns data and keeps no history.
- Official: USD 0.01 a picture.
- Official: set `image_size` on an edit to keep the input's size, else it
  may come back larger.
- Official: fal takes no negative prompt, seed, quality, search or
  reasoning field.
- Official: the maker's own API takes "WxH" and refuses a ratio there, and
  takes input files of at most 50 MB.

## Safety and keeping

- Official: famous people, studio characters, sexual content with minors,
  humiliation and fake endorsements are refused; reword or change inputs.
- Official: Meta offers zero data retention for this model on its own
  API; we reach it through fal.
