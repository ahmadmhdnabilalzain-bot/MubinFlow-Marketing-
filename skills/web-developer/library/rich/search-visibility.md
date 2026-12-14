# Rich sites: search, server rendering and crawlable content

Use when a page's main experience is a 3D scene, a scroll story or a single-page
app, and the business needs to be found: the restaurant whose menu is a rotating
scene, the workshop whose configurator is the site. It extends [structured data
and redirects](../../frameworks/structured-data-redirects.md) (schema, hreflang)
and [headless and SPA](../../frameworks/headless-and-spa.md) (framework choice);
it adds what to do about the canvas.

Decision rule: search sees the HTML, not the scene. Everything a
visitor needs to decide (what, where, how much, how to buy) is text
in the first response, on its own URL, with the scene as an addition.
If deleting the canvas leaves a page that sells, the page will rank;
if not, it will not, whatever the scene looks like.

Verified: 2026-12-13. Built and run here: a prerendered menu (a small Node
script writing one HTML file per dish), fetched with no script and then opened
with Playwright in Chromium; a React shell rendered on the server. This pack
does not claim a ranking result; no page was submitted to any search engine.
Ranking is not promised to clients.

## 1. What a crawler gets

Google fetches the page, queues it, then renders it with a recent
Chromium; links are found in `href` attributes of anchors. [S826] Its
own guidance states that a page using WebGL for an effect finds that
Googlebot does not support WebGL, and tells you to skip the effect or
prerender. [S827] Treat every scene as "may not run for the crawler".
Dynamic rendering (a separate server-rendered version for bots) is a
workaround, not a recommendation. [S828]

Built (menu of three dishes, no script, plain fetch of each URL):
each of four URLs returned its own title (4 unique of 4), the
`h1`, the dish list with the price in AED, three crawlable links, a
canonical link and parsable JSON-LD with three menu items. With
WebGL switched off in the browser, the page showed the same content
(the loop rung).

## 2. Pattern: one real URL per state

If a scene shows one dish, one model, one chapter at a time, each
state is a URL with its own file:

```
/menu/            /menu/kofta/      /menu/hummus/     /menu/knafeh/
```

- Generate the pages at build time (static generation or server
  rendering). Each has its own `title`, `description`, `h1`,
  canonical link, text and structured data. [S826][S830]
- Links are `<a href="/menu/kofta/">`. A click handler or a
  `div` with `onclick` is not a link to a crawler. [S832]
- Script upgrades the click: `preventDefault`, change the scene,
  `history.pushState` to the same URL, set `document.title` and the
  `h1`, update a live region, and handle `popstate`.

Built (the script is 30 lines; the scene is a torus coloured per dish):
a click on "Knafeh" changed the URL to `/menu/knafeh/`, the `h1`, the
title and the status line ("Showing Knafeh"); Back returned to
`/menu/kofta/` with its `h1`; no page errors; the accessibility tree
held the heading, the live status and a list of links with the dish
names, prices in AED and the Arabic names (`lang="ar"`).

Decision rule: a state a visitor can name ("the knafeh") has a URL.
Depart: a state with no meaning outside the session (a camera angle, a
selected wheel while configuring) does not; keep it in script and, if
it must be shared, in a query string the page canonicalises away.
Trap: a hash route (`/#/knafeh`); fragments do not give a crawler a
separate page. [S826]

## 3. Server rendering a framework scene

Render the shell on the server and mount the scene on the client. Built with
React 19, `react-dom/server` and R3F 9.8: the server returned 239 bytes
(section, poster `img`, `h1`), no canvas; the client hydrated with no mismatch
error; the scene chunk loaded after hydration when the hero was visible
([loading order](loading-order.md), section 4).

Rules:
1. The scene component is client-only: a lazy import behind a visibility
   gate; never render a `Canvas` during server rendering. In Next.js
   and similar, a dynamic import with server rendering off.
2. The server HTML carries the headline, copy, price, links and
   the poster `img` with a real `alt`.
3. No content only inside the scene: a menu item's name and price are
   in HTML even if the scene draws them as well.
