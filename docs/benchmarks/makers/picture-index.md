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
| Higgsfield credits | 2 (2K, high) | 1.25 and 0.5 | 1.5 (2K) | 0.125 |
| Higgsfield USD at 0.049 | 0.098 | 0.061 and 0.025 | 0.074 | 0.006 |

Credits are the number on the Generate button at defaults, read
2026-12-11 (`../higgsfield/credits-at-defaults.md`); the second figure
beside Nano Banana 3 is the page's reduced price. Dollars use 0.049 a
credit, the Plus monthly list price; the host estimate at plan time
decides. Higgsfield per-image prices run above the makers' for GPT
Image 2.6 and Seedream 5.5; the maker route is cheaper where we hold it.
Which route: the cheaper column, unless the maker route is not held.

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
