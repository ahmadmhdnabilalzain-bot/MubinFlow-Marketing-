# Illustration: styles, commissioning and building it

Verified: 2026-12-13

When you need X, read from the line of Y:
- Choosing a style: "Choosing".
- Writing the commission: "Commission brief".
- Building flat vector work: "Building".
- Rights and safety: "Rights and checks".

## When to use

Use when a piece needs drawn rather than photographed images: spot
illustrations, characters, scenes, infographic art, packaging art,
editorial art. Icons are `iconography.md`; patterns are
`geometric-pattern.md`; AI-made art is `playbooks/ai-images.md`.

The picture models make our illustrations: code draws no picture (5bd).
The commission brief and vector build below are for a client's own
artist or for checking a file.

## Styles and what each carries

- Flat vector: shapes, no outlines or thin ones; scales to any size;
  cheap to change and animate. Suits explainers, apps, fintech.
- Line art: one stroke weight; quiet, editorial, quick to read;
  suits clinics, law, hospitality menus.
- Textured or hand-drawn: grain, brush; warm, human; suits food,
  craft, family brands. Heavier files.
- Isometric and 3D-look: product stories, process, property.
  Takes longer; keep one angle (30 degrees) across the set.
- Collage and cut-out: bold, young; suits campaigns, not trust-first
  sectors.
- Characters: need a model sheet (front, side, back, three
  expressions, colour chips) before the first scene.

## Commission brief

1. Purpose, size range and where it appears (print, feed, web).
2. Style reference: three studied examples and what to take from each,
   and one to avoid (`taste` pack). References are ideas, not copies.
3. Palette from the brand (`colour.md`) and a line weight if line art.
4. Deliverables: layered vector (SVG, AI or PDF) plus PNG at 2x;
   source files owned by the client; all fonts outlined.
5. Rights: work for hire or a licence; a commercial licence with no
   term limit; a note on AI use (below). Done when each is written.
6. Rounds: sketch, line, colour; two revision rounds; price per
   piece in AED [judgment].
7. Check list: culture and dress (`../../../uae-market/SKILL.md`), hands,
   text inside art written correctly (`text-in-images.md`).

## Building

Flat vector method (runs in Inkscape, free [S5126]):
1. Block shapes first at 10% of the final detail; judge silhouette
   before colour.
2. Colour from a palette of five to seven values with one accent;
   outline nothing unless the style is line art.
3. Use path operations (union, difference, intersection) to cut
   shapes cleanly instead of overlaying; keep nodes few.
4. Group by layer: background, middle, subject, detail.
5. Export with the command line: `--export-type=svg --export-plain-svg`
   for a clean file, `--export-type=png --export-dpi=192` for 2x
   [S5100]. Done when the SVG opens in a browser unchanged.

Rule: a style is a set of constraints (stroke, corner, palette, shape
language). Write them in five lines; every piece must obey all five.
Trap: a set drawn in three sittings drifts. Compare all pieces at
thumbnail size side by side.

## Choosing

- Bank or insurer explainer: flat vector, calm palette, no
  characters with exaggerated features. Not collage: it reads
  playful where trust matters.
- Cafe or bakery: hand-drawn texture, warm palette. Not isometric
  3D: it reads as tech.
- Real-estate or logistics process: isometric, one angle. Not line
  art: depth is the point.
- Kids' brand: characters with a model sheet; test on a phone.

## Rights and checks

- A commissioned artist keeps copyright unless assigned in writing;
  state the assignment or the licence scope.
- AI-assisted illustration has uncertain rights; follow
  `playbooks/ai-images.md` and `licensing.md` and say so to the client.
- Do not imitate a living artist's style by name.
- Check faces for UAE-appropriate dress and gesture (`uae.md`).
