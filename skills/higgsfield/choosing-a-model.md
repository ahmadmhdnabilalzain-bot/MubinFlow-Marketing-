# Choosing a model

Verified: 2026-12-10

Read this to map a brief to a model, a tier and a length, with
no draft pass. The reasoning is judgment from practice unless a tag
says otherwise; the product's own routing table is in `hf-routing.ts`.

## Picture routing on the connector (catalogue read 2026-12-10)

The connector catalogue's purpose lines decide which picture model a job
takes [S114]. The developer interface lists its own subset (see
`hf-routing.ts`); they are different routes, so name the route used.

- Photos, product shots, edits, text rendering, design, animated GIF and
  SVG, and any picture no other line claims: GPT Image 2.6, the default.
- A new cartoon or illustrated character, or when asked for by name:
  Nano Banana 2.1. Not for photos, product shots, edits of a photo or
  exact text.
- A character sheet, or an edit of a supplied image that must leave
  everything untargeted unchanged, face edits on real photos included:
  Seedream 5.5.
- A new photorealistic person from text: Soul 2.0. Vector graphics,
  logos, icons, brand assets: Recraft V4.1.
- Nano Banana 3: only when asked for by name. GPT Image 2.6 Flare is
  never offered as a route.

## Decision order

1. What is the output: still, film from words, film from a still, film
   from references, film edit, motion transfer? That fixes the family
   (catalogue-video.md, catalogue-picture.md).
2. What must stay exactly true: a product shape, a label, a face, a
   place? If anything, use reference-driven workflows and a clean
   reference (references-and-consistency.md). If it must be exact to
   the pixel (label text, logo, price), generate around it and
   composite the real asset.
3. Length and ratio: pick the model whose range holds the length with
   room (Seedance 2.5 to 30 s [S14]; 2.0 to 15 s [S26]; Cinema Studio
   to 30 s at 720p [S27]).
4. Delivery tier: 1080p for social and web; 4K only when the client's
   brief asks for it in writing (Seedance 2.0 4k [S26], Kling 3.0 4K
   [S37], LTX Fast 4k [S42]).
5. Budget and deadline: quote (pricing-and-estimates.md).

## The product's ranked routes (read 2026-12-06)

The routing table orders models per job and marks each row "ranking,
not yet our own test": it rests on public arena rankings that test no
Arabic, no kept product and no kept character [adapter file note].
- Pictures: Marketing Studio Sunburst (the table
  also lists Flare; we never offer it); the first-ranked
  GPT Image 2.6 and Nano Banana 2.1 are not served by the API.
- Film from words: Wan 3.0, MiniMax H3, Seedance 2.5.
- Film from a still: Seedance 2.5, MiniMax H3, Wan 3.0.
- Character across shots: Seedance 2.5 and Wan 3.0 reference-to-
  video.
- Words on picture and speaking to camera: never asked of a model.
Treat the ranks as a prior; run your own bench on the client's
product before trusting a row [judgment].

## No draft, one render (ledger 4db)

1. No draft, Flash, Lite, Mini or 480p pass on client work. Choose
   the model from the brief and the evidence, not by trial renders.
2. Choose by storyboard: stills and a written shot list, one decision.
3. Render once: the model and tier that ship, with the best prompt,
   references and length. Prompts do not transfer between models.
4. Never fix wrong motion by upscaling; rewrite the prompt and rerun.

## Rules of thumb [judgment]

- Product on a table, slow orbit, 5 s: any Tier-1 model; spend on
  references, not on tier.
- Person talking: do not ask a film model; film it, or use lipsync as
  a separate step (uae-use.md).
- More than 12 s continuous: split into shots and cut, unless one
  continuous move is the idea.
- Arabic anywhere on screen: overlay later.
- Brand colours: say them in words and hex in the template stage; no
  model holds a hex.
- When two models tie, take the cheaper one and spend the saving on
  one more review pass.

## Escalation

Ask the lead or creative director when: the brief needs a real
person's likeness; a regulated claim is shown (health, finance);
the deadline needs more concurrency than the account has (limits-and-
queueing.md); the only fit is a model not on the API.

## Failure modes

- Choosing by arena rank for a task the arena does not test.
- Quoting a "from" rate as the price.
- Trial-rendering on a cheaper model and finishing on another, then
  blaming the prompt for the drift.
