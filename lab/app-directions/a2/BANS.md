# One line per ban (LEDGER 4sd, 4se, 4sf)

| Ban | How it is met |
|---|---|
| No card in card | One deck. Inside it only rows and hairlines; no nested panels. |
| Hairlines 0.5 px, about 6 % | `--hair` is 6 %; all rules are inset 0.5 px lines. |
| No drop shadows | Depth is light and a specular edge. The only `box-shadow` that is not inset is the 4 to 14 px gold glow on status dots and the progress node. |
| Multi-layer light | Deck, background and rings use several radial layers plus film grain, not two-stop gradients. |
| Status is a 4 px glowing dot plus neutral text | `.dot` with neutral label on every state. |
| Inter Display and Inter; IBM Plex Sans Arabic | Bundled from `fonts/` (OFL). Display from 20 px up. |
| Text 95 / 50 / 30 | `--t-hi`, `--t-mid`, `--t-lo`. |
| Logical properties only | `inset-inline-*`, `margin-inline-*`; checked by grep, no left/right in CSS. |
| Tabular numbers | `.num` and the clocks use tabular figures. |
| Hairline icons, one colour | 1.1 px stroke, 70 % opacity, no coloured containers. |
| Spring 300 / 28 / 0.8 | `js/motion.js` `Spring` class drives layout, rings and camera; fades are 150 ms or less. |
| Shared elements keep identity | FLIP on `data-layout-id`: language pill, dock dot, progress track. |
| No idle bouncing, pulsing, spinning | Nothing animates at rest. Rings turn slowly only as state rings, and stop under reduced motion. |
| Press feedback under 50 ms | `.press` lifts brightness and scales 0.985 with a 40 ms transition. |
| Thin scrollbars | Styled in `base.css`; page scroll stays native. |
| No neon, no stock 3D clip art, no avatars | Palette is ink and slate with one yellow; initials chip only. **Gap:** the five concept stills are stand-in renders. |
| No inline SVG over 28 px, no SVG art | Icons are 20 px; the wordmark is an `<img>` of the supplied file. |
| No flat shape art, no wireframe previews | Previews are pictures. **Gap:** they are stand-ins until real renders exist. |
| Obsidian glass, heavy blur, 0.5 px edges | Void #08080a, 40 px blur, specular inset edge. |
| Accent about 10 % or less | Yellow only on status dots, the active label, the main pill text and rings. |
| Three radii | 12, 20, 32 px, plus the pill. |
| Tight display tracking | Display headings use negative letter spacing. |
| No particle fields | None. Film grain is a static texture. |
| Copy rules | No banned words (grep run); no figures; Arabic is formal MSA with no dialect. |
| English only as the switch on Arabic pages | Checked in every Arabic shot except the brand wordmark. |
