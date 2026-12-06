# Semantic HTML and responsive CSS

Use when writing or reviewing the markup and styles of any page you
build by hand or inside a page builder's custom code. A page builder's
output is judged by the same checks.

Verified: 2026-12-06 (syntax run in Chromium)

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
