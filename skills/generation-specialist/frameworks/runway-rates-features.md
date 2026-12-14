# Runway API: feature rates (upscale, frame rate, HDR, avatar, audio)

Verified: 2026-12-14 [S38101]. Credit = USD 0.01. Video and picture
model rates: [runway-rates](runway-rates.md). Same rules: charges round
up to the next credit; the quote comes from
[settings and cost](../playbooks/settings-and-cost.md).

## Table: feature, id, rate

| Feature | Id | Rate |
|---|---|---|
| Picture upscale | `magnific_precision_upscaler_v2` | 25; 150 over 4096 px |
| Picture upscale | `nano_banana_3_upscale` | 6 (2K), 12 (4K), 35 (8K) |
| Video upscale | `magnific_video_upscaler_creative` | per output frame, below |
| Frame rate | `enhance_frame_rate` | 1 credit per 2 s of input |
| SDR to HDR | `ruby` | 20 per s of output; 40 over 4 MP |
| Avatar video | `gwm1_avatars` (`/v1/avatar_videos`) | 1 per 3 s of video |
| Avatar session | `gwm1_avatars` real-time | 2 upfront, then 2 per 6 s |
| Speech | `seed_audio` | 0.25 per s (5 minimum) |
| Speech | `eleven_v4` | 5 per 1,000 characters (min 1) |
| Speech | `eleven_v4_turbo` | 3 per 1,000 characters (min 1) |
| Speech | `eleven_v3`, `eleven_multilingual_v2` | 1 per 50 characters |
| Sound effect | `eleven_text_to_sound_v2` | 1 per requested s |
| Sound effect | `mirelo_sfx_2_0` | 2 per s per variant |
| Music | `eleven_music_v2_5` | 196 per 10 min (about 0.33 per s) |
| Voice isolate | `eleven_voice_isolation` | 1 per 6 s |
| Dubbing | `eleven_voice_dubbing` | 1 per 2 s |
| Speech to speech | `eleven_multilingual_sts_v2` | 1 per 3 s |

`eleven_v4` was 2.2 per 1,000 characters until 12 October 2026 PT; the
5 rate applies now. Never quote 2.2.

## Rules that change the sum

1. Video upscale is per output frame: credits = ceil(USD / 0.01), where
   USD = rate x fps x seconds. Rates per frame: 720p or 1K USD 0.007,
   2K 0.009, 4K 0.012. Minimum 1 credit. Check `fpsBoost`: it can
   change the frame count, so the sum changes.
2. Frame-rate conversion on the same endpoint is billed apart, by the
   `enhance_frame_rate` row, per second of input.
3. Avatar videos: text scripts add 1 credit per 50 characters, rounded
   up, for the speech (2 credits minimum per video).
4. `eleven_text_to_sound_v2` with no `duration` holds a 30-credit
   deposit; unused seconds are refunded after the run.
5. `ruby` bills at the source's own resolution.

## Worked cases (fictional)

- A 10 s clip at 30 fps upscaled to 2K: 0.009 x 30 x 10 = USD 2.70 =
  270 credits; to 4K: 360. Converting its frame rate first (10 s of
  input) adds 5 credits.
- A 20 s avatar clip with a 400-character script: 20 / 3 = 6.67, so 7
  credits for video, plus 400 / 50 = 8 for speech: 15 credits.
- A 6 s Gen-4.5 clip as ProRes, 10-bit at 1080p: 6 x (12 + 5 + 20) =
  222 credits. The same in an HDR profile over 4 MP: 6 x (12 + 40) =
  312 [S38101].

## Recipes (fixed bundles)

`product_ad` 720p 200 credits for 4 s plus 36 per extra second; 1080p
216 plus 40. `product_swap` 212 plus 36; 228 plus 40. `product_ugc` 192
plus 36; 208 plus 40. All 4 s minimum, 15 s maximum. `multi_shot_video`
13 per s at 720p, 17 at 1080p (5 to 15 s). `ad_localization` 21 per
picture. `product_campaign_image` 36 per 1080p image (4 pictures per
call). `marketing_stock_image` 8 per call plus 1 to 20 per picture by
quality (default 4 pictures at high: 88).

## Per-image rates, read 2026-12-14 [S40202]

The page prints these per-image lines (credits; 1 credit = USD 0.01):

| Model | Page wording (verbatim) |
|---|---|
| `grok_imagine_1_5` | "plus 1 credit per image or audio reference" |
| `grok_imagine_1_5_lite` | "plus 1 credit for an image-to-video start frame" |
| `hailuo3` | "plus 2 credits per reference image or keyframe" |
| `gemini_omni_flash` | "plus 1 credit for the first-frame image" |
| `gemini_omni_flash_1.2` | "1 credit per reference image or keyframe" |
| `seedance2_5` | "reference images and audio are free" |
| `kling_4_flash` | "Image references have no separate charge." |

Picture models, per image: `gen4_image` "5 credits per 720p image, or 8
credits per 1080p image"; `gen4_image_turbo` "2 credits per image, any
resolution"; `muse_image` "1 credit per image, any resolution".
Worked case (fictional): a 10 s `hailuo3` 768P clip from a start frame
and two keyframes: 10 x 10 + 3 x 2 = 106 credits (USD 1.06).
