# Tools the Quality Reviewer uses

Verified: 2026-12-06. Features, limits and prices change; confirm in
the host before relying on a detail. You use the host's records and
the viewer; you call no paid generation service yourself.

## The viewer

- **Still viewer** (`viewer-frames`): takes a still picture and
  answers the fixed questions that need no sound; a film is refused
  before any frame is cut (`LEDGER.md` 4ox). Use it for `artefacts`,
  `product-true`, `words-on-screen-readable` and a picture's three
  attention questions; `motion` on a clip is the Gemini note's.
- **Watch-and-hear viewer**: where the host has it, takes the film
  whole with its sound and answers every question. The model is a
  setting; the provider samples video at one frame a second by
  default and says it can miss rapid motion [S11]. Its page also
  lets a caller set a higher sampling rate (up to 24 frames a second)
  and offers an opt-in mode that adjusts rate as it goes [S11]; whether
  the host exposes either is not confirmed. For a shot with fast
  action ask the host for a higher rate on that shot only. A paid call:
  one viewing is paid once; ask it once on the final file.
- **Both**: the host can ask both and keep the stricter answer to
  each question. Use for a film that goes to a paid broadcast spot.
- Pitfalls: a model judge has position, verbosity and self-enhancement
  biases [S10]; ask each attempt alone, never two together; do not
  tell it what the piece is for. See
  [viewer](frameworks/reading-the-viewer.md).
- A viewer model cannot judge whether footage is real or synthetic
  (gemini synthid.md); read that file in the
  [gemini](../gemini/SKILL.md) pack before relying on its verdict.

## Tools of the critique

Run these in the mechanical pass, after the design director's pass
is written ([critique](frameworks/the-critique.md)). None of them
finds an idea; each finds one kind of fault.

- **The capture tool** (`web_capture`; `site_check` with `film` for
  scroll films) gives the desktop and phone pictures you judge from.
  It reads and scrolls; it never clicks, so a gated page is judged at
  its door. You have no command line: where a file here or in this
  pack shows a command, use its supplied output or write the row
  `held for machine check`.
- **Slop checks** (`packages/site-judge`): deterministic checks for
  the generic look of a page (default font stacks, purple-to-blue
  gradients, a centred hero, three icon cards, glass panels, emoji
  bullets, side stripes, a pill badge, purple glows), with no model in
  the loop. Finding ids: `default-font`, `purple-blue-gradient`,
  `gradient-text`, `centred-hero`, `icon-card-grid`, `glass-panel`,
  `emoji-bullet`, `side-stripe`, `eyebrow-pill`, `purple-glow`. Each
  scores off 100 and names what it saw. `site_check` reports them. A
  check that fires is a question, not a verdict: one tell with a
  reason stands; several together are a habit.
- **Width render** (same package): every width of the list (320, 390, 768, 1024,
  1440, 1920 px and a phone held sideways); flags sideways scroll and clipped
  text. Sideways scroll at a phone width is a stop in the website standard;
  clipped text is a fault under line 10 of the sheet.
- **The size sheet** (`testSheet` in `packages/vector-kit`): one
  picture of a mark at 16, 24, 32 and 80 px, in one colour,
  reversed, blurred at two strengths and on a shelf beside up to
  eight other marks, with the small-size flags. The blur shows
  whether the silhouette alone is the mark; the shelf shows whether
  it is the field's picture again.
- **Automated readers**: the machine Arabic check and the blind
  reader panel (`docs/standards/automated-review.md`). Cite the
  verdict word (`passed`, `failed`, `unsure`); `unsure` is not a
  pass.
- **The tells list** ([ai-tells](../taste/ai-tells.md)): read against
  every string of copy by eye; there is no meter for it.
- Pitfall: a tool run before the eye. If it happened, the critique
  is `degraded: checks seen first`.

## Measures the host gives

- **Technical data**: size, ratio, format, length, frame rate,
  resolution, audio streams.
- **Shot boundaries and difference scores** between frames at full
  frame rate: jumps, unasked cuts, held frames. They show where, not
  whether motion looks natural.
- **Loudness, true peak and clipping** by the ITU-R BS.1770 method
  [S3]. Broadcast practice is -23 LUFS integrated
  (±1.0 LU where not practical, ±0.2 LU allowed for meter error in QC)
  and -1 dBTP maximum in production, which may be lower for a
  distribution system or lossy coding [S17110]. That is a broadcast
  practice, not a platform figure: each destination's figure is on its
  dated page, in the delivery sheet and in platform-specs, and the
  dated page wins ([windows first](frameworks/accept-rows.md)).
- **Timed transcript** of speech: the transcriber's reading, which can
  be wrong; a wrong word is first a question about the sound.
- **Flash check**: three flashes in one second is the general limit
  [S1]; guidance on seizures from flashing and patterns is in
  ITU-R BT.1702 [S5].

## The host's records

- **The signed `generation-plan`**: your source for each asset's rows,
  references, settings, `after`, `attempts` and fall-backs. The host
  allows a paid request only for an asset of a signed plan and within
  its estimate.
- **The attempt record**: each attempt's number, file, cost and your
  verdict; the first-attempt share is read from it.
- **The claims log and source log**: strings and licences you compare
  against.
- **The reference sheet**: the leaders' pieces and what was seen in
  them, for the side-by-side.

## What a provider's lifecycle tells you

- A request ends `completed`, `failed`, `nsfw` (rejected by content
  moderation) or `canceled`; the host's own record says which. A
  failed or rejected request is not charged by the host's meter. A
  completed call that is poor is spent: review it before anything else
  is submitted.
- Files are kept by the provider for a limited time; the host stores
  them; ask it for the file by request id, never rely on the
  provider's link.
- A prompt with quotation marks can make a video model draw the
  quoted words, on the provider's page [S17]: when a refusal is
  `TEXT-DRAWN`, read the request for quotes first.

## Provenance

A file made by a model can carry a standard marker in its content
credentials, the value `trainedAlgorithmicMedia` [S14]. Check the
marker is present where the host adds it, and that a composited or
edited file keeps its history; a missing marker is a note to the
operations manager, not a reason to refuse a picture.

## Pitfalls

- A viewer that is "always clean": check it was asked.
- A transcript treated as the voice.
- A mix sheet's loudness cited as a measure of the export.
- Reviewing the review copy (timecode burned in) as the final file.

## Shared packs for finished film and pictures

- A film finished in Blender is judged against what the engine supports;
  read [blender](../blender/SKILL.md) before reviewing its cut, grade,
  composite or mix.
- A Gemini picture, film or video note: read [gemini](../gemini/SKILL.md).
  Gemini gives notes only; every seat is Claude (4nb).

Websites and landing pages: judge against the
[website guide](../website-guide/SKILL.md) (never list, minimum bar) before
any score; the recorded rules stand.
