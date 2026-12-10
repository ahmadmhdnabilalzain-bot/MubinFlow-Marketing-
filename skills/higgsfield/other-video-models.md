# Other film models

Verified: 2026-12-10

Read this for LTX-2.5, MiniMax H3, Hailuo 2.3, PixVerse V6 and Grok
Imagine Video 1.5. Figures marked [table] are from the product's
table read 2026-12-06 [unverified]; [S23] is the connector.

## LTX-2.5 (Lightricks)

- Four endpoints: text and image, each Fast and Pro under
  `lightricks/ltx-2.5/` [table].
- Lengths 6, 8 or 10 s only; ratios 16:9 and 9:16 only; Fast goes to
  720p, 1080p, 2k, 4k, Pro to 1080p; sound flag [table].
- Use for quick 4K-labelled drafts and abstract or product-light
  work; check text and hands by hand.

## MiniMax H3

- `minimax/h3/{text,image,reference}-to-video`: 5 to 15 s, `2K` as the
  only tier, many ratios plus `auto` and `adaptive`, no sound field,
  reference-to-video with up to nine pictures, three videos, three
  audio files [table]. Connector: 4 to 15 s, `batch_size` 1 to 4,
  keyframes and references [S23]. H3 Max is a faster 480p and 768p
  option [S23].

## Hailuo 2.3 (MiniMax)

- Standard text and image, 6 or 10 s, no ratio or tier field [table].
  Connector variants: minimax, minimax-fast, 2.3, 2.3-fast;
  resolutions 512, 768, 1080 with 512 incompatible with a last frame
  and absent on 2.3 [S23]. Known for facial emotion and physics
  [S23].

## PixVerse V6

- Text and image, 1 to 15 s, tiers 360p to 1080p, `seed`, sound flag
  [table]. Cheapest console rate on the film list (from about USD
  0.025 a second) [table]; useful for storyboards (pictures to
  moving animatics) and animated stickers.

## Grok Imagine Video 1.5 (xAI)

- Reference-to-video endpoint with up to seven pictures, one audio
  file, 1 to 15 s, 480p to 1080p, ratios incl. `auto` [table].
  Connector: Video 1.5 and a Lite variant (1080p upscaled from 720p)
  [S23]. Strong on camera motion and physics [S23].

## How to choose among them

1. Need quantity at low price: PixVerse, Hailuo, LTX Fast.
2. Need many references: MiniMax H3 or Grok (pictures) before
   Seedance 2.5 (30).
3. Need audio from the model: LTX and PixVerse have flags; MiniMax
   and Hailuo have none in the API table [table].
4. Anything client-facing and finished: bench against Seedance 2.5
   first (choosing-a-model.md).

## Failure modes

- Fields from one family sent to another: 422.
- Length outside the list (for example 7 s on LTX): the adapter
  refuses; the platform would too.
- The console shows a "from" rate, not the price of the tier you
  asked for: quote before running.
