# Beat sheet: nine section archetypes and how to sequence them

Verified: 2026-12-14

When you need the list, read "The beats"; the order, "Sequencing
rules"; the code, the lab files named under each beat.

## Technique

A page is a sequence of beats. A beat is a section with its own
structure: how the eye enters, where the product sits, what the
columns do. A template page repeats one beat (heading, paragraph,
bullets beside the same visual). A showcase page changes the
structure every section. [judgment]

## Evidence [S39115]

- Netlify (7,644 px at 1440): hero panel; centred headline with three
  product screens alternating text left and right; full-width quote;
  tabbed carousel; stat row; second quote; two split cards; closing CTA
  with a wordmark. No two neighbours match.
- Pitch (14,001 px): hero with prompt box; 5-column logo row; counter
  row; step cards; dark integrations grid; wordmark finish. Sections
  run 630 to 1,800 px, so rhythm comes from height as well.
- Pebble Life: a sticky hero scroller (sticky at top 80), 120 px
  padding, 4-column grids, FAQ, full-bleed closer.
- Section height range across the five long pages: 360 to 2,129 px,
  median near 900. Equal-height sections read as a template.

## The beats

Each beat is in `lab/craft-layout/2-beats.html`; styles in
`src/beats-a.css` and `src/beats-b.css`.

1. Hero with a full-width screen and callouts. Headline 8 columns,
   lead and buttons 4, screen wider than the text column.
2. Big number (dark). Outlined numeral 6 columns, headline and three
   fact lines 6.
3. Split sticky narrative. Heading sticky at `top: 96px`, three steps
   scroll beside it, each with a crop of the real screen.
4. Bento. Five tiles in named areas, mixed content: screen crop, stat,
   statement, chips, screen crop.
5. Numbered rail (green). Five steps on one line with a connecting
   rule; vertical with the rule at the inline start on phone.
6. Comparison. Table on desktop; on phone each row is a label above two
   cells.
7. Quote and proof (signal colour). Serif italic quote, three counters.
8. Type wall (dark). The roster as one oversized paragraph, serif
   italic on alternate words.
9. Closing CTA with a wordmark sized to the width.

## Sequencing rules

1. No two adjacent beats share a structure: columns, alignment and the
   position of the visual all differ. Check by squinting at the
   thumbnail: no two neighbours may match.
2. Alternate ground: light, dark, light, sand, green, light, signal,
   dark, light. A tone change is a free beat change.
3. Alternate density: after a dense beat (bento, comparison) put a
   sparse one (number, quote, wall).
4. Vary height: sections between 400 and 1,200 px at 1440.
5. One product-screen beat in every three, never two in a row.
6. Open with a proof (hero + screen), close with an action.
7. Hold the contrast pair: beats 2, 5, 7, 8 each carry their own
   `tone-*` class so tokens change, not the markup.

```css
.dark { --bg: #0a1512; --fg: #eee9dd; --fg-2: #a9b4ac; --accent: #f0b43c; }
.beat { background: var(--bg); color: var(--fg);
  padding-block: var(--section); }
```

Anti-template test: cover the headlines; if two sections look the
same, one must change structure, not copy.

## Failure prevented

Lower halves that read as generic SaaS: three-icon rows, alternating
image-text pairs, a testimonial grid, all at one height.

## Phone and RTL

Each beat is recomposed, not stacked (see `layout-phone.md`). In RTL
every beat mirrors with logical properties (`inline-start`,
`padding-inline`) and one `--dir` custom property for transforms.

## Sources

[S39115] page structure measured; [S39210] lab, `2-beats.html`.
