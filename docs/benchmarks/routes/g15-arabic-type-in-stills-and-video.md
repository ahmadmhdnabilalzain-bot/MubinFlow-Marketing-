# Arabic type on screen and in stills

Note (2026-12-24): dated study. Film is now made only with Muse Video 2 or
Happy Wan, and pictures only with Nano Banana 3, Flux 3.1 or Muse Image 2
through fal; other models named here are not used. Gemini no longer checks
Arabic (4mn).

Verdict: **Route found**

Gap code: G15 (`capability-gaps-2.md`). No media was generated for this note:
every fact comes from free reads, dated 2026-12-10. People in a piece are AI
characters, never a named real person (LEDGER 4cq).

## Route

- Tool: never let an image model draw the Arabic. Generate the picture without
  text, then set the Arabic in the film editor or Blender (EEVEE) with a real
  Arabic font and shaping (HarfBuzz via the layout engine). Kinetic titles are
  animated from the shaped outlines.
- Inputs from the client: logo files, brand fonts (Arabic and Latin) or a
  choice of two from our approved list.
1. The copywriter writes the line; the gulf-reader runs the attested-usage
   check (`docs/briefs/arabic-proof.md`).
2. The film editor sets the text, right to left, with joined letters. The
arabic-editor checks letters, order, numbers and place names.
3. Gemini reads a screenshot of every frame and returns the text it sees; it
must match the script exactly (back-read by a second model family).
4. Frames are exported at 1080x1920 and checked for drift.
- Limit: no native reader signs off (LEDGER 4cx); the check is the
  attested-usage route, and the client is told so.

## Evidence

- Text set in a layout engine is deterministic: the same input gives the same
  glyphs on every frame. That is why the route avoids generated type.
- Free route, no model price. The back-read uses Gemini (see the Gemini pack
  prices).

## Samples viewed (2026-12-10)

- Each sample was watched or heard by Gemini 3.8 Flash at low resolution
  through the relay (viewing only); the lead reads Gemini as a second pair of
  eyes, not a native judge. Faults are Gemini timestamps.

- Link:
  Own test, no link: a Chromium page set right to left in DejaVu Sans, 1080 px
  wide, with a headline, a price line with Arabic-Indic digits, and a
  bilingual line (file not stored).
  Shows: Arabic headline, price and bilingual line rendered by a layout
  engine, then read back by Gemini from a JPEG.
  Meets the bar: Yes on letters, digits and joining. Gemini transcribed all
  text exactly: joined cursive letters, right to left, digits 30, 15 and 499
  right. The two faults it named were mine (the word for dirhams wrapped to
  its own line; the bilingual line ran left to right). Both are layout choices
  the film editor fixes.

Result: This is our own dated test, not a provider sample, which is right here
because the route avoids a model for the type. Route found stands.

## Own proof render (2026-12-10, BG2)

Free, from our own studio code, on stand-in plates. Not committed.

- Carousel of five 1080x1350 slides, Arabic set by code beside English:
  Gemini 3.8 Flash read every Arabic line back exactly, joined and
  right to left, digits right (Arabic-Indic 18 and 11), 0 faults.
- 20 s clip with an Arabic kinetic title and 11 timed Arabic caption
  words (pill over the whole word): all read back exactly, nothing cut.
- Fault found and fixed: stacked English and Arabic lines on an end card
  overlapped (the studio's own check refused it); see `g02-*.md`.
- Not done: the attested-usage check on these test lines (they are
  invented, not client copy) and a native reader (4cx).

## Proof still needed

- Test: 10 headline stills and 3 titles with real client wording, each
  through the attested-usage check and the Gemini back-read.
- Model: Nano Banana Pro 2K plates (type stays ours).
- Length: stills at 1080x1350 and 1080x1920; titles of 2 to 3 s.
- Cost, dated 2026-12-10: USD 0.91 (study estimate, 10 plates). Needs
  the owner's word (4cy).

## Cost per piece

- Stills: about USD 0.05 for the plate; type is free. 10 headline stills and 3
  titles: the proof estimate is USD 0.91.
