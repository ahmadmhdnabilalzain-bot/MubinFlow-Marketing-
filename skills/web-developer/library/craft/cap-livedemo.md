# Live demos: playable product UI inside the page

Verified: 2026-12-14

## Technique

Put the product on the page as real UI, not a screenshot or a video:
a visitor filters, drags and types in the first two screens and sees
state change at once. Three demos run in `lab/cap-livedemo/` (Vite,
vanilla JS, no runtime dependency, 3.4 to 4.3 KB gzipped JS each):

1. `analytics.html`: filter and scrub a metrics panel.
2. `board.html`: drag a weekly schedule board, keyboard included.
3. `preview.html`: type a business name, see a post and a hero.

Every demo carries a visible "Demo · sample data" tag. Data is
invented and seeded, so every visit and every shot is identical.

## Who uses it

- Pitch puts a real textbox and a Generate button in screen one; the
  input is the call to action [S39421].
- Endless Tools makes the hero a free canvas of draggable cards, so
  the page is the tool [S39420].
- Framer's hero panel is one described image, a recording, not live UI
  [S39422]. Our demos match the first two, not the third.

## Shared rules

- One motion policy (`src/lib/motion.js`): `isLite()` is true for
  reduced motion, 2 CPU cores or less, 2 GB memory or less, or
  `?lite=1`. Lite skips tweens and FLIP; the UI jumps state to state.
- Interpolate in `requestAnimationFrame` with ease-out cubic, 520 ms
  for data, 260 ms for layout glides. Never animate on every keystroke.
- No network at run time: system fonts, no CDN, no fetch. Checked by
  `tools/check.mjs` (zero external requests, UI still reacts offline).
- Every control has a name: real `button`, `input type=range`,
  `select`, `radiogroup`. Announce results through one
  `aria-live` region (`announce()` re-inserts the text on the next
  frame so repeats are read again).
- Pointer first, keyboard equal, touch has its own path.

## Demo 1: analytics panel

Stacked SVG area chart, 60 columns. Any window (7, 30, 90 days) is
resampled to 60 columns, so a state change is a per-column mix:

```js
stopTween = tween(from.flat(), next.flat(), 520, (flat) =>
  draw(chart, chunk(flat), colors, max));   // POINTS columns per stack
```

- State: metric, channel set, span, window end, probe day.
- Scrub: a real `<input type=range>` moves the window end; a second
  one inspects a day. Hover or tap on the chart drives the same input,
  so keyboard and pointer share one code path.
- KPI numbers tween from their last value (`dataset.v` keeps it);
  delta is coloured by `data-dir`.
- Y max rounds up to one significant step (`niceMax`) so gridlines
  never jump between frames of one tween.
- Keep at least one channel on, or the chart has nothing to draw.
- Phone: narrow viewBox 380x250 (set once at load) so axis text stays
  near 11 px; the tooltip becomes a static panel under the chart;
  KPIs sit in a three-column strip.

## Demo 2: schedule board

Pointer drag with a ghost (`src/board/drag.js`):

- The real card stays in the list as a dimmed placeholder, so the
  layout during the drag is the true result of dropping.
- On each move compute `{day, index}` from `elementFromPoint` and the
  midpoints of the cards in that column; only change state when the
  slot key changes (`last`), or the list jitters.
- `flip()` records rects, mutates, then plays a 260 ms WAAPI
  transform per moved card. FLIP is cheap here (9 cards).
- Drop glides the ghost onto the placeholder (180 ms), then removes it.
- Escape cancels and restores the snapshot taken at pick-up.

Keyboard (also announced): focus a card, Space picks up, Left and Right
change day, Up and Down reorder, Space drops, Escape restores.
`aria-roledescription="draggable post"` tells screen readers what it is.

Phone and coarse pointer: touch does not start a drag (it would fight
scrolling). Below 900 px the board stacks by day and each card shows a
"day" `select`; choosing a day appends the card there. The same `move()`
runs, so the live region and the FLIP are shared.

## Demo 3: type to preview

`brandKit(name, sector, style)` is a pure function, easy to call from
the console:

- Hue = FNV-1a hash of the lower-cased name, plus a per-style shift.
  The same name always yields the same colours.
- Palette: `main`, `deep`, `soft` (hue + 28), `pop` (hue + 160).
  Text colour on each is whichever of near-black or white has the
  higher WCAG ratio (`inkFor`). The readout prints the main ratio.
- Style sets saturation, lightness, corner radius, weight and a system
  font stack (serif warm, heavy sans bold, rounded calm).