4. Lazy loading must load content when it is visible in the viewport,
   and not wait for a scroll event or a click. [S833]

Default: static generation for a menu, a catalogue or a studio site;
server rendering for a site with live prices or stock. Depart: a
private tool behind a login needs neither. Trap: a headless CMS that
returns content by a client fetch after the scene mounts; the HTML
is empty to the first fetch.

## 4. Structured data

JSON-LD is Google's recommended format. [S829] Use the type that fits:
`Restaurant` with `hasMenu` and `Menu`, `MenuSection`, `MenuItem`
and `offers` for a menu (schema.org types [S834][S849]); `LocalBusiness` or a
subtype such as `AutoRepair` or `BikeStore` for a workshop. [S830]
Required properties must be present; supply fewer, accurate ones
rather than many guesses. [S829]

Built: the menu JSON-LD parsed on all four pages with `Restaurant`,
`addressCountry: "AE"`, a `Menu` with one section and three items,
each with an `Offer` in AED; the workshop page parsed with
`AutoRepair`, address and hours. The checker in
[`scripts/rich-site-check.mjs`](../../scripts/rich-site-check.mjs) parses the
JSON-LD blocks and fails a page that has none, or one that does not
parse.

Rules: the data must match the visible page (same prices, same hours);
one `@type` per entity; Arabic names in `name` with `inLanguage` where
the page has both languages; no review stars unless the reviews are
shown on the page and are real. Trap: copying the business name and
price into the markup and forgetting to change them when the price
changes; generate the markup from the same data as the page.

## 5. Titles, snippets and the poster

- Unique `title` and `description` per URL. [S826]
- The poster `img` has a real `alt` when it shows the product ("Red
  bike frame on a workshop stand"); `alt=""` when it only decorates.
  A hero loop video gets no markup of its own.
- The headline is HTML text, not a texture. If it appears in the scene
  too, the scene copy is `aria-hidden`.
- - Core Web Vitals are part of Google's page experience advice; Google
  recommends good values for success in Search. [S831] The metrics are in
  [performance budget](../../frameworks/performance-budget.md); the rich-site
  method is in [loading order](loading-order.md).

## 6. Two languages

Each language has its own URLs and `lang`/`dir` attributes, linked with
`hreflang` alternates ([structured data and
redirects](../../frameworks/structured-data-redirects.md)). Arabic content in
the scene is repeated in HTML on the Arabic URL ([scene
fallbacks](../../frameworks/scene-fallbacks-and-rtl.md)). Built: the menu list
carried Arabic dish names inside `lang="ar" dir="rtl"` spans next to the English
names. Trap: a language switch that only changes the scene's text and keeps one
URL.

## 7. Check before launch

1. Fetch every key URL with no script (`curl`): headline, price and links
   present, one `h1`, unique title. Done when the output reads as a
   sales page.
2. Open with WebGL off and with reduced motion: same content.
3. JSON-LD parses, matches the page, passes Google's Rich Results test
   or the structured data testing tool (not run here; no account).
4. Search Console URL inspection after launch shows the rendered page
   (needs an account the client owns; not run here).
5. Run `rich-site-check.mjs` on each template.

## Which approach fits which brief

- **Static generation** fits a menu, catalogue or studio site that
  changes by release; **server rendering** fits live prices or stock;
  **dynamic rendering for bots** fits neither and is only a workaround.
- **A URL per state** fits nameable states (a dish, a build); it does
  not fit a camera angle or a half-made configuration.
- **`Restaurant` markup** against **`LocalBusiness` subtypes**: pick the
  type that names the business; a restaurant with a menu fits the first,
  a workshop the second.

## Failure modes

- A page whose first HTML response is a `div` and a script.
- Menu items and prices drawn only on the canvas.
- Navigation by `onclick` or hash routes.
- Structured data that drifts from the visible price.
- Promising a ranking.

## Related

[Structured data and redirects](../../frameworks/structured-data-redirects.md),
[headless and SPA](../../frameworks/headless-and-spa.md),
[loading order](loading-order.md),
[accessibility of 3D and motion](accessibility-3d-motion.md),
[UAE specifics](../../uae.md).
