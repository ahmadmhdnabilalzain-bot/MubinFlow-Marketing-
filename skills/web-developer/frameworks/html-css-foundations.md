# Semantic HTML and responsive CSS

Use when writing or reviewing the markup and styles of any page you
build by hand or inside a page builder's custom code. A page builder's
output is judged by the same checks.

Verified: 2026-12-14; additions sourced 2026-12-16 (Chromium 2026-12-06)

Map: "Markup rules" and "Interactive HTML" are the HTML; "Images and
media markup" and "Forms" the content elements; "Responsive CSS" and
"Modern CSS that removes workarounds" the styles; "Print", "Choosing",
page builders and failure modes last.

## Markup rules

1. One `<h1>` that states the offer; headings descend without skips.
   Done when the outline reads as the page's argument.
2. Landmarks: `<header>`, `<main>`, `<footer>`, `<nav>` only for real
   navigation. A paid landing page often drops the main navigation to
   keep attention; keep the logo and the call to action. [judgment]
3. A real `<button>` for actions and `<a href>` for navigation. A `div`
   with a click handler cannot be reached by keyboard, and links
   without `href` are not followed by crawlers. [S141]
4. Set `<html lang dir>` and a viewport meta:
   `<meta name="viewport" content="width=device-width, initial-scale=1">`.
5. Give the page a unique `<title>` and meta description even when
   it is `noindex`; ad review and sharing use them.
6. Use one source for each content item; do not duplicate the same
   block for mobile and desktop (it doubles weight and confuses
   screen readers). Mobile and desktop must carry the same primary
   content. [S142]

## Interactive HTML

- **Dialog**: `<dialog>` opened with `showModal()` for a blocking
  choice; the rest of the page becomes inert, focus lands on the first
  focusable or the `autofocus` element, Esc closes, `::backdrop` styles
  the dimmer. `show()` gives a non-modal dialog. [S45620]
- **Popover**: the `popover` attribute with a `popovertarget` button for
  a menu or tip. It sits in the top layer, so no `z-index` or `overflow`
  clipping; `auto` closes on outside click or Esc, `manual` does not.
  Use a dialog, not a popover, when focus must be held. [S45621]
- **Details and summary**: a native disclosure for FAQs; the `summary`
  is the label and is keyboard operable. Give a group one shared `name`
  so only one opens. Do not rebuild it with a `div` and script.
  [S45622]
- Tables carry `<caption>`, `<th scope>`: see
  [accessibility AA](accessibility-aa.md). [S45615]

## Images and media markup

- **Art direction**: `<picture>` with `<source media>` serves a
  different crop to a phone; `srcset` with `sizes` only changes
  resolution. Always keep the `<img>` with `alt`, `width` and `height`.
  [S45616]
- **Loading**: the first-screen hero image gets `loading="eager"` (the
  default) and `fetchpriority="high"`; everything below the fold gets
  `loading="lazy"` with `width` and `height` set, or layout shifts.
  Lazy-loading the hero delays the largest paint. [S45617][S45630][S37]
- **Video and audio**: `<video controls>` with a `poster`,
  `preload="metadata"` for non-hero films, and a `<track kind="captions"
  srclang>` per language; give audio a transcript link. [S45629]
- A failed image or media file leaves a reserved box and its text
  alternative, not a collapsed gap. [judgment]

## Forms: native validation

- Attributes (`required`, `type`, `pattern`, `min`, `maxlength`) give a
  first check, and `novalidate` on the form switches interactive
  validation off. [S45618]
- Limits [judgment]: the bubble text comes from the browser, follows the
  browser's language, not the page's, and cannot be restyled. For an
  Arabic page, set own text with `setCustomValidity()` per language, or
  use `novalidate` only when you replace it with inline errors linked by
  `aria-describedby`. Never drop validation and show nothing.
- The server validates again; client checks are a courtesy.
- Form details [judgment]: show errors inline beside the field; use the
  right `type` (`email`, `tel`, `url`, `number`) and `autocomplete`
  token on each input; disable the submit button once pressed, until
  the reply, so a double tap cannot send twice.

## Responsive CSS

- Write mobile styles as the base and widen with `min-width` queries
  at the points where the design breaks, not at device sizes.
  [judgment]
- Use `clamp()` for fluid type, `rem` for type and spacing, and
  `max-width` for content measure (about 60 to 75 characters).
- Layout with grid and flexbox; avoid fixed pixel widths.
- Use logical properties (`margin-inline`, `padding-block`,
  `inset-inline-start`, `text-align: start`) from the first line so
  Arabic needs no rewrite. [S49][S13]
