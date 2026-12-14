# Picture makers: choosing between them

Facts read from each maker's own pages on 2026-12-11 (study files
dated the same day). "Not found" means the maker's pages do not say;
never fill the gap from memory. Detail per model: GPT Image 2.6 in
[makers-picture-gpt.md](makers-picture-gpt.md), Nano Banana 3 in
[makers-picture-nano-banana.md](makers-picture-nano-banana.md),
Seedream 5.5 and Soul in
[makers-picture-seedream-soul.md](makers-picture-seedream-soul.md).

## Side by side

| Point | GPT Image 2.6 | Nano Banana 3 | Seedream 5.5 | Soul 2.0 |
| --- | --- | --- | --- | --- |
| Maker route | OpenAI Image API | Gemini API | BytePlus ModelArk | Higgsfield |
| Largest size | 3840 edge, 8.29 MP | 8K | 2880x2880 | 2k tier |
| References | not found (16 on Higgsfield) | 14 (10 + 4) | 10 | 1 |
| Mask edit | soft mask, markup | hard mask | none stated | none |
| Alpha | yes | yes (PNG) | yes | no |
| SVG | yes | layered SVG | no | no |
| Arabic named | no | ar-EG | prompt only | no |
| Per image | by tokens | 0.0336 (1K) | 0.035 (2K) | not found |

Source: OpenAI, Google and BytePlus pages and the Higgsfield catalogue,
read 2026-12-11. Prices in US dollars.

## Choosing (by the job)

- Edit that must leave the rest alone: use Nano Banana 3's hard mask
  (black pixels are kept) or GPT Image 2.6's markup edit. Avoid
  GPT's plain mask for exact shapes: OpenAI says the model treats it as
  guidance. Even then, say what must not change and check the rest; for
  pixel-identical areas composite the approved edit back onto the
  original (OpenAI prompting guide, 2026-12-11).
- Cheapest clean pack shot: Seedream 5.5 at 2K, USD 0.035 plus 0.008
  per reference, with `watermark` false (BytePlus pricing, 2026-12-11);
  Nano Banana 3 at 2K is USD 0.0504 (Google pricing, same date). Avoid
  Seedream for anything needing more than 10 references.
- Cut-out with alpha: all three of GPT, Nano Banana 3 and Seedream can
  return alpha from the maker; Soul cannot. Check the decoded alpha
  channel, not the preview.
- Vector artwork: GPT Image 2.6 (`svg`, static, no embedded raster) or
  Nano Banana 3 (layered SVG with live text). Avoid both for a final
  logo: treat as a draft for a designer.
- A new photoreal person from text only: Soul 2.0. Avoid Soul for
  objects, animals, type, edits or keeping a face from a reference
  (Higgsfield's catalogue purpose line, 2026-12-11).
- Very large or upscaled output: Nano Banana 3 (up to 8K, direct
  upscale). Allow 300 seconds or more at 4K and 8K on high thinking.

## Arabic inside a picture

- Not proven for any of the four. Google names one non-Gulf locale (ar-EG) among
  best-performing languages; BytePlus accepts Arabic prompts; OpenAI
  and Higgsfield name no Arabic. No maker states that drawn letters join
  and run right to left correctly. Gulf dialect: not found anywhere.
- Rule: set Arabic type in layout, not in the model, and proof every
  glyph by eye. If a client insists on drawn Arabic, run a test piece
  first and say plainly it is unproven.

## What to refuse or flag

- Refuse to promise Arabic lettering, Gulf accent or exact brand marks
  from a model: marks can drift across generations (OpenAI guide).
- Refuse a Veo call on the Gemini key (see the Google note in
  [makers-picture-nano-banana.md](makers-picture-nano-banana.md)).
- Flag every generated image as AI-made where the client's channel or
  law needs it; Nano Banana 3 carries a SynthID watermark and Seedream
  adds an "AI-generated" mark unless switched off, which is the
  client's disclosure decision, not a way to hide origin.
- Never write a key, account detail or client name into a plan.

## Not found, to close later

OpenAI's maximum reference count and any Arabic note; Nano Banana 3 Gulf
dialect and right-to-left results; a Seedream 5.5 prompt guide and seed
field; Soul's direct API body fields and price in dollars.
