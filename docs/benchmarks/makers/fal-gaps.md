# fal.ai against our gaps, read 2026-12-11

Source: fal.ai's model list and pages (https://fal.ai/api/models, each
https://fal.ai/models/ID), read 2026-12-11; makers' pages as named. Prices
are USD, copied from the page; "not found" means the page gave none. A
price in a row of `prices-fal.ts` only where the page states a figure for
a stated unit. Full detail for every endpoint is in `fal-catalogue.md`.

## What to know before using this

- fal's model list is not whole: `bytedance/seedance-2.0/text-to-video`,
  priced in `prices-fal.ts`, answers its OpenAPI address but is absent from
  the list read on 2026-12-11. A model missing here may still exist.
- Rows read but not added to `prices-fal.ts`: MiniMax H3, Happy Wan and Bria
  film. The contract's hidden-name list (`marketing-hidden-names.ts`) does
  not hold "minimax", "alibaba", "happy wan" or "bria", and the hidden-names
  test fails a row whose key it cannot match. Add the names, then add the
  rows: minimax/h3-max/text-to-video USD 0.08 a second at 768p;
  alibaba/happy-wan/text-to-video USD 0.10 at 720p (prime 0.14);
  bria/video/background-removal USD 0.14 a second.
- Direct prices not found: Seedream, Seedance, Kling, Veo, MiniMax and Wan
  film (other than Happy Wan). The makers' pages were read 2026-12-11 and
  either load their figures by script or do not carry them.

## GPT Image 2.6 (4 endpoints)

Served: yes (flare and sunburst variants, plus gpt-image-2). fal bills the
same token rates as OpenAI's direct page for images (USD 8 in, 30 out per
million image tokens; text USD 5 in) read 2026-12-06 in `prices-openai.ts`.
fal also states text output at USD 10 per million; the direct figure for
text output: not found in our table. Verdict: same price, so the choice is
about the queue and one bill, not cost.

