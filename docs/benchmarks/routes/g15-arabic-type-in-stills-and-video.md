# Arabic type on screen and in stills

Verdict: **Route found**

Gap code: G15 (`capability-gaps-2.md`). No media was generated for this note:
every fact comes from free reads, dated 2026-12-10. People in a piece are AI
characters, never a named real person (LEDGER 4cq).

## Route

- Tool: never let an image model draw the Arabic. Generate the picture without
  text, then set the Arabic in the compositor or Blender (EEVEE) with a real
  Arabic font and shaping (HarfBuzz via the layout engine). Kinetic titles are
  animated from the shaped outlines.
- Inputs from the client: logo files, brand fonts (Arabic and Latin) or a
  choice of two from our approved list.
1. The copywriter writes the line; the gulf-reader runs the attested-usage
   check (`docs/briefs/arabic-proof.md`).
2. The compositor sets the text, right to left, with joined letters. The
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
  the compositor fixes.

Result: This is our own dated test, not a provider sample, which is right here
because the route avoids a model for the type. Route found stands.

## Cost per piece

- Stills: about USD 0.05 for the plate; type is free. 10 headline stills and 3
  titles: the proof estimate is USD 0.91.
