# @payroll/marketing-social-templates

Code-made social pictures (LEDGER 4nt, 4nm): a client's brand kit, the
pictures and the copy laid out as a feed post (1:1, 4:5), a carousel
(cover, inner slides, closing slide) or a story (9:16, three frames),
in English and Arabic.

- `marketingRenderSet(plan, dir)` renders a whole piece; `marketingRender
  Slide` one slide. A slide whose text spills its box, leaves the
  margin, overlaps other text, or (story) sits under the app's top 250
  or bottom 340 px, is refused with the slide and the reason.
- 12 families, three per sector (hospitality, retail, professional,
  property), each its own layout, type pairing and shape language;
  `marketingPickFamily(sector, clientKey, taken)` gives a client one
  and keeps it, passing over families other clients of the sector hold.
- Pages embed their fonts (`fonts/`, SIL OFL) and reach for nothing
  outside themselves. Colour pairs are made to read (4.5:1).
- Arabic: `dir=rtl`, an Arabic face first, no letter spacing, layouts
  mirrored with logical properties, arrows flipped, `@handles` kept
  left to right.
- piece-make stills use it when `Refs.social` is set.

Copy limits: headline 70, kicker 28, body 140, cta 24, figure 12
characters. Needs Chromium (`findChromium` of site-look).
