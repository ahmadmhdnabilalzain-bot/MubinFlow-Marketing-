# Hierarchy, grids and spacing

Verified: 2026-12-14 (W3C WCAG 2.2 Understanding pages read today)

## When to use

Use when composing any layout or critiquing one that "feels off". Do not
use it to override a client's fixed template: template grids win until
the Creative Director signs off a change.

## The method

1. Name the reading order before opening a tool: first, second, third
   thing seen. Three levels at most per asset [judgment].
2. Give the first level 2 to 3 times the visual weight of the second.
   Weight comes from size, contrast, colour and isolation, in that
   order. If two items tie, one of them is wrong.
3. Pick a base unit and build everything from it. Default: 4 px
   base on screens; posts and print may use 8 px with a 4 px half-step
   [judgment].
4. Pick a grid for the canvas and keep to it (table below).
5. Set margins first, then gaps, then padding. Margins are never smaller
   than the largest gap.
6. Squint test: blur the layout until text is unreadable. The first and
   second levels must still be distinct. Done when they are.

## Canvas grids (pixel values)

- Square or portrait social canvas, 1080 wide: outer margin 72 px (about
  6.7%), 6 columns, 24 px gutters, column 136 px.
- 1080 x 1920 vertical full-screen: margin 72 px sides; top and bottom
  keep-clear zones come from `platform-specs`, never from memory.
- Landscape 1200 x 628: margin 60 px, 12 columns, 20 px gutters.
- Web desktop: 12 columns, 24 px gutters, container 1200 px at most, 32 px
  side margin at least. Mobile: 4 columns, 16 px gutters, 16 px
  side padding.

These are working defaults [judgment]. A client system overrides them.

## Spacing scale

Use a closed set: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px [judgment].
Space between related items is at most half the space between unrelated
groups (proximity rule). A card with 16 px inner padding sits 32 px from
its neighbour.

## Alignment and rhythm

- Align to one edge per block. Mixed alignments in one block are a
  failure; Arabic blocks right-align, Latin blocks left-align, and a
  bilingual block is stacked, not interleaved (see the bilingual
  playbook).
- Optical alignment beats numeric: round shapes overshoot a baseline by
  1 to 3% of their size; a play-button triangle sits 4 to 6% right of
  centre [judgment].
- Repeat gaps. In a carousel, the same margin on every slide, or the
  swipe feels like a jump.

## Worked mini-example

Canvas 1080 x 1350 px. Margin 72. Headline Latin 96 px bold, two lines,
top at y = 144. Product image 936 x 600 at y = 480. Price tag 48 px at
y = 1130. Logo 120 px wide at bottom-left, y = 1230. Gaps: headline to
image 48, image to price 48, price to logo 64. Reading order: headline,
product, price. Squint test: headline block and product block both show;
price reads third. Done.

## When the standard move is wrong

- Centred, symmetrical layouts suit formal and religious-season
  creative; for conversion ads, asymmetry that points at the call to
  action converts attention better [judgment].
- A strict grid kills a deliberate collage or creator-style post: use
  the grid for text only and let imagery break it.

## Failure modes and detection

- Everything is bold: count items at the top weight; more than one is a
  failure.
- Trapped white space: gaps between items differ by less than 8 px but
  are not equal. Equalise or differentiate clearly.
- Margins shrink to fit copy: if margin falls under 5% of canvas width,
  cut copy, do not shrink margin.

## If results are bad, check first

The first-level element: is it what the brief says the viewer must take
in? If the answer is the logo or a decoration, fix hierarchy before
colour or imagery.

## Accessibility floors inside a hierarchy

- Text and images of text need 4.5:1 against what is behind them, 3:1
  for large text; the computed ratio is not rounded, so 4.499 fails
  [S15809]. A logotype has no requirement, but the line next to it does
  [S15809].
- Edges that carry meaning (a button outline, a chart line, an icon
  with no label) need 3:1 against their neighbours [S15810]. A pale
  grey divider that only decorates does not.
- Hierarchy that depends on colour alone fails the grey test (see
  small screens); add size, weight or position.

## Choosing

- Brief with one job (an offer, a date): one dominant item, 2 to 3
  times the weight of the next. Not an even three-way layout; the eye
  has no entry point.
- Brief with three equal products: a grid with equal cells and one
  shared headline. Not one hero cell, which says the others matter less.
- Brief inside a client template: keep the template grid and change
  only weight. Not a new grid, because template drift is what the
  system exists to stop (see template system).
- Brief for a creator-style post: let the image break the grid, hold
  the text to it.
- Near alternative to the 8 px unit: a 4 px unit for dense dashboards;
  the cost is more near-miss values to police.

## More traps

- Two items at the top weight because both were "important" in the
  brief: ask which the viewer needs first; do not split the difference.
- A margin that is correct on the master and shrinks in a resize: set
  margins as a percentage of the canvas per size, not as copied pixels.
