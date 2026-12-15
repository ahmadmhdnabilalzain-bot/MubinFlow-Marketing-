# Sizing and text wrap: interpolate-size, field-sizing, text-wrap

Verified: 2026-12-15

Read when an accordion or panel must animate to its natural height,
a textarea must grow with its text, or a headline leaves one word on
the last line. Each is one CSS line with a fallback that costs
nothing. Support is from the browser-compatibility data behind MDN
[S41123], read 15 Dec 2026.

## interpolate-size: animate to `height: auto`

Set `interpolate-size: allow-keywords` once on `:root`, then
transition `height` between a length and `auto`. [S41126]

```css
:root { interpolate-size: allow-keywords; }
.panel { height: 0; overflow: clip; transition: height 300ms; }
.panel.open { height: auto; }
@supports not (interpolate-size: allow-keywords) {
  .panel { height: auto; transition: none; }
  .panel:not(.open) { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .panel { transition: none; }
}
```

- Support: Chrome and Edge 129; Firefox none; Safari only in a
  preview release, iPhone none. MDN marks it not Baseline [S41126]
  [S41123]. Treat it as Chrome-only polish.
- Fallback: the panel opens without a transition. The content must
  never depend on the animation. [judgment]
- Measured here (Chromium 158): closed height 0; 120 ms after
  opening, 57 px; at the end, 86 px. The `@supports not` branch
  shows the panel at once.
- Trap: `overflow: clip` clips focus rings at the edge; pad inside
  the panel. Trap: a closed panel set to `display: none` cannot
  animate; keep it in layout with `height: 0` and set `inert` while
  closed so Tab skips it. [judgment]

## field-sizing: a textarea that grows

`field-sizing: content` sizes a textarea, input or select to its
content, so a message box grows as the visitor types. [S41127]

```css
textarea {
  field-sizing: content;
  min-height: 2lh;
  max-height: 8lh;
}
```

- Support: Chrome and Edge 123, Firefox 152, Safari and iPhone 26.2.
  MDN marks it Baseline 2026, newly available since June 2026
  [S41127][S41123].
- Fallback: a fixed `rows="3"` box with `resize: vertical` and
  `min-height`. It still works; it just scrolls inside. Do not add a
  script to auto-grow it. [judgment]
- Measured here: empty 36 px, four lines 66 px, twenty lines 126 px
  (the `max-height` cap).
- Trap: without `max-height` a long paste pushes the Send button off
  screen on a phone.

## text-wrap: balance and pretty

`text-wrap: balance` evens the lines of a short block (headline,
card title, quote); `pretty` avoids a single orphan word on the last
line of a paragraph. [S41128]

```css
h1, h2, h3, blockquote { text-wrap: balance; }
p, li { text-wrap: pretty; }
```

- `balance`: Chrome and Edge 130, Firefox 124, Safari 17.5. MDN marks
  `text-wrap-style` Baseline 2024 [S41128][S41123].
- `pretty`: Chrome and Edge 130, Safari 26, Firefox none [S41123].
- Fallback: ordinary wrapping; no script. Never fix an orphan with a
  `&nbsp;` in copy a client edits. [judgment]
- Limit: browsers balance only short blocks, so apply it to headings,
  not to body text. [judgment]
- Measured here at 300 px, a 28 px headline of 38 characters: wrapped
  normally it broke into 207, 250 and 48 px lines; with `balance`,
  207, 143 and 156 px.

## Arabic and phone

All three properties work on Arabic text and mirror with `dir`. Check
a long Arabic headline at 375: balancing can add a line, so give the
heading room. Test an Arabic textarea with a pasted Latin name.

## Sources

[S41123] compat data. [S41126] `interpolate-size`. [S41127]
`field-sizing`. [S41128] `text-wrap-style`.
