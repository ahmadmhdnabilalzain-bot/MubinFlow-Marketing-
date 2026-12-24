---
name: social-design
description: >-
  The design options of a social post: family, headline runs, look,
  trend layout, sizes, variants, loop, people and winners seeds.
---

# Social design options

How a social post is designed (the `design` of a post). Only a post carries
it; a reel or a story is a video and carries `motion` instead. A post with no
`design` is its picture, as it was. A `design` lays the picture and the
client's own words out for that order, so the post reads as designed work,
not as a photograph with a caption.

## The shape of `design`

- copy: { en, ar }, each { headline, kicker, body, cta, stat }. Headline at
  most 70 characters, kicker 28, body 140, cta 24, stat 12. The words are the
  client's own and say only what the brief holds. Arabic is formal Modern
  Standard Arabic written for its reader, not a translation of the English.
- No ready-made layout exists for a client (4tj): each post or carousel
  is laid out for its own order with type, grid, picture and rule
  lines. A design that names a layout family is refused. No plate
  floats behind words on a picture, and no price circle or pill label.
- shape: 4:5 (default) or 1:1.
- Emphasis runs in the headline: *italic*, **heavy**, ==marker==, ~glow~.
  They nest. Arabic draws marker and heavy only. One or two marks, on the
  word the post turns on; marks are not counted in the 70.
- look: one image-effects look applied to the picture before the layout (a
  stand-in picture takes none): arena-glyph, ascii-art-generator,
  braille-gradient, code-mist, cross-stitch, grid-signal, halftone-generator,
  lantern-grid, nectar-scan, tulip-study, winged-reverie, zero-bloom,
  bit-plate, cyanotype-grain, film-grain-effect, flare-stipple, grain-gradient,
  graphite-plate, image-dithering, marquee, mezzotint, newsprint-type,
  numeral-field, press-screen, silt-grain, silver-hound, sky-lattice,
  stardust-rim, xerox, astral-dust, black-ice, gilded-weave, holo-default-look,
  liquid-code, luminous-surge, opaline-echo, prism-strands, prismatic-veil,
  silver-moire, fluted-glass, fluted-dusk, frosted-glass,
  glass-block-default-look, liquid-glass-strips, glass-drift-default-look,
  riso-offset, riso-glow-default-look, satin-dots, screen-print, echo-blur,
  fading-blur, engraving, linocut, wave-lines, anaglyph-3d, chroma-shift,
  light-leak, pixel-sort, slit-scan, vhs-tracking, thermal, infrared, solarize,
  emboss, crt-filter, ink-crosshatch, blueprint, letterpress, knit, amber-oil,
  stained-glass, jumbotron, retro-matrix-default-look, vignette-bloom,
  pixel-art-converter, contour-map-default-look, contour-type-default-look,
  drift-lines-default-look, ivory-melt, chrome-scales-default-look,
  pool-light-default-look, rain-reveal-default-look,
  spectral-split-default-look, trace-motion-default-look.
- No mark is drawn over a post: no scribble, circle, arrow, burst,
  sparkle or tape, and no `overlay` field (it is refused). Code sets the
  lettering and lays out the pictures; it draws no object, figure or
  ornament. A design that needs such a mark asks for it in the made
  picture.
- trend: { format: caption | grid, reply, labels, allowNames }. A caption
  over the picture (caption format: the headline is the caption, at most 70,
  and an optional reply line of 60 given as { en, ar }) or a two by two
  reaction grid (exactly four labels of 24 in each language, given as
  { en: [..], ar: [..] }). It is its own layout: give it no family,
  variants or loop. It never names a real person: a capitalised
  place or product in a line (Al Karama) is listed in allowNames.
- sizes: the post again in other network sizes from the same copy: 1:1, 4:5,
  1.91:1 (LinkedIn), 2:3 (Pinterest), 16:9 (X), 4:3 (Google Business Profile).
- variants: { hooks, ctas }, hooks and ctas being English lines.
  One idea into a matrix of hook by call
  to action, at most 12, each labelled so a later report reads
  which trait won. Use it when the client wants to test, not for every post.
- loop: { line, accentWords }. A four-second animated post (a GIF and an
  MP4) with a line of at most 40 characters rising over the finished post;
  accentWords are the words of the line to set in the accent colour, as the
  words themselves or zero-based positions.
- people: { who, sex, age, dress } of the main person: man or woman, 21
  or more, in modest dress (smart-modest, casual-modest, apron; never
  abaya or kandura, though the tool still takes them: no generated person
  wears Emirati dress). The picture shows invented adults, never a real
  person. A slide
  about another main person carries its own `people` with the same fields;
  others in the picture are described in the scene. The same person across
  the posts of one order shares one casting; write each picture as a scene
  (a baker lifting a tray, the same baker at the counter), with no name, no
  likeness, no child, no uniform.
- seed: the winners seed this post follows (see below).

## Winners

When the client has earlier posts with results, the order reads them first
and gives you seeds: traits to keep and one to try (hook, cta,
picture). Follow one seed per post and name it in `design.seed`. A seed names
traits only; write new words.
