# Page transitions in the frameworks the pack uses

Use when a site should move between pages with continuity (a card
becomes the next page's hero, a menu stays, a 3D scene stays alive),
and the site is a framework app (Astro, Next.js, SvelteKit) or a
plain multi-page site. Pairs with
[headless and SPA](../../frameworks/headless-and-spa.md) for the build choice.

Decision rule: climb the ladder one rung at a time and stop at the
first rung that does the job.

1. Plain multi-page site: native cross-document view transitions
   ([CSS and View Transitions](css-scroll-vt.md)).
2. Framework router with a transition built in: Astro's
   `<ClientRouter />`, Next.js `<ViewTransition>`, SvelteKit
   `onNavigate` with `startViewTransition`.
3. A router library (Swup, Barba.js) only to keep a canvas or a
   media element alive across pages when the framework cannot.
4. Your own router: never; a transition is not a reason to write one.

Astro, Next.js, SvelteKit and Swup are not on the `site_workspace`
install allowlist: on a build made there, use rung 1, or report the
router as not built.

Verified: 2026-12-13. Astro 7.5.1 was built and run here (Playwright,
Chromium 158); Next.js
and SvelteKit are read from their docs and not run. [S607]

Map: Astro, line 33; Next.js and SvelteKit,
line 110; a living scene,
line 135; accessibility, line 155.

## Astro, built and run

Astro (MIT) ships static HTML. Adding `<ClientRouter />` to the
shared head turns links into client-side navigations that swap the
page and animate with the View Transitions API, with fallbacks for
browsers that lack it and automatic reduced-motion handling.
`transition:name` pairs elements across pages; `transition:persist`
keeps an element or an island alive; `data-astro-reload` forces a
full load for one link. [S619][S645]

The two files that were built (a layout and a page):

```astro
---
import { ClientRouter } from 'astro:transitions';
const { title } = Astro.props;
---
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <title>{title}</title>
    <ClientRouter />
  </head>
  <body>
    <nav><a id="to" href={title === 'A' ? '/b/' : '/'}>go</a></nav>
    <slot />
    <script>
      window.__loads = (window.__loads || 0);
      document.addEventListener('astro:page-load', () => {
        window.__loads += 1;
      });
    </script>
  </body>
</html>
```

```astro
---
import L from '../layouts/L.astro';
---
<L title="A"><h1 transition:name="hero" style="width:100px">A</h1>
<audio transition:persist id="p"></audio></L>
```

The second page is the same with `title="B"`, an `<h1>` of the same
`transition:name` and a different width. Built with `astro build`;
served as static files; opened in Chromium 158.

Measured: a `window` marker set on page A was still there on page B
(no full reload); `document.startViewTransition` was called once; the
`astro:page-load` event had fired twice (first load, then the
navigation); page B's heading showed and the persisted `audio`
element was present; no console error. With reduced motion on, the
navigation was the same client-side swap, and Astro's docs state it
handles `prefers-reduced-motion` itself. [S619]

Rules:

- Scripts in a page run once on first load. Put per-page setup in an
  `astro:page-load` listener, as the layout does, or it will not run
  on the second page. [judgment]
- Default animation is a fade of the whole page. Add
  `transition:animate` to one element at a time (`slide`, `fade`,
  `none`); a site-wide custom animation is how pages end up too busy.
  [S619]
- `transition:persist` keeps state, but CSS animations on the element
  restart and iframes reload on every navigation. [S619] Do not
  persist an iframe-based map.

Depart when the site has fewer than five pages and no persistent
element: rung 1 (native) is lighter and needs no router script.

Trap: two routers. A site that uses `<ClientRouter />` and also the
native `@view-transition` rule double-animates; use one. Astro's docs
advise tracking the native API because the router becomes less
necessary as support grows. [S619]

## Next.js and SvelteKit, from the docs

Not run in this unit: no Next.js or SvelteKit app was built.

- Next.js: React's `<ViewTransition>` animates updates inside a
  transition. Navigations with `<Link>`, `router.push()` and
  `router.replace()` are transitions, so they animate; browser history
  navigation (back and forward) and `router.back()` do not. [S620]
  The flag `experimental.viewTransition` appeared in 15.2. [S621] The
  16.3 post shows the page recipe: a `ViewTransition` with `default`
  set to none and a `share` map of `nav-forward` and `nav-back`
  classes, styled with `::view-transition-old(.nav-forward)`. [S622]
  Consequence: a back-button transition needs the native `pagereveal`
  route or a router-level handler; do not promise it from the
  component alone.
- SvelteKit: `onNavigate(callback)` runs just before navigating
  (not on full-page loads). Return a promise and SvelteKit waits for
  it, which is how you call `document.startViewTransition`. Keep the
  promise short: a slow one makes navigation look stalled. [S623]
  It must be called during component initialisation.

Decision rule for both: build the transition on the CSS from the
[CSS file](css-scroll-vt.md) (names, types, reduced motion);
the framework only decides when to start it.

## Keeping a scene alive

A 3D hero or a video that survives navigation is the case that
justifies a router library or a persistent layout. The method in a
Codrops write-up on parallel page transitions: keep both pages in the
DOM during the move, drive them from one shared timeline with the
persistent scene, mark the outgoing page inert, and honour reduced
motion. [S633] Rules:

- The canvas lives in the layout (React) or behind
  `transition:persist` (Astro); the page content swaps over it.
- Mark the outgoing page `inert` while it animates so focus cannot
  land in it. [S633]
- Barba.js (MIT, last release 2.10.3 in August 2024) and Swup (MIT,
  4.10.0 in September 2026) both swap content with hooks for
  animation; prefer Swup for upkeep. [S607][S639] Not run here.
- Do not keep a heavy scene on a page that no longer shows it. After
  the last page that needs the scene, destroy the renderer and free
  its memory. [judgment]

## Every route change needs

- A new `<title>` and a focus move to the page heading or main
  landmark; Astro's router adds an `aria-live` route announcer. [S619]
- A virtual page view for analytics: client-side navigation fires no
  load event, so the tag manager misses it unless it listens for the
  history change; see
[consent and data layer](../../frameworks/consent-and-data-layer.md).
- Scroll restored to the top on forward, to the old place on back.
- Back and forward work with the transition: it runs in reverse or
  not at all, and the heading takes focus. A transition over about
  350 ms, or one that hides the new page, is cut. Test back, forward
  and reload on every route. [judgment]
- A hard link (`data-astro-reload` or a normal `href`) to pages
  that do not share the layout, such as the checkout.

## Fits and does not fit

Fits: Native: plain multi-page sites. Astro ClientRouter: Astro sites with
  persistent parts. Next.js and SvelteKit hooks: those apps. Swup: a live
  scene that must survive.
Does not fit: Any of them on a site of under five pages with nothing
  persistent; a slow server; checkout flows.
Fallback when it does not fit: plain links with no transition. Name why this
  choice fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).

## Failure modes

- Transition held up by a slow next page: the click feels dead.
  Measure the next page before shipping.
- Back button broken by a router that does not push history.
- A persisted element whose script runs twice after navigation.
- Page A's scripts still running on page B (event listeners leaked).
  Clean up in the page's `astro:before-swap`-style hook, or in the
  effect's cleanup function in React.