- `openai/gpt-image-2.6/flare/edit`
  Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image tokens
    (per 1M): $8.00 input, $2.00 cached, $30.00 output. (
- `openai/gpt-image-2.6/flare/text-to-image`
  Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image tokens
    (per 1M): $8.00 input, $2.00 cached, $30.00 output. (
- `openai/gpt-image-2.6/sunburst/edit`
  Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image tokens
    (per 1M): $8.00 input, $2.00 cached, $30.00 output. (
- `openai/gpt-image-2.6/sunburst/text-to-image`
  Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image tokens
    (per 1M): $8.00 input, $2.00 cached, $30.00 output. (

## Nano Banana 3 (8 endpoints)

Served: yes, with extra endpoints (edit, segment, upsample, layers, svg).
fal's page: USD 1.764 text in, 8.823 text out, 35.294 image out per
million tokens. Google's own page (https://ai.google.dev/gemini-api/docs/
pricing, read 2026-12-11): USD 1.50 in, 7.50 text out, 30.00 image out,
USD 0.0336 a 1K picture. fal is 17.6 percent dearer on every line.
Verdict: go direct for cost; fal only for the extra endpoints.

- `google/nano-banana-3`
  Billing is based on token usage at $1 per unit. Input text and image tokens
    cost $1.764 per million tokens; (more on page)
- `google/nano-banana-3/dense-perception`
  Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image tokens (per
    1M): $1.764 input, $35.294 output. (more on page)
- `google/nano-banana-3/edit`
  Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image tokens (per
    1M): $1.764 input, $35.294 output. (more on page)
- `google/nano-banana-3/layer-decomposition`
  Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image tokens (per
    1M): $1.764 input, $35.294 output. (more on page)
- `google/nano-banana-3/segment`
   Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image tokens (per
    1M): $1.764 input, $35.294 output. (more on page)
- `google/nano-banana-3/svg-layering`
  Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image tokens (per
    1M): $1.764 input, $35.294 output. (more on page)
- `google/nano-banana-3/upsample`
  Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image tokens (per
    1M): $1.764 input, $35.294 output. (more on page)
- `google/nano-banana-3/video-to-image`
  Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image tokens (per
    1M): $1.764 input, $35.294 output. (more on page)

## Seedream 5.5 (3 endpoints)

Served: yes (text, edit, layerize). fal: USD 0.03 at 1K or 1.5K, 0.0525 at
2K, 0.1185 at 4K a picture. The maker's direct price (BytePlus ModelArk
pricing page, https://docs.byteplus.com/en/docs/ModelArk/1544106, read
2026-12-11): not found, the page loads its figures by script and none
showed. Verdict: fal is the only priced route we can read.

- `bytedance/seedream/v5.5/edit`
  Billing is calculated per output image, including an input-image fee for each
    output generated. (more on page)
- `bytedance/seedream/v5.5/layerize`
  Billing is calculated per returned output image, including the base image and
    every separated layer, plus $0.012 for the input ima
- `bytedance/seedream/v5.5/text-to-image`
  Billing is calculated per output image. Each image costs $0.03 at 1K or 1.5K,
    $0.0525 at 2K, or $0.1185 at 4K. (more on page)

## Seedance (18 endpoints)

Served: yes, versions 2.0 and 2.5 with fast, flash and US variants, up to
4K and 30 seconds on 2.5. Already in `prices-fal.ts` for 2.0. Direct
(BytePlus ModelArk pricing page, read 2026-12-11): not found, the figures
load by script. Verdict: fal is the only priced route we can read; the
2.0 rows stay, 2.5 rows are added.

- `bytedance/seedance-2.0/fast/image-to-video`
  For every second of 720p video you generated, you will be charged
    $0.2419/second. Costs $0.0112 per 1,000 tokens. (more on page)
- `bytedance/seedance-2.0/fast/reference-to-video`
  For every second of 720p video you generated, you will be charged
    $0.2419/second. Costs $0.0112 per 1000 tokens. (more on page)
- `bytedance/seedance-2.0/fast/text-to-video`
  For every second of 720p video you generated, you will be charged
    $0.2419/second. Costs $0.0112 per 1,000 tokens. (more on page)
- `bytedance/seedance-2.0/mini/image-to-video`
  For every second of video generated, you will be charged roughly
    $0.0721/second for 480p and $0.1547/second for 720p. (more on pag
- `bytedance/seedance-2.0/mini/reference-to-video`
  Billing is calculated per 1,000 video tokens at $0.007 for 480p and 720p.
    (more on page)
- `bytedance/seedance-2.0/mini/text-to-video`
  For every second of video generated, you will be charged roughly
    $0.0721/second for 480p and $0.1547/second for 720p. (more on pag
- `bytedance/seedance-2.0/us/image-to-video`
  For every second of 720p video you generated, you will be charged
    $0.3024/second and for 1080p you will be charged $0.7484/second.
- `bytedance/seedance-2.0/us/reference-to-video`
  For every second of 720p video you generated, you will be charged roughly
    $0.3024/second and for 480p you will be charged $0.1406/
- `bytedance/seedance-2.0/us/text-to-video`
  For every second of 720p video you generated, you will be charged roughly
    $0.3024/second and for 480p you will be charged $0.1406/
- `bytedance/seedance-2.5/flash/image-to-video`
  For 480p, your request will cost roughly $0.1345 per second of generated
    video, and for 720p, you will be charged roughly $0.3024
- `bytedance/seedance-2.5/flash/reference-to-video`
  For 480p, your request will cost roughly $0.1345 per second of generated
    video, and for 720p, you will be charged roughly $0.3024
- `bytedance/seedance-2.5/flash/text-to-video`
  For 480p, your request will cost roughly $0.1345 per second of generated
    video, and for 720p, you will be charged roughly $0.3024
- `bytedance/seedance-2.5/image-to-video`
  For 480p, your request will cost roughly $0.2205 per second of generated
    video, for 720p, you will be charged roughly $0.4730 per
- `bytedance/seedance-2.5/reference-to-video`
  For 480p, your request will cost roughly $0.2205 per second of generated
    video, for 720p roughly $0.4730, for 1080p roughly $1.164
- and 4 more, all in the catalogue

## Kling (38 endpoints)

Served: yes, v4, v3 and o3 lines, 4K variants, motion control, avatars,
lip-sync. Direct (https://klingai.com/global/dev/pricing, read
2026-12-11): not found, the page gave no readable prices. Verdict: fal is
the only priced route we can read.

- `fal-ai/kling-video/o3/4k/image-to-video`
  For every second of video you generated, you will be charged $0.42 regardless
    of whether audio is on or off. For example, a 5s vid
- `fal-ai/kling-video/o3/4k/reference-to-video`
  For every second of video you generated, you will be charged $0.42 regardless
    of whether audio is on or off. For example, a 5s vid
- `fal-ai/kling-video/o3/4k/text-to-video`
  For every second of video you generated, you will be charged $0.42 regardless
    of whether audio is on or off. For example, a 5s vid
- `fal-ai/kling-video/o3/4k/video-to-video/edit`
  For every second of video you generated, you will be charged $0.42 regardless
    of whether audio is on or off. For example, a 5s vid
- `fal-ai/kling-video/o3/4k/video-to-video/reference`
  For every second of video you generated, you will be charged $0.42 regardless
    of whether audio is on or off. For example, a 5s vid
- `fal-ai/kling-video/o3/pro/image-to-video`
  For every second of video you generated, you will be charged $0.112 (audio
    off) or $0.14 (audio on). For example, a 5s video with
- `fal-ai/kling-video/o3/pro/reference-to-video`
  For every second of video you generated, you will be charged $0.112 (audio
    off) or $0.14 (audio on). For example, a 5s video with
- `fal-ai/kling-video/o3/pro/text-to-video`
  For every second of video you generated, you will be charged $0.112 (audio
    off) or $0.14 (audio on). For example, a 5s video with
- `fal-ai/kling-video/o3/pro/video-to-video/edit`
  For every second of video you generated you will be charged $0.168 For
    example, a 5s video will cost $0.84.
- `fal-ai/kling-video/o3/pro/video-to-video/reference`
  For every second of video you generated you will be charged $0.168 For
    example, a 5s video will cost $0.84.
- `fal-ai/kling-video/o3/standard/image-to-video`
  For every second of video you generated, you will be charged $0.084 (audio
    off) or $0.112 (audio on). For example, a 5s video with
- `fal-ai/kling-video/o3/standard/reference-to-video`
  For every second of video you generated, you will be charged $0.084 (audio
    off) or $0.112 (audio on). For example, a 5s video with
- `fal-ai/kling-video/o3/standard/text-to-video`
  For every second of video you generated, you will be charged $0.084 (audio
    off) or $0.112 (audio on). For example, a 5s video with
- `fal-ai/kling-video/o3/standard/video-to-video/edit`
  For every second of video you generated, you will be charged $0.126. For
    example, a 5s video will cost $0.63
- and 24 more, all in the catalogue

## Veo (17 endpoints)

Served: yes, Veo 3.1 (full, fast, lite) and Veo 3. fal: USD 0.20 a second
silent, 0.40 with sound at 720p or 1080p for full; fast 0.10 and 0.15;
lite 0.03 to 0.08. Google's direct price for Veo: not found on the Gemini
pricing page read 2026-12-11 (no Veo section). Verdict: fal is the only
priced route we can read.

- `fal-ai/veo3`
  For every second of video you generated, you will be charged $0.20 (audio off)
    or $0.40 (audio on). For example, a 5s video with a
- `fal-ai/veo3.1`
  For every second of video you generate you will be charged $0.20 without audio
    or $0.40 with audio for 720p or 1080p. (more on pag
- `fal-ai/veo3.1/extend-video`
  For every second of video you generated, you will be charged $0.20 (audio off)
    or $0.40 (audio on). For example, a 5s video with a
- `fal-ai/veo3.1/fast`
  For every second of video you generate you will be charged $0.10 without audio
    or $0.15 with audio for 720p or 1080p. (more on pag
- `fal-ai/veo3.1/fast/extend-video`
  For every second of video you generated, you will be charged $0.10 (audio off)
    or $0.15 (audio on). For example, a 5s video with a
- `fal-ai/veo3.1/fast/first-last-frame-to-video`
  For every second of video you generate you will be charged $0.10 without audio
    or $0.15 with audio for 720p or 1080p. (more on pag
- `fal-ai/veo3.1/fast/image-to-video`
  For every second of video you generate you will be charged $0.10 without audio
    or $0.15 with audio for 720p or 1080p. (more on pag
- `fal-ai/veo3.1/fast/reference-to-video`
  For every second of video you generated, you will be charged $0.10 (audio off)
    or $0.15 (audio on). For example, a 5s video with a
- `fal-ai/veo3.1/first-last-frame-to-video`
  For every second of video you generate you will be charged $0.20 without audio
    or $0.40 with audio for 720p or 1080p. (more on pag
- `fal-ai/veo3.1/image-to-video`
  For every second of video you generate you will be charged $0.20 without audio
    or $0.40 with audio for 720p or 1080p. (more on pag
- `fal-ai/veo3.1/lite`
  For every second of video you generate you will be charged $0.05 for 720p with
    audio, $0.03 for 720p without audio, $0.08 for 1080
- `fal-ai/veo3.1/lite/first-last-frame-to-video`
  For every second of video you generate you will be charged $0.05 for 720p with
    audio, $0.03 for 720p without audio, $0.08 for 1080
- `fal-ai/veo3.1/lite/image-to-video`
  For every second of video you generate you will be charged $0.05 for 720p with
    audio, $0.03 for 720p without audio, $0.08 for 1080
- `fal-ai/veo3.1/reference-to-video`
  For every second of video you generate you will be charged $0.20 without audio
    or $0.40 with audio for 720p or 1080p. (more on pag
- and 3 more, all in the catalogue

## Wan (20 endpoints)

Served: yes, Wan 3.0, 2.7 and 2.6. Direct (Alibaba Model Studio prices,
https://www.alibabacloud.com/help/en/model-studio/model-pricing, read
2026-12-11): the page lists Wan text-to-image at USD 0.03 a picture; Wan
film models other than Happy Wan: not found on the page. Verdict: price
comparison for film not possible.

- `alibaba/wan-3.0-prime/image-to-video`
  Billing is calculated per second of video generated: $0.068 at 480p, $0.14 at
    720p, or $0.28 at 1080p. For example, a 5-second vid
- `alibaba/wan-3.0-prime/reference-to-video`
  Billing is calculated per second of video generated: $0.068 at 480p, $0.14 at
    720p, or $0.28 at 1080p. For example, a 5-second vid
- `alibaba/wan-3.0-prime/text-to-video`
  Billing is calculated per second of video generated: $0.068 at 480p, $0.14 at
    720p, or $0.28 at 1080p. For example, a 5-second vid
- `alibaba/wan-3.0/image-to-video`
  For every second of video you generate, you will be charged $0.05 480p, $0.10
    720p, or $0.20 1080p. For example, a 5s video at 720
- `alibaba/wan-3.0/reference-to-video`
  For every second of video you generate, you will be charged $0.05 480p, $0.10
    720p, or $0.20 1080p. For example, a 5s video at 720
- `alibaba/wan-3.0/text-to-video`
  For every second of video you generate, you will be charged $0.05 480p, $0.10
    720p, or $0.20 1080p. For example, a 5s video at 720
- `fal-ai/wan/v2.7/edit`
  not stated on the model page
- `fal-ai/wan/v2.7/edit-video`
  Costs $0.1 for 720p and $0.15 for 1080p per second of output video.
- `fal-ai/wan/v2.7/image-to-video`
  Costs $0.10 per second for 720p resolution. For 1080p your request will cost
    $0.15 per second.
- `fal-ai/wan/v2.7/pro/edit`
  not stated on the model page
- `fal-ai/wan/v2.7/pro/text-to-image`
  not stated on the model page
- `fal-ai/wan/v2.7/reference-to-video`
  Costs $0.10 per second. When video inputs are provided, billing duration is
    calculated as input video duration + output video dura
- `fal-ai/wan/v2.7/text-to-image`
  not stated on the model page
- `fal-ai/wan/v2.7/text-to-video`
  Costs $0.10 per second for 720p resolution. For 1080p your request will cost
    $0.15 per second.
- and 6 more, all in the catalogue

## Happy Wan (14 endpoints)

Served: yes (plain, prime, edit, extend, reference, US prime). fal plain:
USD 0.05, 0.10, 0.20 a second at 480p, 720p, 1080p. Alibaba direct
(same page, international): happywan USD 0.05, 0.10, 0.20, the same;
happywan-prime output USD 0.068, 0.14, 0.28, the same as fal prime.
Verdict: same price; fal pages state a half-price offer to 2027-01-14.

- `alibaba/happy-wan/edit-video`
  Billing includes the edited output, source video, and any additional reference
    video, all charged at the output resolution: $0.05/
- `alibaba/happy-wan/extend-video`
  Billing includes the new segment, source video, and any additional reference
    video, all charged at the output resolution: $0.05/se
- `alibaba/happy-wan/image-to-video`
  Billing is calculated per second of video generated: $0.05 at 480p, $0.10 at
    720p, and $0.20 at 1080p. Audio and input frames incu
- `alibaba/happy-wan/prime/edit-video`
  Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and $0.28/sec at
    1080p. (more on page)
- `alibaba/happy-wan/prime/extend-video`
  Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and $0.28/sec at
    1080p. (more on page)
- `alibaba/happy-wan/prime/image-to-video`
  Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and $0.28/sec at
    1080p. Still images incur no input charge. (more on
- `alibaba/happy-wan/prime/reference-to-video`
  Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and $0.28/sec at
    1080p. (more on page)
- `alibaba/happy-wan/prime/text-to-video`
  Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and $0.28/sec at
    1080p. A 5-second video costs $0.34, $0.70, or $1.40
- `alibaba/happy-wan/reference-to-video`
  Billing includes generated video and input reference-video duration, both
    charged at the output resolution: $0.05/sec at 480p, $0.
- `alibaba/happy-wan/text-to-video`
  Billing is calculated per second of video generated: $0.05 at 480p, $0.10 at
    720p, and $0.20 at 1080p. A 5-second video costs $0.2
- `alibaba/happy-wan/us/prime/extend-video`
  Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and $0.28/sec at
    1080p. (more on page)
- `alibaba/happy-wan/us/prime/image-to-video`
  Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and $0.28/sec at
    1080p. Still images incur no input charge. (more on
- `alibaba/happy-wan/us/prime/reference-to-video`
  Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and $0.28/sec at
    1080p. (more on page)
- `alibaba/happy-wan/us/prime/text-to-video`
  Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and $0.28/sec at
    1080p. A 5-second video costs $0.34, $0.70, or $1.40

## MiniMax (33 endpoints)

Served: yes, H3, H3 Max and Turbo, Hailuo 2.3, with lip-sync and recast.
Direct (https://platform.minimax.io/docs/pricing/pay-as-you-go, read
2026-12-11): not found, the address answered not found. Verdict: fal is
the only priced route we can read.

- `fal-ai/minimax/hailuo-2.3-fast/pro/image-to-video`
  not stated on the model page
- `fal-ai/minimax/hailuo-2.3-fast/standard/image-to-video`
  Costs $0.19 per 6 second video generation, and $0.32 per 10 second video
    generation.
- `fal-ai/minimax/hailuo-2.3/pro/image-to-video`
  Costs $0.49 per video generation.
- `fal-ai/minimax/hailuo-2.3/pro/text-to-video`
  Costs $0.49 per video generation.
- `fal-ai/minimax/hailuo-2.3/standard/image-to-video`
  Costs $0.28 per 6 second video generation, and $0.56 per 10 second video
    generation.
- `fal-ai/minimax/hailuo-2.3/standard/text-to-video`
  Costs $0.28 per 6 second video generation, and $0.56 per 10 second video
    generation.
- `minimax/h3-image/edit`
  Billed on MiniMax token usage: $2.30 per 1M input text tokens, $1.50 per 1M
    input image tokens and $3.80 per 1M output image token
- `minimax/h3-image/highspeed/edit`
  Billing is based on actual token usage: $23 per 10 million input text tokens,
    $30 per 10 million input image tokens, and $76 per 1
- `minimax/h3-image/highspeed/text-to-image`
  Billing is based on actual token usage: $23 per 10 million input text tokens
    and $76 per 10 million output image tokens. (more on
- `minimax/h3-image/text-to-image`
  Billed on MiniMax token usage: $2.30 per 1M input text tokens and $3.80 per 1M
    output image tokens.
- `minimax/h3-max-turbo/extend-video`
  Billing is calculated per second of newly generated video. Costs $0.025 per
    second at 480p, $0.04 per second at 768p, $0.08 per se
- `minimax/h3-max-turbo/image-to-video`
  Billing is calculated per second of generated video. Video costs $0.025 per
    second at 480p, $0.04 per second at 768p and $0.08 per
- `minimax/h3-max-turbo/reference-to-video`
  Billing is calculated per second of output video, plus reference inputs beyond
    the included allowance. (more on page)
- `minimax/h3-max-turbo/text-to-video`
  Billing is calculated per second of generated video. Video costs $0.025 per
    second at 480p, $0.04 per second at 768p and $0.08 per
- and 19 more, all in the catalogue

## Sync lip-sync (15 endpoints)

Served: yes, sync-lipsync v2, v2/pro, v3, react-1 and image-to-video, plus
rivals. Direct (https://sync.so/pricing, read 2026-12-11): sync-3
USD 0.00533 a frame, USD 0.13325 a second at 25 fps on the dearer plans
and USD 0.10675 on the cheapest tier; lipsync-2-pro 0.08325 down to
0.06675; lipsync-2 0.05 down to 0.04; react-1 0.16675 down to 0.13325.
fal: sync-lipsync/v2 USD 3 a minute (0.05 a second, same as direct
lipsync-2); v3 image-to-video USD 0.1333 a second (same as sync-3 base
rate); v3, v2/pro and react-1 pages state no price. Verdict: same price
where fal states one.

- `fal-ai/heygen/v3/lipsync/precision`
  not stated on the model page
- `fal-ai/heygen/v3/lipsync/speed`
  not stated on the model page
- `fal-ai/kling-video/lipsync/audio-to-video`
  Your request will be priced $0.014 per input video seconds, rolling up to
    closest 5 second increment.
- `fal-ai/kling-video/lipsync/text-to-video`
  Your request will be priced $0.014 per input video seconds, rolling up to
    closest 5 second increment.
- `fal-ai/latentsync`
  Costs $0.20 for videos up to 40 seconds. For longer videos, you will be
    charged $0.005 per second of output video.
- `fal-ai/pixverse/lipsync`
  For every second of output videos your request will cost $0.04. If audio is
    not provided for every 100 characters your request wil
- `fal-ai/sync-lipsync`
  not stated on the model page
- `fal-ai/sync-lipsync/react-1`
  not stated on the model page
- `fal-ai/sync-lipsync/v2`
  Costs $3 per minute of video.
- `fal-ai/sync-lipsync/v2/pro`
  not stated on the model page
- `fal-ai/sync-lipsync/v3`
  not stated on the model page
- `fal-ai/sync-lipsync/v3/image-to-video`
  Costs $0.1333 per output second.
- `minimax/h3-max/lip-sync/image-to-video`
  Billing is calculated per second of generated video. Video costs $0.05 per
    second at 480p, $0.08 per second at 768p, $0.16 per sec
- `veed/lipsync`
  not stated on the model page
- and 1 more, all in the catalogue

## Video upscalers (7 endpoints)

Served: yes, six or more. Direct prices for these makers: not read in this
unit. Verdict: fal is the route we can read.

- `blackforestlabs/flux-video-upscale`
  Billing is calculated per second of output video, by resolution and mode.
    (more on page)
- `clarityai/crystal-video-upscaler`
  Pricing is $0.10 per megapixel per second. The total cost is multiplied based
    on the video’s frame rate (FPS), using 30-FPS increm
- `fal-ai/bytedance-upscaler/upscale/video`
  Upscaling to 1080p costs $0.0072/s, 2K costs $0.0144/s, 4K costs $0.0288/s, 6K
    costs $0.0574/s, and 8K costs $0.1148/s at a 30fps
- `fal-ai/seedvr/upscale/video`
  Costs $0.001 per megapixel of video data (width × height × frames). For
    example, if your upscaled video is 1920×1080 with 121 fram
- `fal-ai/video-upscaler`
  not stated on the model page
- `google/gemini-omni-flash/v1.2/upscale`
  Billing is calculated per second of upscaled output video, based on the source
    and target resolution. (more on page)
- `lightricks/ltx-2.5/upscale`
  Billing is calculated per second of input video, based on the output
    resolution: $0.08 at 1080p, $0.30 at 4K, and $1.20 at 8K. (mo

## Image upscalers (12 endpoints)

Served: yes, many. Direct prices for these makers: not read in this unit.

- `bria/upscale/creative`
  not stated on the model page
- `bria/upscale/image/exact`
  Costs $0.08 for output images up to 24 MP, $0.16 for outputs above 24 MP and
    up to 48 MP, and $0.24 for outputs above 48 MP and up
- `clarityai/crystal-upscaler`
  not stated on the model page
- `fal-ai/aura-sr`
  not stated on the model page
- `fal-ai/clarity-upscaler`
  not stated on the model page
- `fal-ai/creative-upscaler`
  not stated on the model page
- `fal-ai/esrgan`
  Costs $0.00111 per compute second
- `fal-ai/ideogram/upscale`
  not stated on the model page
- `fal-ai/recraft/upscale/creative`
  not stated on the model page
- `fal-ai/recraft/upscale/crisp`
  not stated on the model page
- `fal-ai/seedvr/upscale/image`
  not stated on the model page
- `fal-ai/seedvr/upscale/image/seamless`
  not stated on the model page

## Frame rate (5 endpoints)

Served: yes, RIFE and FILM interpolation, image and video; no other
frame-rate tool found. Direct: these are open models, no maker price.

- `fal-ai/film`
  Costs $0.0013 per compute second.
- `fal-ai/film/video`
  Costs $0.0013 per compute second.
- `fal-ai/rife`
  Costs $0.0013 per compute second.
- `fal-ai/rife/exr`
  Costs $0.00025 per megapixel of generated frames, with a minimum of 1
    megapixel ($0.00025) per request. Input frames are not bille
- `fal-ai/rife/video`
  Costs $0.0013 per compute second.

## Background removal, picture (9 endpoints)

Served: yes, several. Direct prices: not read in this unit.

- `bria/guided-remove-background`
  Costs $0.03 per image.
- `fal-ai/birefnet`
  not stated on the model page
- `fal-ai/birefnet/v2`
  not stated on the model page
- `fal-ai/bria/background/remove`
  Costs $0.018 per image without a prompt and $0.03 per image with a prompt.
- `fal-ai/ideogram/remove-background`
  Each image costs $0.01.
- `fal-ai/imageutils/rembg`
  not stated on the model page
- `pixelcut/background-removal`
  not stated on the model page
- `recraft/remove-background`
  Costs $0.01 per image.
- `smoretalk-ai/rembg-enhance`
  not stated on the model page

## Background removal, film (9 endpoints)

Served: yes, Bria, VEED, Pixelcut and BiRefNet on film, with green-screen
outputs. Direct prices: not read in this unit.

- `bria/video/background-removal`
  Costs $0.14 per second.
- `bria/video/background-removal/green-screen-despill`
  not stated on the model page
- `bria/video/background-removal/realtime`
  Costs $0.0042 per second.
- `bria/video/background-removal/v3`
  Costs $0.05 per second.
- `fal-ai/birefnet/v2/video`
  not stated on the model page
- `pixelcut/video-background-removal`
  Costs $0.022 per 30 frames.
- `veed/video-background-removal`
  Costs $0.0225 per 30 frames (Refine Foreground Edges: ON) / $0.015 (Refine:
    OFF).
- `veed/video-background-removal/fast`
  Costs $0.012 per 30 frames with Refine Foreground Edges on, or $0.008 per 30
    frames with it off.
- `veed/video-background-removal/green-screen`
  Costs $0.025 per 30 frames.

