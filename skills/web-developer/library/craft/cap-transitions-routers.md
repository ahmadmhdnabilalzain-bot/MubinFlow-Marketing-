# Page transitions: code patterns for the four routers

Verified: 2026-12-14

Read [cap-transitions.md](cap-transitions.md) first for the design and
the checks. This file holds the working code, one section per variant,
all proven in builds. Shared world, tier switch, motion,
magnet, smooth scroll, focus and sound code live in
the starter's `src/` folder. Our builder lists no `astro` or `next`:
variants 2 and 4 are for a client site that already uses them.

## Shared pieces every variant calls

```js
const scene = createScene(canvas, { route });  // once per visit
scene.setRoute(route);        // on click: the camera starts to fly
await leave(oldMain);         // words rise out of their clips
enter(newMain);               // words rise in, rules draw, small print
jump(0);                      // reset or restore scroll
magnetise(document.querySelectorAll('nav.menu a, .snd'));
```

`enter` and `leave` (`shared/motion.js`) split `[data-split]` text into
word clips and animate `.wi`, `.rule` and `.fade` with Motion `animate`
and `stagger` [S39626]. They return at once under reduced motion.
Hide text until `enter` runs with `.js:not(.ready) [data-split]`, and
set `js` from an inline script so no-JS visitors still read the page.

## 1. Cross-document View Transitions (plain MPA)

No router. Each page opts in and names what should persist [S39621].

```css
@view-transition { navigation: auto; }
header.bar { view-transition-name: site-header; }
canvas#scene { view-transition-name: scene; }
main { view-transition-name: page; }
::view-transition-old(page) { animation: 220ms ease-in both out; }
::view-transition-new(page) { animation: none; }  /* JS enters */
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*),
  ::view-transition-new(*) { animation: none !important; }
}
```

The canvas is a new element on every page. Carry the world across with
`pageswap` [S39625] and read it back on boot (`vt/vt.js`):

```js
addEventListener('pageswap', () => sessionStorage.setItem('cap-vt',
  JSON.stringify({ t: scene.time(), route: route.key,
    playing: !audio.paused, at: audio.currentTime })));
// next page: createScene(canvas, { route: from, resumeAt: t });
// then scene.setRoute(route): the camera flies on from the old pose.
```

Audio resumes from `at` with a gap (about 0.7 s lost on a fast machine)
and only if the browser allows `play()` without a press. Firefox and
older Safari ignore the rule: the site simply navigates.

## 2. Astro ClientRouter with `transition:persist`

`<ClientRouter />` in the layout head makes a client router on
`document.startViewTransition` [S39622]. Persist what must not restart:

```astro
<canvas id="scene" aria-hidden="true" transition:persist></canvas>
<audio id="bed" src="/audio/bed.wav" loop transition:persist></audio>
<header class="bar" transition:persist>...</header>
```

Module scripts run once per visit, so build the world at the top level
and hang the rest on router events (`astro/src/scripts/boot.js`):

```js
document.addEventListener('astro:before-preparation', (e) =>
  scene.setRoute(routeForPath(e.to.pathname)));   // fly at once
document.addEventListener('astro:after-swap', () =>
  document.documentElement.classList.add('js'));  // swap drops classes
document.addEventListener('astro:page-load', () => {
  enter(document); markCurrent(location.pathname, routeForPath);
  if (!first) resetFocus();   // Astro does not move focus
});
```

Astro announces the new title and restores scroll on back and forward
by itself. The same CSS names work (`site-header`, `page`); leave out
the `@view-transition` rule.

## 3. Client routing with startViewTransition on a Vite MPA

Pages stay real HTML. A router of about 50 lines (`src/router.js` in
the starter) intercepts same-origin clicks, fetches the next file,
parses it with `DOMParser` and swaps only `<main>` inside
`document.startViewTransition()` [S39658]. Canvas, audio and header
sit outside, so they persist:

```html
<canvas id="scene"></canvas><audio id="bed" src="..."></audio>
<header class="bar">...</header>
<main id="main" tabindex="-1">...</main>
```

```js
createRouter({
  onStart(url) { offsets.set(here, scrollY);   // fly while words leave
    scene.setRoute(routeForPath(url.pathname)); },
  onLeave: (from) => leave(from),
  onEnter: (to) => enter(to),
  onDone(url, popping) { here = url.href;
    jump(popping ? (offsets.get(here) ?? 0) : 0); },
});
```

The router skips modified clicks, `target`, downloads, other origins
and hash-only links. It calls `pushState`, handles `popstate`, sets the
title and moves focus to the new `main`. Without
`startViewTransition`, or under reduced motion, it swaps at once. A
failed fetch falls back to a normal navigation. Give `main` a
`view-transition-name` and hide the old `root` snapshot, or the live
canvas is cross-faded.

The router leaves scroll alone: set `history.scrollRestoration =
'manual'`, save `scrollY` in `onStart` under the page on screen and
restore it in `onDone` when `popping`. Do not key the save by
`location.href`: on a back press it already names the target. Add a
live region for the new title (`announce` in `a11y.js`).

## 4. Next.js App Router

The layout holds the persistent parts in one client component, so they
mount once. A `template.tsx` remounts on every navigation, so it is the
enter hook [S39624]:

```tsx
// app/template.tsx
'use client';
export default function Template({ children }) {
  useEffect(() => { void enter(document); }, []);
  return <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
    transition={{ duration: 0.2 }} style={{ display: 'contents' }}>
    {children}</motion.div>;
}
```

The App Router has no supported exit animation: a template is gone
before it could play one. Play the exit from the click, and tell the
world where we are going before the router swaps:

```tsx
e.preventDefault();
announceIntent(href);             // Stage listens: scene.setRoute(...)
await leave(document.getElementById('main'));
router.push(href);
```

Needs `experimental.externalDir: true` to import shared code from a folder above
the app. Next ships its own route announcer, so only move focus yourself (an
effect keyed on the route). Back and forward restore scroll natively; call
`jump(0)` on a forward navigation. Each app needs its own copy of the `public/`
assets.

## Tuned values (all four)

- Words: 1.0 s rise, 0.07 s stagger, `[.16, .8, .1, 1]`; exit 0.45 s
  with 0.03 s stagger. Rules draw in 1.1 s; small print 0.8 s.
- Camera: `u` damped at `1 - exp(-1.5 dt)`, about 2 s to settle, so the
  flight is longer than the text exit and the new words arrive as it
  lands. Pointer parallax 0.35 units, damped at 3.
- Sand grain: opacity 0.16, multiply, six steps per 1.2 s.
- Fog 11 to 34 units: stations dissolve into the page colour.

## Pitfalls we hit

- The first scroll fix used `location.href` and saved the wrong
  page on a back press (offset came back 0). Track the page on screen.
- A missing asset made the Sound button silently stay off. Check
  `audio.error` and the 404 in the console.
- `body { background }` hid the canvas on two pages (see main recipe).
- A navigation started during a running cross-document transition logs
  "Transition was aborted"; the navigation still completes.
- Astro's swap drops classes set on `<html>`: re-add `js` in
  `astro:after-swap` or the old text flashes before `enter`.