- Respect `prefers-reduced-motion` and set `scroll-margin-top` on
  anchor targets so a sticky header does not hide them (2.4.11). [S10]
- Reserve space for images, embeds and banners with `aspect-ratio` or
  width and height; layout shift counts against CLS (0.1 or less).
  [S1]
- Keep CSS under the budget; inline only the critical rules above the
  first screen and load the rest normally.
  [performance budget](performance-budget.md).

```css
:root { --step: clamp(1rem, 0.9rem + 0.5vw, 1.25rem); }
body { font: var(--step)/1.6 system-ui, sans-serif; margin: 0; }
.cta { display: inline-block; min-block-size: 3rem;
  padding-inline: 1.5rem; margin-inline-end: 0.75rem; }
.hero { padding-block: 2rem; text-align: start; }
@media (min-width: 48em) { .hero { padding-block: 4rem; } }
```

Checked: loads without error in the Chromium build bundled with the
agent environment, 2026-12-06; logical properties are supported by
current browsers.

## Modern CSS that removes workarounds

- **Cascade layers**: `@layer reset, base, components, overrides;`
  at the top fixes the order of precedence whatever the specificity,
  so a plugin or builder's CSS can be placed in a low layer and your
  rules win without `!important`. Widely available since March 2022.
  [S12315] Trap: unlayered rules beat all layered ones, so a stray
  unlayered stylesheet silently outranks the layers. [judgment]
- **`:has()`**: style a parent by its content, such as a card with an
  image, or a field group with an invalid input. Widely available
  since December 2023; it takes the specificity of its most specific
  argument. [S12316] Trap: a `:has()` on a high ancestor such as
  `body` makes the browser re-check on every change; scope it to a
  small container. [judgment]
- **One scoping approach** per project: layers for order, then one of
  CSS modules, scoped styles, or a naming rule such as BEM. Mixing two
  makes specificity wars. [judgment]
- **`mask-image` and `clip-path`**: crop or fade an element by shape;
  opaque parts of the mask show, transparent parts hide. Give the same
  content a rectangular fallback, and never clip text or a focus
  ring. [S45623]
- **Gradients**: set the colour space with `in oklch` or `in oklab`
  (`linear-gradient(in oklab, ...)`) so mid-points stay clean and
  not grey. [S45627] Banding on large dark fills: add a faint noise
  layer or a stop or two more [judgment].
- **Blend modes and `backdrop-filter`**: `mix-blend-mode` mixes with
  whatever is behind. [S45628] `backdrop-filter` blurs what is behind up
  to the nearest backdrop root, and a parent with `opacity` below 1
  makes a new root, so the blur seems to vanish. [S45624] Both cost
  paint time on phones; one small element each, never a full-screen
  layer [judgment].
- **`text-wrap`**: `balance` evens the lines of a heading, `pretty`
  avoids a lone last word, `stable` keeps editable text from
  reflowing; widely available since March 2024 with some parts
  varying. [S12317] Use `balance` on headings only; test Arabic
  headings, since line breaking differs by script. [judgment]

## Print

For pages people print (an offer, a form, a receipt, a price list):
add `@media print` or `<link media="print">` styles. [S45619] Hide the
header, banner, chat widget and video; set black text on white with
the links' addresses shown; avoid breaking a table row or a heading
from its text across pages (`break-inside: avoid`); remove fixed
positioning. Done when the browser's print preview reads cleanly on
A4. [judgment]

## Choosing

- **Plain CSS with layers**: a custom-built landing page or a theme
  with plugin CSS. Does not fit a page where a builder owns all the
  styles; there write a small override layer and leave the rest.
- **Utility classes (Tailwind and the like)**: a design system built by
  a developer. Near alternative plain CSS: fewer moving parts for a
  five-section page. Does not fit a client who edits styles by hand.
- **`:has()` and `text-wrap`**: use freely as enhancements; the page
  must still read if they are ignored.
- **A preprocessor**: only if the team already uses one; native
  nesting, custom properties and layers cover most of its use.
  [judgment]

## Page builders and custom code

- A builder's markup is heavy: nested `div` wrappers, inline styles,
  its own JavaScript. Set the budget before choosing one; see
  [build choice](build-choice.md).
- Never paste untested snippets into a theme file on a live site; use a
  child theme or a snippet manager and stage first.

## Failure modes

- `100vh` hero cut off by mobile browser toolbars: use `100svh` with a
  fallback, or a min-height in `rem`.
- Text sized in `px` ignores users' font settings.
- Sticky header plus sticky banner taking a third of a phone screen.
- Fixed-position chat widget covering the form's submit button.
- Hover-only menus unusable by touch and keyboard.
