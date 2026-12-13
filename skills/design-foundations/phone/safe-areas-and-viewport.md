# Safe areas, notches and viewport units

Use when a fixed bar sits under the home indicator, a full-height
section is cut off by the browser bar, or a page zooms or shifts when the
keyboard opens.

Map: the viewport tag from "Meta"; units from "Units"; notches from
"Safe areas"; keyboard from "Keyboard"; full screens from "Heroes".

Verified: 2026-12-13

## Meta

```html
<meta name="viewport"
  content="width=device-width, initial-scale=1, viewport-fit=cover">
```

`width=device-width, initial-scale=1` is the base [S26]. Never add
`user-scalable=no` or `maximum-scale=1`: users who zoom lose it.
[judgment] `viewport-fit=cover` lets the page paint under the notch, and
then the safe-area values apply.

## Units

- `vh` equals `lvh`, the large viewport (browser bars retracted); `svh`
  is the small viewport (bars shown); `dvh` follows the bars as they
  move [S13].
- Full-screen hero: `min-block-size: 100svh`. It never hides the call
  to action under the bar; `100vh` may. [judgment]
- `dvh` for panels that should track the visible height (a bottom sheet
  with `max-block-size: 90dvh`); avoid it for large animated areas,
  because they resize as the bar moves. [judgment]
- Never use `vw` for font size alone (see [scales](
  ../type/type-scales.md)); `vw` includes the scrollbar on desktop.
- Phone heights to test: 667, 740, 844, 932 px, and 320 by 568 as a
  floor. [judgment]

## Safe areas

`env(safe-area-inset-top|right|bottom|left)` gives the unsafe edge in
px, with an optional fallback [S12]:

```css
.sticky { position: fixed; inset-inline: 0; inset-block-end: 0;
  padding-block-end: max(12px, env(safe-area-inset-bottom)); }
.header { padding-block-start: env(safe-area-inset-top, 0px); }
```

- Landscape phones put the notch at a side: pad `inline` with the left
  and right insets too.
- Keep tap targets and text inside the safe area; let backgrounds and
  images run under it.
- Built and run: the bar rendered with 12 px padding in desktop
  Chromium, where `env()` is 0, so the fallback and `max()` work; the
  real inset values need a handset or an emulator with insets. Not
  measured here.

## Keyboard

- By default the virtual keyboard resizes only the visual viewport and
  does not move layout; `interactive-widget=resizes-content` in the meta
  tag makes the layout resize [S26].
- A fixed bottom bar can then ride on top of the keyboard; decide per
  page. Default: leave the default and scroll the focused field into
  view with `scroll-padding-block: 96px` [S81].
- Do not use `height: 100vh` on a form screen: the keyboard hides the
  submit button. Use `min-block-size: 100svh`.

## Heroes

- Hero height: `min-block-size: 100svh`, with the first line of the next
  section peeking by 24 to 48 px as a scroll hint where it fits.
- Poster image sized to the LCP candidate; see the web-developer
  pack's media-and-fonts framework.
- Orientation: test portrait and landscape; landscape phones are about 360 to
  430 px high, so a full-height hero there must scroll. [judgment]
