# Picture models from the makers: side by side

Read on 2026-12-11. Detail in `picture-gpt-image-2-6.md`,
`picture-nano-banana-3.md`, `picture-seedream-5-5.md`, `picture-soul.md`.

| Point | GPT Image 2.6 | Nano Banana 3 | Seedream 5.5 | Soul 2.0 |
| --- | --- | --- | --- | --- |
| Maker route | OpenAI Image API | Gemini API | BytePlus ModelArk | Higgsfield |
| Largest size | 3840 edge, 8.29 MP | 8K | 2880x2880 | 2k tier |
| References | not stated (16 on HF) | 14 (10 + 4) | 10 | 1 |
| Mask edit | soft mask, markup | hard mask | none stated | none |
| Alpha | yes | yes (PNG) | yes (from text) | no |
| SVG | yes | layered SVG | no | no |
| Arabic named | no | ar-EG | prompt only | no |
| Per image | by tokens | 0.0336 (1K) | 0.035 (2K) | not found |

## What this means for UAE pieces

- Arabic wording inside a picture is unproven for all four. Google
  names ar-EG for best results and BytePlus accepts Arabic prompts; no
  maker states that drawn Arabic letters join and run right to left
  correctly. Rule: render Arabic type in layout, not in the model, until
  our own tests pass, and proof every glyph by eye.
- Edit precision: use Nano Banana 3's hard mask or OpenAI's markup when
  an area must change and the rest must not; both makers still advise
  checking the rest.
- Cheapest clean pack shot: Seedream at 2K (USD 0.035, no watermark if
  set) against Nano Banana 3 at 2K (USD 0.0504). OpenAI's price depends
  on tokens and was not fixed from the pages.

## Not found, to close later

OpenAI's maximum reference count and Arabic note; Nano Banana 3 Gulf
dialect and right-to-left results; a Seedream 5.5 prompt guide and seed
field; Soul's API body fields and price in dollars.
