# fal.ai catalogue, read 2026-12-11

Source: fal.ai's own public model list (https://fal.ai/api/models) and the
OpenAPI of each endpoint (https://fal.ai/api/openapi/queue/openapi.json
?endpoint_id=ID), read 2026-12-11. Each model's page is
https://fal.ai/models/ID. Prices are the model page's own text, copied
whole; "not stated" means the page gives no price. No key, no paid call.
Topaz models are left out (owner decision, `LEDGER.md` 4do). Removed and
deprecated entries, training endpoints, 3D, text and vision models are
out of scope here.

Record only: being listed here does not mean we use it. Our pictures are
Nano Banana 3, Flux 3.1 or Muse Image 2; our films Muse Video 2 or Happy
Wan (not Prime); our voice Eleven v4. No lip-sync tool on a finished clip,
no generation upscaler, nothing past 1080p, and no generated music in a
client piece until the agency plan (`org/settled/README.md`).

Line key: `id`, title, then the price text, then inputs (`*` required)
with the limits the OpenAPI states. Limits not stated by the endpoint are
not guessed.
Endpoints listed: 1185.

## Pictures from text (text-to-image, 180 endpoints)

- `alibaba/qwen-image-3/text-to-image`: Qwen Image 3 Text to Image
  price: Costs $0.04 per generated image at 1K resolution, and $0.075 per
    generated image at 2K resolution.
  in: prompt* | prompt maxlen 5000 | num_images min 1; max 6
- `blackforestlabs/flux-3.1/fast/text-to-image`: Flux 3.1 Image Fast
  price: Costs $0.015 at 1K, $0.04 at 2K, and $0.11 at 4K per image. The price
    depends only on the selected `resolution`; aspect ratio does not change it.
  in: prompt* | resolution 1k/2k/4k | aspect_ratio
    auto/21:9/2:1/16:9/3:2/7:5/4:3/5:4/1:1/4:5/3:4/5:7/2:3/9:16/
- `blackforestlabs/flux-3.1/text-to-image`: Flux 3.1 Image
  price: Costs $0.03 at 1K, $0.06 at 2K, and $0.28 at 4K per image. The price
    depends only on the selected `resolution`; aspect ratio does not change it.
  in: prompt* | resolution 1k/2k/4k | aspect_ratio
    auto/21:9/2:1/16:9/3:2/7:5/4:3/5:4/1:1/4:5/3:4/5:7/2:3/9:16/
- `blackforestlabs/flux-3/klein/base/text-to-image/lora`
  price: Pricing per output image is $0.0311 at 768 × 768, $0.035 at 1K, $0.0428
    at 1.5K, $0.0544 at 2K, and $0.14 at 4K. The same rates apply to generation
    and editing; (more on page)
  in: prompt* | num_images min 1; max 4
- `blackforestlabs/flux-3/klein/text-to-image`: FLUX.3 Klein
  price: Pricing per output image is $0.008 at 768 × 768, $0.009 at 1K, $0.011
    at 1.5K, $0.014 at 2K, and $0.036 at 4K. The same rates apply to generation
    and editing; (more on page)
  in: prompt* | num_images min 1; max 4
- `blackforestlabs/flux-3/klein/text-to-image/lora`
  price: Pricing per output image is $0.0107 at 768 × 768, $0.012 at 1K, $0.0147
    at 1.5K, $0.0187 at 2K, and $0.048 at 4K. The same rates apply to generation
    and editing; (more on page)
  in: prompt* | num_images min 1; max 4
- `blackforestlabs/flux-3/text-to-image`: Flux 3 Image
  price: Costs $0.041 at 768×768, $0.048 at 1K, $0.07 at 1.5K, $0.10 at 2K, and
    $0.607 at 4K per image. The price depends only on the selected `resolution`;
    (more on page)
  in: prompt* | aspect_ratio
    auto/21:9/2:1/16:9/3:2/7:5/4:3/5:4/1:1/4:5/3:4/5:7/2:3/9:16/ | resolution
- `bria/fibo-2/generate`: Fibo 2.0 Generate
  price: Billing is calculated per generated image based on resolution. Each 1K
    (approximately 1MP) image costs $0.04, and each 2K image costs $0.06. (more
    on page)
  in: none required | resolution 1K/2K | aspect_ratio
    1:1/1:2/1:3/1:4/1:5/2:1/2:3/3:1/3:2/3:4/4:1/4:3/4:5/5:1/5:4/
- `bria/fibo-bbq-preview/generate`: Fibo Bbq Preview
  price: not stated on the model page
  in: none required | aspect_ratio 1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9
- `bria/fibo-gen-1.5/text-to-image`: Fibo Gen 1.5 Text to Image
  price: not stated on the model page
  in: none required | resolution 1MP/4MP | aspect_ratio
    1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9
- `bria/fibo-lite/generate`: Fibo Lite
  price: not stated on the model page
  in: none required | aspect_ratio 1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9
- `bria/fibo/generate`: Fibo
  price: not stated on the model page
  in: none required | resolution 1MP/4MP | aspect_ratio
    1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9
- `bytedance/seedream/v5.5/text-to-image`: Seedream 5.5 Text to Image
  price: Billing is calculated per output image. Each image costs $0.03 at 1K or
    1.5K, $0.0525 at 2K, or $0.1185 at 4K. (more on page)
  in: prompt* | num_images min 1; max 6
- `bytedance/seedream/v5/flash/text-to-image`: Seedream
  price: not stated on the model page
  in: prompt* | num_images min 1; max 6
- `bytedance/seedream/v5/lite/text-to-image`: Seedream
  price: not stated on the model page
  in: prompt* | num_images min 1; max 6
- `bytedance/seedream/v5/pro/text-to-image`: Seedream 5.0 Pro Text to Image
  price: Tentative pricing is $0.0675 per output image for an area up to and
    including 1536 × 1536 pixels, or $0.135 per output image for an area above
    1536 × 1536 and up to 2048 (more on page)
  in: prompt* | num_images min 1; max 6
- `bytedance/seedream/v5/pro/us/text-to-image`
  price: Pricing is $0.0675 per output image for an area up to and including
    1536 × 1536 pixels, or $0.135 per output image for an area above 1536 × 1536
    and up to 2048 × 2048 (more on page)
  in: prompt* | num_images min 1; max 6
- `fal-ai/boogu-image`: Boogu Image
  price: Costs $0.04 per megapixel of each generated image (a 1024×1024 image is
    1 megapixel). For example, a 1MP image costs $0.04 and a 2048×2048 (4MP)
    image costs $0.16. (more on page)
  in: prompt* | num_images min 1; max 4
- `fal-ai/bria/text-to-image/base`: Bria Text-to-Image Base
  price: not stated on the model page
  in: prompt* | aspect_ratio 1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9 | num_images
    min 1; max 4
- `fal-ai/bria/text-to-image/fast`: Bria Text-to-Image Fast
  price: not stated on the model page
  in: prompt* | aspect_ratio 1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9 | num_images
    min 1; max 4
- `fal-ai/bria/text-to-image/hd`: Bria Text-to-Image HD
  price: not stated on the model page
  in: prompt* | aspect_ratio 1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9 | num_images
    min 1; max 4
- `fal-ai/bytedance/seedream/v4.5/text-to-image`
  price: not stated on the model page
  in: prompt* | num_images min 1; max 6
- `fal-ai/bytedance/seedream/v4/text-to-image`
  price: not stated on the model page
  in: prompt* | num_images min 1; max 6
- `fal-ai/ernie-image`: Ernie Image
  price: Costs $0.03 per megapixel.
  in: prompt* | num_images min 1; max 4
- `fal-ai/ernie-image/lora`: Ernie Image Lora
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/ernie-image/lora/turbo`: Ernie Image Lora Turbo
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/ernie-image/turbo`: Ernie Image Turbo
  price: Costs $0.01 per megapixel.
  in: prompt* | num_images min 1; max 4
- `fal-ai/fast-lightning-sdxl`: Stable Diffusion XL Lightning
  price: not stated on the model page
  in: prompt* | num_images min 1; max 8
- `fal-ai/fast-sdxl`: Stable Diffusion XL
  price: not stated on the model page
  in: prompt* | num_images min 1; max 8
