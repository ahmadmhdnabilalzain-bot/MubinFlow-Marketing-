# Whitespace, density and rhythm

Verified: 2026-12-14
Pages read today: typography and WCAG pages read today.

When you need X, read from the line of Y:
- Setting space by format: "Starting values".
- Making a page breathe or pack: "Density".
- Which density for which brief: "Choosing".
- Fixing a page that feels wrong: "Diagnosing".

## When to use

Use when the question is how much to put on a page and how far apart.
Grids are `grids.md`, hierarchy is `hierarchy.md`; this file sets the
amount of empty space and the repeat of spacing.

## Principles

- Space groups: elements nearer each other read as related (proximity).
  Set the gap between groups at least 1.5 to 2 times the gap within
  a group [judgment].
- Whitespace is not empty; it is the most important tool for focus.
  More space around an element raises its status.
- Rhythm is a repeated spacing: use a scale (4, 8, 16, 24, 32, 48,
  64 px or the matching pt on print) and nothing in between
  (`tokens.md`).
- Density follows reading mode: scanning needs air, studying
  tolerates density.

## Starting values

- Social post at 1080 px: outer margin 64 to 90 px; headline at
  least 64 px; no more than 25 words (`text-in-images.md`).
- Poster A3: margin at least 15 mm; body text 14 pt and up for 1 m
  reading, headline readable at 3 m (`screens-at-distance.md`).
- Web page: section padding 64 to 128 px vertical on desktop, 40 to
  64 px on phone; line height 1.5 for body [judgment].
- Slide: margin 60 to 80 px at 1920 x 1080; one idea per slide
  (`slide-design.md`).
- Data table: row height 40 to 48 px; align numbers on the decimal
  point in both languages (`data-charts.md`).
- Print brochure: margins 15 to 20 mm outer, 20 to 25 mm inner when
  bound; text at 9 to 11 pt.

## Density

Method: set a content budget before layout.
1. Count the pieces: headline, support line, picture, call to action,
   proof, legal. Rank them.
2. Allow a total of three levels of emphasis and no more than five
   text sizes in a piece.
3. Cut the lowest-ranked piece until the top three can be seen
   in three seconds at the real size.
4. Add space before you shrink type.
Depart when: the format is a reference (a price list, a floor plan,
a timetable); density is the purpose, so use a strict grid and
rows.
Trap: filling the space because the client paid for the format.

## Choosing

- Luxury and wellness: air first, few items, large margins.
- Retail sale and promotion: high density with a strong hierarchy;
  one price dominates (`sector-fmcg.md`).
- Government and legal: structured density, clear numbering, restrained
  air (`sector-government.md`).
- Arabic text: more leading and slightly more space between blocks;
  the form of the script is denser (`arabic-type.md`).
- Phone: reduce simultaneous elements; space between targets at least
  8 px (`small-screen.md`).

## Diagnosing

1. Squint or blur the page by 8 px: one focus, a clear second, the
   rest grouped. Fewer than that and the page is flat.
2. Turn the page to grey: contrast must still carry the order.
3. Measure the gaps: any two near-equal gaps with different meanings
   are a fault.
4. View at the real size on a phone and at arm's length for print.
5. Remove one element; if nothing is lost, leave it out.

## Sourced figures and traps

- Web body line height 1.5 sits inside the 120 to 145 per cent
  range only at its top; WCAG 1.4.12 asks the layout to hold at 1.5
  [S17201][S17203]. Design at 1.4 to 1.5 and test at 1.5.
- Print body 9 to 11 pt above is below Butterick's 10 to 12 pt
  optimum at its low end [S17202]; use 10 pt or more unless the
  piece is a reference table.
- Trap: tightening margins to fit more text breaks the rule above;
  cut words first.
