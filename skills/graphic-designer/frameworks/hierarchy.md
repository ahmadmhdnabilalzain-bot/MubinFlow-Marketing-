# Hierarchy, grids and spacing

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
3. Pick a base unit and build everything from it. Default: 8 px unit,
   with a 4 px half-step for tight text blocks [judgment].
4. Pick a grid for the canvas and keep to it (table below).
5. Set margins first, then gaps, then padding. Margins are never smaller
   than the largest gap.
6. Squint test: blur the layout until text is unreadable. The first and
   second levels must still be distinct. Done when they are.

## Canvas grids (pixel values)

- Square or portrait social canvas, 1080 wide: outer margin 72 px (about
  6.7%), 6 columns, 24 px gutters, column 112 px.
- 1080 x 1920 vertical full-screen: margin 72 px sides; top and bottom
  keep-clear zones come from `platform-specs`, never from memory.
- Landscape 1200 x 628: margin 60 px, 12 columns, 20 px gutters.
- Web desktop: 12 columns, 24 px gutters, 1200 px container, 80 px side
  padding at 1440 px viewport. Mobile: 4 columns, 16 px gutters, 16 px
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