- The UI writes CSS custom properties on one `.stage` element; every
  surface eases with `transition: background-color .45s, color .45s,
  border-radius .45s`. No node is rebuilt per keystroke.

Arabic: put the name in `<bdi>` and set the line to `dir="ltr"` when
the copy around it is English (`isolate()`); otherwise an Arabic name
reorders the "@" and the colon. Monogram takes the first code point of
the first two words (`Array.from`), never `[0]`.

## Demo chrome must pass the never list (LEDGER 4ix)

The page around a demo fails the page if it fails the list. Rules
the lab now follows, each with the code that does it:

- Ground: warm charcoal, two light pools in the body background, and
  `public/grain.svg` (feTurbulence, `soft-light`, 14 % opacity) on a
  fixed `body::before`. Never a flat colour.
- Panels differ: `.glass` (gradient, edge light, deep shadow), `.inset`
  (sunken, inner shadow), `.ruled` (no box, a 2 px accent rule and big
  numerals). Board lanes are open with a top rule, weekend lanes get a
  tonal band; the post is a paper card.
- Shadows come from tokens `--shadow-1` and `--shadow-2` (top-left
  warm light, two layers), never a library default.
- Hover moves or reveals: `.lit` follows the pointer with a light
  (`--mx`, `--my` from one delegated listener in `lib/light.js`);
  `.sweep` grows a clip-path circle from the pointer and lifts 2 px;
  board cards lift 3 px and tilt. No colour-only hover.
- Entrances: `.enter` rises 22 px and fades, 750 ms, `--i` times 80 ms
  stagger set by `stagger()`. Reduced motion and lite remove the
  animation, so the final layout shows at once.
- Animate transform and opacity only. Bars use `scaleX` with
  `transform-origin: left`; the tooltip moves with `translateX` from
  `--x` in px; ghost and FLIP are transforms. Never width, left, top,
  margin or padding.
- Colour: fixed ramp of gold, coral, teal, sage on warm charcoal. Brand
  hues come from `RAMP` (8 to 178 degrees), so no name can reach
  purple-blue.
- No placeholder art (LEDGER 4iy): the demos are the visual, so they
  are built at shipped-SaaS fidelity. First version used tile and
  orb marks; both read as filler and were removed. Now: an app shell
  (`lib/shell.js`: window bar, workspace nav, team avatars), sparkline,
  top-posts table, status tags and channel marks on board cards, a
  typographic post (huge headline, offer line, action) and a sector
  product card in the hero (menu, slots, listing specs, class times).
  Every label is sample text; no shape stands in for a picture.
- Check: put the 1440 and 375 shots beside the nearest atlas entry and
  ask whether the page would sit on that site; if not, keep going.

## Tuned values

| Item | Value |
| --- | --- |
| Data tween | 520 ms ease-out cubic |
| FLIP glide | 260 ms `cubic-bezier(.2,.8,.2,1)` |
| Ghost settle | 180 ms |
| Brand colour ease | 450 ms |
| Entrance | 750 ms, 80 ms stagger, 22 px rise |
| Grain | 180 px tile, 14 % opacity, soft-light |
| Chart columns | 60 (30 on a 320 px screen is also fine) |
| Tap targets | 34 px segmented buttons, 36 to 46 px elsewhere |
| JS per page | 3.4, 3.7, 4.3 KB gzip (shared motion 1.1 KB) |

## Reduced motion and weak devices

Lite is the same UI without interpolation: the chart redraws at the
final state, cards jump, colours switch. CSS also sets
`transition: none` under `prefers-reduced-motion` and `[data-lite]`.
Shot: `shots/analytics-desk-lite.png`.

## Pitfalls hit

- Tooltip with `translateX(-50%)` at the right edge widened the page
  to 418 px on a 375 px phone; flip the side at 55 % and give grid
  children `min-width: 0`.
- A fixed 720 px viewBox shrinks axis text to about 6 px on a phone.
- Escape on a keyboard pick-up only repainted; it must restore the
  snapshot, or the card stays where the arrow keys left it.
- Hidden `select` on desktop cannot be driven by Playwright; test the
  keyboard path there and the select path at phone width.
- Orbs, width and left transitions, flat ground and colour-only hover
  all failed the never list; see the section above.
- Arabic name plus English tagline in one `dir="auto"` node scrambled
  the headline; isolate the name instead.

## Honest limits

These are clean, built-from-scratch demos, not a studio tool. Missing
against the references: no live product state beyond the sample, no
drag between sections of the page, no sound, no multi-user cursors.

## Sources

[S39420] Endless Tools, [S39421] Pitch, [S39422] Framer: first-screen
captures taken 2026-12-14.
