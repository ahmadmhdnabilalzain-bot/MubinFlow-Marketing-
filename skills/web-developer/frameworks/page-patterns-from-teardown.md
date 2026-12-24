# Page patterns from the teardowns: layout and type techniques

Use when a design asks for the layout moves seen on premium sites: a
sticky product bar, a snap carousel, big numerals, a collage, a frosted
header. These need no 3D and no motion library. Technique only.

Verified: 2026-12-11

## The patterns, each with its open tool and test of done

1. **Sticky local nav with a buy button.** A second bar under the
   global one holds the page name, section links and one button; the
   name fades in as the hero leaves.
   - Tool: `position: sticky; top: 0`, a CSS view timeline
     (`animation-timeline: view()`) for the fade; no script.
   - Done when: the bar never covers a focused element (use
     `scroll-padding-top`), the button is a real link, and the page
     reads correctly with the animation property ignored.
2. **Frosted glass header.** `backdrop-filter: blur()` over a
   translucent fill.
   - Tool: CSS only, behind `@supports (backdrop-filter: blur(1px))`
     with a solid fill as the default.
   - Done when: text contrast is checked on the solid fill and on the
     worst photo behind the glass, and it passes 4.5 to 1.
3. **Snap carousel with faded neighbours.** Real product pictures,
   one centred, the rest dimmed, previous and next buttons beneath.
   - Tool: `scroll-snap-type: x mandatory` on a list, `scroll-snap-align:
     center` on cards, buttons calling `scrollBy`. Neighbour fade from
     a view timeline.
   - Rules: cards are real list items; every card is reachable by
     keyboard; no autoplay. On the Arabic page the row, the snap
     order and the button arrows mirror.
   - Done when: Tab reaches every card and button, and the Arabic
     page starts at the right edge.
4. **Oversized condensed display type.** One huge line as the page's
   voice.
   - Tool: a fluid size with `clamp()`, a variable or condensed face
     with an Arabic twin chosen by the design system.
   - Rules: the Latin face has no Arabic glyphs, so pair a licensed
     Arabic face of the same weight and test the longer line; no
     `letter-spacing` and no capitals logic on Arabic.
   - Done when: both languages fit at 360 px with no overflow and the
     heading is one real `h1` or `h2`, not a split copy read twice.
5. **Stat blocks with big numerals.** A grid of two to four figures
   with a label each.
   - Tool: CSS grid, `font-variant-numeric: tabular-nums`, optional
     count-up by `requestAnimationFrame` from the final value.
   - Rules: the figure is in the HTML at its final value, a count-up
     is skipped under reduce, and each figure has a source or is
     left out (no invented numbers).
   - Done when: a reader without script sees the real figures.
6. **Picture grid with one radius.** One radius token for every
   picture frame. Pictures only: rows of equal or rounded cards as a
   page's content are refused (4jb; never list D4).
   - Tool: CSS grid with `gap` from a token, `aspect-ratio` for
     images, `border-radius` from `--radius`.
   - Done when: all frames share the token and no card shifts layout
     when its image loads.
7. **Photo collage with drift.** Scattered cards that move at slightly
   different speeds as the page scrolls.
   - Tool: a CSS view timeline with different `translate` ranges per
     layer; absolutely placed cards in logical properties.
   - Done when: the collage is a normal wrapped grid with the
     property ignored, and it mirrors in the Arabic twin.
8. **A token set from a few named colours and one type scale.** A
   small palette (four to six colours), a type scale, one gap and
   one container padding, all as custom properties on the root.
   - Tool: the [colour tokens](colour-tokens-oklch.md) and
     [design system](design-system-and-tokens.md) pages.
   - Done when: no component holds a raw colour or size.
9. **Page-to-page transition.** A short view transition between
   pages, with a plain link underneath.
   - Tool: the View Transitions API; Swup (MIT) only if a scene must
     stay alive across pages.
   - Done when: the link works with the API absent and the swap is
     instant under reduce.
10. **A locale twin with `dir` at the root.** The Arabic page lives on
    its own path with `lang="ar-AE"` and `dir="rtl"` on `<html>`,
    linked both ways with `hreflang`.
    - Tool: plain HTML and the
      [bilingual pages](../playbooks/bilingual-rtl-pages.md) playbook.
    - Done when: the Arabic page has its own layout checks, not a
      copy of the English ones, and every word passed the automated
      Arabic checks.
11. **A clean heading outline.** One `h1` per page, display titles
    in order; split-text copies hidden from readers.
    - Tool: the heading list of the automated scan.
    - Done when: the scan shows one `h1` and no skipped level.
12. **Landmarks and a skip link.** `header`, `nav`, `main`,
    `footer`, and a first link "Skip to content".
    - Tool: plain HTML.
    - Done when: keyboard focus hits the skip link first and jumps
      past the header.

## Where each technique of the catalogue lives

- Scroll and motion: [open motion stack](open-motion-stack.md) and
  [GSAP to open map](gsap-to-open-map.md).
- Video, stills, scrub, reduced-motion bytes:
  [video-led pages](video-led-pages.md).
- Canvas, 3D, shaders, sound, grading, loaders:
  [scene craft](scene-craft-techniques.md).
- Models and textures: [3D asset rules](3d-asset-rules.md).
- Fallbacks, reduced motion, Arabic:
  [scene fallbacks](scene-fallbacks-and-rtl.md).

## Failure modes

- A copied layout that matches a named site too closely. Catch: the
  design review asks what the client's own content shaped.
- Every heading an `h1` because the template made it so. Catch: 11.
- A frosted bar that fails contrast over a photo. Catch: 2.

## Choosing

- **Sticky bar, snap carousel, big numerals, collage or frosted
  header**: choose by the job. Sticky bar for a product page with one
  action; snap carousel for a gallery the visitor swipes; big numerals
  for proof with real figures; collage for a studio or event; frosted
  header only over images that stay legible at both crops.
- **CSS only, or script**: CSS first (scroll-snap, `position: sticky`,
  `backdrop-filter` with a solid fallback); script only for state.
- **Does not fit**: a form-heavy or checkout page, where a decorative
  pattern costs completions. Use the plain pattern and measure.
- **RTL**: mirror the order of a carousel and the side of a sticky bar,
  never the photo.
- **Trap**: `backdrop-filter` on a phone with weak GPU; test scroll on the
  slowest tier of every width of the list (320, 390, 768, 1024, 1440, 1920 px
  and a phone held sideways).
