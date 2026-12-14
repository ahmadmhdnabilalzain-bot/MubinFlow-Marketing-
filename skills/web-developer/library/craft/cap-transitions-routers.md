# Page transitions: code patterns for the four routers

Verified: 2026-12-14

Read [cap-transitions.md](cap-transitions.md) first for the choice
table and the checks. This file holds the working code, one section per
variant, all run in `lab/cap-transitions/`. Shared scene, tier switch,
focus and sound code live in `lab/cap-transitions/shared/`.

## 1. Cross-document View Transitions (plain MPA)

No router. Each page opts in and names what should move [S39621].

```css
@view-transition { navigation: auto; }
header.bar { view-transition-name: site-header; }
main { view-transition-name: page; }
[data-morph] { view-transition-name: morph; } /* one per page */
::view-transition-group(morph) {
  animation-duration: 650ms; animation-timing-function: var(--ease);
}
::view-transition-old(page) { animation: 280ms var(--ease) both out; }
::view-transition-new(page) { animation: 520ms 120ms var(--ease) both in; }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*), ::view-transition-old(*),
  ::view-transition-new(*) { animation: none !important; }
}
```

A name must be unique per page. The thumb on the home page and the
banner on the work page share `morph`, so the browser grows one into
the other. The canvas is a new element on every page, so carry the
scene across with `pageswap` [S39625] and read it back on boot
(`vt/vt.js`):

```js
addEventListener('pageswap', () => sessionStorage.setItem('cap-vt',
  JSON.stringify({ t: scene.time(), route: route.key,
    playing: !audio.paused, at: audio.currentTime })));
// next page: createScene(canvas, { route: from, resumeAt: t });
// then scene.setRoute(route) so the camera glides from the old pose.
```

Audio resumes from `at` with a gap (we measured about 0.7 s lost on a
fast machine) and only if the browser allows `play()` without a press.
Firefox and older Safari ignore the rule: the site simply navigates.

## 2. Astro ClientRouter with `transition:persist`

`<ClientRouter />` in the layout head turns the site into a client
router built on `document.startViewTransition` [S39622]. Persist the
nodes that must never restart:

```astro
<canvas id="scene" aria-hidden="true" transition:persist></canvas>
<audio id="bed" src="/audio/bed.wav" loop transition:persist></audio>
<header class="bar" transition:persist>...</header>
```

Module scripts run once per visit, so create the scene at the top level
and hang per-page work on the router events (`astro/src/scripts/boot.js`):

```js
const scene = createScene(canvas, { route: here() });
let first = true;
document.addEventListener('astro:page-load', () => {
  scene.setRoute(here());            // camera and palette glide
  markCurrent(location.pathname, routeForPath);
  if (!first) resetFocus();          // Astro does not move focus
  first = false;
});
```

Because the router already calls the View Transitions API, the same
CSS names (`morph`, `page`, `site-header`) work unchanged; leave out
the `@view-transition` rule. Astro announces the new title and restores
scroll on back and forward by itself.

## 3. Taxi.js on a Vite MPA

Pages stay real HTML files. Taxi fetches the next file and swaps only
the `[data-taxi]` wrapper [S39623]; canvas, audio and header sit
outside it:

```html
<canvas id="scene"></canvas><audio id="bed" src="..."></audio>
<header class="bar">...</header>
<div data-taxi><main id="main" tabindex="-1" data-taxi-view>...</main></div>
```

```js
class Curtain extends Transition {
  async onLeave({ from, trigger, done }) {
    await Promise.all([
      animate(from, { opacity: 0, y: -30 }, { duration: 0.3, ease }).finished,
      animate(curtain, { y: ['101%', '0%'] }, { duration: 0.5, ease }).finished,
    ]);
    done();
  }
  async onEnter({ to, done }) {
    animate(to, { opacity: [0, 1], y: [40, 0] }, { duration: 0.6, ease });
    await animate(curtain, { y: ['0%', '-101%'] },
      { duration: 0.55, ease }).finished;
    done();
  }
}
const taxi = new Core({ transitions: { default: Curtain },
  enableAccessibility: true, enablePrefetch: 'hover' });
```

`enableAccessibility: true` adds the live region and moves focus; it is
off by default. Taxi leaves scroll alone: set
`history.scrollRestoration = 'manual'`, save `scrollY` on
`NAVIGATE_OUT` under the page on screen and restore it on `NAVIGATE_IN`
when `taxi.isPopping` is true (`taxi/taxi.js`). Do not key the save by
`location.href`: during a back press it already names the target page.
Taxi also has `enableViewTransitions` for morphs; we used Motion for
the curtain instead [S39626].

## 4. Next.js App Router

The layout holds the persistent parts in one client component, so they
mount once. A `template.tsx` remounts on every navigation, which makes
it the place for the enter animation [S39624]:

```tsx
// app/template.tsx
'use client';
export default function Template({ children }) {
  useEffect(() => { void reveal(); }, []);        // curtain lifts
  return <motion.div initial={{ opacity: 0, y: 40 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6, ease: [0.2, 0.7, 0.1, 1] }}>
    {children}</motion.div>;
}
```

The App Router has no supported exit animation: a template is gone
before it can play one. Play the exit from the click instead:

```tsx
async function onClick(e) {
  if (e.defaultPrevented || modified(e) || reduce()) return;
  e.preventDefault();
  await cover(routeForPath(href).palette[0]);     // curtain rises
  router.push(href);                              // then the swap
}
```

Needs `experimental.externalDir: true` to import shared code from a
folder above the app. Next ships its own route announcer, so only move
focus yourself (`resetFocus()` in an effect keyed on the route).
Back and forward restore scroll natively here.

## Tuned values (all four)

- Exit 0.28 to 0.3 s ease-in; enter 0.5 to 0.6 s at `[.2,.7,.1,1]`;
  curtain 0.5 s up, 0.55 s away; morph 0.65 s (0.5 s on a phone).
- Camera and palette damp at `1 - exp(-2.4 dt)`, about 0.9 s to settle:
  a little longer than the page change, so the 3D finishes after the
  copy has landed.
- A clock readout (`scene 12.4 s`) on screen proves persistence in a
  screenshot: if it resets, the canvas restarted.

## Pitfalls we hit

- The first Taxi scroll fix used `location.href` and saved the wrong
  page on a back press (offset came back 0). Track the page on screen.
- The wav was missing from `public/` in one variant: the Sound button
  silently stayed off. Check `audio.error` and the 404 in the console.
- A navigation started during a running cross-document transition logs
  "Transition was aborted"; the navigation still completes.
- `view-transition-name` on an element inside a named parent lifts it
  out of the parent snapshot; that is wanted for `morph`, not for text.
