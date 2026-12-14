# Runway API: credit rates per model

Verified: 2026-12-14 [S33201] [S33202]. A credit costs USD 0.01, bought in
the developer portal; sales tax may apply. These are the vendor's
rates, not the studio's price: the quote comes from
[settings and cost](../playbooks/settings-and-cost.md). Failures and
reference limits: [runway-failures](runway-failures.md).

## Rules that change the sum

- Per second of output unless marked. Charges round up to the next credit.
- Kling 4.0 (`kling_4`): the pricing page still prints a 20 per cent
  discount "through November 30, 2026 UTC". That date has passed; list
  prices apply from 1 December 2026. Quote the list price (below), never
  the discounted figure.
- Kling 4.0 includes audio; there is no toggle. Kling 3.0 Standard and Pro
  use the lower figure when `audio` is false (it defaults to true).
- Input or reference video is billed as well as output on most models:
  Seedance 2.5 at 4K, 5 s output with no video is 550 credits; with 5 s of
  reference video it is 835 (5 x 110 + 5 x 57).
- Seedance 2.5 draft: a 480p preview bills at the 480p rate; enhancing it
  to 1080p bills again at the 1080p rate, charged separately; the preview
  can be enhanced for 7 days only; Flash has no draft.
- Minimums per generation: `seedance2` 56, `seedance2_fast` 44,
  `seedance2_mini` 28, `seedance2_5` 80, `seedance2_5_flash` 52,
  `kling_4_flash` 29, `aleph2` 56, `gemini_omni_flash_1.2` 6 credits.
- Professional outputs on Gen-4.5 and Aleph 2.0: `prores` and
  `png_sequence` add 5 credits a second; the 10-bit and HDR profiles
  (`hdr10`, `hlg`, `sdr_rec709_10bit`, `hdr_pq_12bit_master`,
  `hdr_prores`, `hdr_png_sequence`, the `hdr_exr_*` sequences) add 20,
  or 40 when the output is over 4 megapixels (about 4K) [S38101].
- Reference or input video, by model: Seedance 2.5 and Flash count at
  most 30 s of combined input and reference video; Kling 4.0 counts
  each input clip at most 30 s, combined input at most 30 s; Kling 4.0
  Flash caps each clip at 20 s and the combined budget at 20 s;
  `hailuo3` bills reference video at its output rate, capped at 15 s;
  `gemini_omni_flash` video-to-video caps input at 10 s [S38101].
- Reference audio and images: free on Seedance 2.5 and Flash; 1 credit
  each on `grok_imagine_1_5` (audio included) and `gemini_omni_flash_1.2`;
  2 credits each on `hailuo3`; 0.8 each on `seedream5.5` [S38101].
- `gemini_omni_flash_1.2` auto duration (`duration: "auto"`): generation
  and extension reserve 15 s of output, then settle to the length made,
  rounded up to a whole second (3 to 15 s). Extension bills only the
  new footage plus the input video; editing bills the input video's
  length at the output rate plus input-video and image charges. Add
  1 credit per second of input video to the rate in the table.
- Kling 4.0 Flash: total rounded up once per generation; 5 s with no
  input video is 47 credits, with 3 s of input 63, with 10 s 95.

## Video, credits per second of output

| Model | Rate |
|---|---|
| `gen4_turbo` | 5 |
| `gen4.5` | 12 |
| `aleph2` | 28 |
| `act_two` | 5 |
| `kling2.5_turbo_pro` | 12 |
| `kling3.0_standard` | 9 (13 with audio) |
| `kling3.0_pro` | 12 (17 with audio) |
| `kling3.0_4k` | 43 |
| `klingO3_standard`, `_pro` | 13, 17; `klingO3_4k` 43 |
| `kling_4` 720p, no input video | 15.7 list |
| `kling_4` 1080p, no input video | 23.5 list |
| `kling_4` with input video | 9.4 (720p) or 14.1 (1080p), twice [2] |
| `kling_4_flash` 720p | 9.4; with input video 6.3 + 6.3 |
| `seedance2_5` 480p, 720p | 20, 30 (+10, +15 per s of video) |
| `seedance2_5` 1080p, 4K | 68, 110 (+34, +57 per s of video) |
| `seedance2_5_flash` 480p, 720p | 13, 20 (+7, +10 per s of video) |
| `seedance2` 480p, 720p, 1080p, 4K | 14, 30, 40, 150 |
| `seedance2_fast` 480p, 720p | 11, 24 |
| `seedance2_mini` 480p, 720p | 7, 15 |
| `happywan` 480p, 720p, 1080p | 5, 10, 20 (+ same per s of input) |
| `happywan_prime` 480p, 720p, 1080p | 6.8, 14, 28 (+4.08, 8.4, 16.8) |
| `wan3_prime` 480p, 720p, 1080p | 6.8, 14, 28 |
| `happyhorse_1_0` 720p, 1080p | 15, 30 |
| `grok_imagine_1_5_lite` 480p, 720p, 1080p | 2, 3, 14 (+1 start frame) |
| `gemini_omni_flash` text, image to video | 10 (+1 first frame) |
| `gemini_omni_flash` video to video | 11 per s of input (max 10 s) |
| `wan3` 480p, 720p, 1080p | 5, 10, 20 |
| `veo3.1` | 40 with audio, 20 without |
| `veo3.1_fast` | 15 with audio, 10 without |
| `hailuo3` 768P, 2K | 10, 15 (+2 per image or keyframe) |
| `h3_max` 480p, 768p | 5, 8 |
| `grok_imagine_1_5` 480p, 720p, 1080p | 10, 16, 29 (+1 per reference) |
| `gemini_omni_flash_1.2` 360p to 4K | 2, 7, 10, 21 (+1 per ref) |

[2] Per second of output, plus the same rate per second of the greater of
input-video length and output length. A 10 s clip with 10 s of input
video at 720p is 10 x 9.4 + 10 x 9.4 = 188 credits.

## Pictures, credits per image

`gen4_image` 5 (720p) or 8 (1080p); `gen4_image_turbo` 2; `muse_image` 1;
`nano_banana_3` 4 (1K), 6 (2K), 12 (4K), 35 (8K); `gemini_image3_pro` 20
(1K or 2K), 40 (4K); `seedream5.5` 2 (1K) or 4 (2K) + 0.8 per reference;
`ideogram_4_5` 1 to 25 by quality (very low 1, low 4, medium 8, high 25).
Ideogram is the model on this list built for legible type; the pack still
sets words in post (principle 5).

Worked case (fictional): a 6 s Seedance 2.5 clip at 720p from one still,
no reference video: 6 x 30 = 180 credits = USD 1.80. At 1080p: 6 x 68 =
408 credits. A 480p draft first is 6 x 20 = 120 credits, then 408 to
enhance: 528 in all. Draft first pays only when the prompt is the doubt.