- `fal-ai/flux-1/dev`: FLUX.1 [dev]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-1/krea`: FLUX.1 Krea [dev]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-1/schnell`: FLUX.1 [schnell]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-1/srpo`: FLUX.1 SRPO [dev]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2`: FLUX 2
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2-flex`: Flux 2 Flex
  price: Costs $0.05 per megapixel on both input and output side, rounded up to
    the nearest megapixel. (more on page)
  in: prompt*
- `fal-ai/flux-2-lora-gallery/ballpoint-pen-sketch`: Flux 2 Lora Gallery
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2-lora-gallery/digital-comic-art`: Flux 2 Lora Gallery
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2-lora-gallery/hdr-style`: FLUX 2 Lora Gallery Hdr Style
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2-lora-gallery/realism`: FLUX 2 Lora Gallery Realism
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2-lora-gallery/satellite-view-style`: Flux 2 Lora Gallery
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2-lora-gallery/sepia-vintage`: Flux 2 Lora Gallery
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2-max`: Flux 2 Max
  price: The first processed megapixel will cost $0.07. Each additional
    megapixel will cost $0.03
  in: prompt*
- `fal-ai/flux-2-pro`: Flux 2 Pro
  price: Pricing starts at $0.03 for the first output megapixel, plus $0.015 per
    additional input or output megapixel, with megapixels rounded up. (more on
    page)
  in: prompt*
- `fal-ai/flux-2/flash`: FLUX 2 Flash
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/4b`: FLUX.2 [klein] 4B
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/4b/base`: FLUX.2 [klein] 4B Base
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/4b/base/lora`: FLUX.2 [klein] 4B Base LoRA
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/4b/lora`: FLUX.2 [klein] 4B LoRA
  price: Requests cost $0.01 per megapixel
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/9b`: FLUX.2 [klein] 9B
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/9b/base`: FLUX.2 [klein] 9B Base
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/9b/base/lora`: FLUX.2 [klein] 9B Base LoRA
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/9b/lora`: FLUX.2 [klein] 9B LoRA
  price: Requests cost $0.015 per megapixel
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2/lora`: FLUX 2 Lora
  price: Costs $0.021 per megapixel. LoRAs over 2GB in size will accrue an extra
    50% charge per GB (2-3GB total lora size will multiply the price by 1.5x,
    3-4GB total lora size (more on page)
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-2/turbo`: FLUX 2 Turbo
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-general`: FLUX.1 [dev] with Controlnets and Loras
  price: not stated on the model page
  in: prompt* | num_images min 1; max 10
- `fal-ai/flux-kontext-lora/text-to-image`: Flux Kontext Lora
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-krea-lora`: FLUX.1 Krea [dev] with LoRAs
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-krea-lora/stream`: Flux Krea Lora
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-lora`: FLUX.1 [dev] with LoRAs
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-lora/inpainting`: FLUX.1 [dev] Inpainting with LoRAs
  price: not stated on the model page
  in: image_url*, mask_url*, prompt* | num_images min 1; max 4
- `fal-ai/flux-lora/stream`: Flux Lora
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-pro/kontext/max/text-to-image`: FLUX.1 Kontext [max]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4 | aspect_ratio
    21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/flux-pro/kontext/text-to-image`: FLUX.1 Kontext [pro]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4 | aspect_ratio
    21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/flux-pro/v1.1`: FLUX1.1 [pro]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux-pro/v1.1-ultra`: FLUX1.1 [pro] ultra
  price: not stated on the model page
  in: prompt* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21 |
    num_images min 1; max 4
- `fal-ai/flux-pro/v1.1-ultra-finetuned`: FLUX1.1 [pro] ultra Fine-tuned
  price: not stated on the model page
  in: finetune_id*, prompt*, finetune_strength* | aspect_ratio
    21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21 | num_images min 1; max 4
- `fal-ai/flux/dev`: FLUX.1 [dev]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux/krea`: FLUX.1 Krea [dev]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux/schnell`: FLUX.1 [schnell]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/flux/srpo`: FLUX.1 SRPO [dev]
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/gemini-25-flash-image`: Gemini 2.5 Flash Image
  price: Each image costs $0.0398. For $1.00, you can generate 25 images.
  in: prompt* | num_images min 1; max 4 | prompt maxlen 50000 | aspect_ratio
    21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16
- `fal-ai/gemini-3-pro-image-preview`: Gemini 3 Pro Image Preview
  price: Costs $0.15 per image. For $1.00, you can generate 6 standard images.
    4K outputs will be charged at double the standard rate. Note: Pricing may
    change in the future.
  in: prompt* | prompt maxlen 50000 | resolution 1K/2K/4K | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | num_images
- `fal-ai/gemini-3.1-flash-image-preview`: Gemini 3.1 Flash Image Preview
  price: Costs $0.08 per image. For $1.00, you can run this model 12 times. 2K
    and 4K outputs will be charged at 1.5 times and 2 times the standard rate,
    respectively. (more on page)
  in: prompt* | resolution 0.5K/1K/2K/4K | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | prompt maxlen
- `fal-ai/hidream-i1-fast`: Hidream I1 Fast
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/hidream-i1-full`: Hidream I1 Full
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/hidream-o1-image`: Hidream O1 Image
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/hidream-o1-image/dev`: Hidream O1 Image
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/hunyuan-image/v2.1/text-to-image`: Hunyuan Image
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/hunyuan-image/v3/instruct/text-to-image`: Hunyuan Image 3.0 Instruct
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/hunyuan-image/v3/text-to-image`: Hunyuan Image
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/ideogram/v2`: Ideogram V2
  price: not stated on the model page
  in: prompt* | aspect_ratio 10:16/16:10/9:16/16:9/4:3/3:4/1:1/1:3/3:1/3:2/2:3
- `fal-ai/ideogram/v2/turbo`: Ideogram V2 Turbo
  price: not stated on the model page
  in: prompt* | aspect_ratio 10:16/16:10/9:16/16:9/4:3/3:4/1:1/1:3/3:1/3:2/2:3
- `fal-ai/ideogram/v2a`: Ideogram V2A
  price: not stated on the model page
  in: prompt* | aspect_ratio 10:16/16:10/9:16/16:9/4:3/3:4/1:1/1:3/3:1/3:2/2:3
- `fal-ai/ideogram/v2a/turbo`: Ideogram V2A Turbo
  price: not stated on the model page
  in: prompt* | aspect_ratio 10:16/16:10/9:16/16:9/4:3/3:4/1:1/1:3/3:1/3:2/2:3
- `fal-ai/ideogram/v3`: Ideogram Text to Image
  price: Each image costs $0.03 with TURBO, $0.06 with BALANCED, and $0.09 with
    QUALITY.
  in: prompt* | num_images min 1; max 8
- `fal-ai/ideogram/v3/generate-transparent`: Ideogram Transparent
  price: Each image costs $0.03 with TURBO, $0.06 with BALANCED, and $0.09 with
    QUALITY.
  in: prompt* | num_images min 1; max 8 | aspect_ratio
    1:3/3:1/1:2/2:1/9:16/16:9/10:16/16:10/2:3/3:2/3:4/4:3/4:5/5:
- `fal-ai/illusion-diffusion`: Illusion Diffusion
  price: not stated on the model page
  in: prompt*, image_url*
- `fal-ai/kling-image/o3/text-to-image`: Kling Image
  price: Costs $0.028 per image for 1K/2K, price will be double for 4K
  in: prompt* | prompt maxlen 2500 | num_images min 1; max 9 | resolution
    1K/2K/4K | aspect_ratio 16:9/9:16/1:1/4:3/3:4/3:2/2:3/21:9
- `fal-ai/kling-image/v3/text-to-image`: Kling Image
  price: not stated on the model page
  in: prompt* | prompt maxlen 2500 | resolution 1K/2K | num_images min 1; max 9
    | aspect_ratio 16:9/9:16/1:1/4:3/3:4/3:2/2:3/21:9
- `fal-ai/krea-2/turbo`: Krea 2 Turbo
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4 | prompt maxlen 5000
- `fal-ai/krea-2/turbo/lora`: Krea 2 Text to Image Turbo LoRA
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4 | prompt maxlen 5000
- `fal-ai/krea-2/turbo/style`: Krea 2 Text to Image Turbo Style
  price: not stated on the model page
  in: reference_image_urls*, prompt* | num_images min 1; max 4 | prompt maxlen
    5000
- `fal-ai/lora`: Stable Diffusion with LoRAs
  price: not stated on the model page
  in: model_name*, prompt* | num_images min 1; max 8
- `fal-ai/minimax/image-01`: MiniMax (Hailuo AI) Text to Image
  price: For 1 image your request will cost $0.01. For $1 you can run this model
    approximately 100 times.
  in: prompt* | prompt maxlen 1500 | num_images min 1; max 9 | aspect_ratio
    1:1/16:9/4:3/3:2/2:3/3:4/9:16/21:9
- `fal-ai/moss-image`: MOSS Image
  price: Costs $0.05 per megapixel
  in: prompt* | prompt maxlen 16384 | num_images min 1; max 4
- `fal-ai/nano-banana`: Nano Banana
  price: Each image costs $0.0398. For $1.00, you can generate 25 images.
  in: prompt* | prompt maxlen 50000 | aspect_ratio
    21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16 | num_images min 1; max 4
- `fal-ai/nano-banana-2`: Nano Banana 2
  price: Costs $0.08 per image. For $1.00, you can run this model 12 times. 2K
    and 4K outputs will be charged at 1.5 times and 2 times the standard rate,
    respectively. (more on page)
  in: prompt* | prompt maxlen 50000 | resolution 0.5K/1K/2K/4K | num_images min
    1; max 4 | aspect_ratio auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/
- `fal-ai/nano-banana-pro`: Nano Banana Pro
  price: Costs $0.15 per image. For $1.00, you can generate 6 standard images.
    4K outputs will be charged at double the standard rate. (more on page)
  in: prompt* | prompt maxlen 50000 | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | num_images
- `fal-ai/nucleus-image`: Nucleus Image
  price: not stated on the model page
  in: prompt* | aspect_ratio 1:1/16:9/9:16/4:3/3:4/3:2/2:3 | num_images min 1;
    max 2
- `fal-ai/patina/material`: PATINA
  price: Costs $0.01 plus $0.02 per megapixel plus $0.01 per megapixel per map
    type. (more on page)
  in: prompt* | num_images min 1; max 4
- `fal-ai/phota`: Phota Text to Image
  price: Costs $0.09 per 1K image and $0.18 per 4K image. Each 1K image costs 1
    unit, and each 4K generation costs 2 units, with each unit costing $0.09.
  in: prompt* | resolution 1K/4K | num_images min 1; max 4 | aspect_ratio
    auto/1:1/16:9/4:3/3:4/9:16
- `fal-ai/qwen-image`: Qwen Image
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/qwen-image-2512`: Qwen Image 2512
  price: $0.02 per megapixel (rounded up to the nearest megapixel)
  in: prompt* | num_images min 1; max 4
- `fal-ai/qwen-image-2512/lora`: Qwen Image 2512
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/recraft-20b`: Recraft 20b
  price: Costs $0.022 per image (or $0.044 if you are using a vector style). For
    $1 you can run this model approximately 45 times.
  in: prompt* | prompt maxlen 1000
- `fal-ai/recraft/v3/text-to-image`: Recraft V3
  price: Costs $0.04 per image (or $0.08 if you are using a vector style). For
    $1 you can run this model approximately 25 times.
  in: prompt* | prompt maxlen 1000
- `fal-ai/recraft/v4.1/pro/text-to-image`: Recraft V4.1 Text to Image Pro
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/recraft/v4.1/pro/text-to-vector`: Recraft V4.1 Text to Vector Pro
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/recraft/v4.1/text-to-image`: Recraft V4.1 Text to Image
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/recraft/v4.1/text-to-vector`: Recraft V4.1 Text to Vector
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/recraft/v4.1/utility/pro/text-to-image`
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/recraft/v4.1/utility/text-to-image`
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/recraft/v4/pro/text-to-image`: Recraft V4 Pro
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/recraft/v4/pro/text-to-vector`: Recraft V4 Pro (Vector)
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/recraft/v4/text-to-image`: Recraft V4
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/recraft/v4/text-to-vector`: Recraft V4 (Vector)
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/sana`: Sana
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/sana/sprint`: Sana Sprint
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/sana/v1.5/1.6b`: Sana v1.5 1.6B
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/sana/v1.5/4.8b`: Sana v1.5 4.8B
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/stable-diffusion-v35-large`: Stable Diffusion 3.5 Large
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/vidu/q2/text-to-image`: Vidu
  price: Costs $0.10 per image.
  in: prompt* | aspect_ratio 16:9/9:16/1:1 | prompt maxlen 1500
- `fal-ai/wan-25-preview/text-to-image`: Wan 2.5 Text to Image
  price: Costs $0.05 per image.
  in: prompt* | num_images min 1; max 4
- `fal-ai/wan/v2.7/pro/text-to-image`: Wan
  price: not stated on the model page
  in: prompt* | prompt maxlen 2000 | num_images min 1; max 5
- `fal-ai/wan/v2.7/text-to-image`: Wan
  price: not stated on the model page
  in: prompt* | prompt maxlen 2000 | num_images min 1; max 5
- `fal-ai/z-image/base`: Z Image Base
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/z-image/base/lora`: Z Image Base Lora
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/z-image/turbo`: Z Image Turbo
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/z-image/turbo/lora`: Z Image Turbo Lora
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `fal-ai/z-image/turbo/tiling`: Z-Image Turbo Seamless Tiling
  price: Costs $0.02 per megapixel.
  in: prompt* | num_images min 1; max 4
- `fal-ai/z-image/turbo/tiling/lora`: Z-Image Turbo Seamless Tiling Lora
  price: Costs $0.025 per megapixel.
  in: prompt* | num_images min 1; max 4
- `google/nano-banana-2.1`: Nano Banana 2.1
  price: Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image
    tokens (per 1M): $1.764 input, $35.294 output. (more on page)
  in: prompt* | prompt maxlen 50000 | resolution 1K/2K/4K | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | num_images
- `google/nano-banana-3`: Nano Banana 3
  price: Billing is based on token usage at $1 per unit. Input text and image
    tokens cost $1.764 per million tokens; (more on page)
  in: prompt* | prompt maxlen 50000 | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | resolution
- `google/nano-banana-lite`: Nano Banana Lite
  price: Text tokens (per 1M): $0.3125 input, $1.875 output. Image tokens (per
    1M): $0.3125 input, $37.50 output. Output images are generated at a fixed 1K
    (1024x1024px)
  in: prompt* | prompt maxlen 50000 | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | num_images
- `ideogram/v4`: Ideogram V4.0 Text to Image
  price: Costs $0.0075 per megapixel in TURBO mode, $0.015 per megapixel in
    BALANCED mode, or $0.025 per megapixel in QUALITY mode. (more on page)
  in: prompt* | num_images min 1; max 4
- `ideogram/v4.5`: Ideogram V4.5 Text to Image
  price: Costs $0.03 per image with Low, $0.06 with Medium, and $0.10 with High
    quality. The image size does not change the price.
  in: prompt* | num_images min 1; max 8 | prompt maxlen 10000 | quality
    low/medium/high
- `ideogram/v4.6`: Ideogram 4.6 Text to Image
  price: Billing is per output image. At 2K or below, very low costs $0.008, low
    $0.03, medium $0.06, and high $0.10. (more on page)
  in: prompt* | num_images min 1; max 8 | prompt maxlen 10000 | quality
    very_low/low/medium/high
- `ideogram/v4/fast`: V4.0q [fast]
  price: Costs $0.00525 per megapixel in TURBO mode, $0.0105 per megapixel in
    BALANCED mode, or $0.0175 per megapixel in QUALITY mode. (more on page)
  in: prompt* | num_images min 1; max 4
- `ideogram/v4/instant`: V4.0q [instant]
  price: Costs $0.0075 per megapixel. For example, a 2048 x 2048 image will cost
    $0.03.
  in: prompt* | num_images min 1; max 4
- `ideogram/v4/lora`: Ideogram V4.0q Text to Image (LoRA)
  price: Costs $0.01125 per megapixel in TURBO mode, $0.0225 per megapixel in
    BALANCED mode, or $0.0375 per megapixel in QUALITY mode. (more on page)
  in: prompt* | num_images min 1; max 4
- `ideogram/vector/text-to-vector`: Ideogram Vector
  price: Billing is per generated SVG: $0.13 for low, $0.16 for medium, and
    $0.20 for high quality. With reference images, high quality costs $0.32 per
    SVG; (more on page)
  in: prompt* | prompt maxlen 9500 | quality low/medium/high | aspect_ratio
    auto/1:1/1:4/1:3/1:2/9:16/10:16/2:3/3:4/4:5/5:4/4:3/3:2/16:1 | num_images mi
- `kling/v4/long-image`: Kling Image V4 Long Image
  price: Costs, per long image: - Webpage: $0.549 at 1K, $0.596 at 2K -
    Ecommerce, short: $0.235 at 1K, $0.282 at 2K - Ecommerce, medium: $0.470 at
    1K, $0.549 at 2K - Ecommerce, (more on page)
  in: prompt* | prompt maxlen 166000 | resolution 1K/2K | style_image_url: Max
    file size: 30.0MB, Min width: 300px, Min height: 300px, Min aspect
- `kling/v4/text-to-image`: Kling Image V4 Text to Image
  price: Costs $0.063 per image at 2K, $0.094 at 4K and $0.157 at 8K. You pay
    for each image returned, so a request for 4 images at 2K costs $0.252. (more
    on page)
  in: prompt* | resolution 2K/4K/8K | prompt maxlen 50000 | aspect_ratio
    auto/16:9/9:16/1:1/4:3/3:4/3:2/2:3/21:9 | num_images min 1; max 9
- `krea/v2/large/text-to-image`: Krea 2 Large
  price: For every image you generate, you will be charged $0.060
    (text-to-image) or $0.065 (using image_style_references).
  in: prompt* | prompt maxlen 5000 | aspect_ratio
    1:1/4:3/3:2/16:9/2.35:1/4:5/2:3/9:16
- `krea/v2/medium/text-to-image`: Krea 2 Medium
  price: For every image you generate, you will be charged $0.030
    (text-to-image) or $0.035 (using image_style_references).
  in: prompt* | prompt maxlen 5000 | aspect_ratio
    1:1/4:3/3:2/16:9/2.35:1/4:5/2:3/9:16
- `krea/v2/medium/turbo/text-to-image`: Krea 2 Medium Text to Image Turbo
  price: For every image you generate, you will be charged $0.015
    (text-to-image) or $0.0175 (using image_style_references).
  in: prompt* | prompt maxlen 5000 | aspect_ratio
    1:1/4:3/3:2/16:9/2.35:1/4:5/2:3/9:16
- `krea/v3/text-to-image`: Krea 3 Text to Image
  price: Costs $0.03 at 1K and $0.06 above 1K per image. High reasoning adds
    $0.02 per image.
  in: prompt* | prompt maxlen 5000
- `krea/v3/text-to-image/lora`: Krea 3 Text to Image LoRA
  price: Costs $0.06 at 1K and $0.12 above 1K per image. High reasoning adds
    $0.04 per image.
  in: prompt* | prompt maxlen 5000
- `luma/agent/uni-1/v1/max`: Luma Uni-1 Text to Image Max
  price: Billing is calculated at $0.102 per generated image. For example, 10
    images cost $1.02.
  in: prompt* | prompt maxlen 6000 | aspect_ratio
    3:1/2:1/16:9/3:2/1:1/2:3/9:16/1:2/1:3
- `luma/agent/uni-1/v1/text-to-image`: Luma Uni-1 Text to Image
  price: Billing is calculated at $0.042 per generated image. For example, 10
    images cost $0.42.
  in: prompt* | prompt maxlen 6000 | aspect_ratio
    3:1/2:1/16:9/3:2/1:1/2:3/9:16/1:2/1:3
- `meta/muse-image/text-to-image`: Meta Muse Image Text to Image
  price: not stated on the model page
  in: prompt* | num_images min 1; max 10
- `microsoft/mai-image-2.5`: Mai Image 2.5 Text to Image
  price: Text tokens (per 1M): $5.00 input. Image output: ~$0.05 per generated
    image (billed as 1024 output tokens). Each requested image is billed
    separately. (more on page)
  inputs: not read
- `microsoft/mai-image-2.5-pro`: MAI Image 2.5 Pro (Text to Image)
  price: Text input: $7.50 / 1M tokens. Image output: $162 / 1M tokens. Average
    text-to-image cost: ~$0.17 per image.
  inputs: not read
- `microsoft/mai-image-2.7/flash/text-to-image`: MAI-Image-2.7 Flash
  price: Billing is calculated from token usage at $1.75 per million text input
    tokens and $10 per million image output tokens. (more on page)
  in: prompt* | resolution 1K/2K | prompt maxlen 20000
- `microsoft/mai-image-2.7/text-to-image`: MAI-Image-2.7
  price: Billing is calculated from token usage at $5 per million text input
    tokens and $34 per million image output tokens. (more on page)
  in: prompt* | resolution 1K/2K | prompt maxlen 20000
- `minimax/h3-image/highspeed/text-to-image`
  price: Billing is based on actual token usage: $23 per 10 million input text
    tokens and $76 per 10 million output image tokens. (more on page)
  in: prompt* | prompt maxlen 32000 | num_images min 1; max 10
- `minimax/h3-image/text-to-image`: MiniMax H3 Image Text to Image
  price: Billed on MiniMax token usage: $2.30 per 1M input text tokens and $3.80
    per 1M output image tokens.
  in: prompt* | prompt maxlen 32000 | num_images min 1; max 10
- `openai/gpt-image-2`: GPT Image 2 API
  price: Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image
    tokens (per 1M): $8.00 input, $2.00 cached, $30.00 output. (more on page)
  in: prompt* | quality auto/low/medium/high | prompt maxlen 32000 | num_images
    min 1; max 10
- `openai/gpt-image-2.5/flare/text-to-image`: GPT Image 2.5 Flare Text to Image
  price: Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image
    tokens (per 1M): $8.00 input, $2.00 cached, $30.00 output. (more on page)
  in: prompt* | prompt maxlen 32000 | quality auto/low/medium/high/xhigh/max |
    num_images min 1; max 10
- `openai/gpt-image-2.5/sunburst/text-to-image`
  price: Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image
    tokens (per 1M): $8.00 input, $2.00 cached, $30.00 output. (more on page)
  in: prompt* | prompt maxlen 32000 | num_images min 1; max 10 | quality
    auto/low/medium/high/xhigh/max
- `openai/gpt-image-2.6/flare/text-to-image`: GPT Image 2.6 Flare Text to Image
  price: Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image
    tokens (per 1M): $8.00 input, $2.00 cached, $30.00 output. (more on page)
  in: prompt* | num_images min 1; max 10 | prompt maxlen 32000 | quality
    auto/low/medium/high/xhigh/max
- `openai/gpt-image-2.6/sunburst/text-to-image`
  price: Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image
    tokens (per 1M): $8.00 input, $2.00 cached, $30.00 output. (more on page)
  in: prompt* | quality auto/low/medium/high/xhigh/max | prompt maxlen 32000 |
    num_images min 1; max 10
- `recraft/v4.1/flash/text-to-image`: Recraft V4.1 Flash Text to Image
  price: Billing is calculated per generated image at $0.007 per image.
    Generating 100 images costs $0.70.
  in: prompt* | prompt maxlen 10000
- `recraft/v4.1/flash/v2/text-to-image`: Recraft V4.1 Flash V2 Text to Image
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `recraft/v4/style/pro/text-to-image`: Recraft V4 Styles Pro Text to Image
  price: Costs $0.10 per generated image when a style_id is provided. If no
    style_id is provided, a new one will be generated from the provided images
    and you will be charged (more on page)
  in: prompt* | prompt maxlen 10000
- `recraft/v4/style/pro/text-to-vector`: Recraft V4 Styles Pro Text to Vector
  price: Costs $0.12 per generated image when a style_id is provided. If no
    style_id is provided, a new style_id will be generated from the provided
    images and you will be (more on page)
  in: prompt* | prompt maxlen 10000
- `recraft/v4/style/text-to-image`: Recraft V4 Styles Text to Image
  price: Each image costs $0.035 when a style_id is provided. If no style_id is
    provided, a new one will be generated from the provided images and you will
    be charged $0.005 (more on page)
  in: prompt* | prompt maxlen 10000
- `recraft/v4/style/text-to-vector`: Recraft V4 Styles Text to Vector
  price: Costs $0.05 per generated image when a style_id is provided. If no
    style_id is provided, a new style_id will be generated from the provided
    images and you will be (more on page)
  in: prompt* | prompt maxlen 10000
- `rundiffusion-fal/juggernaut-flux/base`: Juggernaut Flux Base
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `rundiffusion-fal/juggernaut-flux/lightning`: Juggernaut Flux Lightning
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `rundiffusion-fal/juggernaut-flux/pro`: Juggernaut Flux Pro
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `rundiffusion-fal/rundiffusion-photo-flux`: Rundiffusion Photo Flux
  price: not stated on the model page
  in: prompt* | num_images min 1; max 4
- `speridlabs/iris-z/small/text-to-image`: Iris-Z Small Text to Image
  price: Billing is calculated per megapixel of the generated image, rounded up
    to the next whole megapixel. Any image up to 1 MP, such as 1024x1024 or
    512x512, costs $0.03; (more on page)
  in: prompt* | prompt maxlen 4096
- `speridlabs/iris-z/small/text-to-rgbd`: Iris-Z Small Text to RGB-D
  price: Billing is calculated per megapixel of the generated image, rounded up
    to the next whole megapixel; the depth map and depth array are included.
    (more on page)
  in: prompt* | prompt maxlen 4096
- `speridlabs/iris-z/text-to-image`: Iris-Z Text to Image
  price: Billing is calculated per megapixel of the generated image, rounded up
    to the next whole megapixel. Any image up to 1 MP, such as 1024x1024 or
    512x512, costs $0.10; (more on page)
  in: prompt* | prompt maxlen 4096
- `speridlabs/iris-z/text-to-rgbd`: Iris-Z Text to RGB-D
  price: Billing is calculated per megapixel of the generated image, rounded up
    to the next whole megapixel; the depth map and depth array are included.
    (more on page)
  in: prompt* | prompt maxlen 4096
- `wan/v2.6/text-to-image`: Wan v2.6 Text to Image
  price: not stated on the model page
  in: prompt*
- `xai/grok-imagine-image`: Grok Imagine Image
  price: not stated on the model page
  in: prompt* | resolution 1k/2k | num_images min 1; max 4 | aspect_ratio
    auto/2:1/20:9/19.5:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:19.5/9: | prompt maxlen
- `xai/grok-imagine-image/quality/text-to-image`: Grok Imagine Image
  price: Costs $0.05 per image for 1K and $0.07 per image for 2K.
  in: prompt* | resolution 1k/2k | num_images min 1; max 4 | aspect_ratio
    2:1/20:9/19.5:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:19.5/9:20/1: | prompt maxlen
- `xai/grok-imagine-image/v2.0/text-to-image`: Grok Imagine Image 2.0
  price: Costs $0.04 (low) or $0.06 (medium) per image for 1K, and $0.06 (low)
    or $0.08 (medium) per image for 2K.
  in: prompt* | num_images min 1; max 10 | prompt maxlen 8000 | resolution
    1k/1.5k/2k | quality low/medium/auto | aspect_ratio

## Pictures from pictures (image-to-image, 366 endpoints)

- `alibaba/qwen-image-3/edit`: Qwen Image 3 Image Editing
  price: Costs $0.04 per generated image at 1K resolution, and $0.075 per
    generated image at 2K resolution.
  in: image_urls*, prompt* | prompt maxlen 5000 | num_images min 1; max 6
- `baidu/unlimited-svg`: Unlimited SVG
  price: not stated on the model page
  in: image_url*
- `blackforestlabs/flux-3.1/edit-image`: Flux 3.1 Image
  price: Costs $0.03 at 1K, $0.06 at 2K, and $0.28 at 4K per image. The price
    depends only on the selected `resolution`; (more on page)
  in: image_urls*, prompt* | resolution 1k/2k/4k | aspect_ratio
    auto/21:9/2:1/16:9/3:2/7:5/4:3/5:4/1:1/4:5/3:4/5:7/2:3/9:16/
- `blackforestlabs/flux-3.1/fast/edit-image`: Flux 3.1 Image Fast
  price: Costs $0.015 at 1K, $0.04 at 2K, and $0.11 at 4K per image. The price
    depends only on the selected `resolution`; (more on page)
  in: image_urls*, prompt* | resolution 1k/2k/4k | aspect_ratio
    auto/21:9/2:1/16:9/3:2/7:5/4:3/5:4/1:1/4:5/3:4/5:7/2:3/9:16/
- `blackforestlabs/flux-3/edit-image`: Flux 3 Image
  price: Costs $0.041 at 768×768, $0.048 at 1K, $0.07 at 1.5K, $0.10 at 2K, and
    $0.607 at 4K per image. The price depends only on the selected `resolution`;
    (more on page)
  in: prompt*, image_urls* | aspect_ratio
    auto/21:9/2:1/16:9/3:2/7:5/4:3/5:4/1:1/4:5/3:4/5:7/2:3/9:16/ | resolution
- `blackforestlabs/flux-3/klein/base/edit-image/lora`
  price: Pricing per output image is $0.0311 at 768 × 768, $0.035 at 1K, $0.0428
    at 1.5K, $0.0544 at 2K, and $0.14 at 4K. The same rates apply to generation
    and editing; (more on page)
  in: prompt*, image_urls* | num_images min 1; max 4
- `blackforestlabs/flux-3/klein/edit-image`: FLUX.3 Klein Image Editing
  price: Pricing per output image is $0.008 at 768 × 768, $0.009 at 1K, $0.011
    at 1.5K, $0.014 at 2K, and $0.036 at 4K. The same rates apply to generation
    and editing; (more on page)
  in: prompt*, image_urls* | num_images min 1; max 4
- `blackforestlabs/flux-3/klein/edit-image/lora`: FLUX 3 Klein Edit LoRA
  price: Pricing per output image is $0.0107 at 768 × 768, $0.012 at 1K, $0.0147
    at 1.5K, $0.0187 at 2K, and $0.048 at 4K. The same rates apply to generation
    and editing; (more on page)
  in: prompt*, image_urls* | num_images min 1; max 4
- `bria/embed-product`: Embed Product
  price: not stated on the model page
  in: image_source*
- `bria/extract-object`: Extract Object
  price: not stated on the model page
  in: none required
- `bria/fibo-2/edit`: Fibo 2.0 Edit
  price: Billing is calculated per edited image. Costs $0.04 per image. For
    example, editing 10 images costs $0.40.
  in: image_urls* | aspect_ratio
    1:1/1:2/1:3/1:4/1:5/2:1/2:3/3:1/3:2/3:4/4:1/4:3/4:5/5:1/5:4/
- `bria/fibo-edit-1.5/edit`: Fibo Edit 1.5 Image Editing
  price: not stated on the model page
  in: none required | aspect_ratio 1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9
- `bria/fibo-edit-1.5/expand`: Bria Expand (FIBO-Edit-1.5)
  price: Costs $0.04 per image.
  in: image_url* | aspect_ratio 1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9
- `bria/fibo-edit-1.5/product-holding`: Bria Product Holding (FIBO-Edit-1.5)
  price: Billing is calculated per generated image at $0.04, regardless of
    resolution. For example, 10 images cost $0.40.
  in: person_image_url*, product_image_urls* | aspect_ratio
    1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9
- `bria/fibo-edit-1.5/virtual-try-on`: Bria Virtual Try-On (FIBO-Edit-1.5)
  price: Billing is calculated per generated image at $0.04, regardless of
    resolution. For example, 10 images cost $0.40.
  in: person_image_url*, garment_image_urls* | aspect_ratio
    1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9
- `bria/fibo-edit/add_object_by_text`: Fibo Edit [Add Object by Text]
  price: not stated on the model page
  in: instruction*, image_url*
- `bria/fibo-edit/blend`: Fibo Edit [Blend]
  price: not stated on the model page
  in: instruction*, image_url*
- `bria/fibo-edit/colorize`: Fibo Edit [Colorize]
  price: not stated on the model page
  in: color*, image_url*
- `bria/fibo-edit/edit`: Fibo Edit
  price: not stated on the model page
  in: none required
- `bria/fibo-edit/erase_by_text`: Fibo Edit [Erase by Text]
  price: not stated on the model page
  in: object_name*, image_url*
- `bria/fibo-edit/relight`: Fibo Edit [Relight]
  price: not stated on the model page
  in: image_url*, light_direction*, light_type*
- `bria/fibo-edit/replace_object_by_text`: Fibo Edit [Replace Object by Text]
  price: not stated on the model page
  in: instruction*, image_url*
- `bria/fibo-edit/reseason`: Fibo Edit [Reseason]
  price: not stated on the model page
  in: season*, image_url*
- `bria/fibo-edit/restore`: Fibo Edit [Restore]
  price: not stated on the model page
  in: image_url*
- `bria/fibo-edit/restyle`: Fibo Edit [Restyle]
  price: not stated on the model page
  in: style*, image_url*
- `bria/fibo-edit/rewrite_text`: Fibo Edit [Rewrite Text]
  price: not stated on the model page
  in: new_text*, image_url*
- `bria/fibo-edit/sketch_to_colored_image`: Fibo Edit [Sketch to Image]
  price: not stated on the model page
  in: image_url*
- `bria/genfill/v2`: Genfill
  price: not stated on the model page
  in: instruction*, mask_url*, image_url*
- `bria/guided-remove-background`: Bria Guided Remove Background
  price: Costs $0.03 per image.
  in: none required
- `bria/increase-resolution`
  price: Costs $0.04 per image.
  in: image_url*
- `bria/product-dimensions`: Bria Product Dimensions
  price: not stated on the model page
  in: dimensions*, image*, style*
- `bria/replace-background`: Replace Background
  price: not stated on the model page
  in: none required
- `bria/rmbg-3`: RMBG-3.0
  price: Billing is calculated per image. Costs $0.018 per image. For example,
    removing the background from 100 images costs $1.80.
  in: image_url*
- `bria/upscale/creative`: Upscale
  price: not stated on the model page
  in: none required
- `bria/upscale/image/exact`: Bria Upscale Exact
  price: Costs $0.08 for output images up to 24 MP, $0.16 for outputs above 24
    MP and up to 48 MP, and $0.24 for outputs above 48 MP and up to 72 MP.
  in: image_url*
- `bytedance/seedream/v5.5/edit`: Seedream 5.5 Edit
  price: Billing is calculated per output image, including an input-image fee
    for each output generated. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 6
- `bytedance/seedream/v5.5/layerize`: Seedream 5.5 Layerize
  price: Billing is calculated per returned output image, including the base
    image and every separated layer, plus $0.012 for the input image once per
    request. (more on page)
  in: image_url* | image_size auto/auto_1K/auto_1.5K/auto_2K
- `bytedance/seedream/v5/flash/edit`: Seedream
  price: not stated on the model page
  in: image_urls*, prompt* | num_images min 1; max 6
- `bytedance/seedream/v5/flash/layerize`: Seedream
  price: not stated on the model page
  in: image_url* | image_size auto/auto_1K/auto_1.5K/auto_2K
- `bytedance/seedream/v5/lite/edit`: Seedream
  price: not stated on the model page
  in: prompt*, image_urls* | num_images min 1; max 6
- `bytedance/seedream/v5/pro/edit`: Seedream 5.0 Pro Image Editing
  price: You will be charged for both input and output images. The first input
    image is not charged, and every additional input image will cost $0.0045.
    (more on page)
  in: image_urls*, prompt* | num_images min 1; max 6
- `bytedance/seedream/v5/pro/layerize`: Seedream 5.0 Pro Layerize
  price: Costs $0.03375 per generated layer for total pixel area under
    1536x1536. For total pixel area over 1536x1536, each request will cost
    $0.0675 per generated layer .
  in: image_url* | image_size auto/auto_1K/auto_1.5K/auto_2K
- `bytedance/seedream/v5/pro/us/edit`: Seedream 5.0 Pro US Image Editing
  price: You will be charged for both input and output images. The first input
    image is not charged, and every additional input image will cost $0.0045.
    (more on page)
  in: image_urls*, prompt* | num_images min 1; max 6
- `clarityai/crystal-upscaler`: Crystal Upscaler
  price: not stated on the model page
  in: image_url*
- `fal-ai/aura-sr`: AuraSR
  price: not stated on the model page
  in: image_url*
- `fal-ai/ben/v2/image`: ben-v2-image
  price: not stated on the model page
  in: image_url*
- `fal-ai/birefnet`: Birefnet Background Removal
  price: not stated on the model page
  in: image_url*
- `fal-ai/birefnet/v2`: Birefnet Background Removal V2
  price: not stated on the model page
  in: image_url*
- `fal-ai/boogu-image/edit`: Boogu Image
  price: Costs $0.04 per megapixel of each generated image (a 1024×1024 image is
    1 megapixel). For example, a 1MP image costs $0.04 and a 2048×2048 (4MP)
    image costs $0.16. (more on page)
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/bria/background/remove`: Bria RMBG 2.0
  price: Costs $0.018 per image without a prompt and $0.03 per image with a
    prompt.
  in: image_url*
- `fal-ai/bria/background/replace`: Bria Background Replace
  price: not stated on the model page
  in: image_url* | num_images min 1; max 4
- `fal-ai/bria/eraser`: Bria Eraser
  price: not stated on the model page
  in: mask_url*, image_url*
- `fal-ai/bria/expand`: Bria Expand Image
  price: not stated on the model page
  in: image_url*, canvas_size* | aspect_ratio
    1:1/2:3/3:2/3:4/4:3/4:5/5:4/9:16/16:9
- `fal-ai/bria/genfill`: Bria GenFill
  price: not stated on the model page
  in: prompt*, mask_url*, image_url* | num_images min 1; max 4
- `fal-ai/bria/product-shot`: Bria Product Shot
  price: not stated on the model page
  in: image_url*
- `fal-ai/bria/reimagine`: Bria
  price: not stated on the model page
  in: prompt*
- `fal-ai/bytedance/seedream/v4.5/edit`: Bytedance Seedream V4.5 Edit
  price: not stated on the model page
  in: prompt*, image_urls* | num_images min 1; max 6
- `fal-ai/bytedance/seedream/v4/edit`: Bytedance Seedream V4 Edit
  price: not stated on the model page
  in: prompt*, image_urls* | num_images min 1; max 6
- `fal-ai/clarity-upscaler`: Clarity Upscaler
  price: not stated on the model page
  in: image_url*
- `fal-ai/codeformer`: CodeFormer
  price: not stated on the model page
  in: image_url*
- `fal-ai/creative-upscaler`: Creative Upscaler
  price: not stated on the model page
  in: image_url*
- `fal-ai/ddcolor`: DDColor
  price: not stated on the model page
  in: image_url*
- `fal-ai/dwpose`: DWPose Pose Prediction
  price: Costs $0.0006 per compute second.
  in: image_url*
- `fal-ai/esrgan`: Upscale Images
  price: Costs $0.00111 per compute second
  in: image_url*
- `fal-ai/evf-sam`: EVF-SAM2 Segmentation
  price: not stated on the model page
  in: prompt*, image_url*
- `fal-ai/fashn/tryon/v1.5`: FASHN Virtual Try-On V1.5
  price: not stated on the model page
  in: model_image*, garment_image*
- `fal-ai/fashn/tryon/v1.6`: FASHN Virtual Try-On V1.6
  price: not stated on the model page
  in: model_image*, garment_image*
- `fal-ai/fast-lightning-sdxl/image-to-image`: Stable Diffusion XL Lightning
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 8
- `fal-ai/fast-lightning-sdxl/inpainting`: Stable Diffusion XL Lightning
  price: not stated on the model page
  in: prompt*, image_url*, mask_url* | num_images min 1; max 8
- `fal-ai/fast-sdxl/image-to-image`: Stable Diffusion XL
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 8
- `fal-ai/fast-sdxl/inpainting`: Stable Diffusion XL
  price: not stated on the model page
  in: prompt*, image_url*, mask_url* | num_images min 1; max 8
- `fal-ai/feynobg`: Feynobg Background Remover
  price: not stated on the model page
  in: image_url*
- `fal-ai/ffmpeg-api/extract-frame`: Ffmpeg Api
  price: not stated on the model page
  in: video_url*
- `fal-ai/film`: FILM
  price: Costs $0.0013 per compute second.
  in: end_image_url*, start_image_url* | num_frames min 1; max 64 | fps min 1;
    max 60
- `fal-ai/finegrain-eraser`: Finegrain Eraser
  price: Each image costs $0.18 with Express, $0.27 with Standard, and $0.36
    with Premium.
  in: image_url*, prompt*
- `fal-ai/finegrain-eraser/bbox`: Finegrain Eraser Bbox
  price: Each image costs $0.09 with Express, $0.18 with Standard, and $0.27
    with Premium.
  in: image_url*, box_prompts*
- `fal-ai/finegrain-eraser/mask`: Finegrain Eraser Mask
  price: Each image costs $0.04 with Express, $0.13 with Standard, and $0.22
    with Premium.
  in: image_url*, mask_url*
- `fal-ai/florence-2-large/caption-to-phrase-grounding`: Florence-2 Large
  price: not stated on the model page
  in: image_url*, text_input*
- `fal-ai/florence-2-large/dense-region-caption`: Florence-2 Large
  price: not stated on the model page
  in: image_url*
- `fal-ai/florence-2-large/object-detection`: Florence-2 Large
  price: not stated on the model page
  in: image_url*
- `fal-ai/florence-2-large/ocr-with-region`: Florence-2 Large
  price: not stated on the model page
  in: image_url*
- `fal-ai/florence-2-large/open-vocabulary-detection`: Florence-2 Large
  price: not stated on the model page
  in: image_url*, text_input*
- `fal-ai/florence-2-large/referring-expression-segmentation`: Florence-2 Large
  price: not stated on the model page
  in: image_url*, text_input*
- `fal-ai/florence-2-large/region-proposal`: Florence-2 Large
  price: not stated on the model page
  in: image_url*
- `fal-ai/florence-2-large/region-to-segmentation`: Florence-2 Large
  price: not stated on the model page
  in: image_url*, region*
- `fal-ai/flux-1/dev/image-to-image`: FLUX.1 [dev]
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/flux-1/dev/redux`: FLUX.1 [dev] Redux
  price: not stated on the model page
  in: image_url* | num_images min 1; max 4
- `fal-ai/flux-1/krea/image-to-image`: FLUX.1 Krea [dev]
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/flux-1/krea/redux`: FLUX.1 Krea [dev] Redux
  price: not stated on the model page
  in: image_url* | num_images min 1; max 4
- `fal-ai/flux-1/schnell/redux`: FLUX.1 [schnell] Redux
  price: not stated on the model page
  in: image_url* | num_images min 1; max 4
- `fal-ai/flux-1/srpo/image-to-image`: FLUX.1 SRPO [dev]
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/flux-2-flex/edit`: Flux 2 Flex
  price: Costs $0.05 per megapixel on both input and output side, rounded up to
    the nearest megapixel. (more on page)
  in: prompt*, image_urls*
- `fal-ai/flux-2-lora-gallery/add-background`: Flux 2 Lora Gallery
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/flux-2-lora-gallery/apartment-staging`: Flux 2 Lora Gallery
  price: not stated on the model page
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2-lora-gallery/face-to-full-portrait`: Flux 2 Lora Gallery
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/flux-2-lora-gallery/multiple-angles`: Flux 2 Lora Gallery
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/flux-2-lora-gallery/virtual-tryon`: Flux 2 Lora Gallery
  price: not stated on the model page
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2-max/edit`: Flux 2 Max
  price: The first processed megapixel will cost $0.07. Each additional
    megapixel will cost $0.03. Input images counted as processed megapixel.
  in: image_urls*, prompt*
- `fal-ai/flux-2-pro/edit`: FLUX 2 Pro Edit
  price: Costs $0.03 for the first megapixel of output, plus $0.015 per extra
    megapixel of input and output, rounded up to the nearest megapixel. (more on
    page)
  in: image_urls*, prompt*
- `fal-ai/flux-2-pro/outpaint`: FLUX 2 Pro Outpaint
  price: Costs $0.03 for the first megapixel of output, plus $0.015 per extra
    megapixel of input and output, rounded up to the nearest megapixel. (more on
    page)
  in: image_url*
- `fal-ai/flux-2/edit`: FLUX 2 Edit
  price: Requests cost $0.012 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2/flash/edit`: FLUX 2 Flash Edit
  price: Requests cost $0.005 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/4b/base/edit`: FLUX.2 [klein] 4B Base
  price: Requests cost $0.009 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/4b/base/edit/lora`: FLUX.2 [klein] 4B Base LoRA
  price: Requests cost $0.016 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/4b/edit`: FLUX.2 [klein] 4B
  price: not stated on the model page
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/4b/edit/lora`: FLUX.2 [klein] 4B LoRA
  price: Requests cost $0.01 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/9b/base/edit`: FLUX.2 [klein] 9B Base
  price: Requests cost $0.011 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/9b/base/edit/lora`: FLUX.2 [klein] 9B Base LoRA
  price: Requests cost $0.02 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/9b/edit`: FLUX.2 [klein] 9B
  price: Requests cost $0.011 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/9b/edit/lora`: FLUX.2 [klein] 9B LoRA
  price: Requests cost $0.015 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-2/klein/realtime`: Flux 2 [klein] Realtime
  price: not stated on the model page
  in: image_url* | image_size square/square_hd
- `fal-ai/flux-2/lora/edit`: FLUX 2 Lora Edit
  price: Requests cost $0.021 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: prompt*, image_urls* | num_images min 1; max 4
- `fal-ai/flux-2/turbo/edit`: FLUX 2 Turbo Edit
  price: Requests cost $0.008 per megapixel of input and output. Input images
    will be resized to 1MP. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/flux-general/differential-diffusion`
  price: not stated on the model page
  in: change_map_image_url*, image_url*, prompt* | num_images min 1; max 10
- `fal-ai/flux-general/image-to-image`: FLUX.1 [dev] with Controlnets and Loras
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 10
- `fal-ai/flux-general/inpainting`: FLUX.1 [dev] with Controlnets and Loras
  price: not stated on the model page
  in: image_url*, mask_url*, prompt* | num_images min 1; max 10
- `fal-ai/flux-general/rf-inversion`: FLUX.1 [dev] with Controlnets and Loras
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 10
- `fal-ai/flux-kontext-lora`: Flux Kontext Lora
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 4
- `fal-ai/flux-kontext-lora/inpaint`: Flux Kontext Lora
  price: not stated on the model page
  in: image_url*, prompt*, reference_image_url*, mask_url* | num_images min 1;
    max 4
- `fal-ai/flux-kontext/dev`: FLUX.1 Kontext [dev]
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 4
- `fal-ai/flux-krea-lora/image-to-image`: FLUX.1 Krea [dev] with LoRAs
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/flux-krea-lora/inpainting`: FLUX.1 Krea [dev] Inpainting with LoRAs
  price: not stated on the model page
  in: prompt*, image_url*, mask_url* | num_images min 1; max 4
- `fal-ai/flux-lora-depth`: FLUX.1 [dev] Depth with LoRAs
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/flux-lora-fill`: FLUX.1 [dev] Fill with LoRAs
  price: not stated on the model page
  in: image_url*, mask_url* | num_images min 1; max 4
- `fal-ai/flux-lora/image-to-image`: FLUX.1 [dev] with LoRAs
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 4
- `fal-ai/flux-pro/kontext`: FLUX.1 Kontext [pro]
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 4 | aspect_ratio
    21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/flux-pro/kontext/max`: FLUX.1 Kontext [max]
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 4 | aspect_ratio
    21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/flux-pro/kontext/max/multi`: FLUX.1 Kontext [max]
  price: not stated on the model page
  in: prompt*, image_urls* | num_images min 1; max 4 | aspect_ratio
    21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/flux-pro/kontext/multi`: FLUX.1 Kontext [pro]
  price: not stated on the model page
  in: prompt*, image_urls* | num_images min 1; max 4 | aspect_ratio
    21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/flux-pro/v1.1-ultra/redux`: FLUX1.1 [pro] ultra Redux
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21 |
    num_images min 1; max 4
- `fal-ai/flux-pro/v1.1/redux`: FLUX1.1 [pro] Redux
  price: not stated on the model page
  in: image_url* | num_images min 1; max 4
- `fal-ai/flux-pro/v1/erase`: Flux Pro Erase
  price: Costs $0.03 for the first megapixel generated, then $0.004 for each
    subsequent megapixel. Each reference megapixel also costs $0.004 set at 3 MP
    minimum.
  in: image_url*, mask_url*
- `fal-ai/flux-pro/v1/fill`: FLUX.1 [pro] Fill
  price: not stated on the model page
  in: image_url*, mask_url*, prompt* | num_images min 1; max 4
- `fal-ai/flux-pro/v1/fill-finetuned`: FLUX.1 [pro] Fill Fine-tuned
  price: not stated on the model page
  in: image_url*, mask_url*, finetune_id*, prompt*, finetune_strength* |
    num_images min 1; max 4
- `fal-ai/flux-pro/v1/vto`: FLUX Virtual Try-On
  price: Billing is calculated at $0.0375 for the first input megapixel, plus
    $0.005 per additional input megapixel and $0.005 per output megapixel. (more
    on page)
  in: human_image_url*, garment_image_url*, prompt*
- `fal-ai/flux-pulid`: PuLID Flux
  price: not stated on the model page
  in: prompt*, reference_image_url*
- `fal-ai/flux/dev/image-to-image`: FLUX.1 [dev]
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/flux/dev/redux`: FLUX.1 [dev] Redux
  price: not stated on the model page
  in: image_url* | num_images min 1; max 4
- `fal-ai/flux/krea/image-to-image`: FLUX.1 Krea [dev]
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/flux/krea/redux`: FLUX.1 Krea [dev] Redux
  price: not stated on the model page
  in: image_url* | num_images min 1; max 4
- `fal-ai/flux/schnell/redux`: FLUX.1 [schnell] Redux
  price: not stated on the model page
  in: image_url* | num_images min 1; max 4
- `fal-ai/flux/srpo/image-to-image`: FLUX.1 SRPO [dev]
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/gemini-25-flash-image/edit`: Gemini 2.5 Flash Image
  price: Each image costs $0.0398. For $1.00, you can generate 25 images.
  in: prompt*, image_urls* | num_images min 1; max 4 | prompt maxlen 50000 |
    aspect_ratio auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16
- `fal-ai/gemini-3-pro-image-preview/edit`: Gemini 3 Pro Image Preview
  price: Costs $0.15 per image. For $1.00, you can generate 6 standard images.
    4K outputs will be charged at double the standard rate. Note: Pricing may
    change in the future.
  in: prompt* | prompt maxlen 50000 | resolution 1K/2K/4K | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | num_images
- `fal-ai/gemini-3.1-flash-image-preview/edit`: Gemini 3.1 Flash Image Preview
  price: Costs $0.08 per image. For $1.00, you can run this model 12 times. 2K
    and 4K outputs will be charged at 1.5 times and 2 times the standard rate,
    respectively. (more on page)
  in: prompt* | resolution 0.5K/1K/2K/4K | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | prompt maxlen
- `fal-ai/hidream-i1-full/image-to-image`: Hidream I1 Full
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 4
- `fal-ai/hidream-o1-image/dev/edit`: Hidream O1 Image
  price: not stated on the model page
  in: prompt*, reference_image_urls* | num_images min 1; max 4
- `fal-ai/hidream-o1-image/edit`: Hidream O1 Image
  price: not stated on the model page
  in: reference_image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/hunyuan-image/v3/instruct/edit`: Hunyuan Image
  price: not stated on the model page
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/iclight-v2`: IC-Light-v2 for Image Relighting
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/ideogram/character`: Ideogram V3 Character
  price: Each image costs $0.10 with TURBO, $0.15 with BALANCED, and $0.20 with
    QUALITY.
  in: prompt*, reference_image_urls* | num_images min 1; max 8
- `fal-ai/ideogram/character/edit`: Ideogram V3 Character Edit
  price: Each image costs $0.10 with TURBO, $0.15 with BALANCED, and $0.20 with
    QUALITY.
  in: reference_image_urls*, image_url*, prompt*, mask_url* | num_images min 1;
    max 8
- `fal-ai/ideogram/character/remix`: Ideogram V3 Character Remix
  price: Each image costs $0.10 with TURBO, $0.15 with BALANCED, and $0.20 with
    QUALITY.
  in: prompt*, reference_image_urls*, image_url* | num_images min 1; max 8
- `fal-ai/ideogram/object-removal`: Ideogram Object Removal
  price: Costs $0.03 per generation.
  in: image_url*, mask_url*
- `fal-ai/ideogram/remove-background`: Ideogram Remove Background
  price: Each image costs $0.01.
  in: image_url*
- `fal-ai/ideogram/upscale`: Ideogram Upscale
  price: not stated on the model page
  in: image_url*
- `fal-ai/ideogram/v2/edit`: Ideogram V2 Edit
  price: not stated on the model page
  in: image_url*, prompt*, mask_url*
- `fal-ai/ideogram/v2/remix`: Ideogram V2 Remix
  price: not stated on the model page
  in: image_url*, prompt* | aspect_ratio
    10:16/16:10/9:16/16:9/4:3/3:4/1:1/1:3/3:1/3:2/2:3
- `fal-ai/ideogram/v2/turbo/edit`: Ideogram V2 Turbo Edit
  price: not stated on the model page
  in: image_url*, prompt*, mask_url*
- `fal-ai/ideogram/v2/turbo/remix`: Ideogram V2 Turbo Remix
  price: not stated on the model page
  in: image_url*, prompt* | aspect_ratio
    10:16/16:10/9:16/16:9/4:3/3:4/1:1/1:3/3:1/3:2/2:3
- `fal-ai/ideogram/v2a/remix`: Ideogram V2A Remix
  price: not stated on the model page
  in: image_url*, prompt* | aspect_ratio
    10:16/16:10/9:16/16:9/4:3/3:4/1:1/1:3/3:1/3:2/2:3
- `fal-ai/ideogram/v2a/turbo/remix`: Ideogram V2A Turbo Remix
  price: not stated on the model page
  in: image_url*, prompt* | aspect_ratio
    10:16/16:10/9:16/16:9/4:3/3:4/1:1/1:3/3:1/3:2/2:3
- `fal-ai/ideogram/v3/edit`: Ideogram V3 Edit
  price: Each image costs $0.03 with TURBO, $0.06 with BALANCED, and $0.09 with
    QUALITY.
  in: image_url*, prompt*, mask_url* | num_images min 1; max 8
- `fal-ai/ideogram/v3/layerize-text`: Ideogram
  price: not stated on the model page
  in: image_url*
- `fal-ai/ideogram/v3/reframe`: Ideogram
  price: Each image costs $0.03 with TURBO, $0.06 with BALANCED, and $0.09 with
    QUALITY.
  in: image_url*, image_size* | num_images min 1; max 8
- `fal-ai/ideogram/v3/remix`: Ideogram
  price: Each image costs $0.03 with TURBO, $0.06 with BALANCED, and $0.09 with
    QUALITY.
  in: prompt*, image_url* | num_images min 1; max 8
- `fal-ai/ideogram/v3/replace-background`: Ideogram Replace Background
  price: Each image costs $0.03 with TURBO, $0.06 with BALANCED, and $0.09 with
    QUALITY.
  in: image_url*, prompt* | num_images min 1; max 8
- `fal-ai/image-apps-v2/age-modify`: Age Modify
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/city-teleport`: City Teleport
  price: not stated on the model page
  in: person_image_url*, city_name*
- `fal-ai/image-apps-v2/expression-change`: Expression Change
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/hair-change`: Hair Change
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/headshot-photo`: Headshot Generator
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/makeup-application`: Makeup Changer
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/object-removal`: Object Removal
  price: not stated on the model page
  in: object_to_remove*, image_url*
- `fal-ai/image-apps-v2/outpaint`: Image Outpaint
  price: not stated on the model page
  in: image_url* | num_images min 1; max 4 | prompt maxlen 500
- `fal-ai/image-apps-v2/perspective`: Perspective Change
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/photo-restoration`: Photo Restoration
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/photography-effects`: Photography Effects
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/portrait-enhance`: Portrait Enhance
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/product-holding`: Product Holding
  price: not stated on the model page
  in: product_image_url*, person_image_url*
- `fal-ai/image-apps-v2/product-photography`: Product Photography
  price: not stated on the model page
  in: product_image_url*
- `fal-ai/image-apps-v2/relighting`: Relighting
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/style-transfer`: Style Transfer
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/texture-transform`: Texture Transform
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-apps-v2/virtual-try-on`: Virtual Try-on
  price: not stated on the model page
  in: person_image_url*, clothing_image_url*
- `fal-ai/image-editing/age-progression`: Image Editing Age Progression
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/baby-version`: Image Editing
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/background-change`: Image Editing Background Change
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/broccoli-haircut`: Image Editing Broccoli Haircut
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-editing/cartoonify`: Image Editing Cartoonify
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/color-correction`: Image Editing Color Correction
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/expression-change`: Image Editing Expression Change
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/face-enhancement`: Image Editing Face Enhancement
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/hair-change`: Image Editing Hair Change
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/object-removal`: Image Editing Object Removal
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/photo-restoration`: Image Editing Photo Restoration
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/plushie-style`: Image Editing Plushie Style
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-editing/professional-photo`: Image Editing Professional Photo
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/realism`: Image Editing Realism
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-editing/reframe`: Image Editing Reframe
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/retouch`: Image Editing Retouch
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-editing/scene-composition`: Image Editing Scene Composition
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/style-transfer`: Image Editing Style Transfer
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/text-removal`: Image Editing Text Removal
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/time-of-day`: Image Editing Time Of Day
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/weather-effect`: Image Editing Weather Effect
  price: not stated on the model page
  in: image_url* | aspect_ratio 21:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:21
- `fal-ai/image-editing/wojak-style`: Image Editing Wojak Style
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-editing/youtube-thumbnails`: Image Editing Youtube Thumbnails
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-preprocessors/depth-anything/v2`: Image Preprocessors
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-preprocessors/hed`: Image Preprocessors
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-preprocessors/lineart`: Image Preprocessors
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-preprocessors/midas`: Image Preprocessors
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-preprocessors/mlsd`: Image Preprocessors
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-preprocessors/pidi`: Image Preprocessors
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-preprocessors/sam`: Image Preprocessors
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-preprocessors/scribble`: Image Preprocessors
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-preprocessors/teed`: Image Preprocessors
  price: not stated on the model page
  in: image_url*
- `fal-ai/image-preprocessors/zoe`: Image Preprocessors
  price: not stated on the model page
  in: image_url*
- `fal-ai/image2svg`: Image2svg
  price: not stated on the model page
  in: image_url*
- `fal-ai/imageutils/depth`: Midas Depth Estimation
  price: not stated on the model page
  in: image_url*
- `fal-ai/imageutils/marigold-depth`: Marigold Depth Estimation
  price: not stated on the model page
  in: image_url*
- `fal-ai/imageutils/rembg`: Remove Background
  price: not stated on the model page
  in: image_url*
- `fal-ai/kling-image/o1`: Kling O1 Image
  price: not stated on the model page
  in: prompt*, image_urls* | prompt maxlen 2500 | num_images min 1; max 9 |
    resolution 1K/2K | aspect_ratio auto/16:9/9:16/1:1/4:3/3:4/3:2/2:3/21:9 | im
- `fal-ai/kling-image/o3/image-to-image`: Kling Image
  price: Costs $0.028 per image for 1K/2K, price will be double for 4K
  in: prompt*, image_urls* | prompt maxlen 2500 | resolution 1K/2K/4K |
    num_images min 1; max 9 | aspect_ratio
- `fal-ai/kling-image/v3/image-to-image`: Kling Image
  price: not stated on the model page
  in: image_url*, prompt* | prompt maxlen 2500 | num_images min 1; max 9 |
    resolution 1K/2K | aspect_ratio 16:9/9:16/1:1/4:3/3:4/3:2/2:3/21:9
- `fal-ai/live-portrait/image`: Live Portrait
  price: not stated on the model page
  in: image_url*
- `fal-ai/lora/image-to-image`: Stable Diffusion with LoRAs
  price: not stated on the model page
  in: model_name*, prompt* | num_images min 1; max 8
- `fal-ai/lora/inpaint`: Stable Diffusion with LoRAs
  price: not stated on the model page
  in: model_name*, prompt* | num_images min 1; max 8
- `fal-ai/marigold-v2`: Marigold V2 Depth
  price: Costs $0.03 per image. The output size does not change the price.
  in: image_url*
- `fal-ai/minimax/image-01/subject-reference`: Minimax Image Subject Reference
  price: not stated on the model page
  in: prompt*, image_url* | prompt maxlen 1500 | num_images min 1; max 9 |
    aspect_ratio 1:1/16:9/4:3/3:2/2:3/3:4/9:16/21:9
- `fal-ai/moondream-next/detection`: MoonDreamNext Detection
  price: not stated on the model page
  in: task_type*, image_url*, detection_prompt*
- `fal-ai/moondream3-preview/segment`: Moondream3 Preview [Segment]
  price: Costs $0.40 per million input tokens, and $3.50 per million output
    tokens.
  in: object*, image_url*
- `fal-ai/nafnet/deblur`: NAFNet-deblur
  price: not stated on the model page
  in: image_url*
- `fal-ai/nafnet/denoise`: NAFNet-denoise
  price: not stated on the model page
  in: image_url*
- `fal-ai/nano-banana-2/edit`: Nano Banana 2
  price: Costs $0.08 per image. For $1.00, you can run this model 12 times. 2K
    and 4K outputs will be charged at 1.5 times and 2 times the standard rate,
    respectively. (more on page)
  in: prompt* | prompt maxlen 50000 | resolution 0.5K/1K/2K/4K | num_images min
    1; max 4 | aspect_ratio auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/
- `fal-ai/nano-banana-pro/edit`: Nano Banana Pro
  price: Costs $0.15 per image. For $1.00, you can generate 6 standard images.
    4K outputs will be charged at double the standard rate. (more on page)
  in: prompt* | prompt maxlen 50000 | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | num_images
- `fal-ai/nano-banana/edit`: Nano Banana
  price: Each image costs $0.0398. For $1.00, you can generate 25 images.
  in: image_urls*, prompt* | prompt maxlen 50000 | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16 | num_images min 1; max 4
- `fal-ai/object-removal`: Object Removal
  price: Costs $0.006 with Low Quality, $0.012 with Medium Quality, $0.018 with
    High Quality, and $0.024 with Best Quality
  in: image_url*, prompt*
- `fal-ai/object-removal/bbox`: Object Removal
  price: Costs $0.006 with Low Quality, $0.012 with Medium Quality, $0.018 with
    High Quality, and $0.024 with Best Quality
  in: image_url*
- `fal-ai/object-removal/mask`: Object Removal
  price: Costs $0.006 with Low Quality, $0.012 with Medium Quality, $0.018 with
    High Quality, and $0.024 with Best Quality
  in: mask_url*, image_url*
- `fal-ai/patina`: PATINA
  price: Costs $0.01 plus $0.01 per megapixel, per output map. For example, a
    1024x1024 input image generating all 5 map types will cost $0.06
  in: image_url*
- `fal-ai/patina/material/extract`: PATINA
  price: Costs $0.10 plus $0.02 per megapixel plus $0.01 per megapixel per map
    type. (more on page)
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/phota/edit`: Phota
  price: Costs $0.09 per 1K image and $0.18 per 4K image. Each 1K image costs 1
    unit, and each 4K image charges 2 units, with each unit costing $0.09.
  in: prompt*, image_urls* | prompt maxlen 8000 | resolution 1K/4K |
    aspect_ratio auto/1:1/16:9/4:3/3:4/9:16 | num_images min 1; max 4
- `fal-ai/phota/enhance`: Phota Enhance
  price: not stated on the model page
  in: image_url* | num_images min 1; max 4
- `fal-ai/post-processing`: Post Processing
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/blur`: Post Processing Blur
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/chromatic-aberration`
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/color-correction`: Post Processing Color Correction
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/color-tint`: Post Processing Color Tint
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/desaturate`: Post Processing Desaturate
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/dissolve`: Post Processing Dissolve
  price: not stated on the model page
  in: dissolve_image_url*, image_url*
- `fal-ai/post-processing/dodge-burn`: Post Processing Dodge Burn
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/grain`: Post Processing Grain
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/parabolize`: Post Processing Parabolize
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/sharpen`: Post Processing Sharpen
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/solarize`: Post Processing Solarize
  price: not stated on the model page
  in: image_url*
- `fal-ai/post-processing/vignette`: Post Processing Vignette
  price: not stated on the model page
  in: image_url*
- `fal-ai/qwen-image-edit-2509`: Qwen Image Edit 2509
  price: not stated on the model page
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora`: Qwen Image Edit 2509 Lora
  price: not stated on the model page
  in: prompt*, image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora-gallery/add-background`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora-gallery/face-to-full-portrait`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora-gallery/group-photo`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora-gallery/integrate-product`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora-gallery/lighting-restoration`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora-gallery/multiple-angles`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora-gallery/next-scene`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora-gallery/remove-element`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora-gallery/remove-lighting`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2509-lora-gallery/shirt-design`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2511`: Qwen Image Edit 2511
  price: not stated on the model page
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2511-multiple-angles`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-2511/lora`: Qwen Image Edit 2511
  price: not stated on the model page
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus`: Qwen Image Edit Plus
  price: not stated on the model page
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora`: Qwen Image Edit Plus Lora
  price: not stated on the model page
  in: prompt*, image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora-gallery/add-background`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora-gallery/face-to-full-portrait`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora-gallery/group-photo`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora-gallery/integrate-product`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora-gallery/lighting-restoration`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora-gallery/multiple-angles`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora-gallery/next-scene`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora-gallery/remove-element`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora-gallery/remove-lighting`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit-plus-lora-gallery/shirt-design`
  price: not stated on the model page
  in: image_urls* | num_images min 1; max 4
- `fal-ai/qwen-image-edit/image-to-image`: Qwen Image Edit
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 4
- `fal-ai/qwen-image-edit/inpaint`: Qwen Image Edit
  price: not stated on the model page
  in: prompt*, image_url*, mask_url* | num_images min 1; max 4
- `fal-ai/qwen-image-layered`: Qwen Image Layered
  price: Costs $0.05 per image.
  in: image_url*
- `fal-ai/qwen-image-layered/lora`: Qwen Image Layered
  price: not stated on the model page
  in: image_url*
- `fal-ai/qwen-image/image-to-image`: Qwen Image
  price: Costs $0.02 per megapixel.
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/recraft/upscale/creative`: Recraft Creative Upscale
  price: not stated on the model page
  in: image_url*
- `fal-ai/recraft/upscale/crisp`: Recraft Crisp Upscale
  price: not stated on the model page
  in: image_url*
- `fal-ai/recraft/v3/image-to-image`: Recraft V3
  price: Costs $0.04 per image (or $0.08 if you are using a vector style). For
    $1 you can run this model approximately 25 times.
  in: prompt*, image_url* | prompt maxlen 1000
- `fal-ai/recraft/vectorize`: Recraft
  price: not stated on the model page
  in: image_url*
- `fal-ai/rife`: RIFE
  price: Costs $0.0013 per compute second.
  in: end_image_url*, start_image_url* | num_frames min 1; max 64 | fps min 1;
    max 60
- `fal-ai/sam-3-1/image`: Sam 3 1
  price: Costs $0.01 per request.
  in: image_url*
- `fal-ai/sam-3-1/image-rle`: Sam 3 1
  price: Costs $0.01 per request.
  in: image_url*
- `fal-ai/sam-3/image`: Segment Anything Model 3
  price: Costs $0.005 per request.
  in: image_url*
- `fal-ai/sam-3/image-rle`: Sam 3
  price: not stated on the model page
  in: image_url*
- `fal-ai/sam2/auto-segment`: Segment Anything Model 2
  price: not stated on the model page
  in: image_url*
- `fal-ai/sam2/image`: Segment Anything Model 2
  price: not stated on the model page
  in: image_url*
- `fal-ai/seedvr/upscale/image`: SeedVR2
  price: not stated on the model page
  in: image_url*
- `fal-ai/seedvr/upscale/image/seamless`: SeedVR2
  price: not stated on the model page
  in: image_url*
- `fal-ai/smart-resize`: Smart Resize
  price: Costs $0.15 per output image (charged double for 4K outputs), plus a
    $0.05 minimum vision analysis fee per request. (more on page)
  in: image_url*, target_sizes* | prompt maxlen 5000 | resolution 1K/2K/4K
- `fal-ai/vidu/q2/reference-to-image`: Vidu
  price: Costs $0.10 per image.
  in: reference_image_urls*, prompt* | aspect_ratio 16:9/9:16/1:1 | prompt
    maxlen 1500
- `fal-ai/vidu/reference-to-image`: Vidu
  price: Costs $0.1 per image.
  in: reference_image_urls*, prompt* | aspect_ratio 16:9/9:16/1:1 | prompt
    maxlen 1500
- `fal-ai/wan-25-preview/image-to-image`: Wan 2.5 Image to Image
  price: Costs $0.05 per image.
  in: image_urls*, prompt* | num_images min 1; max 4
- `fal-ai/wan/v2.7/edit`: Wan
  price: not stated on the model page
  in: image_urls*, prompt* | prompt maxlen 2000 | num_images min 1; max 4
- `fal-ai/wan/v2.7/pro/edit`: Wan
  price: not stated on the model page
  in: image_urls*, prompt* | prompt maxlen 2000 | num_images min 1; max 4
- `fal-ai/workflow-utilities/extract-nth-frame`
  price: not stated on the model page
  in: video_url* | quality min 1; max 100
- `fal-ai/z-image/turbo/controlnet`: Z Image Turbo Controlnet
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/z-image/turbo/controlnet/lora`: Z Image Turbo Controlnet Lora
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/z-image/turbo/image-to-image`: Z Image Turbo Image To Image
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/z-image/turbo/image-to-image/lora`: Z Image Turbo Image To Image Lora
  price: not stated on the model page
  in: prompt*, image_url* | num_images min 1; max 4
- `fal-ai/z-image/turbo/inpaint`: Z Image Turbo Inpaint
  price: not stated on the model page
  in: prompt*, mask_image_url*, image_url* | num_images min 1; max 4
- `fal-ai/z-image/turbo/inpaint/lora`: Z Image Turbo Inpaint Lora
  price: not stated on the model page
  in: prompt*, mask_image_url*, image_url* | num_images min 1; max 4
- `google/nano-banana-2.1/edit`: Nano Banana 2.1 Edit
  price: Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image
    tokens (per 1M): $1.764 input, $35.294 output. (more on page)
  in: prompt* | prompt maxlen 50000 | resolution 1K/2K/4K | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | num_images
- `google/nano-banana-3/dense-perception`: Nano Banana 3 Dense Perception
  price: Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image
    tokens (per 1M): $1.764 input, $35.294 output. (more on page)
  in: image_url*, task* | prompt maxlen 50000 | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | resolution
- `google/nano-banana-3/edit`: Nano Banana 3 Edit
  price: Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image
    tokens (per 1M): $1.764 input, $35.294 output. (more on page)
  in: prompt* | prompt maxlen 50000 | num_images min 1; max 4 | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | resolution 1
- `google/nano-banana-3/layer-decomposition`: Nano Banana 3 Layer Decomposition
  price: Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image
    tokens (per 1M): $1.764 input, $35.294 output. (more on page)
  in: image_url* | prompt maxlen 50000 | resolution 1K/2K/4K/8K | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/
- `google/nano-banana-3/segment`: Nano Banana 3 Segment
  price:  Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image
    tokens (per 1M): $1.764 input, $35.294 output. (more on page)
  in: image_url* | prompt maxlen 50000 | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | resolution
- `google/nano-banana-3/svg-layering`: Nano Banana 3 SVG Layering
  price: Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image
    tokens (per 1M): $1.764 input, $35.294 output. (more on page)
  in: prompt* | prompt maxlen 50000 | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | resolution
- `google/nano-banana-3/upsample`: Nano Banana 3 Upsample
  price: Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image
    tokens (per 1M): $1.764 input, $35.294 output. (more on page)
  in: image_urls* | resolution 2K/4K/8K
- `google/nano-banana-lite/edit`: Nano Banana Lite Edit
  price: Text tokens (per 1M): $0.3125 input, $1.875 output. Image tokens (per
    1M): $0.3125 input, $37.50 output. Output images are generated at a fixed 1K
    (1024x1024px)
  in: prompt* | prompt maxlen 50000 | aspect_ratio
    auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4/2:3/9:16/4:1/1:4/8:1/ | num_images
- `google/virtual-try-on`: Google Virtual Try On
  price: Costs $0.075 per generated image.
  in: product_image_url*, person_image_url* | num_images min 1; max 4
- `hitem3d/hi3d/image-to-relief`: Hi3D Image to Relief
  price: Costs $0.2 per generation.
  in: image_url*
- `ideogram/v4.5/edit`: Ideogram V4.5 Edit
  price: Costs $0.008 per image with Very Low, $0.03 with Low, $0.06 with
    Medium, and $0.22 with High quality. The image size does not change the
    price.
  in: prompt*, image_url* | prompt maxlen 10000 | quality
    very_low/low/medium/high | num_images min 1; max 8
- `ideogram/v4.6/edit`: Ideogram 4.6 Edit
  price: Billing is per output image. At 2K or below, very low costs $0.008, low
    $0.03, medium $0.06, and high $0.22. Above 2K, low costs $0.06, medium
    $0.20, and high $0.60; (more on page)
  in: image_url*, prompt* | num_images min 1; max 8 | prompt maxlen 10000 |
    quality very_low/low/medium/high
- `ideogram/v4/image-to-image`: Ideogram V4.0q Image to Image
  price: Costs $0.0075 per megapixel in TURBO mode, $0.015 per megapixel in
    BALANCED mode, or $0.025 per megapixel in QUALITY mode. (more on page)
  in: prompt*, image_url* | num_images min 1; max 4
- `ideogram/v4/image-to-image/lora`: Ideogram V4.0q Image to Image LoRA
  price: Costs $0.01125 per megapixel in TURBO mode, $0.0225 per megapixel in
    BALANCED mode, or $0.0375 per megapixel in QUALITY mode. (more on page)
  in: prompt*, image_url* | num_images min 1; max 4
- `ideogram/v4/tiling`: Ideogram V4.0q Tiling
  price: Costs $0.03 per megapixel in TURBO mode, $0.06 per megapixel in
    BALANCED mode, or $0.10 per megapixel in QUALITY mode.
  in: prompt* | num_images min 1; max 4
- `ideogram/v4/tiling/lora`: Ideogram V4.0q Tiling LoRA
  price: Costs $0.03375 per megapixel in TURBO mode, $0.0675 per megapixel in
    BALANCED mode, or $0.1125 per megapixel in QUALITY mode.
  in: prompt* | num_images min 1; max 4
- `ideogram/vector/image-to-vector`: Ideogram Vector
  price: Billing is $0.10 per generated SVG, in both default and simple modes.
    Converting one image into one SVG costs $0.10.
  in: image_url*
- `kandinsky/image-sr/v2`: Kandinsky Image SR 2.0
  price: Costs $0.001 per output megapixel (1024×1024 pixels), rounded up to the
    next whole megapixel.
  in: image_url*
- `kling/v4/image-to-image`: Kling Image V4 Image to Image
  price: Costs $0.063 per image at 2K, $0.094 at 4K and $0.157 at 8K, plus
    $0.003 per reference image or element. (more on page)
  in: prompt*, image_urls* | prompt maxlen 50000 | resolution 2K/4K/8K |
    num_images min 1; max 9 | aspect_ratio
- `krea/v3/edit`: Krea 3 Edit
  price: Costs $0.03 at 1K and $0.06 above 1K per output image. Each reference
    image adds $0.02 at 1K and $0.07 above 1K. High reasoning adds $0.02. (more
    on page)
  in: image_urls* | prompt maxlen 5000
- `krea/v3/edit/lora`: Krea 3 Edit LoRA
  price: Costs $0.06 at 1K and $0.12 above 1K per output image. Each reference
    image adds $0.04 at 1K and $0.14 above 1K. High or ultra reasoning adds
    $0.04.
  in: image_urls* | prompt maxlen 5000
- `krea/v3/realtime`: Krea 3 Realtime
  price: Current pricing is $0.013 per second of a realtime session; for
    example, 60 seconds cost $0.78. Final Krea 3 pricing has not been set and
    may change.
  inputs: not read
- `luma/agent/uni-1/v1/edit`: Luma Uni-1 Edit
  price: Each edit costs $0.042, plus $0.003 per reference or source image. For
    example, an edit using 1 source image costs $0.045.
  in: prompt*, image_url* | prompt maxlen 6000
- `luma/agent/uni-1/v1/max/edit`: Luma Uni-1 Edit Max
  price: Each edit costs $0.102, plus $0.003 per reference or source image. For
    example, an edit using 1 source image costs $0.105.
  in: prompt*, image_url* | prompt maxlen 6000
- `meta/muse-image/edit`: Meta Muse Image Edit
  price: not stated on the model page
  in: prompt*, image_urls* | num_images min 1; max 10
- `microsoft/mai-image-2.5-pro/edit`: MAI Image 2.5 Pro (Edit)
  price: Text input: $7.50 / 1M tokens. Image input: $162 / 1M tokens. Image
    output: $162 / 1M tokens. Estimated cost with one input image: ~$0.18–$0.27
    per output image.
  inputs: not read
- `microsoft/mai-image-2.5/edit`: Mai Image 2.5
  price: Billing uses the provider-reported cost when available. Otherwise,
    token-based pricing is $5 per million text input tokens, $8 per million
    image input tokens, and $47 (more on page)
  inputs: not read
- `microsoft/mai-image-2.7/edit`: MAI-Image-2.7 Edit
  price: Billing is calculated from token usage at $5 per million text input
    tokens, $8 per million image input tokens, and $34 per million image output
    tokens. (more on page)
  in: image_urls*, prompt* | resolution 1K/2K | prompt maxlen 20000
- `microsoft/mai-image-2.7/flash/edit`: MAI-Image-2.7 Flash Edit
  price: Billing is calculated from token usage at $1.75 per million text input
    tokens, $2.50 per million image input tokens, and $10 per million image
    output tokens. (more on page)
  in: image_urls*, prompt* | resolution 1K/2K | prompt maxlen 20000
- `minimax/h3-image/edit`: MiniMax H3 Image Edit
  price: Billed on MiniMax token usage: $2.30 per 1M input text tokens, $1.50
    per 1M input image tokens and $3.80 per 1M output image tokens.
  in: prompt*, image_urls* | prompt maxlen 32000 | num_images min 1; max 10
- `minimax/h3-image/highspeed/edit`: MiniMax H3 Image Highspeed Edit
  price: Billing is based on actual token usage: $23 per 10 million input text
    tokens, $30 per 10 million input image tokens, and $76 per 10 million output
    image tokens. (more on page)
  in: prompt*, image_urls* | prompt maxlen 32000 | num_images min 1; max 10
- `openai/gpt-image-2.5/flare/edit`: GPT Image 2.5 Flare Edit
  price: Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image
    tokens (per 1M): $8.00 input, $2.00 cached, $30.00 output. (more on page)
  in: prompt*, image_urls* | prompt maxlen 32000 | quality
    auto/low/medium/high/xhigh/max | num_images min 1; max 10
- `openai/gpt-image-2.5/sunburst/edit`: GPT Image 2.5 Sunburst Edit
  price: Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image
    tokens (per 1M): $8.00 input, $2.00 cached, $30.00 output. (more on page)
  in: image_urls*, prompt* | prompt maxlen 32000 | quality
    auto/low/medium/high/xhigh/max | num_images min 1; max 10
- `openai/gpt-image-2.6/flare/edit`: GPT Image 2.6 Flare Edit
  price: Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image
    tokens (per 1M): $8.00 input, $2.00 cached, $30.00 output. (more on page)
  in: image_urls*, prompt* | num_images min 1; max 10 | prompt maxlen 32000 |
    quality auto/low/medium/high/xhigh/max
- `openai/gpt-image-2.6/sunburst/edit`: GPT Image 2.6 Sunburst Edit
  price: Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image
    tokens (per 1M): $8.00 input, $2.00 cached, $30.00 output. (more on page)
  in: prompt*, image_urls* | quality auto/low/medium/high/xhigh/max | prompt
    maxlen 32000 | num_images min 1; max 10
- `openai/gpt-image-2/edit`: GPT Image 2 API
  price: Text tokens (per 1M): $5.00 input, $1.25 cached, $10.00 output. Image
    tokens (per 1M): $8.00 input, $2.00 cached, $30.00 output. (more on page)
  in: image_urls*, prompt* | quality auto/low/medium/high | prompt maxlen 32000
    | num_images min 1; max 10
- `pixelcut/background-removal`: Pixelcut Background Remover
  price: not stated on the model page
  in: image_url*
- `pixelcut/product-photo`: Pixelcut Product Photo
  price: not stated on the model page
  in: image_url*
- `recraft/remove-background`: Recraft Remove Background
  price: Costs $0.01 per image.
  in: image_url*
- `recraft/vectorize/pro`: Recraft Vectorize Pro
  price: not stated on the model page
  in: image_url*
- `rundiffusion-fal/juggernaut-flux/base/image-to-image`: Juggernaut Flux Base
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 4
- `rundiffusion-fal/juggernaut-flux/pro/image-to-image`: Juggernaut Flux Pro
  price: not stated on the model page
  in: image_url*, prompt* | num_images min 1; max 4
- `smoretalk-ai/rembg-enhance`: Rembg Enhance (Remove Background Enhance)
  price: not stated on the model page
  in: image_url*
- `speridlabs/iris-z`: Iris-Z Depth Estimation
  price: Billing is calculated per ensemble member. Each member costs $0.01, so
    a default single-member request costs $0.01 and a 10-member ensemble costs
    $0.10. (more on page)
  in: image_url* | resolution auto/512/1024
- `speridlabs/iris-z/depth-to-image`: Iris-Z Depth to Image
  price: Billing is calculated per megapixel of the generated image, rounded up
    to the next whole megapixel. (more on page)
  in: depth_image_url* | prompt maxlen 4096 | resolution 512/1024
- `speridlabs/iris-z/small`: Iris-Z Small Depth Estimation
  price: Billing is calculated per ensemble member. Each member costs $0.01, so
    a default single-member request costs $0.01 and a 10-member ensemble costs
    $0.10. (more on page)
  in: image_url* | resolution auto/512/1024
- `speridlabs/iris-z/small/depth-to-image`: Iris-Z Small Depth to Image
  price: Billing is calculated per megapixel of the generated image, rounded up
    to the next whole megapixel. (more on page)
  in: depth_image_url* | prompt maxlen 4096 | resolution 512/1024
- `wan/v2.6/image-to-image`: Wan v2.6 Image to Image
  price: not stated on the model page
  in: prompt*, image_urls* | num_images min 1; max 4
- `xai/grok-imagine-image/edit`: Grok Imagine Image
  price: Costs $0.022 per image ($0.02 for image output + $0.002 for image
    input).
  in: prompt* | num_images min 1; max 4 | prompt maxlen 8000 | resolution 1k/2k
    | aspect_ratio auto/2:1/20:9/19.5:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:19.5
- `xai/grok-imagine-image/quality/edit`: Grok Imagine Image Editing Quality
  price: Costs $0.05 per output image for 1K and $0.07 per output image for 2K
    in addition to $0.01 per input image.
  in: prompt* | num_images min 1; max 4 | prompt maxlen 8000 | resolution 1k/2k
    | aspect_ratio auto/2:1/20:9/19.5:9/16:9/4:3/3:2/1:1/2:3/3:4/9:16/9:19.5
- `xai/grok-imagine-image/v2.0/edit`: Grok Imagine Image 2.0
  price: Costs $0.04 (low) or $0.06 (medium) per image for 1K, and $0.06 (low)
    or $0.08 (medium) per image for 2K, plus $0.01 per input image.
  in: prompt* | num_images min 1; max 10 | prompt maxlen 8000 | resolution
    1k/1.5k/2k | quality low/medium/auto | aspect_ratio

## Film from text (text-to-video, 107 endpoints)

- `alibaba/happy-horse/text-to-video`: Happy Horse
  price: For every second of 720p video you generated, you will be charged
    $0.14/second. For 1080p video you will be charged $0.28/second.
  in: prompt* | duration 3/4/5/6/7/8/9/10/11/12/13/14/15 | resolution 720p/1080p
    | aspect_ratio 16:9/9:16/1:1/4:3/3:4
- `alibaba/happy-horse/v1.1/text-to-video`: Happy Horse 1.1 Text to Video
  price: For every second of 720p video you generated, you will be charged
    $0.14/second. For 1080p video you will be charged $0.18/second.
  in: prompt* | duration 3/4/5/6/7/8/9/10/11/12/13/14/15 | resolution 720p/1080p
    | aspect_ratio 16:9/9:16/1:1/4:3/3:4/21:9/9:21/5:4/4:5
- `alibaba/happy-wan/prime/text-to-video`: HappyWan Prime Text to Video
  price: Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and
    $0.28/sec at 1080p. A 5-second video costs $0.34, $0.70, or $1.40,
    respectively.
  in: prompt* | resolution 480p/720p/1080p | prompt maxlen 25000 | duration min
    2; max 45 | aspect_ratio adaptive/21:9/16:9/4:3/1:1/3:4/9:16
- `alibaba/happy-wan/text-to-video`: HappyWan Text to Video
  price: Billing is calculated per second of video generated: $0.05 at 480p,
    $0.10 at 720p, and $0.20 at 1080p. A 5-second video costs $0.25, $0.50, or
    $1.00, respectively.
  in: prompt* | resolution 480p/720p/1080p | prompt maxlen 25000 | duration min
    2; max 45 | aspect_ratio adaptive/21:9/16:9/4:3/1:1/3:4/9:16
- `alibaba/happy-wan/us/prime/text-to-video`: HappyWan Prime US Text to Video
  price: Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and
    $0.28/sec at 1080p. A 5-second video costs $0.34, $0.70, or $1.40,
    respectively.
  in: prompt* | resolution 480p/720p/1080p | prompt maxlen 25000 | duration min
    2; max 45 | aspect_ratio adaptive/21:9/16:9/4:3/1:1/3:4/9:16
- `alibaba/wan-3.0-prime/text-to-video`: Wan 3.0 Prime
  price: Billing is calculated per second of video generated: $0.068 at 480p,
    $0.14 at 720p, or $0.28 at 1080p. For example, a 5-second video at 720p
    costs $0.70. (more on page)
  in: prompt* | duration min 2; max 30 | prompt maxlen 20000 | aspect_ratio
    adaptive/16:9/4:3/1:1/3:4/9:16 | resolution 480p/720p/1080p
- `alibaba/wan-3.0/text-to-video`: Wan Text to Video
  price: For every second of video you generate, you will be charged $0.05 480p,
    $0.10 720p, or $0.20 1080p. For example, a 5s video at 720p will cost $0.50.
    (more on page)
  in: prompt* | duration min 2; max 30 | prompt maxlen 20000 | resolution
    480p/720p/1080p | aspect_ratio adaptive/16:9/4:3/1:1/3:4/9:16
- `blackforestlabs/flux-3-max/text-to-video`: FLUX 3 Max Text to Video
  price: Billing is calculated per second of generated video. Video costs $0.17
    per second at 720p, $0.29 per second at 1080p, $0.40 per second at 2K and
    $0.80 per second at 4K. (more on page)
  in: prompt* | aspect_ratio auto/21:9/2:1/16:9/4:3/1:1/3:4/9:16 | resolution
    720p/1080p/2K/4K | duration 5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20
- `blackforestlabs/flux-3.1/fast/text-to-video`: Flux 3.1 Video Fast
  price: Costs $0.10 per second at 720p, $0.20 at 1080p, $0.26 at 1440p, and
    $0.39 at 4K. A 5-second video at 720p costs $0.50. (more on page)
  in: prompt* | resolution 720p/1080p/1440p/2160p | duration
    auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3.1/text-to-video`: Flux 3.1 Video
  price: Costs $0.12 per second at 720p, $0.22 at 1080p, $0.28 at 1440p, and
    $0.41 at 4K. A 5-second video at 720p costs $0.60. (more on page)
  in: prompt* | resolution 720p/1080p/1440p/2160p | duration
    auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3/text-to-video`: Flux 3 Text to Video
  price: Your request will be charged at $0.17 per second of generated video at
    720p, $0.29 per second at 1080p, $0.32 per second at 2K (1440p), and $0.47
    per second at 4K (more on page)
  in: prompt* | resolution 720p/1080p/1440p/2160p | duration
    auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3/text-to-video/draft`: Flux 3 Text To Video Draft
  price: Your request will be charged at $0.06 per second of generated draft
    video (720p).
  in: prompt* | duration auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 |
    aspect_ratio auto/21:9/2:1/16:9/4:3/1:1/3:4/9:16
- `bytedance/seedance-2.0/fast/text-to-video`: Seedance 2.0 Fast Text to Video
  price: For every second of 720p video you generated, you will be charged
    $0.2419/second. Costs $0.0112 per 1,000 tokens. (more on page)
  in: prompt* | duration auto/4/5/6/7/8/9/10/11/12/13/14/15 | resolution
    480p/720p | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:16
- `bytedance/seedance-2.0/mini/text-to-video`: Seedance 2.0 Mini Text to Video
  price: For every second of video generated, you will be charged roughly
    $0.0721/second for 480p and $0.1547/second for 720p. (more on page)
  in: prompt* | duration auto/4/5/6/7/8/9/10/11/12/13/14/15 | resolution
    480p/720p | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:16
- `bytedance/seedance-2.0/us/text-to-video`: Seedance 2.0 US Text to Video
  price: For every second of 720p video you generated, you will be charged
    roughly $0.3024/second and for 480p you will be charged $0.1406/second.
    (more on page)
  in: prompt* | duration auto/4/5/6/7/8/9/10/11/12/13/14/15 | resolution
    480p/720p/1080p/4k | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:16
- `bytedance/seedance-2.5/flash/text-to-video`: Seedance 2.5 Flash Text to Video
  price: For 480p, your request will cost roughly $0.1345 per second of
    generated video, and for 720p, you will be charged roughly $0.3024 per
    second of generated video. (more on page)
  in: prompt* | duration
    auto/4/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20/21/22/23/2 | resolution
- `bytedance/seedance-2.5/us/text-to-video`: Seedance 2.5 US Text to Video
  price: For 480p, your request will cost roughly $0.2205 per second of
    generated video, for 720p, you will be charged roughly $0.4730 per second of
    generated video, for 1080p, (more on page)
  in: prompt* | duration
    auto/4/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20/21/22/23/2 | resolution
- `fal-ai/heygen/avatar3/digital-twin`: Heygen
  price: Costs $0.034 per output video second.
  in: voice*, character* | resolution 360p/480p/540p/720p/1080p | aspect_ratio
    16:9/9:16/4:5/5:4/1:1
- `fal-ai/heygen/avatar4/digital-twin`: Heygen
  price: Costs $0.1 per output video second.
  in: voice*, character* | resolution 360p/480p/540p/720p/1080p | aspect_ratio
    16:9/9:16/4:5/5:4/1:1/auto
- `fal-ai/heygen/avatar5/digital-twin`: Heygen v5 Digital Twin
  price: $0.10 per second of generated output video. The charge is based on
    final output duration in seconds.
  in: none required | aspect_ratio 16:9/9:16/4:5/5:4/1:1/auto | resolution
    720p/1080p/4k
- `fal-ai/heygen/v2/video-agent`: Heygen
  price: Costs $0.034 per output video second.
  in: prompt*
- `fal-ai/heygen/v3/video-agent`: Heygen Video Agent
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/kandinsky6-pro/text-to-video`: Kandinsky 6.0 Pro
  price: A 5-second 480p video costs $1.35 at the default 50 steps. 20 steps
    cost $0.56, 8 steps cost $0.24, and each step adds about $0.027. (more on
    page)
  in: prompt* | aspect_ratio 16:9/9:16/1:1/4:3/3:4
- `fal-ai/kling-video/lipsync/audio-to-video`: Kling LipSync Audio-to-Video
  price: Your request will be priced $0.014 per input video seconds, rolling up
    to closest 5 second increment.
  in: audio_url*, video_url*
- `fal-ai/kling-video/lipsync/text-to-video`: Kling LipSync Text-to-Video
  price: Your request will be priced $0.014 per input video seconds, rolling up
    to closest 5 second increment.
  in: voice_id*, video_url*, text*
- `fal-ai/kling-video/o3/4k/text-to-video`: Kling Video
  price: For every second of video you generated, you will be charged $0.42
    regardless of whether audio is on or off. For example, a 5s video will cost
    $2.10.
  in: none required | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1
- `fal-ai/kling-video/o3/pro/text-to-video`: Kling O3 Text to Video [Pro]
  price: For every second of video you generated, you will be charged $0.112
    (audio off) or $0.14 (audio on). For example, a 5s video with audio on will
    cost $0.70
  in: none required | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1
- `fal-ai/kling-video/o3/standard/text-to-video`
  price: For every second of video you generated, you will be charged $0.084
    (audio off) or $0.112 (audio on). For example, a 5s video with audio on will
    cost $0.56
  in: none required | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1
- `fal-ai/kling-video/v1.5/pro/effects`: Kling 1.5
  price: not stated on the model page
  in: effect_scene* | duration 5/10
- `fal-ai/kling-video/v1.6/pro/effects`: Kling 1.6
  price: not stated on the model page
  in: effect_scene* | duration 5/10
- `fal-ai/kling-video/v1.6/standard/effects`: Kling 1.6
  price: not stated on the model page
  in: effect_scene* | duration 5/10
- `fal-ai/kling-video/v1/standard/effects`: Kling 1.0
  price: not stated on the model page
  in: effect_scene* | duration 5/10
- `fal-ai/kling-video/v2.5-turbo/pro/text-to-video`: Kling v2.5 Text to Video
  price: For 5s video your request will cost $0.35. For every additional second
    you will be charged $0.07.
  in: prompt* | prompt maxlen 2500 | duration 5/10 | aspect_ratio 16:9/9:16/1:1
- `fal-ai/kling-video/v2.6/pro/text-to-video`: Kling Video v2.6 Text to Video
  price: For every second of video you generated, you will be charged $0.07
    (audio off) or $0.14 (audio on). For example, a 5s video with audio on will
    cost $0.70
  in: prompt* | prompt maxlen 2500 | duration 5/10 | aspect_ratio 16:9/9:16/1:1
- `fal-ai/kling-video/v3/4k/text-to-video`: Kling Video V3 Text to Video 4K
  price: For every second of video you generated, you will be charged $0.42
    regardless of whether audio is on or off. For example, a 5s video will cost
    $2.10.
  in: none required | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1
- `fal-ai/kling-video/v3/pro/text-to-video`: Kling Video v3 Text to Video [Pro]
  price: For every second of video you generated, you will be charged $0.112
    (audio off) or $0.168 (audio on), if voice control is used while generating
    audio you will be charged (more on page)
  in: none required | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1
- `fal-ai/kling-video/v3/standard/text-to-video`
  price: For every second of video you generated, you will be charged $0.084
    (audio off) or $0.126 (audio on), if voice control is used while generating
    audio you will be charged (more on page)
  in: none required | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1
- `fal-ai/kling-video/v3/turbo/pro/text-to-video`
  price: For every second of video you generate, you will be charged $0.14 . For
    example, a 5s video will cost $0.70.
  in: none required | prompt maxlen 3072 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1
- `fal-ai/kling-video/v3/turbo/standard/text-to-video`
  price: For every second of video you generate, you will be charged $0.112 .
    For example, a 5s video will cost $0.56.
  in: none required | prompt maxlen 3072 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1
- `fal-ai/longcat-video/distilled/text-to-video/480p`: LongCat Video Distilled
  price: Costs $0.005 per generated second of video. Generated seconds are
    calculated at 15 frames per second.
  in: prompt* | aspect_ratio 16:9/9:16/1:1 | fps min 1; max 60 | num_frames min
    17; max 961
- `fal-ai/longcat-video/distilled/text-to-video/720p`: LongCat Video Distilled
  price: Costs $0.01 per generated second of video. Generated seconds are
    calculated at 30 frames per second.
  in: prompt* | aspect_ratio 16:9/9:16/1:1 | fps min 1; max 60 | num_frames min
    17; max 961
- `fal-ai/longcat-video/text-to-video/480p`: LongCat Video
  price: Costs $0.025 per generated second of video. Generated seconds are
    calculated at 15 frames per second.
  in: prompt* | aspect_ratio 16:9/9:16/1:1 | fps min 1; max 60 | num_frames min
    17; max 961
- `fal-ai/longcat-video/text-to-video/720p`: LongCat Video
  price: Costs $0.04 per generated second of video. Generated seconds are
    calculated at 30 frames per second.
  in: prompt* | aspect_ratio 16:9/9:16/1:1 | fps min 1; max 60 | num_frames min
    17; max 961
- `fal-ai/ltx-2.3-22b/distilled/text-to-video`: LTX-2.3 22B Distilled
  price: Costs $0.001205 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: prompt* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/distilled/text-to-video/lora`: LTX-2.3 22B Distilled
  price: Costs $0.001405 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: prompt*, loras* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/text-to-video`: LTX-2.3 22B
  price: Costs $0.001605 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: prompt* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/text-to-video/lora`: LTX-2.3 22B
  price: Costs $0.001805 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: loras*, prompt* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/text-to-video`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: prompt* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/text-to-video/lora`: Ltx 2.3 Quality
  price: Billing is calculated at $0.0027075 per megapixel of generated video,
    using width × height × frames ÷ 1,000,000 and rounding the total up to a
    whole megapixel. (more on page)
  in: prompt*, loras* | num_frames min 9; max 481
- `fal-ai/ltx-2.3/text-to-video`: LTX Video 2.3 Pro
  price: Costs $0.08 per second for 1080p, $0.16 per second for 1440p or $0.32
    per second for 2160p.
  in: prompt* | aspect_ratio 16:9/9:16 | fps 24/25/48/50 | resolution
    1080p/1440p/2160p | duration 6/8/10 | prompt maxlen 5000
- `fal-ai/ltx-2.3/text-to-video/fast`: LTX 2.3 Video Fast
  price: Costs $0.06 per second for 1080p, $0.12 per second for 1440p or $0.24
    per second for 2160p.
  in: prompt* | aspect_ratio 16:9/9:16 | fps 24/25/48/50 | resolution
    1080p/1440p/2160p | duration 6/8/10/12/14/16/18/20 | prompt maxlen 5000
- `fal-ai/ltx-video`: LTX Video (preview)
  price: not stated on the model page
  in: prompt*
- `fal-ai/ltx-video-13b-distilled`: LTX Video-0.9.7 13B Distilled
  price: Costs $0.04 per video. For $1 you can run this model approximately 25
    times.
  in: prompt* | aspect_ratio 9:16/1:1/16:9 | num_frames min 9; max 1441 |
    resolution 480p/720p
- `fal-ai/ltxv-13b-098-distilled`: LTX-Video 13B 0.9.8 Distilled
  price: Costs $0.02 per second, billed at 24 frames per second. For $1 you can
    generate 50 seconds of video. Enabling `detail_pass` will double the billed
    seconds.
  in: prompt* | resolution 480p/720p | aspect_ratio 9:16/1:1/16:9 | num_frames
    min 9; max 1441
- `fal-ai/minimax/hailuo-02/pro/text-to-video`
  price: For each second of video generated, it will cost $0.08/sec. A single 6
    second video will cost $0.48/video.
  in: prompt* | prompt maxlen 2000
- `fal-ai/minimax/hailuo-02/standard/text-to-video`
  price: For each second of video generated, it will cost $0.045/sec. A single 6
    second video will cost $0.27/video.
  in: prompt* | prompt maxlen 2000 | duration 6/10
- `fal-ai/minimax/hailuo-2.3/pro/text-to-video`
  price: Costs $0.49 per video generation.
  in: prompt* | prompt maxlen 2000
- `fal-ai/minimax/hailuo-2.3/standard/text-to-video`
  price: Costs $0.28 per 6 second video generation, and $0.56 per 10 second
    video generation.
  in: prompt* | prompt maxlen 2000 | duration 6/10
- `fal-ai/minimax/video-01`: MiniMax (Hailuo AI) Video 01
  price: not stated on the model page
  in: prompt* | prompt maxlen 2000
- `fal-ai/minimax/video-01-director`: MiniMax (Hailuo AI) Video 01 Director
  price: not stated on the model page
  in: prompt* | prompt maxlen 2000
- `fal-ai/minimax/video-01-live`: MiniMax (Hailuo AI) Video 01 Live
  price: not stated on the model page
  in: prompt* | prompt maxlen 2000
- `fal-ai/ovi`: Ovi Text to Video
  price: not stated on the model page
  in: prompt* | resolution
    512x992/992x512/960x512/512x960/720x720/448x1120/1120x448
- `fal-ai/pixverse/c1/text-to-video`: PixVerse C1 Text To Video
  price: Billing is calculated per second of video generated. Rates without
    audio / with audio are 360p: $0.030 / $0.040; 540p: $0.040 / $0.050; 720p:
    $0.050 / $0.065; (more on page)
  in: prompt* | duration min 1; max 15 | aspect_ratio
    16:9/4:3/1:1/3:4/9:16/2:3/3:2/21:9 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v3.5/text-to-video`: PixVerse V3.5 Text To Video
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: prompt* | aspect_ratio 16:9/4:3/1:1/3:4/9:16 | duration 5/8 | resolution
    360p/540p/720p/1080p
- `fal-ai/pixverse/v3.5/text-to-video/fast`: PixVerse V3.5 Text To Video Fast
  price: For 5s video your request will cost $0.30 for 360p and 540p, $0.40 for
    720p and $0.80 for 1080p. (more on page)
  in: prompt* | resolution 360p/540p/720p | aspect_ratio 16:9/4:3/1:1/3:4/9:16
- `fal-ai/pixverse/v4.5/text-to-video`: PixVerse V4.5 Text To Video
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: prompt* | aspect_ratio 16:9/4:3/1:1/3:4/9:16 | duration 5/8 | resolution
    360p/540p/720p/1080p
- `fal-ai/pixverse/v4.5/text-to-video/fast`: PixVerse V4.5 Text To Video Fast
  price: For 5s video your request will cost $0.30 for 360p and 540p, $0.40 for
    720p and $0.80 for 1080p. (more on page)
  in: prompt* | resolution 360p/540p/720p | aspect_ratio 16:9/4:3/1:1/3:4/9:16
- `fal-ai/pixverse/v4/text-to-video`: PixVerse V4 Text To Video
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: prompt* | aspect_ratio 16:9/4:3/1:1/3:4/9:16 | duration 5/8 | resolution
    360p/540p/720p/1080p
- `fal-ai/pixverse/v4/text-to-video/fast`: PixVerse V4 Text To Video Fast
  price: For 5s video your request will cost $0.30 for 360p and 540p, $0.40 for
    720p and $0.80 for 1080p. (more on page)
  in: prompt* | resolution 360p/540p/720p | aspect_ratio 16:9/4:3/1:1/3:4/9:16
- `fal-ai/pixverse/v5.5/text-to-video`: PixVerse V5.5 Text To Video
  price: Video costs $0.20 for 360p and 540p, $0.267 for 720p and $0.533 for
    1080p for a 5-second single clip without audio. 8-second videos cost $0.40,
    $0.533 and $1.067. (more on page)
  in: prompt* | aspect_ratio 16:9/4:3/1:1/3:4/9:16 | duration 5/8/10 |
    resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v5.6/text-to-video`: PixVerse V5.6 Text To Video
  price: Video costs $0.156 for 360p and 540p, $0.20 for 720p and $0.333 for
    1080p for a 5-second video without audio. 8-second videos cost $0.311, $0.40
    and $0.667. (more on page)
  in: prompt* | aspect_ratio 16:9/4:3/1:1/3:4/9:16 | duration 5/8/10 |
    resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v5/text-to-video`: PixVerse V5 Text To Video
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: prompt* | aspect_ratio 16:9/4:3/1:1/3:4/9:16 | duration 5/8 | resolution
    360p/540p/720p/1080p
- `fal-ai/pixverse/v6/text-to-video`: PixVerse V6 Text To Video
  price: Billing is calculated per second of video generated. Rates without
    audio / with audio are 360p: $0.025 / $0.035; 540p: $0.035 / $0.045; 720p:
    $0.045 / $0.060; (more on page)
  in: prompt* | aspect_ratio 16:9/4:3/1:1/3:4/9:16/2:3/3:2/21:9 | duration min
    1; max 15 | resolution 360p/540p/720p/1080p
- `fal-ai/veo3`: Veo 3
  price: For every second of video you generated, you will be charged $0.20
    (audio off) or $0.40 (audio on). For example, a 5s video with audio on will
    cost $2.
  in: prompt* | prompt maxlen 20000 | duration 4s/6s/8s | aspect_ratio 16:9/9:16
    | resolution 720p/1080p
- `fal-ai/veo3.1`: Veo 3.1
  price: For every second of video you generate you will be charged $0.20
    without audio or $0.40 with audio for 720p or 1080p. (more on page)
  in: prompt* | duration 4s/6s/8s | prompt maxlen 20000 | resolution
    720p/1080p/4k | aspect_ratio 16:9/9:16
- `fal-ai/veo3.1/fast`: Veo 3.1 Fast
  price: For every second of video you generate you will be charged $0.10
    without audio or $0.15 with audio for 720p or 1080p. (more on page)
  in: prompt* | duration 4s/6s/8s | prompt maxlen 20000 | resolution
    720p/1080p/4k | aspect_ratio 16:9/9:16
- `fal-ai/veo3.1/lite`: Veo3.1 Lite Text to Video
  price: For every second of video you generate you will be charged $0.05 for
    720p with audio, $0.03 for 720p without audio, $0.08 for 1080p with audio or
    $0.05 for 1080p without (more on page)
  in: prompt* | duration 4s/6s/8s | prompt maxlen 20000 | resolution 720p/1080p
    | aspect_ratio 16:9/9:16
- `fal-ai/veo3/fast`: Veo 3 Fast
  price: For every second of video you generated, you will be charged $0.10
    (audio off) or $0.15 (audio on). For example, a 5s video with audio on will
    cost $0.75.
  in: prompt* | prompt maxlen 20000 | duration 4s/6s/8s | aspect_ratio 16:9/9:16
    | resolution 720p/1080p
- `fal-ai/vidu/q1/text-to-video`: Vidu Text to Video
  price: For 5s video your request will cost $0.40.
  in: prompt* | aspect_ratio 16:9/9:16/1:1 | prompt maxlen 1500
- `fal-ai/vidu/q2/text-to-video`: Vidu
  price: The model will cost $0.10 for every 360p video, $0.20 for every 520p
    video, $0.30 for 720 p video. (more on page)
  in: prompt* | resolution 360p/520p/720p/1080p | aspect_ratio 16:9/9:16/1:1 |
    duration 2/3/4/5/6/7/8 | prompt maxlen 3000
- `fal-ai/vidu/q3/text-to-video`: Vidu
  price: Costs $0.07 per video second for 360p and 540 p, cost will be 2.2x for
    720p and 1080p resolution.
  in: prompt* | aspect_ratio 16:9/9:16/4:3/3:4/1:1 | duration min 1; max 16 |
    prompt maxlen 2000 | resolution 360p/540p/720p/1080p
- `fal-ai/vidu/q3/text-to-video/turbo`: Vidu
  price: Costs $0.035 per video second for 360p and 540 p, cost will be 2.2x for
    720p and 1080p resolution.
  in: prompt* | aspect_ratio 16:9/9:16/4:3/3:4/1:1 | duration min 1; max 16 |
    prompt maxlen 2000 | resolution 360p/540p/720p/1080p
- `fal-ai/wan-25-preview/text-to-video`: Wan 2.5 Text to Video
  price: Costs $0.05 per second for 480p, $0.10 per second for 720p, $0.15 per
    second for 1080p.
  in: prompt* | resolution 480p/720p/1080p | duration 5/10 | aspect_ratio
    16:9/9:16/1:1
- `fal-ai/wan/v2.7/text-to-video`: Wan Text to Video
  price: Costs $0.10 per second for 720p resolution. For 1080p your request will
    cost $0.15 per second.
  in: prompt* | resolution 720p/1080p | duration
    2/3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1/4:3/3:4
- `google/gemini-omni-flash`: Gemini Omni Flash
  price: Billing is based on total token consumption. Tokens cost $21.875 per 1
    million tokens. For 720p video this costs approximately $0.125 per second of
    video.
  in: prompt* | prompt maxlen 20000 | duration min 3; max 10 | aspect_ratio
    16:9/9:16
- `google/gemini-omni-flash/v1.1/text-to-video`
  price: Billing is calculated per second of output video, by resolution. For
    360p, your request will cost $0.03 per second; for 720p, $0.10 per second;
    (more on page)
  in: prompt* | prompt maxlen 20000 | duration min 3; max 10 | aspect_ratio
    16:9/9:16 | resolution 360p/720p/1080p/4k
- `google/gemini-omni-flash/v1.2/text-to-video`
  price: Billing is calculated per second of output video, by resolution. For
    360p, your request will cost $0.0273 per second; for 720p, $0.0819 per
    second; (more on page)
  in: prompt* | duration min 3; max 15 | resolution 360p/720p/1080p/4k |
    aspect_ratio 16:9/9:16 | prompt maxlen 20000
- `heygen/avatar-6/identity-to-video`: HeyGen Avatar 6 Identity to Video
  price: Billing is calculated per second of video generated, at $0.10 per
    second for 1080p and $0.145 per second for 2K. (more on page)
  in: none required | aspect_ratio 16:9/9:16/1:1/4:5/5:4 | resolution 1080p/2k
- `heygen/avatar-6/turbo/identity-to-video`
  price: Billing is calculated per second of video generated, at $0.05 per
    second for 1080p and $0.0875 per second for 2K. (more on page)
  in: none required | aspect_ratio 16:9/9:16/1:1/4:5/5:4 | resolution 1080p/2k
- `heygen/heygen-video/text-to-video`: HeyGen Video Text to Video
  price: Video costs $0.02 per second at 480p, $0.035 per second at 768p, and
    $0.075 per second at 1080p and 2K.
  in: prompt* | resolution 480p/768p/1080p/2k | prompt maxlen 32000 |
    aspect_ratio 21:9/16:9/4:3/1:1/3:4/9:16 | duration min 5; max 30
- `kling/v4/flash/text-to-video`: Kling 4.0 Flash Text to Video
  price: Video costs $0.094 per second at 720p.
  in: prompt* | resolution 720p | prompt maxlen 26000 | duration min 3; max 20 |
    aspect_ratio 16:9/9:16/1:1/4:3/3:4/21:9
- `kling/v4/text-to-video`: Kling 4.0 Text to Video
  price: Each second of output costs $0.157 at 720p, $0.235 at 1080p, or $0.549
    at 4K. HDR adds $0.047 per output second at 1080p or $0.078 per output
    second at 4K. (more on page)
  in: none required | resolution 720p/1080p/4k | prompt maxlen 26000 | duration
    min 3; max 30 | aspect_ratio 16:9/9:16/1:1/4:3/3:4/21:9
- `lightricks/ltx-2.5/text-to-video/fast`: Ltx 2.5 Text to Video Fast
  price: Billing is calculated per second of video generated: $0.09 at 720p,
    $0.13 at 1080p, $0.19 at 1440p, and $0.30 at 4K. Native audio is included at
    every resolution. (more on page)
  in: prompt* | fps 24/25/48/50 | resolution 720p/1080p/1440p/2160p |
    aspect_ratio 16:9/9:16 | prompt maxlen 5000 | duration
- `lightricks/ltx-2.5/text-to-video/pro`: Ltx 2.5 Text to Video Fast
  price: Costs $0.12 per second for 720p or $0.17 per second for 1080p.
  in: prompt* | fps 24/25/50 | resolution 720p/1080p | aspect_ratio 16:9/9:16 |
    prompt maxlen 5000 | duration 6/8/10/auto
- `luma/agent/ray/v3.2/text-to-video`: Luma Ray 3.2 Text to Video
  price: Billing is calculated by video duration and resolution. A 5-second
    video costs $0.50 at 540p, $1.00 at 720p, or $2.00 at 1080p; (more on page)
  in: prompt* | prompt maxlen 6000 | aspect_ratio 3:4/4:3/1:1/9:16/16:9/21:9 |
    resolution 540p/720p/1080p | duration 5s/10s
- `minimax/h3-max-turbo/text-to-video`: H3 Max Turbo Text to Video
  price: Billing is calculated per second of generated video. Video costs $0.025
    per second at 480p, $0.04 per second at 768p and $0.08 per second at 1080p.
    (more on page)
  in: prompt*, prompt_expansion_mode* | prompt maxlen 50000 | resolution
    480P/768P/1080P | duration min 0.92; max 15 | aspect_ratio
- `minimax/h3-max/text-to-video`: H3 Max Text to Video
  price: Billing is calculated per second of generated video. Video costs $0.05
    per second at 480p, $0.08 per second at 768p and $0.16 per second at 1080p.
    (more on page)
  in: prompt*, prompt_expansion_mode* | prompt maxlen 50000 | resolution
    480P/768P/1080P | duration min 0.92; max 15 | aspect_ratio
- `minimax/h3/text-to-video`: MiniMax H3 Text to Video
  price: Video costs $0.05 per second at 480p, $0.06 per second at 768p, $0.13
    per second at 2K and $0.16 per second at 4K.
  in: prompt* | prompt maxlen 50000 | resolution 480P/768P/2K/4K | duration min
    5; max 15 | aspect_ratio 21:9/16:9/4:3/1:1/3:4/9:16
- `minimax/h3/text-to-video/lora`: MiniMax H3 Text to Video LoRA
  price: Video costs $0.0625 per second at 480p, $0.075 per second at 768p,
    $0.1625 per second at 2K and $0.20 per second at 4K.
  in: prompt*, loras* | prompt maxlen 50000 | resolution 480P/768P/2K/4K |
    duration min 5; max 15 | aspect_ratio 21:9/16:9/4:3/1:1/3:4/9:16
- `pixverse/v6/max/text-to-video`: PixVerse V6 Max Text To Video
  price: Billing is calculated per second of video generated. For 360p, your
    request will cost $0.054 per second without audio and $0.081 with audio;
    (more on page)
  in: prompt* | aspect_ratio 16:9/4:3/1:1/3:4/9:16/2:3/3:2/21:9 | duration min
    1; max 15 | resolution 360p/540p/720p/1080p
- `sand-ai/magi-2/text-to-video`: Magi 2 Text to Video
  price: Billing is calculated per requested second of video. 1080p video costs
    $0.10 per second. A 5-second video costs $0.50.
  in: prompt* | duration min 4; max 30 | prompt maxlen 15000 | aspect_ratio
    21:9/16:9/4:3/1:1/3:4/9:16
- `veed/avatars/text-to-video`: Avatars
  price: not stated on the model page
  in: text*, avatar_id*
- `veed/fabric-1.0/text`: Fabric 1.0
  price: 480p - $0.08 per second, 720p - $0.15 per second
  in: text*, resolution*, image_url* | resolution 720p/480p
- `wan/v2.6/text-to-video`: Wan v2.6 Text to Video
  price: Costs $0.10 per second for 720p, $0.15 per second for 1080p.
  in: prompt* | duration 5/10/15 | resolution 720p/1080p | aspect_ratio
    16:9/9:16/1:1/4:3/3:4
- `xai/grok-imagine-video/text-to-video`: Grok Imagine Video
  price: For 6s 480p video your request will cost $0.3. At an output resolution
    of 480p, every second costs $0.05, and at 720p, every second costs $0.07.
  in: prompt* | aspect_ratio 16:9/4:3/3:2/1:1/2:3/3:4/9:16 | resolution
    480p/720p | duration min 1; max 15 | prompt maxlen 4096
- `xai/grok-imagine-video/v1.5/lite/text-to-video`
  price: Priced per second of output video, by resolution: 480p at $0.02/sec,
    720p at $0.03/sec, 1080p at $0.14/sec. A 5-second 480p clip costs $0.10;
    720p costs $0.15; (more on page)
  in: prompt* | aspect_ratio 16:9/4:3/3:2/1:1/2:3/3:4/9:16/21:9/5:2 | resolution
    480p/720p/1080p | duration min 1; max 15 | prompt maxlen 4096
- `xai/grok-imagine-video/v1.5/text-to-video`
  price: Priced per second of output video, by resolution: 480p at $0.08/sec,
    720p at $0.14/sec, 1080p at $0.25/sec. A 5-second 480p clip costs $0.40;
    720p costs $0.70. (more on page)
  in: prompt* | aspect_ratio 16:9/4:3/3:2/1:1/2:3/3:4/9:16/21:9/5:2 | resolution
    480p/720p/1080p | duration min 1; max 15 | prompt maxlen 4096

## Film from pictures (image-to-video, 188 endpoints)

- `alibaba/happy-horse/image-to-video`: Happy Horse
  price: For every second of 720p video you generated, you will be charged
    $0.14/second. For 1080p video you will be charged $0.28/second.
  in: image_url* | resolution 720p/1080p | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15
- `alibaba/happy-horse/reference-to-video`: Happy Horse
  price: For every second of 720p video you generated, you will be charged
    $0.14/second. For 1080p video you will be charged $0.28/second.
  in: image_urls*, prompt* | duration 3/4/5/6/7/8/9/10/11/12/13/14/15 |
    resolution 720p/1080p | aspect_ratio 16:9/9:16/1:1/4:3/3:4
- `alibaba/happy-horse/v1.1/image-to-video`: Happy Horse 1.1 Image to Video
  price: For every second of 720p video you generated, you will be charged
    $0.14/second. For 1080p video you will be charged $0.18/second.
  in: image_url* | resolution 720p/1080p | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15
- `alibaba/happy-horse/v1.1/reference-to-video`
  price: For every second of 720p video you generated, you will be charged
    $0.14/second. For 1080p video you will be charged $0.18/second.
  in: image_urls*, prompt* | duration 3/4/5/6/7/8/9/10/11/12/13/14/15 |
    resolution 720p/1080p | aspect_ratio 16:9/9:16/1:1/4:3/3:4/21:9/9:21/5:4/4:5
- `alibaba/happy-wan/image-to-video`: HappyWan Image to Video
  price: Billing is calculated per second of video generated: $0.05 at 480p,
    $0.10 at 720p, and $0.20 at 1080p. Audio and input frames incur no
    additional charge. (more on page)
  in: prompt* | duration min 2; max 45 | prompt maxlen 25000 | aspect_ratio
    adaptive/21:9/16:9/4:3/1:1/3:4/9:16 | resolution 480p/720p/1080p
- `alibaba/happy-wan/prime/image-to-video`: HappyWan Prime Image to Video
  price: Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and
    $0.28/sec at 1080p. Still images incur no input charge. (more on page)
  in: prompt* | duration min 2; max 45 | prompt maxlen 25000 | aspect_ratio
    adaptive/21:9/16:9/4:3/1:1/3:4/9:16 | resolution 480p/720p/1080p
- `alibaba/happy-wan/prime/reference-to-video`
  price: Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and
    $0.28/sec at 1080p. (more on page)
  in: prompt* | duration min 2; max 45 | prompt maxlen 25000 | aspect_ratio
    adaptive/21:9/16:9/4:3/1:1/3:4/9:16 | resolution 480p/720p/1080p
- `alibaba/happy-wan/reference-to-video`: HappyWan Reference to Video
  price: Billing includes generated video and input reference-video duration,
    both charged at the output resolution: $0.05/sec at 480p, $0.10/sec at 720p,
    and $0.20/sec at 1080p. (more on page)
  in: prompt* | duration min 2; max 45 | prompt maxlen 25000 | aspect_ratio
    adaptive/21:9/16:9/4:3/1:1/3:4/9:16 | resolution 480p/720p/1080p
- `alibaba/happy-wan/us/prime/image-to-video`: HappyWan Prime US Image to Video
  price: Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and
    $0.28/sec at 1080p. Still images incur no input charge. (more on page)
  in: prompt* | duration min 2; max 45 | prompt maxlen 25000 | aspect_ratio
    adaptive/21:9/16:9/4:3/1:1/3:4/9:16 | resolution 480p/720p/1080p
- `alibaba/happy-wan/us/prime/reference-to-video`
  price: Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and
    $0.28/sec at 1080p. (more on page)
  in: prompt* | duration min 2; max 45 | prompt maxlen 25000 | aspect_ratio
    adaptive/21:9/16:9/4:3/1:1/3:4/9:16 | resolution 480p/720p/1080p
- `alibaba/wan-3.0-prime/image-to-video`: Wan 3.0 Prime
  price: Billing is calculated per second of video generated: $0.068 at 480p,
    $0.14 at 720p, or $0.28 at 1080p. For example, a 5-second video at 720p
    costs $0.70. (more on page)
  in: start_image_url* | duration min 2; max 30 | prompt maxlen 20000 |
    aspect_ratio adaptive/16:9/4:3/1:1/3:4/9:16 | resolution 480p/720p/1080p
- `alibaba/wan-3.0/image-to-video`: Wan 3.0
  price: For every second of video you generate, you will be charged $0.05 480p,
    $0.10 720p, or $0.20 1080p. For example, a 5s video at 720p will cost $0.50.
    (more on page)
  in: start_image_url* | duration min 2; max 30 | prompt maxlen 20000 |
    resolution 480p/720p/1080p | aspect_ratio adaptive/16:9/4:3/1:1/3:4/9:16
- `blackforestlabs/flux-3-max/image-to-video`: FLUX 3 Max Image to Video
  price: Billing is calculated per second of generated video. Video costs $0.17
    per second at 720p, $0.29 per second at 1080p, $0.40 per second at 2K and
    $0.80 per second at 4K. (more on page)
  in: image_url*, prompt* | duration 5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20
    | aspect_ratio auto/21:9/2:1/16:9/4:3/1:1/3:4/9:16 | resolution 720p/108
- `blackforestlabs/flux-3-max/keyframes-to-video`: FLUX 3 Max Keyframes to Video
  price: Billing is calculated per second of generated video. Video costs $0.17
    per second at 720p, $0.29 per second at 1080p, $0.40 per second at 2K and
    $0.80 per second at 4K. (more on page)
  in: prompt*, keyframes* | duration 5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20
    | aspect_ratio auto/21:9/2:1/16:9/4:3/1:1/3:4/9:16 | resolution 720p/108
- `blackforestlabs/flux-3.1/fast/image-to-video`: Flux 3.1 Video Fast
  price: Costs $0.10 per second at 720p, $0.20 at 1080p, $0.26 at 1440p, and
    $0.39 at 4K. A 5-second video at 720p costs $0.50. (more on page)
  in: prompt*, image_url* | resolution 720p/1080p/1440p/2160p | duration
    auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3.1/fast/reference-to-video`: Flux 3.1 Video Fast
  price: Costs $0.11 per second at 720p, $0.21 at 1080p, $0.28 at 1440p, and
    $0.42 at 4K. A 5-second video at 720p costs $0.55. (more on page)
  in: prompt* | resolution 720p/1080p/1440p/2160p | duration
    auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3.1/image-to-video`: Flux 3.1 Video
  price: Costs $0.12 per second at 720p, $0.22 at 1080p, $0.28 at 1440p, and
    $0.41 at 4K. A 5-second video at 720p costs $0.60. (more on page)
  in: prompt*, image_url* | resolution 720p/1080p/1440p/2160p | duration
    auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3.1/reference-to-video`: Flux 3.1 Video
  price: Costs $0.13 per second at 720p, $0.23 at 1080p, $0.30 at 1440p, and
    $0.44 at 4K. A 5-second video at 720p costs $0.65. (more on page)
  in: prompt* | resolution 720p/1080p/1440p/2160p | duration
    auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3/first-last-frame-to-video`
  price: Your request will be charged at $0.17 per second of generated video at
    720p, and $0.29 per second at 1080p.
  in: start_image_url*, end_image_url*, prompt* | resolution
    720p/1080p/1440p/2160p | duration 5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20
- `blackforestlabs/flux-3/first-last-frame-to-video/draft`
  price: Your request will be charged at $0.06 per second of generated draft
    video (720p).
  in: start_image_url*, end_image_url*, prompt* | duration
    5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3/image-to-video`: FLUX 3 Image to Video
  price: Your request will be charged at $0.17 per second of generated video at
    720p, $0.29 per second at 1080p, $0.32 per second at 2K (1440p), and $0.47
    per second at 4K (more on page)
  in: image_url*, prompt* | resolution 720p/1080p/1440p/2160p | duration
    auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3/image-to-video/draft`: Flux 3 Image To Video Draft
  price: Your request will be charged at $0.06 per second of generated draft
    video (720p).
  in: image_url*, prompt* | duration
    auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3/keyframes-to-video`: Flux 3 Image to Video
  price: Your request will be charged at $0.17 per second of generated video at
    720p, and $0.29 per second at 1080p.
  in: keyframes*, prompt* | aspect_ratio auto/21:9/2:1/16:9/4:3/1:1/3:4/9:16 |
    resolution 720p/1080p/1440p/2160p | duration 5/6/7/8/9/10/11/12/13/14/15/
- `blackforestlabs/flux-3/keyframes-to-video/draft`
  price: Your request will be charged at $0.06 per second of generated draft
    video (720p).
  in: keyframes*, prompt* | aspect_ratio auto/21:9/2:1/16:9/4:3/1:1/3:4/9:16 |
    duration 5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20
- `bytedance/omnihuman/v2`: Bytedance Omnihuman V2
  price: not stated on the model page
  in: audio_url*, image_url*
- `bytedance/seedance-2.0/fast/image-to-video`: Seedance 2.0 Fast Image to Video
  price: For every second of 720p video you generated, you will be charged
    $0.2419/second. Costs $0.0112 per 1,000 tokens. (more on page)
  in: image_url*, prompt* | duration auto/4/5/6/7/8/9/10/11/12/13/14/15 |
    resolution 480p/720p | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:16
- `bytedance/seedance-2.0/fast/reference-to-video`
  price: For every second of 720p video you generated, you will be charged
    $0.2419/second. Costs $0.0112 per 1000 tokens. (more on page)
  in: prompt* | duration auto/4/5/6/7/8/9/10/11/12/13/14/15 | resolution
    480p/720p | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:16
- `bytedance/seedance-2.0/mini/image-to-video`: Seedance 2.0 Mini Image to Video
  price: For every second of video generated, you will be charged roughly
    $0.0721/second for 480p and $0.1547/second for 720p. (more on page)
  in: image_url*, prompt* | duration auto/4/5/6/7/8/9/10/11/12/13/14/15 |
    resolution 480p/720p | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:16
- `bytedance/seedance-2.0/mini/reference-to-video`: Seedance 2.0 Mini
  price: Billing is calculated per 1,000 video tokens at $0.007 for 480p and
    720p. (more on page)
  in: prompt* | duration auto/4/5/6/7/8/9/10/11/12/13/14/15 | resolution
    480p/720p | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:16
- `bytedance/seedance-2.0/us/image-to-video`: Seedance 2.0 US Image to Video
  price: For every second of 720p video you generated, you will be charged
    $0.3024/second and for 1080p you will be charged $0.7484/second. (more on
    page)
  in: image_url*, prompt* | duration auto/4/5/6/7/8/9/10/11/12/13/14/15 |
    resolution 480p/720p/1080p/4k | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:16
- `bytedance/seedance-2.0/us/reference-to-video`
  price: For every second of 720p video you generated, you will be charged
    roughly $0.3024/second and for 480p you will be charged $0.1406/second.
    (more on page)
  in: prompt* | duration auto/4/5/6/7/8/9/10/11/12/13/14/15 | resolution
    480p/720p/1080p/4k | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:16
- `bytedance/seedance-2.5/flash/image-to-video`
  price: For 480p, your request will cost roughly $0.1345 per second of
    generated video, and for 720p, you will be charged roughly $0.3024 per
    second of generated video. (more on page)
  in: image_url* | duration
    auto/4/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20/21/22/23/2 | resolution
- `bytedance/seedance-2.5/flash/reference-to-video`
  price: For 480p, your request will cost roughly $0.1345 per second of
    generated video, and for 720p, you will be charged roughly $0.3024 per
    second of generated video. (more on page)
  in: none required | duration
    auto/4/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20/21/22/23/2 | aspect_ratio
- `bytedance/seedance-2.5/image-to-video`: Seedance 2.5 Image to Video
  price: For 480p, your request will cost roughly $0.2205 per second of
    generated video, for 720p, you will be charged roughly $0.4730 per second of
    generated video, for 1080p, (more on page)
  in: image_url* | duration
    auto/4/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20/21/22/23/2 | resolution
- `bytedance/seedance-2.5/reference-to-video`: Seedance 2.5 Reference to Video
  price: For 480p, your request will cost roughly $0.2205 per second of
    generated video, for 720p roughly $0.4730, for 1080p roughly $1.164, and for
    4K roughly $1.840 per second (more on page)
  in: none required | duration
    auto/4/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20/21/22/23/2 | aspect_ratio
- `bytedance/seedance-2.5/us/image-to-video`: Seedance 2.5 US Image to Video
  price: For 480p, your request will cost roughly $0.2205 per second of
    generated video, for 720p, you will be charged roughly $0.4730 per second of
    generated video, for 1080p, (more on page)
  in: image_url* | duration
    auto/4/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20/21/22/23/2 | resolution
- `bytedance/seedance-2.5/us/reference-to-video`
  price: For 480p, your request will cost roughly $0.2205 per second of
    generated video, for 720p roughly $0.4730, for 1080p roughly $1.164, and for
    4K roughly $1.840 per second (more on page)
  in: none required | duration
    auto/4/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20/21/22/23/2 | aspect_ratio
- `fal-ai/bytedance/omnihuman`: OmniHuman
  price: not stated on the model page
  in: audio_url*, image_url*
- `fal-ai/bytedance/omnihuman/v1.5`: Bytedance Omnihuman V1.5
  price: not stated on the model page
  in: audio_url*, image_url* | resolution 720p/1080p
- `fal-ai/ffmpeg-api/images-to-video`: Ffmpeg Api Images to Video
  price: not stated on the model page
  in: images* | fps min 1; max 120
- `fal-ai/framepack`: Framepack
  price: not stated on the model page
  in: image_url*, prompt* | num_frames min 30; max 900 | resolution 720p/480p |
    aspect_ratio 16:9/9:16
- `fal-ai/framepack/f1`: Framepack F1
  price: not stated on the model page
  in: image_url*, prompt* | num_frames min 30; max 900 | resolution 720p/480p |
    aspect_ratio 16:9/9:16
- `fal-ai/framepack/flf2v`: Framepack
  price: not stated on the model page
  in: image_url*, prompt*, end_image_url* | num_frames min 30; max 1800 |
    resolution 720p/480p | aspect_ratio 16:9/9:16
- `fal-ai/heygen/avatar4/image-to-video`: Heygen
  price: Costs $0.1 per output video second.
  in: image_url* | aspect_ratio 16:9/9:16/4:5/5:4/1:1/auto | resolution
    360p/480p/540p/720p/1080p
- `fal-ai/kandinsky6-pro/image-to-video`: Kandinsky 6.0 Pro
  price: A 5-second 480p video costs $1.40 at the default 50 steps. 20 steps
    cost $0.58, 8 steps cost $0.25, and each step adds about $0.027. (more on
    page)
  in: prompt*, image_url* | aspect_ratio 16:9/9:16/1:1/4:3/3:4
- `fal-ai/kling-video/ai-avatar/v2/pro`: Kling AI Avatar v2 Pro
  price: not stated on the model page
  in: image_url*, audio_url*
- `fal-ai/kling-video/ai-avatar/v2/standard`: Kling AI Avatar v2 Standard
  price: not stated on the model page
  in: image_url*, audio_url*
- `fal-ai/kling-video/o1/image-to-video`
  price: not stated on the model page
  in: start_image_url*, prompt* | prompt maxlen 2500 | duration 3/4/5/6/7/8/9/10
    | end_image_url: Max file size: 50.0MB, Min width: 300px, Min height: 3
- `fal-ai/kling-video/o1/reference-to-video`
  price: not stated on the model page
  in: prompt* | prompt maxlen 2500 | duration 3/4/5/6/7/8/9/10 | aspect_ratio
    16:9/9:16/1:1 | image_urls: Max file size: 50.0MB, Min width: 300px, Min h
- `fal-ai/kling-video/o1/standard/image-to-video`
  price: not stated on the model page
  in: start_image_url*, prompt* | prompt maxlen 2500 | duration 3/4/5/6/7/8/9/10
    | end_image_url: Max file size: 50.0MB, Min width: 300px, Min height: 3
- `fal-ai/kling-video/o1/standard/reference-to-video`
  price: not stated on the model page
  in: prompt* | prompt maxlen 2500 | duration 3/4/5/6/7/8/9/10 | aspect_ratio
    16:9/9:16/1:1 | image_urls: Max file size: 50.0MB, Min width: 300px, Min h
- `fal-ai/kling-video/o3/4k/image-to-video`: Kling Video
  price: For every second of video you generated, you will be charged $0.42
    regardless of whether audio is on or off. For example, a 5s video will cost
    $2.10.
  in: image_url* | prompt maxlen 2500 | duration 3/4/5/6/7/8/9/10/11/12/13/14/15
    | image_url: Max file size: 50.0MB, Min width: 300px, Min height: 300px
- `fal-ai/kling-video/o3/4k/reference-to-video`: Kling Video
  price: For every second of video you generated, you will be charged $0.42
    regardless of whether audio is on or off. For example, a 5s video will cost
    $2.10.
  in: none required | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1 |
- `fal-ai/kling-video/o3/pro/image-to-video`: Kling O3 Image to Video [Pro]
  price: For every second of video you generated, you will be charged $0.112
    (audio off) or $0.14 (audio on). For example, a 5s video with audio on will
    cost $0.70
  in: image_url* | prompt maxlen 2500 | duration 3/4/5/6/7/8/9/10/11/12/13/14/15
    | image_url: Max file size: 50.0MB, Min width: 300px, Min height: 300px
- `fal-ai/kling-video/o3/pro/reference-to-video`
  price: For every second of video you generated, you will be charged $0.112
    (audio off) or $0.14 (audio on). For example, a 5s video with audio on will
    cost $0.70
  in: none required | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1 |
- `fal-ai/kling-video/o3/standard/image-to-video`: Kling O3 Image to Video [Pro]
  price: For every second of video you generated, you will be charged $0.084
    (audio off) or $0.112 (audio on). For example, a 5s video with audio on will
    cost $0.56.
  in: image_url* | prompt maxlen 2500 | duration 3/4/5/6/7/8/9/10/11/12/13/14/15
    | image_url: Max file size: 50.0MB, Min width: 300px, Min height: 300px
- `fal-ai/kling-video/o3/standard/reference-to-video`
  price: For every second of video you generated, you will be charged $0.084
    (audio off) or $0.112 (audio on). For example, a 5s video with audio on will
    cost $0.56.
  in: none required | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio 16:9/9:16/1:1 |
- `fal-ai/kling-video/v1/pro/ai-avatar`: Kling AI Avatar Pro
  price: not stated on the model page
  in: image_url*, audio_url*
- `fal-ai/kling-video/v1/standard/ai-avatar`: Kling AI Avatar
  price: not stated on the model page
  in: image_url*, audio_url*
- `fal-ai/kling-video/v2.5-turbo/pro/image-to-video`: Kling Video
  price: For 5s video your request will cost $0.35. For every additional second
    you will be charged $0.07.
  in: image_url*, prompt* | prompt maxlen 2500 | duration 5/10
- `fal-ai/kling-video/v2.5-turbo/standard/image-to-video`: Kling Video
  price: For 5s video your request will cost $0.21. For every additional second
    you will be charged $0.042.
  in: image_url*, prompt* | prompt maxlen 2500 | duration 5/10 | image_url: Max
    file size: 10.0MB, Min width: 300px, Min height: 300px, Min aspect
- `fal-ai/kling-video/v2.6/pro/image-to-video`: Kling Video v2.6 Image to Video
  price: Videos generated without audio cost $0.07 per second. Videos with
    native audio cost $0.14 per second, and videos with native audio and voice
    control cost $0.168 per (more on page)
  in: prompt*, start_image_url* | prompt maxlen 2500 | duration 5/10 |
    end_image_url: Max file size: 50.0MB, Min width: 300px, Min height: 300px,
- `fal-ai/kling-video/v3/4k/image-to-video`: Kling Video
  price: For every second of video you generated, you will be charged $0.42
    regardless of whether audio is on or off. For example, a 5s video will cost
    $2.10.
  in: start_image_url* | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | end_image_url: Max file size: 50.0MB, Min
- `fal-ai/kling-video/v3/pro/image-to-video`
  price: For every second of video you generated, you will be charged $0.112
    (audio off) or $0.168 (audio on), if voice control is used while generating
    audio you will be charged (more on page)
  in: start_image_url* | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | end_image_url: Max file size: 50.0MB, Min
- `fal-ai/kling-video/v3/standard/image-to-video`
  price: For every second of video you generated, you will be charged $0.084
    (audio off) or $0.126 (audio on), if voice control is used while generating
    audio you will be charged (more on page)
  in: start_image_url* | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | end_image_url: Max file size: 50.0MB, Min
- `fal-ai/kling-video/v3/turbo/pro/image-to-video`
  price: For every second of video you generate, you will be charged $0.14. For
    example, a 5s video will cost $0.70.
  in: image_url* | prompt maxlen 3072 | duration 3/4/5/6/7/8/9/10/11/12/13/14/15
    | image_url: Max file size: 50.0MB, Min width: 300px, Min height: 300px
- `fal-ai/kling-video/v3/turbo/standard/image-to-video`
  price: For every second of video you generate, you will be charged $0.112. For
    example, a 5s video will cost $0.56
  in: image_url* | prompt maxlen 3072 | duration 3/4/5/6/7/8/9/10/11/12/13/14/15
    | image_url: Max file size: 50.0MB, Min width: 300px, Min height: 300px
- `fal-ai/live-portrait`: Live Portrait
  price: not stated on the model page
  in: video_url*, image_url*
- `fal-ai/longcat-video/distilled/image-to-video/480p`: LongCat Video Distilled
  price: Costs $0.005 per generated second of video. Generated seconds are
    calculated at 15 frames per second.
  in: image_url* | num_frames min 17; max 961 | fps min 1; max 60
- `fal-ai/longcat-video/distilled/image-to-video/720p`: LongCat Video Distilled
  price: Costs $0.01 per generated second of video. Generated seconds are
    calculated at 30 frames per second.
  in: image_url* | num_frames min 17; max 961 | fps min 1; max 60
- `fal-ai/longcat-video/image-to-video/480p`: LongCat Video
  price: Costs $0.025 per generated second of video. Generated seconds are
    calculated at 15 frames per second.
  in: image_url* | fps min 1; max 60 | num_frames min 17; max 961
- `fal-ai/longcat-video/image-to-video/720p`: LongCat Video
  price: Costs $0.04 per generated second of video. Generated seconds are
    calculated at 30 frames per second.
  in: image_url* | fps min 1; max 60 | num_frames min 17; max 961
- `fal-ai/ltx-2.3-22b/distilled/image-to-video`: LTX-2.3 22B Distilled
  price: Costs $0.001205 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: image_url*, prompt* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/distilled/image-to-video/lora`: LTX-2.3 22B Distilled
  price: Costs $0.001405 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: image_url*, prompt*, loras* | fps min 1; max 60 | num_frames min 9; max
    481
- `fal-ai/ltx-2.3-22b/image-to-video`: LTX-2.3 22B
  price: Costs $0.001605 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: image_url*, prompt* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/image-to-video/lora`: LTX-2.3 22B
  price: Costs $0.001805 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: loras*, image_url*, prompt* | fps min 1; max 60 | num_frames min 9; max
    481
- `fal-ai/ltx-2.3-quality/image-to-video`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: prompt*, image_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/image-to-video/lora`: Ltx 2.3 Quality
  price: Billing is calculated at $0.0027075 per megapixel of generated video,
    using width × height × frames ÷ 1,000,000 and rounding the total up to a
    whole megapixel. (more on page)
  in: prompt*, image_url*, loras* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/ingredient`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: prompt*, image_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3/image-to-video`: LTX 2.3 Video Pro
  price: Costs $0.08 per second for 1080p, $0.16 per second for 1440p or $0.32
    per second for 2160p.
  in: prompt*, image_url* | duration 6/8/10 | prompt maxlen 5000 | aspect_ratio
    auto/16:9/9:16 | resolution 1080p/1440p/2160p | fps 24/25/48/50
- `fal-ai/ltx-2.3/image-to-video/fast`: LTX 2.3 Video Fast
  price: Costs $0.06 per second for 1080p, $0.12 per second for 1440p or $0.24
    per second for 2160p.
  in: prompt*, image_url* | duration 6/8/10/12/14/16/18/20 | prompt maxlen 5000
    | aspect_ratio auto/16:9/9:16 | resolution 1080p/1440p/2160p | fps 24/25
- `fal-ai/ltx-video-13b-distilled/image-to-video`: LTX Video-0.9.7 13B Distilled
  price: Costs $0.04 per second of generated video (at 24 fps), and $0.08 per
    second if the detail pass is enabled.
  in: prompt*, image_url* | aspect_ratio 9:16/1:1/16:9/auto | num_frames min 9;
    max 1441 | resolution 480p/720p
- `fal-ai/ltx-video/image-to-video`: LTX Video (preview)
  price: not stated on the model page
  in: image_url*, prompt*
- `fal-ai/ltxv-13b-098-distilled/image-to-video`: LTX-Video 13B 0.9.8 Distilled
  price: Costs $0.02 per second, billed at 24 frames per second. For $1 you can
    generate 50 seconds of video. Enabling `detail_pass` will double the billed
    seconds.
  in: image_url*, prompt* | resolution 480p/720p | aspect_ratio
    9:16/1:1/16:9/auto | num_frames min 9; max 1441
- `fal-ai/minimax/hailuo-02-fast/image-to-video`: Minimax
  price: Estimated pricing is $0.017 per second of video generated at 512p. For
    example, 6 seconds would cost approximately $0.102.
  in: prompt*, image_url* | prompt maxlen 2000 | duration 6/10
- `fal-ai/minimax/hailuo-02/pro/image-to-video`
  price: For each second of video generated, it will cost $0.08/sec. A single 6
    second video will cost $0.48/video.
  in: prompt*, image_url* | prompt maxlen 2000
- `fal-ai/minimax/hailuo-02/standard/image-to-video`
  price: For each second of video generated at 768P, it will cost $0.045/sec.
    For each second of video generated at 512P, it will cost roughly $0.017/sec.
    (more on page)
  in: prompt*, image_url* | prompt maxlen 2000 | resolution 512P/768P | duration
    6/10
- `fal-ai/minimax/hailuo-2.3-fast/pro/image-to-video`
  price: not stated on the model page
  in: prompt*, image_url* | prompt maxlen 2000
- `fal-ai/minimax/hailuo-2.3-fast/standard/image-to-video`
  price: Costs $0.19 per 6 second video generation, and $0.32 per 10 second
    video generation.
  in: prompt*, image_url* | prompt maxlen 2000 | duration 6/10
- `fal-ai/minimax/hailuo-2.3/pro/image-to-video`
  price: Costs $0.49 per video generation.
  in: prompt*, image_url* | prompt maxlen 2000
- `fal-ai/minimax/hailuo-2.3/standard/image-to-video`
  price: Costs $0.28 per 6 second video generation, and $0.56 per 10 second
    video generation.
  in: prompt*, image_url* | prompt maxlen 2000 | duration 6/10
- `fal-ai/minimax/video-01-director/image-to-video`
  price: not stated on the model page
  in: prompt*, image_url* | prompt maxlen 2000
- `fal-ai/minimax/video-01-live/image-to-video`: MiniMax (Hailuo AI) Video 01
  price: not stated on the model page
  in: prompt*, image_url* | prompt maxlen 2000
- `fal-ai/minimax/video-01-subject-reference`
  price: not stated on the model page
  in: prompt*, subject_reference_image_url* | prompt maxlen 2000
- `fal-ai/minimax/video-01/image-to-video`: MiniMax (Hailuo AI) Video 01
  price: not stated on the model page
  in: prompt*, image_url* | prompt maxlen 2000
- `fal-ai/ovi/image-to-video`: Ovi
  price: not stated on the model page
  in: prompt*, image_url*
- `fal-ai/pixverse/c1/image-to-video`: PixVerse C1 Image To Video
  price: Billing is calculated per second of video generated. Rates without
    audio / with audio are 360p: $0.030 / $0.040; 540p: $0.040 / $0.050; 720p:
    $0.050 / $0.065; (more on page)
  in: image_url*, prompt* | resolution 360p/540p/720p/1080p | duration min 1;
    max 15
- `fal-ai/pixverse/c1/reference-to-video`: PixVerse C1 Reference To Video
  price: Billing is calculated per second of video generated. Rates without
    audio / with audio are 360p: $0.030 / $0.040; 540p: $0.040 / $0.050; 720p:
    $0.050 / $0.065; (more on page)
  in: prompt*, image_references* | duration min 1; max 15 | aspect_ratio
    16:9/4:3/1:1/3:4/9:16/2:3/3:2/21:9 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/c1/transition`: PixVerse C1 Transition
  price: Billing is calculated per second of video generated. Rates without
    audio / with audio are 360p: $0.030 / $0.040; 540p: $0.040 / $0.050; 720p:
    $0.050 / $0.065; (more on page)
  in: first_image_url*, prompt*, end_image_url* | duration min 1; max 15 |
    aspect_ratio 16:9/4:3/1:1/3:4/9:16/2:3/3:2/21:9 | resolution
- `fal-ai/pixverse/swap`: PixVerse Swap
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. If input video duration is greater than 5 s the
    cost will double. (more on page)
  in: video_url*, image_url* | resolution 360p/540p/720p
- `fal-ai/pixverse/v3.5/effects`: PixVerse V3.5 Effects
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: effect*, image_url* | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v3.5/image-to-video`: PixVerse V3.5 Image To Video
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: prompt*, image_url* | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v3.5/image-to-video/fast`: PixVerse V3.5 Image To Video Fast
  price: For 5s video your request will cost $0.30 for 360p and 540p, $0.40 for
    720p and $0.80 for 1080p. (more on page)
  in: image_url*, prompt* | resolution 360p/540p/720p
- `fal-ai/pixverse/v3.5/transition`: PixVerse V3.5 Transition
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: first_image_url*, end_image_url*, prompt* | aspect_ratio
    16:9/4:3/1:1/3:4/9:16 | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v4.5/effects`: PixVerse V4.5 Effects
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: effect*, image_url* | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v4.5/image-to-video`: PixVerse V4.5 Image To Video
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: prompt*, image_url* | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v4.5/image-to-video/fast`: PixVerse V4.5 Image To Video Fast
  price: For 5s video your request will cost $0.30 for 360p and 540p, $0.40 for
    720p and $0.80 for 1080p. (more on page)
  in: prompt*, image_url* | resolution 360p/540p/720p
- `fal-ai/pixverse/v4.5/transition`: PixVerse V4.5 Transition
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: first_image_url*, end_image_url*, prompt* | aspect_ratio
    16:9/4:3/1:1/3:4/9:16 | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v4/effects`: PixVerse V4 Effects
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: effect*, image_url* | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v4/image-to-video`: PixVerse V4 Image To Video
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: prompt*, image_url* | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v4/image-to-video/fast`: PixVerse V4 Image To Video Fast
  price: For 5s video your request will cost $0.30 for 360p and 540p, $0.40 for
    720p and $0.80 for 1080p. (more on page)
  in: prompt*, image_url* | resolution 360p/540p/720p
- `fal-ai/pixverse/v5.5/effects`: PixVerse V5.5 Effects
  price: Video costs $0.20 for 360p and 540p, $0.267 for 720p and $0.533 for
    1080p for a 5-second video. 8-second videos cost $0.40, $0.533 and $1.067.
    (more on page)
  in: effect*, image_url* | duration 5/8/10 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v5.5/image-to-video`: PixVerse V5.5 Image To Video
  price: Video costs $0.20 for 360p and 540p, $0.267 for 720p and $0.533 for
    1080p for a 5-second single clip without audio. 8-second videos cost $0.40,
    $0.533 and $1.067. (more on page)
  in: prompt*, image_url* | duration 5/8/10 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v5.5/transition`: PixVerse V5.5 Transition
  price: Video costs $0.20 for 360p and 540p, $0.267 for 720p and $0.533 for
    1080p for a 5-second video without audio. 8-second videos cost $0.40, $0.533
    and $1.067. (more on page)
  in: first_image_url*, end_image_url*, prompt* | aspect_ratio
    16:9/4:3/1:1/3:4/9:16 | duration 5/8/10 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v5.6/image-to-video`: PixVerse V5.6 Image To Video
  price: Video costs $0.156 for 360p and 540p, $0.20 for 720p and $0.333 for
    1080p for a 5-second video without audio. 8-second videos cost $0.311, $0.40
    and $0.667. (more on page)
  in: prompt*, image_url* | duration 5/8/10 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v5.6/transition`: PixVerse V5.6 Transition
  price: Video costs $0.156 for 360p and 540p, $0.20 for 720p and $0.333 for
    1080p for a 5-second video without audio. 8-second videos cost $0.311, $0.40
    and $0.667. (more on page)
  in: first_image_url*, end_image_url*, prompt* | aspect_ratio
    16:9/4:3/1:1/3:4/9:16 | duration 5/8/10 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v5/effects`: PixVerse V5 Effects
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For 8s video it will cost $0.30 for 360p and 540p
    and $0.40 for 720p; (more on page)
  in: effect*, image_url* | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v5/image-to-video`: PixVerse V5 Image To Video
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: prompt*, image_url* | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v5/transition`: PixVerse V5 Transition
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: first_image_url*, end_image_url*, prompt* | aspect_ratio
    16:9/4:3/1:1/3:4/9:16 | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/v6/image-to-video`: PixVerse V6 Image To Video
  price: Billing is calculated per second of video generated. Rates without
    audio / with audio are 360p: $0.025 / $0.035; 540p: $0.035 / $0.045; 720p:
    $0.045 / $0.060; (more on page)
  in: prompt*, image_url* | duration min 1; max 15 | resolution
    360p/540p/720p/1080p
- `fal-ai/pixverse/v6/transition`: PixVerse V6 Transition
  price: Billing is calculated per second of video generated. Rates without
    audio / with audio are 360p: $0.025 / $0.035; 540p: $0.035 / $0.045; 720p:
    $0.045 / $0.060; (more on page)
  in: first_image_url*, end_image_url*, prompt* | aspect_ratio
    16:9/4:3/1:1/3:4/9:16/2:3/3:2/21:9 | duration min 1; max 15 | resolution
- `fal-ai/sync-lipsync/v3/image-to-video`: sync-3 Avatar Image to Video
  price: Costs $0.1333 per output second.
  in: image_url*, audio_url*
- `fal-ai/veo3.1/fast/first-last-frame-to-video`: Veo 3.1 Fast
  price: For every second of video you generate you will be charged $0.10
    without audio or $0.15 with audio for 720p or 1080p. (more on page)
  in: last_frame_url*, prompt*, first_frame_url* | aspect_ratio auto/16:9/9:16 |
    duration 4s/6s/8s | prompt maxlen 20000 | resolution 720p/1080p/4k
- `fal-ai/veo3.1/fast/image-to-video`: Veo 3.1 Fast
  price: For every second of video you generate you will be charged $0.10
    without audio or $0.15 with audio for 720p or 1080p. (more on page)
  in: image_url*, prompt* | duration 4s/6s/8s | prompt maxlen 20000 | resolution
    720p/1080p/4k | aspect_ratio auto/16:9/9:16
- `fal-ai/veo3.1/fast/reference-to-video`: Veo 3.1 Fast
  price: For every second of video you generated, you will be charged $0.10
    (audio off) or $0.15 (audio on). For example, a 5s video with audio on will
    cost $0.75.
  in: image_urls*, prompt* | prompt maxlen 20000 | resolution 720p/1080p/4k |
    aspect_ratio 16:9/9:16
- `fal-ai/veo3.1/first-last-frame-to-video`: Veo 3.1
  price: For every second of video you generate you will be charged $0.20
    without audio or $0.40 with audio for 720p or 1080p. (more on page)
  in: last_frame_url*, prompt*, first_frame_url* | aspect_ratio auto/16:9/9:16 |
    duration 4s/6s/8s | prompt maxlen 20000 | resolution 720p/1080p/4k
- `fal-ai/veo3.1/image-to-video`: Veo 3.1
  price: For every second of video you generate you will be charged $0.20
    without audio or $0.40 with audio for 720p or 1080p. (more on page)
  in: image_url*, prompt* | duration 4s/6s/8s | prompt maxlen 20000 | resolution
    720p/1080p/4k | aspect_ratio auto/16:9/9:16
- `fal-ai/veo3.1/lite/first-last-frame-to-video`: Veo3.1 Lite FLF
  price: For every second of video you generate you will be charged $0.05 for
    720p with audio, $0.03 for 720p without audio, $0.08 for 1080p with audio or
    $0.05 for 1080p without (more on page)
  in: last_frame_url*, prompt*, first_frame_url* | aspect_ratio auto/16:9/9:16 |
    duration 4s/6s/8s | prompt maxlen 20000 | resolution 720p/1080p
- `fal-ai/veo3.1/lite/image-to-video`: Veo3.1 Lite Image to Video
  price: For every second of video you generate you will be charged $0.05 for
    720p with audio, $0.03 for 720p without audio, $0.08 for 1080p with audio or
    $0.05 for 1080p without (more on page)
  in: image_url*, prompt* | duration 4s/6s/8s | prompt maxlen 20000 | resolution
    720p/1080p | aspect_ratio auto/16:9/9:16
- `fal-ai/veo3.1/reference-to-video`: Veo 3.1
  price: For every second of video you generate you will be charged $0.20
    without audio or $0.40 with audio for 720p or 1080p. (more on page)
  in: image_urls*, prompt* | prompt maxlen 20000 | resolution 720p/1080p/4k |
    aspect_ratio 16:9/9:16
- `fal-ai/veo3/fast/image-to-video`: Veo 3 Fast [Image to Video]
  price: For every second of video you generated, you will be charged $0.10
    (audio off) or $0.15 (audio on). For example, a 5s video with audio on will
    cost $0.75.
  in: prompt*, image_url* | prompt maxlen 20000 | duration 4s/6s/8s |
    aspect_ratio auto/16:9/9:16 | resolution 720p/1080p
- `fal-ai/veo3/image-to-video`: Veo3
  price: For every second of video you generated, you will be charged $0.20
    (audio off) or $0.40 (audio on). For example, a 5s video with audio on will
    cost $2.
  in: prompt*, image_url* | prompt maxlen 20000 | duration 4s/6s/8s |
    aspect_ratio auto/16:9/9:16 | resolution 720p/1080p
- `fal-ai/vidu/image-to-video`: Vidu Image to Video
  price: For 4s video your request will cost $0.20.
  in: prompt*, image_url* | prompt maxlen 1500
- `fal-ai/vidu/q1/image-to-video`: Vidu Image to Video
  price: For 5s video your request will cost $0.40.
  in: prompt*, image_url* | prompt maxlen 1500
- `fal-ai/vidu/q1/reference-to-video`: Vidu
  price: For 5s video your request will cost $0.40.
  in: reference_image_urls*, prompt* | aspect_ratio 16:9/9:16/1:1 | prompt
    maxlen 1500
- `fal-ai/vidu/q1/start-end-to-video`: Vidu Start End to Video
  price: For 4s video your request will cost $0.40.
  in: prompt*, start_image_url*, end_image_url* | prompt maxlen 1500
- `fal-ai/vidu/q2/image-to-video/pro`: Vidu
  price: For 720 p your video request would cost $0.10 along with a $0.05 for
    every video second. For 1080 p each request will cost $0.30 along with $0.10
    for every video second.
  in: prompt*, image_url* | resolution 720p/1080p | duration 2/3/4/5/6/7/8 |
    prompt maxlen 3000
- `fal-ai/vidu/q2/image-to-video/turbo`: Vidu
  price: For 720 p each video second will cost $0.05. For 1080 p each request
    will cost $0.20 along with $0.05 for every video second.
  in: prompt*, image_url* | resolution 720p/1080p | duration 2/3/4/5/6/7/8 |
    prompt maxlen 3000
- `fal-ai/vidu/q2/reference-to-video/pro`: Vidu
  price: The model will cost $0.10 for every 360p video, $0.20 for every 520p
    video, $0.30 for 720 p video. (more on page)
  in: prompt* | resolution 540p/720p/1080p | duration min 1; max 8 | prompt
    maxlen 2000
- `fal-ai/vidu/q3/image-to-video`: Vidu
  price: Costs $0.07 per video second for 360p and 540 p, cost will be 2.2x for
    720p and 1080p resolution.
  in: image_url* | resolution 360p/540p/720p/1080p | duration min 1; max 16 |
    prompt maxlen 2000
- `fal-ai/vidu/q3/image-to-video/turbo`: Vidu
  price: Costs $0.035 per video second for 360p and 540 p, cost will be 2.2x for
    720p and 1080p resolution.
  in: image_url* | resolution 360p/540p/720p/1080p | duration min 1; max 16 |
    prompt maxlen 2000
- `fal-ai/vidu/q3/reference-to-video/mix`: Vidu
  price: Costs $0.07 per video second for 360p and 540 p, cost will be 2.2x for
    720p and 1080p resolution.
  in: reference_image_urls*, prompt* | resolution 360p/540p/720p/1080p |
    duration min 1; max 16 | aspect_ratio 16:9/9:16/4:3/3:4/1:1 | prompt maxlen
- `fal-ai/vidu/q4/image-to-video`: Vidu Q4
  price: Billing is calculated per second of video generated: $0.0315 at 540p,
    $0.0665 at 720p, $0.084 at 1080p, $0.133 at 2K, and $0.273 at 4K. (more on
    page)
  in: image_url* | duration min 3; max 16 | prompt maxlen 5000 | resolution
    540p/720p/1080p/2K/4K
- `fal-ai/vidu/q4/reference-to-video`: Vidu Q4 Reference to Video
  price: Billing is calculated per second of video generated: $0.0315 at 540p,
    $0.0665 at 720p, $0.084 at 1080p, $0.133 at 2K, and $0.273 at 4K. (more on
    page)
  in: prompt* | resolution 540p/720p/1080p/2K/4K | duration min 3; max 16 |
    aspect_ratio 16:9/9:16/4:3/3:4/1:1 | prompt maxlen 5000
- `fal-ai/vidu/reference-to-video`: Vidu Reference to Video
  price: For 4s video your request will cost $0.40.
  in: reference_image_urls*, prompt* | aspect_ratio 16:9/9:16/1:1 | prompt
    maxlen 1500
- `fal-ai/vidu/start-end-to-video`: Vidu Start-End to Video
  price: For 4s video your request will cost $0.20.
  in: prompt*, start_image_url*, end_image_url* | prompt maxlen 1500
- `fal-ai/vidu/template-to-video`: Vidu Template to Video
  price: Standard templates will cost $0.20, Premium templates will cost $0.30,
    and Advanced templates will cost $0.50.
  in: input_image_urls* | aspect_ratio 16:9/9:16
- `fal-ai/wan-25-preview/image-to-video`: Wan 2.5 Image to Video
  price: Costs $0.05 per second for 480p, $0.10 per second for 720p, $0.15 per
    second for 1080p.
  in: prompt*, image_url* | resolution 480p/720p/1080p | duration 5/10
- `fal-ai/wan/v2.7/image-to-video`: Wan
  price: Costs $0.10 per second for 720p resolution. For 1080p your request will
    cost $0.15 per second.
  in: none required | duration 2/3/4/5/6/7/8/9/10/11/12/13/14/15 | resolution
    720p/1080p | video_url: Max file size: 100.0MB, Min duration: 2s, Max dura
- `fal-ai/wan/v2.7/reference-to-video`: Wan 2.7 Reference to Video
  price: Costs $0.10 per second. When video inputs are provided, billing
    duration is calculated as input video duration + output video duration.
    (more on page)
  in: prompt* | resolution 720p/1080p | duration 2/3/4/5/6/7/8/9/10 |
    aspect_ratio 16:9/9:16/1:1/4:3/3:4 | reference_video_urls: Max file size:
- `google/gemini-omni-flash/image-to-video`: Gemini Omni Flash
  price: Billing is based on total token consumption. Input tokens
    (text/audio/video) cost $1.875 per 1 million tokens. Output tokens cost
    $21.875 per 1 million tokens. (more on page)
  in: image_url*, prompt* | prompt maxlen 20000 | duration min 3; max 10 |
    aspect_ratio 16:9/9:16
- `google/gemini-omni-flash/reference-to-video`: Gemini Omni Flash
  price: Billing is based on total token consumption. Input tokens
    (text/audio/video) cost $1.875 per 1 million tokens. Output tokens cost
    $21.875 per 1 million tokens. (more on page)
  in: prompt*, image_urls* | prompt maxlen 20000 | duration min 3; max 10 |
    aspect_ratio 16:9/9:16
- `google/gemini-omni-flash/v1.1/image-to-video`
  price: Billing is calculated per second of output video, by resolution. For
    360p, your request will cost $0.03 per second; for 720p, $0.10 per second;
    (more on page)
  in: prompt*, image_url* | prompt maxlen 20000 | duration min 3; max 10 |
    resolution 360p/720p/1080p/4k | aspect_ratio 16:9/9:16
- `google/gemini-omni-flash/v1.1/reference-to-video`
  price: Billing is calculated per second of output video, by resolution. For
    360p, your request will cost $0.03 per second; for 720p, $0.10 per second;
    (more on page)
  in: prompt* | prompt maxlen 20000 | duration min 3; max 10 | aspect_ratio
    16:9/9:16 | resolution 360p/720p/1080p/4k
- `google/gemini-omni-flash/v1.2/image-to-video`
  price: Billing is calculated per second of output video, by resolution. For
    360p, your request will cost $0.0273 per second; for 720p, $0.0819 per
    second; (more on page)
  in: image_url*, prompt* | duration min 3; max 15 | resolution
    360p/720p/1080p/4k | aspect_ratio 16:9/9:16 | prompt maxlen 20000
- `google/gemini-omni-flash/v1.2/reference-to-video`
  price: Billing is calculated per second of output video, by resolution. For
    360p, your request will cost $0.0273 per second; for 720p, $0.0819 per
    second; (more on page)
  in: prompt* | duration min 3; max 15 | resolution 360p/720p/1080p/4k |
    aspect_ratio 16:9/9:16 | prompt maxlen 20000
- `heygen/avatar-6/image-to-video`: HeyGen Avatar 6 Image to Video
  price: Billing is calculated per second of video generated, at $0.10 per
    second for 1080p and $0.145 per second for 2K. Video length follows the
    input speech audio. (more on page)
  in: audio_url*, image_url* | resolution 1080p/2k
- `heygen/avatar-6/turbo/image-to-video`: HeyGen Avatar 6 Turbo Image to Video
  price: Billing is calculated per second of video generated, at $0.05 per
    second for 1080p and $0.0875 per second for 2K. Video length follows the
    input speech audio. (more on page)
  in: audio_url*, image_url* | resolution 1080p/2k
- `heygen/heygen-video/image-to-video`: HeyGen Video Image to Video
  price: Video costs $0.02 per second at 480p, $0.035 per second at 768p, and
    $0.075 per second at 1080p and 2K.
  in: prompt*, image_url* | resolution 480p/768p/1080p/2k | prompt maxlen 32000
    | duration min 5; max 30
- `heygen/heygen-video/reference-to-video`: HeyGen Video Reference to Video
  price: Video costs $0.025 per second at 480p, $0.05 at 768p, $0.08 at 1080p
    and $0.095 at 2K.
  in: prompt* | aspect_ratio adaptive/21:9/16:9/4:3/1:1/3:4/9:16 | prompt maxlen
    32000 | resolution 480p/768p/1080p/2k | duration min 5; max 30
- `kling/v4/flash/image-to-video`: Kling 4.0 Flash Image to Video
  price: Video costs $0.094 per second at 720p.
  in: start_image_url* | prompt maxlen 26000 | duration min 3; max 20 |
    resolution 720p
- `kling/v4/image-to-video`: Kling 4.0 Image to Video
  price: Each second of output costs $0.157 at 720p, $0.235 at 1080p, or $0.549
    at 4K. HDR adds $0.047 per output second at 1080p or $0.078 per output
    second at 4K. (more on page)
  in: start_image_url* | prompt maxlen 26000 | duration min 3; max 30 |
    resolution 720p/1080p/4k | middle_image_urls: Max file size: 30.0MB, Min
- `lightricks/ltx-2.5/image-to-video/fast`: LTX 2.5 Image to Video Fast
  price: Billing is calculated per second of video generated: $0.09 at 720p,
    $0.13 at 1080p, $0.19 at 1440p, and $0.30 at 4K. Native audio is included at
    every resolution. (more on page)
  in: image_url*, prompt* | aspect_ratio auto/16:9/9:16 | fps 24/25/48/50 |
    resolution 720p/1080p/1440p/2160p | prompt maxlen 5000 | duration 6/8/10/12/
- `lightricks/ltx-2.5/image-to-video/pro`: LTX 2.5 Image to Video Pro
  price: Costs $0.12 per second for 720p or $0.17 per second for 1080p.
  in: image_url*, prompt* | aspect_ratio auto/16:9/9:16 | fps 24/25/50 |
    resolution 720p/1080p | prompt maxlen 5000 | duration 6/8/10/auto
- `luma/agent/ray/v3.2/image-to-video`: Luma Ray 3.2 Image to Video
  price: For 5s video your request will cost $0.15 for 540p, $0.30 for 720p and
    $1.20 for 1080p. 10s is not available for image-to-video (start-frame
    requirement). (more on page)
  in: prompt* | aspect_ratio 3:4/4:3/1:1/9:16/16:9/21:9 | prompt maxlen 6000 |
    resolution 540p/720p/1080p | duration 5s/10s
- `minimax/h3-max-turbo/image-to-video`: H3 Max Turbo Image to Video
  price: Billing is calculated per second of generated video. Video costs $0.025
    per second at 480p, $0.04 per second at 768p and $0.08 per second at 1080p.
    (more on page)
  in: prompt*, prompt_expansion_mode* | prompt maxlen 50000 | resolution
    480P/768P/1080P | duration min 0.92; max 15
- `minimax/h3-max-turbo/reference-to-video`: H3 Max Turbo Reference to Video
  price: Billing is calculated per second of output video, plus reference inputs
    beyond the included allowance. (more on page)
  in: prompt*, prompt_expansion_mode* | prompt maxlen 50000 | resolution
    480P/768P/1080P | aspect_ratio adaptive/21:9/16:9/4:3/1:1/3:4/9:16 |
- `minimax/h3-max/camera-controls`: H3 Max Camera Controls
  price: Billing is calculated per second of generated video. Video costs $0.05
    per second at 480p, $0.08 per second at 768p and $0.16 per second at 1080p.
    (more on page)
  in: image_url*, prompt_expansion_mode* | prompt maxlen 50000 | resolution
    480P/768P/1080P | duration min 0.92; max 15
- `minimax/h3-max/image-to-video`: H3 Max Image to Video
  price: Billing is calculated per second of generated video. Video costs $0.05
    per second at 480p, $0.08 per second at 768p and $0.16 per second at 1080p.
    (more on page)
  in: prompt*, prompt_expansion_mode* | prompt maxlen 50000 | resolution
    480P/768P/1080P | duration min 0.92; max 15
- `minimax/h3-max/lip-sync/image-to-video`: H3 Max Lip Sync Image to Video
  price: Billing is calculated per second of generated video. Video costs $0.05
    per second at 480p, $0.08 per second at 768p, $0.16 per second at 1080p, and
    $0.32 per second at (more on page)
  in: audio_url*, image_url* | resolution 480P/768P/1080P/2K
- `minimax/h3-max/reference-to-video`: H3 Max Reference to Video
  price: Billing uses the requested output duration at $0.05 per second for
    480p, $0.08 for 768p, and $0.16 for 1080p. (more on page)
  in: prompt*, prompt_expansion_mode* | prompt maxlen 50000 | duration min 0.92;
    max 15 | resolution 480P/768P/1080P | aspect_ratio adaptive/21:9/16:9/4
- `minimax/h3/image-to-video`: MiniMax H3 Image to Video
  price: Video costs $0.05 per second at 480p, $0.06 per second at 768p, $0.13
    per second at 2K and $0.16 per second at 4K.
  in: prompt* | prompt maxlen 50000 | duration min 5; max 15 | resolution
    480P/768P/2K/4K
- `minimax/h3/image-to-video/lora`: MiniMax H3 Image to Video LoRA
  price: Video costs $0.0625 per second at 480p, $0.075 per second at 768p,
    $0.1625 per second at 2K and $0.20 per second at 4K.
  in: prompt*, loras* | prompt maxlen 50000 | duration min 5; max 15 |
    aspect_ratio adaptive/21:9/16:9/4:3/1:1/3:4/9:16 | resolution
- `minimax/h3/reference-to-video`: MiniMax H3 Reference to Video
  price: Video costs $0.05 per second at 480p, $0.06 per second at 768p, $0.13
    per second at 2K and $0.16 per second at 4K; (more on page)
  in: prompt* | prompt maxlen 50000 | resolution 480P/768P/2K/4K | duration min
    5; max 15 | aspect_ratio adaptive/21:9/16:9/4:3/1:1/3:4/9:16
- `pixelcut/looping-video`: Pixelcut Looping Video
  price: $0.08 per second at 480p, $0.16 per second at 768p, and $0.32 per
    second at 1080p
  in: image_url* | duration min 5; max 15 | prompt maxlen 4000 | resolution
    480p/768p/1080p
- `pixverse/v6/max/image-to-video`: PixVerse V6 Max Image To Video
  price: Billing is calculated per second of video generated. For 360p, your
    request will cost $0.054 per second without audio and $0.081 with audio;
    (more on page)
  in: prompt*, image_url* | duration min 1; max 15 | resolution
    360p/540p/720p/1080p
- `sand-ai/magi-2/image-to-video`: Magi 2 Image to Video
  price: Billing is calculated per requested second of video. 1080p video costs
    $0.10 per second. A 5-second video costs $0.50.
  in: image_url* | duration min 4; max 30 | prompt maxlen 15000 | aspect_ratio
    21:9/16:9/4:3/1:1/3:4/9:16
- `sand-ai/magi-2/reference-to-video`: Magi 2 Reference to Video
  price: Billing is calculated per requested second of video. 1080p video costs
    $0.10 per second. A 5-second video costs $0.50. Reference images, videos and
    audio are not billed.
  in: none required | duration min 4; max 30 | prompt maxlen 15000 |
    aspect_ratio 21:9/16:9/4:3/1:1/3:4/9:16
- `tbc/mischief-1/image-to-video`: Mischief 1
  price: Billing is calculated per second of video generated. For 480p, the cost
    is $0.005 per second; for 720p, $0.01 per second. (more on page)
  in: image_url*, prompt* | resolution 480p/720p | duration 3/5 | prompt maxlen
    2000
- `veed/fabric-1.0`: Fabric 1.0
  price: 480p - $0.08 per second, 720p - $0.15 per second
  in: resolution*, image_url*, audio_url* | resolution 720p/480p
- `veed/fabric-1.0/fast`: Fabric 1.0 Fast
  price: 480p - $0.10 per second, 720p - $0.20 per second
  in: resolution*, image_url*, audio_url* | resolution 720p/480p
- `wan/v2.6/image-to-video`: Wan v2.6 Image to Video
  price: Costs $0.10 per second for 720p, $0.15 per second for 1080p.
  in: image_url*, prompt* | duration 5/10/15 | resolution 720p/1080p
- `wan/v2.6/image-to-video/flash`: V2.6
  price: Costs $0.05 per second for 720p, $0.075 per second for 1080p.
  in: image_url*, prompt* | resolution 720p/1080p | duration 5/10/15
- `xai/grok-imagine-video/image-to-video`: Grok Imagine Video
  price: A 6s 480p video will cost $0.302 ($0.05 per second of 480p video +
    $0.002 for image input). (more on page)
  in: image_url*, prompt* | aspect_ratio auto/16:9/4:3/3:2/1:1/2:3/3:4/9:16 |
    resolution 480p/720p | duration min 1; max 15 | prompt maxlen 4096
- `xai/grok-imagine-video/reference-to-video`: Grok Imagine Reference to Video
  price: A 6s 480p video will cost $0.302 ($0.05 per second of 480p video +
    $0.002 for image input). (more on page)
  in: reference_image_urls*, prompt* | aspect_ratio
    16:9/4:3/3:2/1:1/2:3/3:4/9:16 | resolution 480p/720p | duration min 1; max
- `xai/grok-imagine-video/v1.5/image-to-video`: Grok Imagine Video 1.5
  price: Priced per second of output video, by resolution: 480p at $0.08/sec,
    720p at $0.14/sec, 1080p at $0.25/sec. (more on page)
  in: image_url*, prompt* | duration min 1; max 15 | prompt maxlen 4096 |
    resolution 480p/720p/1080p
- `xai/grok-imagine-video/v1.5/lite/image-to-video`
  price: Priced per second of output video and per input image, by resolution:
    480p at $0.02/sec, 720p at $0.03/sec, 1080p at $0.14/sec. Each input image
    costs $0.01. (more on page)
  in: image_url*, prompt* | duration min 1; max 15 | prompt maxlen 4096 |
    resolution 480p/720p/1080p
- `xai/grok-imagine-video/v1.5/reference-to-video`
  price: Priced per second of output video, by resolution: 480p at $0.08/sec,
    720p at $0.14/sec. A 5-second 480p clip costs $0.40; 720p costs $0.70. (more
    on page)
  in: reference_image_urls*, prompt* | aspect_ratio
    16:9/4:3/3:2/1:1/2:3/3:4/9:16/21:9/5:2 | resolution 480p/720p | duration min

## Film from film (video-to-video, 174 endpoints)

- `alibaba/happy-horse/video-edit`: Happy Horse Video Edit
  price: For every second of 720p video you generated, you will be charged
    $0.28/second ($0.14 per input second and $0.14 per output second). (more on
    page)
  in: video_url*, prompt* | resolution 720p/1080p
- `alibaba/happy-wan/edit-video`: HappyWan Edit Video
  price: Billing includes the edited output, source video, and any additional
    reference video, all charged at the output resolution: $0.05/sec at 480p,
    $0.10/sec at 720p, and (more on page)
  in: prompt*, video_url* | prompt maxlen 25000 | resolution 480p/720p/1080p
- `alibaba/happy-wan/extend-video`: HappyWan Extend Video
  price: Billing includes the new segment, source video, and any additional
    reference video, all charged at the output resolution: $0.05/sec at 480p,
    $0.10/sec at 720p, and (more on page)
  in: prompt*, video_url* | resolution 480p/720p/1080p | prompt maxlen 25000 |
    duration min 2; max 45
- `alibaba/happy-wan/prime/edit-video`: HappyWan Prime Edit Video
  price: Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and
    $0.28/sec at 1080p. (more on page)
  in: prompt*, video_url* | prompt maxlen 25000 | resolution 480p/720p/1080p
- `alibaba/happy-wan/prime/extend-video`: HappyWan Prime Extend Video
  price: Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and
    $0.28/sec at 1080p. (more on page)
  in: prompt*, video_url* | resolution 480p/720p/1080p | prompt maxlen 25000 |
    duration min 2; max 45
- `alibaba/happy-wan/us/prime/extend-video`: HappyWan Prime US Extend Video
  price: Generated video costs $0.068/sec at 480p, $0.14/sec at 720p, and
    $0.28/sec at 1080p. (more on page)
  in: prompt*, video_url* | resolution 480p/720p/1080p | prompt maxlen 25000 |
    duration min 2; max 45
- `alibaba/wan-3.0-prime/reference-to-video`: Wan 3.0 Prime
  price: Billing is calculated per second of video generated: $0.068 at 480p,
    $0.14 at 720p, or $0.28 at 1080p. For example, a 5-second video at 720p
    costs $0.70. (more on page)
  in: none required | duration min 2; max 30 | prompt maxlen 20000 |
    aspect_ratio adaptive/16:9/4:3/1:1/3:4/9:16 | resolution 480p/720p/1080p
- `alibaba/wan-3.0/reference-to-video`: Wan 3.0
  price: For every second of video you generate, you will be charged $0.05 480p,
    $0.10 720p, or $0.20 1080p. For example, a 5s video at 720p will cost $0.50.
    (more on page)
  in: none required | duration min 2; max 30 | prompt maxlen 20000 | resolution
    480p/720p/1080p | aspect_ratio adaptive/16:9/4:3/1:1/3:4/9:16
- `blackforestlabs/flux-3/draft-enhance`: Flux 3 Draft Enhance
  price: Your request will be charged at $0.29 per second of the enhanced video
    (full-quality 1080p render). Synchronized audio is included at no extra
    cost.
  in: draft_cache_url*
- `blackforestlabs/flux-3/edit-video`: Flux 3 FAST Edit Video
  price: Your request will be charged at $0.03 per second of generated video
    (720p).
  in: prompt*, video_url* | prompt maxlen 4096
- `blackforestlabs/flux-3/extend-video`: Flux 3 Extend Video
  price: Your request will be charged at $0.41 per second of generated video at
    720p, and $0.53 per second at 1080p.
  in: video_url*, prompt* | resolution 720p/1080p/1440p/2160p | duration
    auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20 | aspect_ratio
- `blackforestlabs/flux-3/extend-video/draft`: Flux 3 Extend Video Draft
  price: Your request will be charged at $0.12 per second of generated draft
    video (720p).
  in: video_url*, prompt* | aspect_ratio auto/21:9/2:1/16:9/4:3/1:1/3:4/9:16 |
    duration auto/5/6/7/8/9/10/11/12/13/14/15/16/17/18/19/20
- `blackforestlabs/flux-video-upscale`: Flux Video Upscale
  price: Billing is calculated per second of output video, by resolution and
    mode. (more on page)
  in: video_url*
- `bria/bria_video_eraser/erase/keypoints`: Bria Video Eraser
  price: not stated on the model page
  in: keypoints*, video_url*
- `bria/bria_video_eraser/erase/mask`: Bria Video Eraser Erase Mask
  price: not stated on the model page
  in: mask_video_url*, video_url*
- `bria/bria_video_eraser/erase/prompt`: Bria Video Eraser
  price: not stated on the model page
  in: prompt*, video_url*
- `bria/video/background-removal`: Video
  price: Costs $0.14 per second.
  in: video_url*
- `bria/video/background-removal/green-screen-despill`: Video
  price: not stated on the model page
  in: video_url*
- `bria/video/background-removal/realtime`: Bria's VRMBG 3.0 Realtime
  price: Costs $0.0042 per second.
  in: none required
- `bria/video/background-removal/v3`: Bria's VRMBG 3.0
  price: Costs $0.05 per second.
  in: video_url*
- `bria/video/erase/keypoints`: Video
  price: not stated on the model page
  in: keypoints*, video_url*
- `bria/video/erase/mask`: Video
  price: not stated on the model page
  in: mask_video_url*, video_url*
- `bria/video/erase/prompt`: Video
  price: not stated on the model page
  in: prompt*, video_url*
- `bria/video/increase-resolution`: Video
  price: not stated on the model page
  in: video_url*
- `bytedance/seed-audio-1.5/video-translation`: Seed Audio 1.5 Video Translation
  price: Video translation costs $0.90 per minute. A 1-minute video costs $0.90.
  in: target_language*, video_url*
- `bytedance/seedance-2.5/us/draft/complete`: Seedance 2.5 US Draft Complete
  price: Costs roughly $1.164 per second of generated video for 1080p and
    roughly $1.840 per second for 4K. (more on page)
  in: draft_id* | resolution 1080p/4k
- `cassetteai/video-sound-effects-generator`: Video Sound Effects Generator
  price: not stated on the model page
  in: video_url*
- `clarityai/crystal-video-upscaler`: Crystal Upscaler [Video]
  price: Pricing is $0.10 per megapixel per second. The total cost is multiplied
    based on the video’s frame rate (FPS), using 30-FPS increments: - Up to 30
    FPS → 1× multiplier - (more on page)
  in: video_url*
- `fal-ai/ben/v2/video`: Ben-Video-Bg-Rm
  price: not stated on the model page
  in: video_url*
- `fal-ai/birefnet/v2/video`: Birefnet
  price: not stated on the model page
  in: video_url*
- `fal-ai/bytedance-upscaler/upscale/video`: Bytedance Upscaler Upscale Video
  price: Upscaling to 1080p costs $0.0072/s, 2K costs $0.0144/s, 4K costs
    $0.0288/s, 6K costs $0.0574/s, and 8K costs $0.1148/s at a 30fps rate. (more
    on page)
  in: video_url*
- `fal-ai/bytedance/dreamactor/v2`: Bytedance Dreamactor V2
  price: not stated on the model page
  in: image_url*, video_url*
- `fal-ai/depth-anything-video`: Depth Anything Video
  price: Costs $0.04 per second of video.
  in: video_url* | resolution auto/360p/480p/720p/1080p
- `fal-ai/dwpose/video`: DWPose Pose Prediction
  price: Costs $0.0006 per compute second.
  in: video_url*
- `fal-ai/ffmpeg-api/compose`: FFmpeg API Compose
  price: not stated on the model page
  in: tracks*
- `fal-ai/ffmpeg-api/merge-audio-video`: Ffmpeg Api Merge Audio-Video
  price: not stated on the model page
  in: audio_url*, video_url*
- `fal-ai/ffmpeg-api/merge-videos`: Ffmpeg Api
  price: not stated on the model page
  in: video_urls*
- `fal-ai/film/video`: FILM
  price: Costs $0.0013 per compute second.
  in: video_url* | num_frames min 1; max 4 | fps min 1; max 60
- `fal-ai/heygen/v2/translate/precision`: Heygen
  price: Costs $0.1 per output video second.
  in: output_language*, video_url*
- `fal-ai/heygen/v2/translate/speed`: Heygen
  price: Costs $0.05 per output video second.
  in: output_language*, video_url*
- `fal-ai/heygen/v3/filler-word-removal`: Heygen
  price: Your request will be charged at $0.01 per second of the input video,
    with a minimum charge for 60 seconds. Credits are not deducted if no cuts
    take place.
  in: video_url*
- `fal-ai/heygen/v3/lipsync/precision`: Heygen Lipsync - Precision
  price: not stated on the model page
  in: video_url*, audio_url*
- `fal-ai/heygen/v3/lipsync/speed`: Heygen Lipsync - Speed
  price: not stated on the model page
  in: video_url*, audio_url*
- `fal-ai/kling-video/o1/standard/video-to-video/edit`
  price: not stated on the model page
  in: prompt*, video_url* | prompt maxlen 2500 | image_urls: Max file size:
    50.0MB, Min width: 300px, Min height: 300px, Min aspect
- `fal-ai/kling-video/o1/standard/video-to-video/reference`
  price: not stated on the model page
  in: prompt*, video_url* | prompt maxlen 2500 | duration 3/4/5/6/7/8/9/10 |
    aspect_ratio auto/16:9/9:16/1:1 | image_urls: Max file size: 50.0MB, Min wi
- `fal-ai/kling-video/o1/video-to-video/edit`: Kling O1 Edit Video [Pro]
  price: not stated on the model page
  in: prompt*, video_url* | prompt maxlen 2500 | image_urls: Max file size:
    50.0MB, Min width: 300px, Min height: 300px, Min aspect
- `fal-ai/kling-video/o1/video-to-video/reference`
  price: not stated on the model page
  in: prompt*, video_url* | prompt maxlen 2500 | duration 3/4/5/6/7/8/9/10 |
    aspect_ratio auto/16:9/9:16/1:1 | image_urls: Max file size: 50.0MB, Min wi
- `fal-ai/kling-video/o3/4k/video-to-video/edit`
  price: For every second of video you generated, you will be charged $0.42
    regardless of whether audio is on or off. For example, a 5s video will cost
    $2.10.
  in: prompt*, video_url* | prompt maxlen 2500 | image_urls: Max file size:
    50.0MB, Min width: 300px, Min height: 300px, Min aspect
- `fal-ai/kling-video/o3/4k/video-to-video/reference`
  price: For every second of video you generated, you will be charged $0.42
    regardless of whether audio is on or off. For example, a 5s video will cost
    $2.10.
  in: prompt*, video_url* | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio auto/16:9/9:16/1:1 |
- `fal-ai/kling-video/o3/pro/video-to-video/edit`: Kling O3 Edit Video [Pro]
  price: For every second of video you generated you will be charged $0.168 For
    example, a 5s video will cost $0.84.
  in: prompt*, video_url* | prompt maxlen 2500 | image_urls: Max file size:
    50.0MB, Min width: 300px, Min height: 300px, Min aspect
- `fal-ai/kling-video/o3/pro/video-to-video/reference`
  price: For every second of video you generated you will be charged $0.168 For
    example, a 5s video will cost $0.84.
  in: prompt*, video_url* | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio auto/16:9/9:16/1:1 |
- `fal-ai/kling-video/o3/standard/video-to-video/edit`
  price: For every second of video you generated, you will be charged $0.126.
    For example, a 5s video will cost $0.63
  in: prompt*, video_url* | prompt maxlen 2500 | image_urls: Max file size:
    50.0MB, Min width: 300px, Min height: 300px, Min aspect
- `fal-ai/kling-video/o3/standard/video-to-video/reference`
  price: For every second of video you generated, you will be charged $0.126.
    For example, a 5s video will cost $0.63.
  in: prompt*, video_url* | prompt maxlen 2500 | duration
    3/4/5/6/7/8/9/10/11/12/13/14/15 | aspect_ratio auto/16:9/9:16/1:1 |
- `fal-ai/kling-video/v2.6/pro/motion-control`
  price: not stated on the model page
  in: image_url*, character_orientation*, video_url* | prompt maxlen 2500 |
    image_url: Max file size: 10.0MB, Min width: 340px, Min height: 340px, Max w
- `fal-ai/kling-video/v2.6/standard/motion-control`
  price: not stated on the model page
  in: image_url*, character_orientation*, video_url* | prompt maxlen 2500 |
    image_url: Max file size: 10.0MB, Min width: 340px, Min height: 340px, Max w
- `fal-ai/kling-video/v3/pro/motion-control`: Kling Video
  price: not stated on the model page
  in: image_url*, character_orientation*, video_url* | prompt maxlen 2500 |
    image_url: Max file size: 10.0MB, Min width: 340px, Min height: 340px, Max w
- `fal-ai/kling-video/v3/standard/motion-control`: Kling Video
  price: not stated on the model page
  in: image_url*, character_orientation*, video_url* | prompt maxlen 2500 |
    image_url: Max file size: 10.0MB, Min width: 340px, Min height: 340px, Max w
- `fal-ai/latentsync`: LatentSync
  price: Costs $0.20 for videos up to 40 seconds. For longer videos, you will be
    charged $0.005 per second of output video.
  in: video_url*, audio_url*
- `fal-ai/ltx-2.3-22b/distilled/reference-video-to-video`: LTX-2.3 22B Distilled
  price: Costs $0.001205 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: video_url*, prompt* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/distilled/reference-video-to-video/lora`
  price: Costs $0.001405 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: loras*, video_url*, prompt* | fps min 1; max 60 | num_frames min 9; max
    481
- `fal-ai/ltx-2.3-22b/distilled/video-to-video`: LTX-2.3 22B Distilled
  price: Costs $0.001205 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: prompt*, video_url* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/distilled/video-to-video/lora`: LTX-2.3 22B Distilled
  price: Costs $0.001405 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: prompt*, video_url*, loras* | fps min 1; max 60 | num_frames min 9; max
    481
- `fal-ai/ltx-2.3-22b/extend-video`: LTX-2.3 22B
  price: Costs $0.001605 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: video_url*, prompt* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/extend-video/lora`: LTX-2.3 22B
  price: Costs $0.001805 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: loras*, video_url*, prompt* | fps min 1; max 60 | num_frames min 9; max
    481
- `fal-ai/ltx-2.3-22b/reference-video-to-video`: LTX-2.3 22B
  price: Costs $0.001605 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: video_url*, prompt* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/reference-video-to-video/lora`: LTX 2.3 22B
  price: Costs $0.001805 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: loras*, video_url*, prompt* | fps min 1; max 60 | num_frames min 9; max
    481
- `fal-ai/ltx-2.3-22b/video-to-video`: LTX-2.3 22B
  price: Costs $0.001605 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: video_url*, prompt* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/video-to-video/lora`: LTX-2.3 22B
  price: Costs $0.001805 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: video_url*, loras*, prompt* | fps min 1; max 60 | num_frames min 9; max
    481
- `fal-ai/ltx-2.3-quality/clean-plate`: Ltx 2.3 Quality
  price: Billing is calculated at $0.0024075 per megapixel of generated video,
    using width × height × frames ÷ 1,000,000 and rounding the total up to a
    whole megapixel. (more on page)
  in: video_url* | resolution 480p/720p | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/colorization`: Ltx 2.3 Quality
  price: not stated on the model page
  in: video_url* | resolution 480p/720p | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/cross-eyed`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: video_url* | resolution 480p/720p | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/day-to-night`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: video_url* | resolution 480p/720p | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/deblur`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: video_url* | resolution 480p/720p | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/decompression`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: video_url* | resolution 480p/720p | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/extend-video`: Ltx 2.3 Quality
  price: Billing is calculated at $0.0024075 per megapixel of the generated
    extension, using width × height × requested frames ÷ 1,000,000 and rounding
    the total up to a whole (more on page)
  in: prompt*, video_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/extend-video/lora`: Ltx 2.3 Quality
  price: Billing is calculated at $0.0027075 per megapixel of the generated
    extension, using width × height × requested frames ÷ 1,000,000 and rounding
    the total up to a whole (more on page)
  in: prompt*, loras*, video_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/hdr`: Ltx 2.3 Quality
  price: Costs $0.0027075 per megapixel of generated HDR video data (width ×
    height × frames), rounded up. (more on page)
  in: prompt*, video_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/hdr/lora`: Ltx 2.3 Quality
  price: Costs $0.0027075 per megapixel of generated HDR video data (width ×
    height × frames), rounded up. (more on page)
  in: prompt*, loras*, video_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/inpaint`: LTX 2.3 Quality
  price: not stated on the model page
  in: prompt*, video_url*, mask_video_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/inpaint/lora`: LTX 2.3 Quality
  price: Costs $0.0027075 per megapixel of generated video data (width × height
    × frames), rounded up. For example, 121 frames at 1280 × 720 are billed as
    112 MP, costing $0.3032.
  in: prompt*, loras*, video_url*, mask_video_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/instant-shave`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: video_url* | resolution 480p/720p | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/outpaint`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: prompt*, video_url* | aspect_ratio 21:9/16:9/4:3/1:1/3:4/9:16/9:21 |
    num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/outpaint/lora`: Ltx 2.3 Quality
  price: Costs $0.0027075 per megapixel of generated video data (width × height
    × frames), rounded up. For example, 121 frames at 1280 × 720 are billed as
    112 MP, costing $0.3032.
  in: prompt*, video_url*, loras* | aspect_ratio 21:9/16:9/4:3/1:1/3:4/9:16/9:21
    | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/reference-video-to-video`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: prompt*, video_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/reference-video-to-video/lora`: Ltx 2.3 Quality
  price: Costs $0.0027075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: prompt*, loras*, video_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/render-to-real`: Ltx 2.3 Quality
  price: Billing is calculated at $0.0024075 per megapixel of generated video,
    using width × height × frames ÷ 1,000,000 and rounding the total up to a
    whole megapixel. (more on page)
  in: video_url* | resolution 480p/720p | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/water-simulation`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: video_url* | resolution 480p/720p | num_frames min 9; max 481
- `fal-ai/ltx-2.3/extend-video`: LTX Video 2.3 Pro
  price: Costs $0.10 per second.
  in: video_url* | duration min 2; max 20 | prompt maxlen 5000
- `fal-ai/ltx-2.3/reframe`: Ltx 2.3
  price: Costs $0.10 per second for 720p output or $0.20 per second for 1080p
    output, billed on the duration of your input video. (more on page)
  in: video_url* | aspect_ratio 1:1/4:5/5:4/9:16/16:9 | resolution 720p/1080p
- `fal-ai/ltx-2.3/retake-video`: LTX Video 2.3 Pro
  price: Costs $0.10 per second.
  in: video_url*, prompt* | duration min 2; max 20 | prompt maxlen 5000
- `fal-ai/ltx-video-13b-distilled/extend`: LTX Video-0.9.7 13B Distilled
  price: Costs $0.04 per video. For $1 you can run this model approximately 25
    times.
  in: prompt*, video* | aspect_ratio 9:16/1:1/16:9/auto | num_frames min 9; max
    1441 | resolution 480p/720p
- `fal-ai/ltx-video-13b-distilled/multiconditioning`
  price: Costs $0.04 per video. For $1 you can run this model approximately 25
    times.
  in: prompt* | aspect_ratio 9:16/1:1/16:9/auto | num_frames min 9; max 1441 |
    resolution 480p/720p
- `fal-ai/ltxv-13b-098-distilled/extend`: LTX-Video 13B 0.9.8 Distilled
  price: Costs $0.02 per second, billed at 24 frames per second. For $1 you can
    generate 50 seconds of video. Enabling `detail_pass` will double the billed
    seconds.
  in: video*, prompt* | resolution 480p/720p | aspect_ratio 9:16/1:1/16:9/auto |
    num_frames min 9; max 1441
- `fal-ai/ltxv-13b-098-distilled/multiconditioning`
  price: Costs $0.02 per second, billed at 24 frames per second. For $1 you can
    generate 50 seconds of video. Enabling `detail_pass` will double the billed
    seconds.
  in: prompt* | resolution 480p/720p | aspect_ratio 9:16/1:1/16:9/auto |
    num_frames min 9; max 1441
- `fal-ai/mmaudio-v2`: MMAudio V2
  price: not stated on the model page
  in: prompt*, video_url* | duration min 1; max 30
- `fal-ai/motion-to-code/glsl`: Motion To Code
  price: Costs $0.30 per second of animation when MiniMax H3 Max animates your
    prompt or image first, or $0.20 per second from your own video, with a
    5-second minimum: a 6-second (more on page)
  in: none required | prompt maxlen 4000 | duration min 1; max 15 | aspect_ratio
    16:9/9:16/1:1
- `fal-ai/motion-to-code/gsap`: Motion To Code
  price: Costs $0.30 per second of animation when MiniMax H3 Max animates your
    prompt or image first, or $0.20 per second from your own video, with a
    5-second minimum: a 6-second (more on page)
  in: none required | prompt maxlen 4000 | duration min 1; max 15 | aspect_ratio
    16:9/9:16/1:1
- `fal-ai/pixverse/extend`: PixVerse Extend
  price: For 5s video your request will cost $0.15 for 360p and 540p, $0.20 for
    720p and $0.40 for 1080p. For $1 you can generate 6 clips at 360p/540p, 5 at
    720p or 2 at 1080p.
  in: video_url*, prompt* | duration 5/8 | resolution 360p/540p/720p/1080p
- `fal-ai/pixverse/extend/fast`: PixVerse Extend Fast
  price: For 5s video your request will cost $0.30 for 360p and 540p, $0.40 for
    720p and $0.80 for 1080p. (more on page)
  in: video_url*, prompt* | resolution 360p/540p/720p
- `fal-ai/pixverse/lipsync`: PixVerse Lipsync
  price: For every second of output videos your request will cost $0.04. If
    audio is not provided for every 100 characters your request will cost $0.24.
  in: video_url*
- `fal-ai/pixverse/sound-effects`: PixVerse Sound Effects
  price: not stated on the model page
  in: video_url*
- `fal-ai/pixverse/v6/extend`: PixVerse V6 Extend
  price: Billing is calculated per second of video generated. Rates without
    audio / with audio are 360p: $0.025 / $0.035; 540p: $0.035 / $0.045; 720p:
    $0.045 / $0.060; (more on page)
  in: video_url*, prompt* | duration min 1; max 15 | resolution
    360p/540p/720p/1080p
- `fal-ai/recast-pro`: Recast Pro
  price: Costs $0.12 per second of video at 480p, $0.24 at 720p and $0.48 at
    1080p. Reference photos are not charged, and a failed request costs nothing.
    (more on page)
  in: video_url*, reference_image_urls* | resolution 480p/720p/1080p | prompt
    maxlen 20000
- `fal-ai/rife/exr`: Rife
  price: Costs $0.00025 per megapixel of generated frames, with a minimum of 1
    megapixel ($0.00025) per request. Input frames are not billed.
  in: frame_urls* | num_frames min 1; max 4
- `fal-ai/rife/video`: RIFE
  price: Costs $0.0013 per compute second.
  in: video_url* | num_frames min 1; max 4 | fps min 1; max 60
- `fal-ai/sam-3-1/video`: Sam 3 1
  price: Costs $0.01 per 16 frames of video input.
  in: video_url*
- `fal-ai/sam-3-1/video-rle`: Sam 3 1
  price: Costs $0.01 per 16 frames of video input.
  in: video_url*
- `fal-ai/sam-3/video`: Sam 3
  price: Costs $0.005 per 16 frames of video input.
  in: video_url*
- `fal-ai/sam-3/video-rle`: Sam 3
  price: Costs $0.005 per 16 frames of video.
  in: video_url*
- `fal-ai/sam2/video`: Segment Anything Model 2
  price: not stated on the model page
  in: video_url*
- `fal-ai/seedvr/upscale/video`: SeedVR2
  price: Costs $0.001 per megapixel of video data (width × height × frames). For
    example, if your upscaled video is 1920×1080 with 121 frames, the total cost
    will be $0.25.
  in: video_url*
- `fal-ai/sync-lipsync`: sync.so -- lipsync 1.9.0-beta
  price: not stated on the model page
  in: audio_url*, video_url*
- `fal-ai/sync-lipsync/react-1`: Sync React-1
  price: not stated on the model page
  in: emotion*, audio_url*, video_url*
- `fal-ai/sync-lipsync/v2`: Sync Lipsync 2.0
  price: Costs $3 per minute of video.
  in: audio_url*, video_url*
- `fal-ai/sync-lipsync/v2/pro`: Sync Lipsync
  price: not stated on the model page
  in: audio_url*, video_url*
- `fal-ai/sync-lipsync/v3`: sync-3 Lipsync
  price: not stated on the model page
  in: audio_url*, video_url*
- `fal-ai/veo3.1/extend-video`: Veo 3.1
  price: For every second of video you generated, you will be charged $0.20
    (audio off) or $0.40 (audio on). For example, a 5s video with audio on will
    cost $2.
  in: prompt*, video_url* | prompt maxlen 20000 | aspect_ratio auto/16:9/9:16
- `fal-ai/veo3.1/fast/extend-video`: Veo 3.1 Fast
  price: For every second of video you generated, you will be charged $0.10
    (audio off) or $0.15 (audio on). For example, a 5s video with audio on will
    cost $0.75.
  in: prompt*, video_url* | prompt maxlen 20000 | aspect_ratio auto/16:9/9:16
- `fal-ai/video-upscaler`: Video Upscaler
  price: not stated on the model page
  in: video_url*
- `fal-ai/vidu/q2/video-extension/pro`: Vidu
  price: Each 360 p video will cost $0.15, each 520p video will cost $0.22. For
    720 p each video second will cost $0.075. (more on page)
  in: video_url* | duration 2/3/4/5/6/7 | prompt maxlen 3000 | resolution
    720p/1080p
- `fal-ai/void-video-inpainting`: Void Video Inpainting
  price: Costs $0.05 per video. With Pass2 enabled it will cost $0.1 per video.
    Sam3 quad mask generation will cost an additional $0.05.
  in: prompt*, video_url* | num_frames min 1; max 197
- `fal-ai/wan/v2.7/edit-video`: Wan
  price: Costs $0.1 for 720p and $0.15 for 1080p per second of output video.
  in: video_url*, prompt* | duration 0/2/3/4/5/6/7/8/9/10 | resolution
    720p/1080p | aspect_ratio 16:9/9:16/1:1/4:3/3:4
- `fal-ai/workflow-utilities/auto-subtitle`: Workflow Utilities Auto Subtitle
  price: not stated on the model page
  in: video_url*
- `fal-ai/workflow-utilities/blend-video`: Workflow Utilities Blend Video
  price: not stated on the model page
  in: bottom_video_url*, top_video_url*
- `fal-ai/workflow-utilities/reverse-video`: Workflow Utilities Reverse Video
  price: not stated on the model page
  in: video_url*
- `fal-ai/workflow-utilities/scale-video`: Workflow Utilities Scale Video
  price: not stated on the model page
  in: video_url*
- `fal-ai/workflow-utilities/trim-video`: Workflow Utilities Trim Video
  price: not stated on the model page
  in: video_url*
- `google/gemini-omni-flash/edit`: Gemini Omni Flash
  price: Billing is based on total token consumption. Input tokens
    (text/audio/video) cost $1.875 per 1 million tokens. Output tokens cost
    $21.875 per 1 million tokens. (more on page)
  in: prompt*, video_url* | prompt maxlen 20000
- `google/gemini-omni-flash/v1.1/edit`: Gemini Omni Flash 1.1 Edit
  price: Billing is calculated per second of output video, by resolution. For
    360p, your request will cost $0.03 per second; for 720p, $0.10 per second;
    (more on page)
  in: prompt*, video_url* | prompt maxlen 20000 | resolution 360p/720p/1080p/4k
- `google/gemini-omni-flash/v1.2/edit`: Gemini Omni Flash 1.2 Edit Video
  price: Billing is calculated per second of the edited output video, by
    resolution. For 360p, your request will cost $0.0273 per second; for 720p,
    $0.0819 per second; (more on page)
  in: video_url*, prompt* | resolution 360p/720p/1080p/4k | prompt maxlen 20000
- `google/gemini-omni-flash/v1.2/extend`: Gemini Omni Flash 1.2 Extend Video
  price: Billing is calculated per second of newly generated video, by
    resolution; the input video is not billed. For 360p, your request will cost
    $0.0273 per second; (more on page)
  in: video_url*, prompt* | resolution 360p/720p/1080p/4k | duration min 3; max
    10 | prompt maxlen 20000
- `google/gemini-omni-flash/v1.2/upscale`: Gemini Omni Flash 1.2 Upscale Video
  price: Billing is calculated per second of upscaled output video, based on the
    source and target resolution. (more on page)
  in: video_url* | resolution 720p/1080p/4k
- `heygen/avatar-6/ref-video-to-video`: HeyGen Avatar 6 Reference Video to Video
  price: Billing is calculated per second of video generated, at $0.10 per
    second for 1080p and $0.145 per second for 2K. Video length follows the
    input speech audio. (more on page)
  in: audio_url*, video_url* | resolution 1080p/2k
- `heygen/avatar-6/turbo/ref-video-to-video`
  price: Billing is calculated per second of video generated, at $0.05 per
    second for 1080p and $0.0875 per second for 2K. Video length follows the
    input speech audio. (more on page)
  in: audio_url*, video_url* | resolution 1080p/2k
- `kandinsky/video-sr/v2`: Kandinsky Video SR 2.0
  price: Costs $0.00030 per megapixel of upscaled video (output width × height ×
    frames). For example, a 1920×1080 output with 121 frames costs about $0.075.
  in: video_url*
- `kling/v4/flash/reference-to-video`: Kling 4.0 Flash Reference to Video
  price: Video costs $0.094 per second at 720p. With video references, it costs
    $0.063 per second, billed on the output duration plus the greater of the
    input video duration and (more on page)
  in: prompt* | prompt maxlen 26000 | duration min 3; max 20 | resolution 720p |
    aspect_ratio auto/16:9/9:16/1:1/4:3/3:4/21:9 | start_image_url: Max fil
- `kling/v4/flash/video-to-video`: Kling 4.0 Flash Video Editing
  price: Video costs $0.063 per second at 720p, billed on the output duration
    plus the greater of the input video duration and the output duration.
  in: prompt*, video_url* | prompt maxlen 26000 | duration min 3; max 20 |
    resolution 720p | video_urls: Max file size: 300.0MB, Min width: 700px, Min
- `kling/v4/reference-to-video`: Kling 4.0 Reference to Video
  price: Without video input, each second of output costs $0.157 at 720p, $0.235
    at 1080p, or $0.549 at 4K. (more on page)
  in: none required | prompt maxlen 26000 | duration min 3; max 30 | resolution
    720p/1080p/4k | aspect_ratio auto/16:9/9:16/1:1/4:3/3:4/21:9 | middle_im
- `kling/v4/video-to-video/edit`: Kling 4.0 Video Editing
  price: The rate is $0.094 per billable second at 720p, $0.141 at 1080p, or
    $0.329 at 4K. (more on page)
  in: prompt*, video_url* | prompt maxlen 26000 | resolution 720p/1080p/4k |
    aspect_ratio auto/16:9/9:16/1:1/4:3/3:4/21:9 | duration min 3; max 30 | mid
- `lightricks/ltx-2.5/alpha-gen`: LTX 2.5 Alpha Gen
  price: Billing is calculated per second of input video, based on its
    resolution: $0.10 at 1080p, $0.25 at 1440p, and $1.00 at 2160p. (more on
    page)
  in: video_url*
- `lightricks/ltx-2.5/compositing`: LTX 2.5 Compositing
  price: Billing is per second of input video, billed exactly: $0.20 up to 720p,
    $0.40 up to 1080p, $0.80 up to 1440p, and $1.60 up to 2160p (4K). (more on
    page)
  in: video_url*
- `lightricks/ltx-2.5/hdr`: LTX 2.5 SDR to HDR
  price: Billing is calculated per second of input video, based on its
    resolution: $0.20 at 1080p, $0.40 at 1440p, and $0.80 at 2160p. (more on
    page)
  in: video_url*
- `lightricks/ltx-2.5/reframe`: LTX 2.5 Reframe
  price: Billing is calculated per second of input video, based on the output
    resolution: $0.10 at 720p and $0.20 at 1080p. A 5-second input costs $0.50
    at 720p or $1.00 at 1080p.
  in: video_url* | aspect_ratio 1:1/4:5/5:4/9:16/16:9 | resolution
    720p/1080p/720x720/1080x1080/720x900/1080x1350/900x720/1350x
- `lightricks/ltx-2.5/shot-edit`: LTX 2.5 Shot Edit
  price: Billing is per second of input video: $0.12 up to 720p and $0.17 above
    720p, up to 1080p. The tier is determined by the input video’s shorter side.
    (more on page)
  in: keyframes*, video_url*, prompt* | prompt maxlen 5000
- `lightricks/ltx-2.5/upscale`: LTX 2.5 Upscale
  price: Billing is calculated per second of input video, based on the output
    resolution: $0.08 at 1080p, $0.30 at 4K, and $1.20 at 8K. (more on page)
  in: resolution*, video_url* | resolution 1080p/4k/8k
- `luma/agent/ray/v3.2/reframe`: Luma Ray 3.2 Reframe
  price: Reframe is billed per started source second: $0.06/s at 540p, $0.12/s
    at 720p and $0.36/s at 1080p. (more on page)
  in: prompt*, aspect_ratio*, video_url* | resolution 540p/720p/1080p | prompt
    maxlen 6000 | aspect_ratio 3:4/4:3/1:1/9:16/16:9/21:9 | duration 5s/10s
- `luma/agent/ray/v3.2/video-to-video`: Luma Ray 3.2 Video to Video
  price: For 5s video your request will cost $0.72 for 540p, $1.08 for 720p and
    $2.16 for 1080p. For 10s, $1.44 at 540p, $2.16 at 720p and $4.32 at 1080p.
    (more on page)
  in: video_url*, prompt* | prompt maxlen 6000 | resolution 540p/720p/1080p |
    duration 5s/10s
- `minimax/h3-max-turbo/extend-video`: H3 Max Turbo Extend Video
  price: Billing is calculated per second of newly generated video. Costs $0.025
    per second at 480p, $0.04 per second at 768p, $0.08 per second at 1080p, and
    $0.16 per second at (more on page)
  in: prompt*, video_url* | prompt maxlen 50000 | resolution 480P/768P/1080P/2K
    | duration min 0.71; max 15 | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:
- `minimax/h3-max/3d-to-video`: H3 Max 3D to Video
  price: Billing is calculated per second of generated video, with a 5-second
    minimum. (more on page)
  in: video_url* | resolution 480P/768P/1080P | prompt maxlen 2000
- `minimax/h3-max/extend-video`: H3 Max Extend Video
  price: Billing is calculated per second of generated video, plus reference
    input charges beyond the included allowance. (more on page)
  in: prompt*, video_url* | prompt maxlen 50000 | resolution 480P/768P/1080P/2K
    | duration min 0.71; max 15 | aspect_ratio auto/21:9/16:9/4:3/1:1/3:4/9:
- `minimax/h3-max/insert-video`: H3 Max Insert Video
  price: Billing is calculated per second of generated scene. Video costs $0.05
    per second at 480p and $0.08 per second at 768p. (more on page)
  in: start_time*, video_url*, resume_time* | prompt maxlen 50000 | resolution
    480p/768p | duration min 5; max 13
- `minimax/h3-max/recast`: H3 Max Recast
  price: Costs $0.085 per second of output video at 768p or $0.17 per second at
    1080p (5 s minimum), plus $0.022 per 1,000 input video tokens after the
    first 4,096 free. (more on page)
  in: reference_image_urls*, video_url* | resolution 768P/1080P | prompt maxlen
    2000
- `minimax/h3-max/reframe-video`: H3 Max Reframe
  price: Billing is calculated per second of video generated at $0.05 for 480p,
    $0.08 for 768p, or $0.16 for 1080p. For short videos, billing follows the
    output duration; (more on page)
  in: video_url* | prompt maxlen 50000 | resolution 480p/768p/1080p |
    aspect_ratio 16:9/9:16/1:1/4:3/3:4/21:9/9:21
- `minimax/h3-max/relight`: H3 Max Relight
  price: Billing is calculated per second of generated video, which matches the
    source video length. (more on page)
  in: reference_image_url*, video_url* | resolution 480P/768P/1080P/2K |
    aspect_ratio adaptive/21:9/16:9/4:3/1:1/3:4/9:16
- `minimax/h3/reference-to-video/lora`: MiniMax H3 Reference to Video LoRA
  price: Video costs $0.0625 per second at 480p, $0.075 per second at 768p,
    $0.1625 per second at 2K and $0.20 per second at 4K.
  in: prompt*, loras* | prompt maxlen 50000 | resolution 480P/768P/2K/4K |
    duration min 5; max 15 | aspect_ratio adaptive/21:9/16:9/4:3/1:1/3:4/9:16
- `mirelo-ai/sfx2.0/video-to-video`: Mirelo SFX2.0
  price: $0.010 per second through December 13, 2026 (33% off the standard
    $0.015 per second), then $0.015 per second. Billed per second of generated
    audio, per sample.
  in: video_url* | duration min 1; max 600
- `openimaginglab/flashvsr-plus`: FlashVSR+
  price: Costs $0.0005 per megapixel of upscaled video (output width × height ×
    frames). (more on page)
  in: video_url*
- `pixelcut/video-background-removal`: Pixelcut Video Background Removal
  price: Costs $0.022 per 30 frames.
  in: video_url*
- `sonilo/v1.1/video-to-video-music`: V1.1 Video to Video Music
  price: Costs $0.009 per second of output and per sample.
  in: video_url* | duration min 1; max 600
- `sonilo/v1.1/video-to-video-sound-effects`: V1.1 Video to Video Sound Effects
  price: Costs $0.009 per second of output and per sample.
  in: video_url*
- `vast/eden-live-14b-video`: Eden Live 14B Video
  price: Sessions cost $0.01 per second of video generated, with a minimum of 10
    billable seconds ($0.10) per session.
  in: sdp*
- `vast/eden-live-5b-video`: Eden Live 5B Video
  price: Sessions cost $0.0035 per second of video generated, with a minimum of
    10 billable seconds ($0.035) per session.
  in: sdp*
- `veed/dubbing`: VEED Dubbing Standard
  price: Billing is calculated at $0.11 per second of input video. A 60-second
    video costs $6.60. Videos can be up to 10 minutes long.
  in: target_language*, video_url*
- `veed/dubbing/pro`: VEED Dubbing Pro
  price: Billing is calculated at $0.18 per second of input video. A 60-second
    video costs $10.80. Videos can be up to 10 minutes long.
  in: target_language*, video_url*
- `veed/lipsync`: Lipsync
  price: not stated on the model page
  in: video_url*, audio_url*
- `veed/lipsync/v2`: VEED Lipsync
  price: Costs $0.07 for every second of output video.
  in: audio_url*, video_url*
- `veed/reframe`: Veed Reframe
  price: Costs $0.5 per minute.
  in: video_url*
- `veed/subtitles`: Subtitles
  price: Costs $0.10 per minute of input video, with a 2x multiplier for
    resolutions above 1080p and a 2x multiplier for dynamic styling. (more on
    page)
  in: preset*, video_url*
- `veed/video-background-removal`: Video Background Removal
  price: Costs $0.0225 per 30 frames (Refine Foreground Edges: ON) / $0.015
    (Refine: OFF).
  in: video_url*
- `veed/video-background-removal/fast`: Video Background Removal
  price: Costs $0.012 per 30 frames with Refine Foreground Edges on, or $0.008
    per 30 frames with it off.
  in: video_url*
- `veed/video-background-removal/green-screen`: Video Background Removal
  price: Costs $0.025 per 30 frames.
  in: video_url*
- `wan/v2.6/reference-to-video/flash`: V2.6
  price: Costs $0.10 per second for 720p, $0.15 per second for 1080p.
  in: prompt* | aspect_ratio 16:9/9:16/1:1/4:3/3:4 | resolution 720p/1080p |
    duration 5/10 | video_urls: Max file size: 100.0MB, Min duration: 2s, Max d
- `xai/grok-imagine-video/edit-video`: Grok Imagine Video
  price: Cost is $0.05 per second of 480p output video ($0.07 at 720p) plus
    $0.01 per second of input video. For example, a 6-second 480p video from a
    6-second input costs $0.36.
  in: video_url*, prompt* | resolution auto/480p/720p | prompt maxlen 4096
- `xai/grok-imagine-video/extend-video`: Grok Imagine Extend Video
  price: Cost is $0.05 per second of 480p output video ($0.07 at 720p) plus
    $0.01 per second of input video. For example, a 6-second 480p video from a
    6-second input costs $0.36.
  in: video_url*, prompt* | duration min 2; max 10 | prompt maxlen 4096

## Film from sound (audio-to-video, 13 endpoints)

- `fal-ai/elevenlabs/dubbing`: ElevenLabs Dubbing
  price: Costs $0.6 per minute. The calculation will be based on the closest
    minute after rounding upwards.
  in: target_lang*
- `fal-ai/ltx-2.3-22b/audio-to-video`: LTX-2.3 22B
  price: Costs $0.001605 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: audio_url*, prompt* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/audio-to-video/lora`: LTX-2.3 22B
  price: Costs $0.001805 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: loras*, audio_url*, prompt* | fps min 1; max 60 | num_frames min 9; max
    481
- `fal-ai/ltx-2.3-22b/distilled/audio-to-video`: LTX-2.3 22B Distilled
  price: Costs $0.001205 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: prompt*, audio_url* | fps min 1; max 60 | num_frames min 9; max 481
- `fal-ai/ltx-2.3-22b/distilled/audio-to-video/lora`: LTX-2.3 22B Distilled
  price: Costs $0.001405 per megapixel of generated video data (width × height ×
    frames), rounded up. (more on page)
  in: prompt*, loras*, audio_url* | fps min 1; max 60 | num_frames min 9; max
    481
- `fal-ai/ltx-2.3-quality/audio-to-video`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: prompt*, audio_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/audio-to-video/lora`: Ltx 2.3 Quality
  price: Costs $0.0027075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: prompt*, loras*, audio_url* | num_frames min 9; max 481
- `fal-ai/ltx-2.3/audio-to-video`: LTX 2.3 Video Pro
  price: Costs $0.10 per second.
  in: audio_url* | aspect_ratio auto/16:9/9:16 | prompt maxlen 5000
- `lightricks/ltx-2.5/audio-to-video/fast`: Ltx 2.5 Audio to Video Fast
  price: Billing is calculated at $0.13 per second of input audio at 1080p.
    Native audio is included. For example, 10 seconds of input audio cost $1.30.
  in: audio_url* | aspect_ratio auto/16:9/9:16 | prompt maxlen 5000
- `lightricks/ltx-2.5/audio-to-video/pro`: Ltx 2.5 Audio to Video Pro
  price: Billing is calculated at $0.17 per second of input audio at 1080p.
    Native audio is included. For example, 10 seconds of input audio cost $1.70.
  in: audio_url* | aspect_ratio auto/16:9/9:16 | prompt maxlen 5000
- `mureka/api/generate/lyrics-video`: Mureka Lyrics Video
  price: Billing is calculated per generated video. Costs $0.10 per lyrics
    video. For $1 you can generate 10 videos.
  in: none required | aspect_ratio 16:9/9:16/3:4/4:3
- `pixverse/music-video/vibemv`: PixVerse VibeMV
  price: For 720p, your request will cost $0.06 per second; for 1080p, $0.09 per
    second. (more on page)
  in: audio_url* | aspect_ratio 16:9/9:16/1:1/4:3/3:4 | resolution 720p/1080p
- `veed/avatars/audio-to-video`: Avatars
  price: not stated on the model page
  in: audio_url*, avatar_id*

## Voice from text (text-to-speech, 39 endpoints)

- `alibaba/qwen-audio-3-tts`: Qwen Audio 3.0 TTS (Flash)
  in: text*
- `alibaba/qwen-audio-3.1-tts/flash`: Qwen Audio 3.1 TTS Flash
  price: Usage is billed at $0.23 per million input tokens plus $1.87 per
    million output tokens.
  in: text*
- `alibaba/qwen-audio-3.1-tts/plus`: Qwen Audio 3.1 TTS Plus
  price: Usage is billed at $0.03 per 1,000 input characters.
  in: text*
- `async/tts-pro/v1.0`: Async Text to Speech Pro V1.0
  price: You are going to be billed by the length of the input text, at a flat
    rate of $0.01 per 1,000 characters.
  in: voice*, transcript*
- `elevenlabs/tts/eleven-v4`: Eleven v4
  price: not stated on the model page
  in: text*
- `elevenlabs/tts/eleven-v4-turbo`: Eleven v4 Turbo
  price: not stated on the model page
  in: text*
- `fal-ai/bytedance/seed-speech/tts/v2`: Bytedance Seed Speech Text to Speech
  price: not stated on the model page
  in: text*
- `fal-ai/chatterbox/text-to-speech`: Chatterbox
  price: Costs $0.025 per 1000 characters.
  in: text*
- `fal-ai/chatterbox/text-to-speech/multilingual`: Chatterbox
  price: not stated on the model page
  in: text*
- `fal-ai/elevenlabs/tts/turbo-v2.5`: ElevenLabs TTS Turbo v2.5
  price: not stated on the model page
  in: text*
- `fal-ai/gemini-3.1-flash-tts`: Gemini 3.1 Flash Tts
  price: not stated on the model page
  in: prompt* | prompt maxlen 50000
- `fal-ai/index-tts-2/text-to-speech`: Index TTS 2.0
  price: Costs $0.002 per second of generated audio.
  in: prompt*, audio_url*
- `fal-ai/inworld-tts`: Inworld TTS-1.5 Max
  price: Costs $0.01 per 1,000 characters.
  in: text*
- `fal-ai/kling-video/v1/tts`: Kling TTS
  price: not stated on the model page
  in: text*
- `fal-ai/minimax/preview/speech-2.5-hd`: Minimax
  price: not stated on the model page
  in: text*
- `fal-ai/minimax/preview/speech-2.5-turbo`: Minimax
  price: not stated on the model page
  in: text*
- `fal-ai/minimax/speech-02-hd`: MiniMax Speech-02 HD
  price: Costs $0.1 per 1000 characters.
  in: text*
- `fal-ai/minimax/speech-02-turbo`: MiniMax Speech-02 Turbo
  price: Costs $0.06 per 1,000 characters.
  in: text*
- `fal-ai/minimax/speech-2.6-hd`: MiniMax Speech 2.6 [HD]
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/minimax/speech-2.6-turbo`: MiniMax Speech 2.6 [Turbo]
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/minimax/speech-2.8-hd`: MiniMax Speech 2.8 [HD]
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/minimax/speech-2.8-turbo`: MiniMax Speech 2.8 [Turbo]
  price: not stated on the model page
  in: prompt* | prompt maxlen 10000
- `fal-ai/minimax/voice-clone`: MiniMax Voice Cloning
  price: Each voice clone request will cost $1.5, with preview inputs costing
    $0.3 per 1000 characters.
  in: audio_url*
- `fal-ai/minimax/voice-design`: MiniMax Voice Design
  price: Designing a voice will cost $3 per created voice, with $0.03 per 1,000
    preview characters
  in: prompt*, preview_text* | prompt maxlen 2000
- `fal-ai/orpheus-tts`: Orpheus TTS
  price: not stated on the model page
  in: text*
- `fal-ai/qwen-3-tts/text-to-speech/0.6b`: Qwen 3 TTS - Text to Speech [0.6B]
  price: not stated on the model page
  in: text*
- `fal-ai/qwen-3-tts/text-to-speech/1.7b`: Qwen 3 TTS - Text to Speech [1.7B]
  price: not stated on the model page
  in: text*
- `fal-ai/qwen-3-tts/voice-design/1.7b`: Qwen 3 TTS - Voice Design [1.7B]
  price: not stated on the model page
  in: text*, prompt*
- `fal-ai/vibevoice`: VibeVoice 1.5B
  price: Billing is calculated at $0.04 per minute of generated speech, with
    duration rounded to the nearest 15 seconds. For example, 5 minutes cost
    $0.20.
  in: speakers*, script*
- `fal-ai/vibevoice/0.5b`: Vibevoice
  price: not stated on the model page
  in: script*, speaker*
- `fal-ai/vibevoice/7b`: VibeVoice 7B
  price: Billing is calculated at $0.04 per minute of generated speech, with
    duration rounded to the nearest 15 seconds. For example, 5 minutes cost
    $0.20.
  in: speakers*, script*
- `fal-ai/zonos2`: Zonos2 Text to Speech
  price: not stated on the model page
  in: reference_audio_url*
- `google/gemini-3.8-flash-lite-tts`: Gemini 3.8 Flash Lite TTS
  price: not stated on the model page
  in: none required
- `google/gemini-3.8-flash-tts`: Gemini 3.8 Flash TTS
  price: not stated on the model page
  in: none required
- `heygen/heygen-voice`: HeyGen Voice
  price: Speech costs $0.03 per 1,000 characters of input text.
  in: text*
- `heygen/heygen-voice/turbo`: HeyGen Voice Turbo
  price: Speech costs $0.004 per 1,000 characters of input text.
  in: text*
- `kotoba-technologies/kotoba-tts/v2/tts/ws`: Kotoba Text-to-Speech
  price: Kotoba TTS: $0.015 per 1,000 UTF-8 bytes of input text; 1 billable unit
    = 1,000 UTF-8 bytes.
  inputs: not read
- `resemble-ai/chatterboxhd/text-to-speech`: Chatterboxhd
  price: Costs $0.04 per 1000 characters.
  in: none required
- `xai/tts/v1`: xAI Text to Speech
  price: Costs $0.015 per 1000 characters.
  in: text*

## Voice from voice (speech-to-speech, 5 endpoints)

- `fal-ai/chatterbox/speech-to-speech`: Chatterbox
  price: not stated on the model page
  in: source_audio_url*
- `kotoba-technologies/kotoba-sts/v1/realtime_voice`
  price: Kotoba STS: $0.035 per minute of input audio; billed per input audio
    second.
  inputs: not read
- `resemble-ai/chatterboxhd/speech-to-speech`: Chatterboxhd
  price: not stated on the model page
  in: source_audio_url*
- `xai/grok-voice`: Grok Voice
  price: not stated on the model page
  in: audio_url* | prompt maxlen 20000
- `xai/grok-voice/realtime`: Grok Voice
  price: not stated on the model page
  in: type* | prompt maxlen 20000

## Sound from text (text-to-audio, 59 endpoints)

- `bytedance/seed-audio-1.0`: Seed Audio 1.0
  price: not stated on the model page
  in: prompt* | prompt maxlen 2048
- `bytedance/seed-audio-1.5/text-to-audio`: Seed Audio 1.5 Text to Audio
  price: Audio generation is billed at $0.15 per minute.
  in: prompt* | prompt maxlen 10000
- `bytedance/seed-tts/v3`: Seed TTS 3.0
  price: Billing is calculated per 1,000 input text characters at $0.02. For
    example, 10,000 characters cost $0.20.
  in: text*
- `cassetteai/music-generator`: music generator
  price: Costs $0.02 per output minute.
  in: prompt*, duration* | duration min 10; max 180
- `cassetteai/sound-effects-generator`: Sound Effects Generator
  price: not stated on the model page
  in: prompt*, duration* | duration min 1; max 30
- `elevenlabs/music/v2`: Elevenlabs Music v2
  price: Costs $0.6 per output audio minute. The audio will be rounded up to the
    closest minute. For instance, a generation with 30 seconds output will be
    billed as 1 minute.
  in: none required | prompt maxlen 4100
- `elevenlabs/music/v2.5`: Elevenlabs Music v2.5
  price: Costs $0.6 per output audio minute. The audio will be rounded up to the
    closest minute. For instance, a generation with 30 seconds output will be
    billed as 1 minute.
  in: none required | prompt maxlen 4100
- `elevenlabs/sound-effects/v3`: ElevenLabs Sound Effects V3
  price: not stated on the model page
  in: text*
- `fal-ai/ace-step`: ACE Step
  price: Costs $0.0002 per second of generated audio. For $1 you can generate
    5,000 seconds (approximately 83.33 minutes) of music from lyrics.
  in: tags* | duration min 5; max 240
- `fal-ai/ace-step/prompt-to-audio`: ACE Step Prompt To Audio
  price: Costs $0.0002 per second of generated audio. For $1 you can generate
    5,000 seconds (approximately 83.33 minutes) of music from lyrics.
  in: prompt* | duration min 5; max 240
- `fal-ai/elevenlabs/music`: Elevenlabs Music
  price: Costs $0.6 per output audio minute. The audio will be rounded up to the
    closest minute. For instance, a generation with 30 seconds output will be
    billed as 1 minute.
  in: none required | prompt maxlen 4100
- `fal-ai/elevenlabs/sound-effects/v2`: Elevenlabs Sound Effects V2
  price: not stated on the model page
  in: text*
- `fal-ai/elevenlabs/text-to-dialogue/eleven-v3`: Elevenlabs
  price: not stated on the model page
  in: inputs*
- `fal-ai/elevenlabs/tts/eleven-v3`: Elevenlabs Tts Eleven V3
  price: not stated on the model page
  in: text*
- `fal-ai/elevenlabs/tts/multilingual-v2`: ElevenLabs TTS Multilingual v2
  price: not stated on the model page
  in: text*
- `fal-ai/f5-tts`: F5 TTS
  price: not stated on the model page
  in: gen_text*, model_type*, ref_audio_url*
- `fal-ai/gemini-tts`: Gemini TTS
  price: Costs $0.50 per 1M input tokens and $10.00 per 1M output tokens for the
    flash model. Costs double for the pro model.
  in: prompt* | prompt maxlen 50000
- `fal-ai/kokoro/american-english`: Kokoro TTS
  price: not stated on the model page
  in: none required
- `fal-ai/kokoro/brazilian-portuguese`: Kokoro TTS (Brazilian Portuguese)
  price: not stated on the model page
  in: prompt*, voice*
- `fal-ai/kokoro/british-english`: Kokoro TTS (British English)
  price: not stated on the model page
  in: prompt*, voice*
- `fal-ai/kokoro/french`: Kokoro TTS (French)
  price: not stated on the model page
  in: prompt*, voice*
- `fal-ai/kokoro/hindi`: Kokoro TTS (Hindi)
  price: not stated on the model page
  in: prompt*, voice*
- `fal-ai/kokoro/italian`: Kokoro TTS (Italian)
  price: not stated on the model page
  in: prompt*, voice*
- `fal-ai/kokoro/japanese`: Kokoro TTS (Japanese)
  price: not stated on the model page
  in: prompt*, voice*
- `fal-ai/kokoro/mandarin-chinese`: Kokoro TTS (Mandarin Chinese)
  price: not stated on the model page
  in: prompt*, voice*
- `fal-ai/kokoro/spanish`: Kokoro TTS (Spanish)
  price: not stated on the model page
  in: prompt*, voice*
- `fal-ai/ltx-2.3-quality/text-to-audio`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: prompt* | num_frames min 9; max 481
- `fal-ai/ltx-2.3-quality/text-to-audio/lora`: Ltx 2.3 Quality
  price: Costs $0.0024075 per megapixel of generated video data (width × height
    × frames), rounded up. (more on page)
  in: prompt*, loras* | num_frames min 9; max 481
- `fal-ai/lyria2`: Lyria2
  price: not stated on the model page
  in: prompt* | prompt maxlen 2000
- `fal-ai/lyria3`: Lyria3
  price: not stated on the model page
  in: prompt* | prompt maxlen 5000
- `fal-ai/lyria3/pro`: Lyria 3 Pro
  price: not stated on the model page
  in: prompt* | prompt maxlen 5000
- `fal-ai/minimax-music`: MiniMax (Hailuo AI) Music
  price: not stated on the model page
  in: prompt*, reference_audio_url* | prompt maxlen 600
- `fal-ai/minimax-music/v1.5`: MiniMax (Hailuo AI) Music v1.5
  price: not stated on the model page
  in: prompt*, lyrics_prompt* | prompt maxlen 600
- `fal-ai/minimax-music/v2`: Minimax Music
  price: not stated on the model page
  in: prompt*, lyrics_prompt* | prompt maxlen 2000
- `fal-ai/minimax-music/v2.5`: Minimax Music 2.5
  price: not stated on the model page
  in: prompt* | prompt maxlen 2000
- `fal-ai/minimax-music/v2.6`: Minimax Music 2.6
  price: not stated on the model page
  in: prompt* | prompt maxlen 2000
- `fal-ai/mmaudio-v2/text-to-audio`: MMAudio V2 Text to Audio
  price: not stated on the model page
  in: prompt* | duration min 1; max 30
- `fal-ai/stable-audio`: Stable Audio Open
  price: not stated on the model page
  in: prompt*
- `fal-ai/stable-audio-25/text-to-audio`: Stable Audio 2.5
  price: not stated on the model page
  in: prompt*
- `fal-ai/stable-audio-3/medium/base/text-to-audio`
  price: not stated on the model page
  in: prompt* | duration min 1; max 380
- `fal-ai/stable-audio-3/medium/text-to-audio`: Stable Audio 3
  price: not stated on the model page
  in: prompt* | duration min 1; max 380
- `fal-ai/stable-audio-3/small/music/base/text-to-audio`: Stable Audio 3
  price: not stated on the model page
  in: prompt* | duration min 1; max 120
- `fal-ai/stable-audio-3/small/music/text-to-audio`
  price: not stated on the model page
  in: prompt* | duration min 1; max 120
- `fal-ai/stable-audio-3/small/sfx/base/text-to-audio`
  price: not stated on the model page
  in: prompt* | duration min 1; max 120
- `fal-ai/stable-audio-3/small/sfx/text-to-audio`
  price: not stated on the model page
  in: prompt* | duration min 1; max 120
- `google/lyria-3.5`: Lyria 3.5
  price: not stated on the model page
  in: prompt* | prompt maxlen 5000
- `minimax/music-3`: MiniMax Music 3
  price: not stated on the model page
  in: lyrics*, prompt* | duration min 1; max 300
- `mirelo-ai/sfx2.0/text-to-audio`: Mirelo SFX2.0
  price: $0.010 per second through December 13, 2026 (33% off the standard
    $0.015 per second), then $0.015 per second. Billed per second of generated
    audio, per sample.
  in: prompt* | prompt maxlen 2000 | duration min 0.1; max 600
- `mureka/api/generate/podcast`: Mureka Podcast Generation
  price: Billing is calculated per minute of generated audio, prorated to the
    exact output duration. Costs $0.115 per minute ($6.90 per hour), so a
    10-minute podcast costs $1.15. (more on page)
  in: conversations*
- `mureka/api/generate/speech`: Mureka Speech Generation
  price: Billing is calculated per minute of generated audio, prorated to the
    exact output duration. (more on page)
  in: text*
- `mureka/v8/generate/instrumental`: Mureka 8 Instrumental Generation
  price: Billing is calculated per generated instrumental track. Costs $0.045
    per track, and each request returns one track. For $1 you can generate about
    22 instrumental tracks.
  in: none required | prompt maxlen 1024
- `mureka/v8/generate/song`: Mureka 8 Song Generation
  price: Billing is calculated per generated song. When you provide lyrics, your
    request will cost $0.045 per song; (more on page)
  in: none required | prompt maxlen 2000
- `mureka/v8/generate/soundtrack`: Mureka 8 Soundtrack Generation
  price: Billing is calculated per generated soundtrack. Costs $0.10 per
    soundtrack, and each request returns one track. For $1 you can generate 10
    soundtracks.
  in: none required | prompt maxlen 1024
- `mureka/v9.5/generate/instrumental`: Mureka 9.5 Instrumental Generation
  price: Billing is calculated per generated instrumental track. Costs $0.15 per
    track, and each request returns one track. For $1 you can generate about 6
    instrumental tracks.
  in: none required | prompt maxlen 1024
- `mureka/v9.5/generate/song`: Mureka 9.5 Song Generation
  price: Billing is calculated per generated song. When you provide lyrics, your
    request will cost $0.15 per song; (more on page)
  in: none required | duration min 120; max 300 | prompt maxlen 2000
- `mureka/v9/generate/instrumental`: Mureka 9 Instrumental Generation
  price: Billing is calculated per generated instrumental track. Costs $0.045
    per track, and each request returns one track. For $1 you can generate about
    22 instrumental tracks.
  in: none required | prompt maxlen 1024
- `mureka/v9/generate/song`: Mureka 9 Song Generation
  price: Billing is calculated per generated song. When you provide lyrics, your
    request will cost $0.045 per song; (more on page)
  in: none required | prompt maxlen 2000
- `sonilo/v1.1/text-to-music`: Sonilo V1.1 Text to Music
  price: Costs $0.0025 per second of output and per sample.
  in: prompt* | duration min 1; max 600
- `sonilo/v1.1/text-to-sound-effects`: V1.1 Text to Sound Effects
  price: Costs $0.0018 per second of output and per sample.
  in: prompt* | duration min 0.5; max 180

## Sound from sound (audio-to-audio, 46 endpoints)

- `bytedance/seed-audio-1.5/stem-separation`: Seed Audio 1.5 Stem Separation
  price: Stem separation costs $0.05 per minute of audio for each stem returned.
    A 1-minute track split into 3 stems costs $0.15.
  in: audio_url* | prompt maxlen 10000
- `fal-ai/ace-step/audio-inpaint`: ACE Step Audio Inpaint
  price: Costs $0.0002 per second of generated audio. For $1 you can generate
    5,000 seconds (approximately 83.33 minutes) of music from lyrics.
  in: tags*, audio_url*
- `fal-ai/ace-step/audio-outpaint`: ACE Step Audio Outpaint
  price: Costs $0.0002 per second of generated audio. For $1 you can generate
    5,000 seconds (approximately 83.33 minutes) of music from lyrics.
  in: tags*, audio_url*
- `fal-ai/ace-step/audio-to-audio`: ACE Step Audio To Audio
  price: Costs $0.0002 per second of generated audio. For $1 you can generate
    5,000 seconds (approximately 83.33 minutes) of music from lyrics.
  in: original_tags*, tags*, audio_url*
- `fal-ai/audio-understanding`: Audio Understanding
  price: not stated on the model page
  in: prompt*, audio_url* | prompt maxlen 10000
- `fal-ai/deepfilternet3`: DeepFilterNet 3
  price: not stated on the model page
  in: audio_url*
- `fal-ai/demucs`: Demucs
  price: not stated on the model page
  in: audio_url*
- `fal-ai/elevenlabs/audio-isolation`: ElevenLabs Audio Isolation
  price: not stated on the model page
  in: none required
- `fal-ai/elevenlabs/voice-changer`: ElevenLabs Voice Changer
  price: not stated on the model page
  in: audio_url*
- `fal-ai/ffmpeg-api/merge-audios`: FFmpeg API [Merge Audios]
  price: not stated on the model page
  in: audio_urls*
- `fal-ai/kling-video/create-voice`: Kling Video Create Voice
  price: not stated on the model page
  in: voice_url*
- `fal-ai/qwen-3-tts/clone-voice/0.6b`: Qwen 3 TTS - Clone Voice [0.6B]
  price: not stated on the model page
  in: audio_url*
- `fal-ai/qwen-3-tts/clone-voice/1.7b`: Qwen 3 TTS - Clone Voice [1.7B]
  price: not stated on the model page
  in: audio_url*
- `fal-ai/sam-audio/separate`: Sam Audio
  price: Your request will be billed $0.05 per 30s of output audio. Note: You'll
    be charged $0.025 per 30s per additional reranking candidate.
  in: prompt*, audio_url*
- `fal-ai/sam-audio/span-separate`: Sam Audio
  price: Your request will be billed $0.05 per 30s of output audio. Note: You'll
    be charged $0.025 per 30s per additional reranking candidate.
  in: spans*, audio_url*
- `fal-ai/stable-audio-25/audio-to-audio`: Stable Audio 2.5
  price: not stated on the model page
  in: prompt*, audio_url*
- `fal-ai/stable-audio-25/inpaint`: Stable Audio 25
  price: not stated on the model page
  in: prompt*, audio_url*
- `fal-ai/stable-audio-3/medium/audio-inpainting`
  price: not stated on the model page
  in: mask_end_seconds*, prompt*, audio_url*, mask_start_seconds*
- `fal-ai/stable-audio-3/medium/audio-outpainting`
  price: not stated on the model page
  in: prompt*, audio_url*
- `fal-ai/stable-audio-3/medium/audio-to-audio`
  price: not stated on the model page
  in: prompt*, audio_url* | duration min 1; max 380
- `fal-ai/stable-audio-3/medium/base/audio-inpainting`
  price: not stated on the model page
  in: mask_end_seconds*, prompt*, audio_url*, mask_start_seconds*
- `fal-ai/stable-audio-3/medium/base/audio-outpainting`
  price: not stated on the model page
  in: prompt*, audio_url*
- `fal-ai/stable-audio-3/medium/base/audio-to-audio`
  price: not stated on the model page
  in: prompt*, audio_url* | duration min 1; max 380
- `fal-ai/stable-audio-3/small/music/audio-inpainting`
  price: not stated on the model page
  in: mask_end_seconds*, prompt*, audio_url*, mask_start_seconds*
- `fal-ai/stable-audio-3/small/music/audio-outpainting`
  price: not stated on the model page
  in: prompt*, audio_url*
- `fal-ai/stable-audio-3/small/music/audio-to-audio`: Stable Audio 3
  price: not stated on the model page
  in: prompt*, audio_url* | duration min 1; max 120
- `fal-ai/stable-audio-3/small/music/base/audio-inpainting`
  price: not stated on the model page
  in: mask_end_seconds*, prompt*, audio_url*, mask_start_seconds*
- `fal-ai/stable-audio-3/small/music/base/audio-outpainting`
  price: not stated on the model page
  in: prompt*, audio_url*
- `fal-ai/stable-audio-3/small/music/base/audio-to-audio`
  price: not stated on the model page
  in: prompt*, audio_url* | duration min 1; max 120
- `fal-ai/stable-audio-3/small/sfx/audio-inpainting`
  price: not stated on the model page
  in: mask_end_seconds*, prompt*, audio_url*, mask_start_seconds*
- `fal-ai/stable-audio-3/small/sfx/audio-outpainting`
  price: not stated on the model page
  in: prompt*, audio_url*
- `fal-ai/stable-audio-3/small/sfx/audio-to-audio`: Stable Audio 3
  price: not stated on the model page
  in: prompt*, audio_url* | duration min 1; max 120
- `fal-ai/stable-audio-3/small/sfx/base/audio-inpainting`
  price: not stated on the model page
  in: mask_end_seconds*, prompt*, audio_url*, mask_start_seconds*
- `fal-ai/stable-audio-3/small/sfx/base/audio-outpainting`
  price: not stated on the model page
  in: prompt*, audio_url*
- `fal-ai/stable-audio-3/small/sfx/base/audio-to-audio`
  price: not stated on the model page
  in: prompt*, audio_url* | duration min 1; max 120
- `fal-ai/workflow-utilities/audio-compressor`
  price: not stated on the model page
  in: audio_url*
- `fal-ai/workflow-utilities/impulse-response`
  price: not stated on the model page
  in: impulse_response_url*, audio_url*
- `mureka/api/song/edit`: Mureka Song Editing
  price: Billing is calculated per edit. Costs $0.10 per edited region, and each
    request returns one edited song. For $1 you can run 10 edits.
  in: edit_start*, lyrics*, edit_end*
- `mureka/api/song/stem`: Mureka Stem Separation
  price: Billing is calculated per separated song and depends on the selected
    model. With audio-separation-1, your request will cost $0.06 per song; (more
    on page)
  in: audio_url*
- `mureka/api/voice/clone`: Mureka Voice Cloning
  price: Billing is calculated per cloned voice. Costs $5.00 per voice clone.
  in: audio_url*
- `mureka/v8/generate/track`: Mureka 8 Track Generation
  price: Billing is calculated per generated track. Costs $0.09 per track,
    regardless of the selected generation type. Each request returns one track.
    (more on page)
  in: prompt*, generate_type* | prompt maxlen 1024
- `mureka/v8/song/extend`: Mureka 8 Song Extension
  price: not stated on the model page
  in: extend_at*, lyrics*
- `mureka/v8/song/remix`: Mureka 8 Song Remix
  price: Billing is calculated per remixed song. Costs $0.20 per song, and each
    request returns one song. For $1 you can remix about 5 songs.
  in: lyrics*, prompt* | prompt maxlen 1024
- `mureka/v9.5/song/remix`: Mureka 9.5 Song Remix
  price: Billing is calculated per remixed song. Costs $0.50 per song, and each
    request returns one song. For $1 you can remix about 2 songs.
  in: lyrics*, prompt* | prompt maxlen 1024
- `mureka/v9/generate/soundtrack`: Mureka 9 Soundtrack Generation
  price: Billing is calculated per generated soundtrack. Costs $0.10 per
    soundtrack, whether it is guided by an image or a video. Each request
    returns one soundtrack. (more on page)
  in: none required | prompt maxlen 1024
- `veed/clean-audio`: VEED Clean Audio
  price: Billing is calculated at $0.0125 per minute of input audio. Duration is
    rounded to whole seconds, then up to full minutes, with a 1-minute minimum.
    (more on page)
  in: audio_url*

## Sound from film (video-to-audio, 7 endpoints)

- `bytedance/seed-audio-1.5/video-dubbing`: Seed Audio 1.5 Video Dubbing
  price: Video dubbing costs $0.60 per minute, billed on the longer of the video
    and the generated audio. A 1-minute video costs $0.60; (more on page)
  in: video_url*, prompt* | prompt maxlen 10000
- `fal-ai/kling-video/video-to-audio`: Kling Video
  price: Your video request will cost $0.035 per video.
  in: video_url* | video_url: Max file size: 100.0MB, Min duration: 3.0s, Max
    duration: 20.0s, Timeo
- `fal-ai/sam-audio/visual-separate`: Sam Audio
  price: Your request will be billed $0.05 per 30s of output audio. Note: You'll
    be charged $0.025 per 30s per additional reranking candidate.
  in: video_url*
- `mirelo-ai/sfx2.0/video-to-audio`: Mirelo SFX2.0
  price: $0.010 per second through December 13, 2026 (33% off the standard
    $0.015 per second), then $0.015 per second. Billed per second of generated
    audio, per sample.
  in: video_url* | duration min 1; max 600
- `mureka/v9.5/generate/soundtrack`: Mureka 9.5 Soundtrack Generation
  price: Billing is calculated per generated soundtrack. Costs $0.10 per
    soundtrack, and each request returns one track. For $1 you can generate 10
    soundtracks.
  in: none required | prompt maxlen 1024
- `sonilo/v1.1/video-to-music`: V1.1
  price: Costs $0.009 per second of output and per sample.
  in: video_url* | duration min 1; max 600
- `sonilo/v1.1/video-to-sound-effects`: V1.1 Video to Sound Effects
  price: Costs $0.009 per second of output and per sample.
  in: video_url*

## Pictures from film (video-to-image, 1 endpoints)

- `google/nano-banana-3/video-to-image`: Nano Banana 3 Video to Image
  price: Text/thinking tokens (per 1M): $1.764 input, $8.823 output. Image
    tokens (per 1M): $1.764 input, $35.294 output. (more on page)
  in: prompt*, video_url* | prompt maxlen 50000 | num_images min 1; max 4 |
    resolution 1K/2K/4K/8K | aspect_ratio auto/21:9/16:9/3:2/4:3/5:4/1:1/4:5/3:4

