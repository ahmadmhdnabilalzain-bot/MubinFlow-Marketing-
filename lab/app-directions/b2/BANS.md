# Banned patterns (LEDGER 4sd): how each is met

- No card-in-card: panels sit side by side or stack. Inside a panel,
  rows are separated by 0.5px hairlines, never boxed. The concept slab
  holds a picture, not a card.
- Hairlines: 0.5px at 6% (`--hair`). The glass rim is an inset 0.5px.
- No drop shadows: none. Depth is luminance, radial light and a top
  specular line. The only glows are radial-gradient halos.
- No two-stop linear gradients: none at all. Every gradient is radial or
  multi-layer.
- Status: a 4px dot with a radial halo and neutral text.
- Fonts: Inter Display from 20px up, Inter below, IBM Plex Sans Arabic
  for Arabic, all bundled. Six type steps: 12, 14, 16, 22, 40, display.
- Three radii only: 12px, 32px, pill. Focus ring: 2px gold.
- No SVG illustration and no inline SVG over 28px: every picture is a
  Nano Banana 3 photograph; icons are 20px.
- Text steps: 95%, 72%, 58% (`--t1`, `--t2`, `--t3`). The 50 and 30 per
  cent steps failed AA, so the steps were raised; see `contrast.txt`.
- Logical properties only in CSS. Physical numbers appear only in JS
  where a transform is measured, and they are mirrored in RTL.
- `font-variant-numeric: tabular-nums` on the whole document.
- Icons: 1.1px stroke, monochrome, 70% opacity, no containers.
- Spring motion: stiffness 300, damping 28, mass 0.8, everywhere.
- Shared elements glide: language thumb, tab dot, host picker thumb,
  concept slabs. The page chrome is never remounted.
- No idle bouncing or pulsing: the only loop is the rings (live state).
 .
- Press feedback: `:active` scales to 0.985 and lifts brightness with no
  transition, so it lands in under 50 ms.

Checked with `node tools/check-ui-bans.mjs lab/app-directions`.
