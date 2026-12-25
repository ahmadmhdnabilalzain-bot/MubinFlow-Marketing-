# G02. Cards, carousels, end cards and date or price stamps

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used. Gemini no longer checks
Arabic (4mn).

Dated 2026-12-10. Free reads only; nothing was generated.

## Route

- Tool and model: graphic-designer and film-editor from locked
  templates; type set by code, not by an image model. Image models
  only for the photographic plate behind the type (GPT Image 2.6 or
  Nano Banana Pro, both strong at text per the catalogue tags).
- Settings: carousel 1080x1350 (4:5); single card 1080x1080; end card
  1080x1920. Fonts, colours and logo from the brand pack.
- Inputs from the client: logo (vector), brand colours and fonts or
  permission to use a close licensed match, approved wording, prices
  and dates, photographs.
- Steps:
  1. Copywriter writes bilingual copy; gulf-reader and the
     attested-usage check handle the Arabic line
     (`docs/briefs/arabic-proof.md`).
  2. Designer fills a locked template: numbers and dates are typed
     in, never generated.
  3. Arabic set right to left and joined; arabic-editor checks it.
  4. Reviewer checks spelling in both languages and every figure
     against the brief.

## Evidence

- GPT Image 2.6 lists text rendering, 4K and SVG output in the
  Higgsfield catalogue; Recraft V4.1 lists vector and typography.
  Because type is set in a template, image-model text quality is a
  convenience, not a dependency.
- No new public sample is needed: templated layout is ordinary
  design practice and the pack standard already covers it.

## Own proof render (2026-12-10, BG2)

Made free with our own code (`packages/studio`, the studio renderer) on
stand-in plates made with ffmpeg; nothing generated, nothing paid. Not
committed: the files are described here.

- Piece: 5-slide bilingual carousel at 1080x1350 (4:5). Four slides are
  an English line over its Arabic line (`bilingual-pair`) on a plate; the
  fifth is the end card (`end-card`) with mark, action, address pill and
  terms. Slide 3 carries a price with Arabic-Indic digits.
- Gemini 3.8 Flash read all five slides in one call (about 7,700 tokens).
  Result: 0 spelling or joining faults in English and Arabic, every line
  transcribed exactly, digits right (18 and Arabic-Indic 18), no clipped
  or overlapping text, Arabic right to left and joined.
- Gemini's score of the set was 2 of 5 on the second run and 3.8 on the
  first. Its stated reason both times was the stand-in plates (a flat
  grey placeholder shape, no real photograph) and, on the first run,
  colours that changed from slide to slide. The bar needs a real
  photograph or packshot on each product slide, so the score is not a
  verdict on the type; it stays open until the paid proof below.
- Faults found in our code and fixed (tests in
  `packages/studio/tests/scene.test.ts`):
  1. The end card with English and Arabic lines stacked them so the
     Arabic words' boxes overlapped the English ones (the studio's own
     overlap check refused the shipped test piece for this). A gap of
     0.24 em now sits between the lines and is counted in the fit.
  2. Open limit, not fixed: an end card with both the mark and the
     action in two languages does not fit the 9:16 safe height; a
     4:5 slide holds it. A static slide also needs a 93-frame clip
     (reading time) before the card is accepted.

## Verdict: Route with a limit

Type, layout, Arabic shaping and numbers are proven by our own render and
a Gemini back-read. The limit: no real photograph or packshot was
tested, so the taste score of 4 of 5 is not shown yet.

## Proof still needed

- Test: the same 5-slide carousel with five real plates.
- Model: Nano Banana Pro 2K for the plates (type stays ours).
- Length: 5 slides at 1080x1350.
- Cost, dated 2026-12-10: 5 plates at USD 0.05, USD 0.25, with retries
  under USD 0.50. Needs the owner's word (4cy).

## Cost per piece (2026-12-10)

- Carousel of 5 slides, 1 plate each at Nano Banana Pro 2K
  (USD 0.05): about USD 0.25 plus retries, under USD 0.50.
- Single card or end card: USD 0.05 to 0.10.
