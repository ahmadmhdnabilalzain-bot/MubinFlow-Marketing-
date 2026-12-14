# Templates and reusable motion systems

Read when a motion piece will be made again with other words,
numbers, colours, ratios or languages. The title sheet and lower-third
templates are at home in video-editing `motion-and-titles.md` (a
template has named, editable fields, a version, licensed fonts, and is
tested with the longest name and an Arabic line); this file builds the
system around them. Output sizes: [platform-specs](../platform-specs/SKILL.md).

## Tokens first

A motion system is a small set of named values that every scene uses.
No scene holds a raw number. Write the tokens in the spec header.

- Durations: `dur.micro 4`, `dur.s 6`, `dur.m 9`, `dur.l 12`,
  `dur.xl 18` (frames at 30 fps; store milliseconds and derive
  frames, so the same system works at 24 or 60).
- Curves: `ease.enter` (standard decelerate), `ease.exit` (standard
  accelerate), `ease.move` (standard), `ease.linear`; springs
  `spring.soft`, `spring.snappy` with their values
  ([easing-and-springs.md](easing-and-springs.md)).
- Distances: `dist.s 12`, `dist.m 24`, `dist.l 48` px on a frame 1080
  pixels wide (scale by width over 1080).
- Stagger: `stagger 3` frames; `spread.max 18`.
- Colours, type and logo files from the brand sheet by name.
- Hold: reading-time function by words and language (video-editing).

A change to the brand's feel is one change to a token.

## Named fields

Each template lists its fields with name, type, default, limit and
language variants. Names are lower camel case and say what they hold.

- Text: `headline`, `subhead`, `priceLabel`. Limit in characters per
  language (Arabic lines are budgeted shorter in characters and
  longer in width: set the limit by rendered width, not count).
- Colour: `accent` as hex. Media: `heroImage` as a file path. Number:
  `price` as a number with a `format` field.
- Timing: `holdFrames`, derived from reading time, never typed in by
  hand.
- Layout: `ratio` (`16x9`, `9x16`, `1x1`, `4x5`), `language`
  (`en`, `ar`, `bi`), `direction` derived from language.
- Flags: `mirror: false` on any image that must not mirror.

Props are plain values that a renderer can serialise (strings,
numbers, booleans, arrays, objects); functions and classes are lost
[S11]. Give them types and limits in a schema so that a bad input fails
before the render, not after [S13]. A composition's size and length can
be calculated from the props, so the Arabic copy sets its own duration
[S18].

## Variants per ratio

Sizes and safe zones come from platform-specs. A ratio is a layout, not
a scale (video-editing `motion-numbers.md` says so for type).

- Each template has one layout table per ratio: margins, positions of
  every element, font sizes, group direction (a stack in 9:16, a row in
  16:9).
- Motion distances and font sizes are tokens times the ratio's scale; the
  frame counts do not change.
- After the layout change, re-run the longest-string test for every
  ratio.

## Variants per language

- Separate fields for each language; the font is per script
  ([in-code.md](in-code.md) loads them before the render).
- Arabic and English in one frame (`bi`): one language leads (the
  speech language); the second is smaller by the ratio set in the
  brand sheet; lengths of each field are limited so the longer
  fits the same box.
- The duration of a beat is derived per language from reading time.

## Right to left by pointer

Mirroring layout, motion and alignment as a whole, digits, and what
never mirrors are at home in video-editing `motion-numbers.md` and
`arabic-titles.md`. The template's part: a single `direction`
value (`ltr` or `rtl`), `dir = 1` or `-1`; every horizontal
translation is multiplied by `dir`; stagger order and anchors use
"start" and "end", not "left" and "right"; images flagged
`mirror: false` are exempt. The machine Arabic check and the reader panel
confirm the result.

## Versioning and testing

- Semantic version in the template name (`price-card@1.2.0`) and a
  change line; breaking changes bump the first number.
- Matrix: each ratio times each language times the longest and
  shortest string. A frame at the end of each beat is sampled and
  checked for overflow, safe zone and contrast.
- A template that fails its own matrix is not released to a client.

## Worked mini-example

Rimal Roastery `price-card@1.0.0`. Fields: `productName` (en 28,
ar 26 characters, fits 900 px), `price` 138 with `format` "AED 0.00",
`accent` `#C8742B`, `heroImage` path, `ratio`, `language`. Beats:
image in 12 frames, name in 9 with stagger 3, price counter 24, hold
derived from reading time. For `ar` and 9:16 the name sits at the
right margin and enters from the right.

## Failure modes

- A raw number inside a scene: the system drifts.
- Frame counts stored instead of milliseconds: a 24 fps version
  runs 25 per cent longer.
- A long Arabic title wraps to 3 lines in 9:16.
- A flagged image mirrored: a mirrored label.
- A scale of the 16:9 layout to 9:16 with the text in the interface zone.

## Choosing

- Tokens only or a full template system: tokens in the spec header
  for any brand that will see more than one piece; named fields and a
  schema once a template is made in more than two versions or by
  more than one agent.
- One layout per ratio or a scaled layout: always a layout per ratio
  (16:9, 9:16, 1:1, 4:5); scaling one into another moves text out of
  safe zones.
- Language variants: build the Arabic variant as a layout, not a
  translation of the English one; the budget is rendered width, and
  direction follows language.
- Template in code or in an editor: code (props, schema, tests) for
  repeated and data-driven work; an editor's template for a
  non-technical client who will edit by hand; never both for the same
  piece.
- Version bump: any change to a token or a field name is a new version;
  tested with the longest name and an Arabic line before release.

Traps: a raw number in a scene; a field the client can type that
breaks the layout; a template that silently mirrors a logo.
