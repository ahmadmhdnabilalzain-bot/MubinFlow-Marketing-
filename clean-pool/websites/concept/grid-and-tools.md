# Thinking: grid, pointer, opening and tools

## T11. Grid, pointer, opening, tools
- Grid: 12 columns, gap 24; phone 4, gap 16; margins 5vw; width to about
  1350 px (m2-clinic). Spacing 4, 8, 16, 24, 40, 64, 104.
  `grid-template-columns:repeat(12,minmax(0,1fr))`.
- Pointer: one object answers (C76): ease toward it each frame,
  `turn+=(want-turn)*.12`, stop when close (`motion/index.md` M3, M6).
- Opening: none needed; if one, 2 s at most, any press skips, page loaded
  behind it (B27).
- Lightest tool first: CSS, then a few lines of script, then film, then
  three.
