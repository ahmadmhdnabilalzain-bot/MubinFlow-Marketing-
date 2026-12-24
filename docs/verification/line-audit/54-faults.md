# Line audit unit 54: faults found and mended

- `evals/graphic-designer/scenarios-4k.md` 4K-1: feed image "from the
  Gemini image API"; our image models run through fal (the Gemini pack is
  for video notes only).
- `evals/graphic-designer/scenarios-stretch.md` S5: a fee per design hour
  ("AED 225 an hour"); no design job carries a price or hourly rate; now an
  hour budget only.
- `evals/graphic-designer/rubric.md` scenario 14: asked for "a new shoot";
  we sell none: the client's own photograph.
- `evals/gulf-reader/g4-questions-2.md` Q35: captions "before the shoot"; we
  sell no shoots; now "before the pictures exist".
- `evals/gulf-reader/l10-questions-2.md` Q26: "Gemini's two extra reads"; the
  pack's extra reads are two Claude Opus reads (Gemini does video notes).
- `evals/gulf-reader/rubric.md` G8: scored 2 for a "person to hear" note; no
  step waits for a person's ear; now an "accent not verified" note.
- `evals/gulf-reader/website-questions.md` QG1: website Arabic "no dialect"
  with no exception; a client who asks for a dialect gets it (4rh).
- evals/logo-designer/j6-questions.md: J9 said auto-trace is banned for a
  final mark; now a raw trace is never delivered, and a generated symbol
  becomes a clean vector master (settled: symbol by our picture models).
- evals/logo-designer/j7-questions.md: J31 said never ship a generated
  image or its trace as the logo; now never a raw one (settled 5be).
- evals/logo-designer/j7-questions.md: J33 said hand-drawn throughout; no
  person draws for us, so letters only drawn by code.
- evals/logo-designer/rubric.md: S10 said no generated picture is the mark
  and no bitmap is traced and the kit refuses both; now the client's
  picture is not traced, our models may design a symbol, and the checklist
  fails a raw trace.
