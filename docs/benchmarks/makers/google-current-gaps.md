# Google current: what the existing adapters lack

Read on 2026-12-11 from Google's own pages (sources at the foot). The
existing adapters are `google-image.ts` (Nano Banana 2.1) and
`google-film.ts` (Gemini Omni 1.2 Flash). New code: `google-current-
image.ts`, `google-current-veo.ts`, `prices-google-current.ts`.

Record only. Veo is not a film route, and we use no upscale and no 4K. The
`google-*` adapters named here are not in the package today.

## Veo 3.1: the route has closed

- The Gemini API page says the Veo 3.1 Preview models were shut down
  on 22 October 2026 and points to Gemini Omni Flash.
- The GA models (`veo-3.1-generate-001`, `-fast-`, and `-lite-` in
  preview) are on Google's cloud platform. Its page lists pay-as-you-go
  as "not supported" (provisioned throughput or fixed quota), region
  us-central1, English prompts only, 4, 6 or 8 seconds, 16:9 or 9:16,
  24 fps, up to 4 films a prompt; reference pictures need 8 seconds; the
  lite model takes no reference pictures; 4K only on the full model.
- So no Veo call can be made with the Gemini key this package holds.
  `veoRefusal` checks a request against those limits and says so in
  plain words. Prices are in the table with the unit marked: the page
  says "1 count" and does not say a second. Not found: the platform's
  request fields; the owner would need a cloud account first.

## Nano Banana 3 (`gemini-nano-banana-3`) against the 2.1 adapter

The 2.1 adapter lacks all of these, which the new one covers:

1. 8K output (11,340 tokens) and its table of sizes; the new ratio
   table is Google's own for 1K, 2K and 4K (the old one doubled and
   quadrupled one size, which is off by a few pixels). 8K is
   asked for by name through `nb3Body`, not picked from a size, and
   needs a call time limit of 300 seconds.
2. Thinking `medium` (the default on 3) and `high`; the old one sends
   `minimal` only. `max_output_tokens` is unsupported and never sent.
3. Native alpha: `response_format.background` auto, transparent
   (png only) or opaque.
4. Hard-mask edits: a base picture and a mask, tagged.
5. Direct upscale to 2K, 4K or 8K: 1 to 14 pictures, no words, no
   ratio; 8K needs a 2K-class input; 1,120 input tokens a picture.
6. Layer decomposition, object segmentation, dense perception
   (depth, normals), layered SVG, search grounding, video-to-image,
   multi-turn by `previous_interaction_id`: not built. Their request
   shapes are on the page; none is needed by a pack yet.
7. Reference limits: 14 in all (10 objects, 4 characters).
8. Price: 3 matches 2.1 per token; a 1K picture is USD 0.0336, 2K
   0.0504, 4K 0.113, 8K 0.3402. Search grounding is USD 14 per 1,000
   requests after 5,000 free a month.

## Not found

- How Arabic lettering renders (Arabic, ar-EG, is on the list of
  best-performing languages; no test figure is given).
- Input tokens one reference picture costs in a generation (an
  allowance is used, marked in the code).
- Whether the `api-revision` header the old adapter sends applies to
  3 (carried over; the pages read do not mention it).
- Whether the new adapter is chosen by the router: it is exported from
  `src/index.ts`, not yet registered; that is the lead's call.

## Sources (all read 2026-12-11)

- https://ai.google.dev/gemini-api/docs/image-generation
- https://ai.google.dev/gemini-api/docs/pricing
- https://ai.google.dev/gemini-api/docs/video
- https://docs.cloud.google.com/gemini/platform/models/veo/3-1-generate
- https://cloud.google.com/model-garden/pricing#veo
