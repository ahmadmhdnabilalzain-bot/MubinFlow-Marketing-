# Video catalogue

Verified: 2026-12-10

Read this to pick a film family, check an endpoint id, or see what
each takes. The API docs list 22 video families and 67 entries [S12];
the whole catalogue is 17 picture and 67 film entries and "availability
and access can change" per account [S1]. Per-workflow fields live in
the family files; this is the map.

Tag note: [S23] is the connector's list, which uses its own ids
(mcp-and-console.md); every other figure comes from the endpoint's own
developer page, read on 2026-12-10, and is cited in the family file.

## Families on the developer pages [S12]

- Genjutsu (3 workflows): motion transfer, object swap, restyle.
  genjutsu.md.
- Seedance 2.0 (3), Seedance 2.5 (5): seedance-2-0.md,
  seedance-2-5.md.
- Kling 2.5 Turbo (3), 2.6 (2), 2.6 Motion Control (2), 3.0 (8),
  3.0 Motion Control (2), O3 (4), Omni (4): kling.md.
- Happy Horse 1.0 (3), HappyHorse 1.1 (3), Wan 3.0 (3), Wan 3.0
  Prime (3), Wan 2.6 (3), Wan 2.7 (3): wan-and-happy-horse.md.
- Cinema Studio 4.0 (1): cinema-studio.md.
- LTX-2.5 (4), MiniMax H3 (3), Hailuo 2.3 (2), PixVerse V6 (2), Grok
  Imagine Video 1.5 (1): other-video-models.md.

## Endpoint id pattern

`<maker>/<model>/<version>/<workflow>`: for example
`bytedance/seedance-2.5/image-to-video`, `kling-video/v3.0/pro/
text-to-video`, `alibaba/wan-3.0/reference-to-video`, `higgsfield/
cinema-studio/4.0`. Spell it exactly; a wrong id is 404 [S7]. The
Genjutsu page warns of a legacy misspelt endpoint that still answers
but is hidden: use `higgsfield/genjutsu/...` [S28].

## Side by side (length and tier ceilings)

- Seedance 2.5: 4 to 30 s, 480p to 1080p on the API, sound param
  [S14]; the connector also lists `4k` (unproven, see seedance-2-5.md).
- Seedance 2.0: 4 to 15 s, 480p to 4k, sound param [S26].
- Cinema Studio 4.0: 4 to 30 s, 480p and 720p only [S27].
- Wan 3.0 and Prime: 2 to 30 s, to 1080p, sound param [S77].
- Happy Wan and Prime: 2 to 45 s, 480p to 1080p, sound on (connector).
- Kling 3.0: 3 to 15 s, ratios 16:9, 9:16, 1:1, sound string [S36].
- Happy Horse 1.1: 2 to 15 s, to 1080p, no sound field [S87].
- LTX-2.5: 6, 8 or 10 s, up to 4k on Fast, 16:9 and 9:16 [S42].
- MiniMax H3: 5 to 15 s, 2K only, no sound field [S43].
- PixVerse V6: 1 to 15 s, 360p to 1080p [S45].
- Wan 2.6 and 2.7: 5 to 15 s and 2 to 15 s, no sound field
  [S80][S47].
- Grok Imagine Video 1.5: 1 to 15 s, seven image references and one
  audio reference [S46][S23].

## Choosing in one line

Reference-driven product film: Seedance 2.5 reference-to-video.
Photo to motion with the picture kept: Seedance 2.5 image-to-video.
Long take or sequence up to 30 s: Seedance 2.5, Wan 3.0, Cinema
Studio. Camera-language look: Cinema Studio 4.0. Existing footage:
Seedance 2.5 edit or extend, Genjutsu. 4K, only when the client's
brief asks for it in writing: Seedance 2.0 4k or Kling 3.0 4K or LTX
(Seedance 2.5 4K is unproven).
Fuller rules and the product's ranked routes: choosing-a-model.md.

## What the pages do not give

Seconds of wall time per tier, per-second price for a tier, any
content-policy list, behaviour of audio in Arabic, a seed on most
film models: not found. Measure and record.

## Traps

- The counts (22 families, 67 entries) move; re-read before quoting
  [S17447].
- A listed model may return 423 (blocked) or 503 (not ready) [S17430].
- Limits differ per workflow of one family; read the workflow page,
  not the family page.
