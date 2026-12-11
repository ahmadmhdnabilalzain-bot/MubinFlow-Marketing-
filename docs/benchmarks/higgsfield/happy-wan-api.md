# Happy Wan: request fields and what is still not found

Read 2026-12-11. Method: read-only connector calls, no generation.

## Found (connector)

`models_get` answers for the ids `happy_wan` and `happy_wan_prime`
(maker named "Falcon"; the two schemas are identical). Guessed ids
`alibaba/happy-wan/text-to-video` and `alibaba/happy-wan` answered
"model not found": the connector uses short ids, not endpoint paths.

- `mode`: generate, video_edit, video_extend (default generate).
- `duration`: whole seconds, 2 to 45 (default 5); editing uses the
  source film's length.
- `resolution`: 480p, 720p, 1080p (default 720p).
- `generate_audio`: true or false (default true).
- Ratios: auto, 21:9, 16:9, 4:3, 1:1, 3:4, 9:16.
- Media roles: start_image (cannot join reference media); end_image
  (alone is fine, not with reference media); image_references (50);
  video_references (10, 45 seconds in all; edit needs exactly one;
  extend continues the first, the rest are references);
  audio_references (10, each 2 to 45 seconds).

Written into `packages/media-gen/src/hf-happy-wan.ts`, a typed request
with tests.

## Not found

- The field names of the REST body at `api.higgsfield.ai/<endpoint>`.
  The developer pages do not document either model, so the connector's
  names are not confirmed to match. For that reason the file builds the
  connector-shaped request only and is not wired to a paid call; the
  `needs` refusal in `hf-rows-film-c.ts` stays until a page or a
  read-only quote answer names the REST fields.
- An exact price per size and length: the console shows a starting
  rate only, so the file reports a floor, never a quote.
