# CSS scroll-driven animations and the View Transitions API

Use when a page needs reveals, progress bars, parallax or sticky
sequences with no script, or a state change or page change that
should animate (a card that opens, a gallery that reorders, a link
to another page). This is the first thing to reach for; the script
tools come after it.

Decision rule: if a CSS timeline or a view transition can do the job,
write that and no script. It runs off the main thread where it can,
needs no library, and the page reads correctly when the property is
ignored. [S617][S612] Script only for what CSS cannot say: a stagger
with logic, a sequence with labels, a callback.

Verified: 2026-12-13. Support lines re-read 2026-12-15. Every
block below was run in Chromium 158 with Playwright, motion allowed
and reduced, no console error.

Map: scroll timelines, line 41; same-page
transitions, line 98; across pages,
line 152; failures, line
229.

## Support, as published

- `animation-timeline` is marked Baseline 2026, newly available,
  working across the latest browsers since October 2026. [S611]
  The compatibility data behind MDN lists Chrome and Edge 115, Safari
  and iPhone 26 and Firefox 159, with no flag; Firefox 159 was
  released on 27 October 2026, so current Firefox needs no script
  fallback for scroll timelines; older Firefox still lacks them.
  (Firefox 159 release notes and the MDN compatibility data:
  sources S41122 and S41123.)
- `document.startViewTransition()` is Baseline 2025, newly available.
  [S613]
- Cross-document transitions (`@view-transition`) list Chrome and
  Edge 126, Safari and iPhone 18.2 and Firefox 162 (released 8
  December 2026). Firefox is a week old: build them as an enhancement and a
  plain link must still work. [S618][S612]
- Newly available means visitors on older phones lack it. The page
  must read correctly with the property ignored. [judgment]

## Scroll-driven animations

Two timelines. `scroll()` follows a scroller's progress (a reading
bar). `view()` follows an element crossing the scrollport (a reveal).
`animation-range` picks the slice, such as `entry 10% cover 30%`.
[S617]

Default: write the end state as normal CSS, then add the animation
inside `@supports (animation-timeline: view())` and
`prefers-reduced-motion: no-preference`. [S615]

```css
.reveal { opacity: 1; translate: 0 0; }
@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .reveal {
      animation: rise linear both;
      animation-timeline: view();
      animation-range: entry 10% cover 30%;
    }
    .progress {
      transform-origin: 0 50%;
      animation: grow linear both;
      animation-timeline: scroll(root block);
    }
  }
}
@keyframes rise {
  from { opacity: 0; translate: 0 40px; }
  to { opacity: 1; translate: 0 0; }
}
@keyframes grow { from { scale: 0 1; } to { scale: 1 1; } }
```

Measured: with motion allowed, the reveal had a `ViewTimeline`
animation named `rise` and the page bar a `ScrollTimeline`; at 700 px
of scroll the bar's scale was 0.37 and at the bottom 1. With reduce,
neither element had any animation and the bar's scale was `none`.

Why the bar uses `scale` and not `width`: width forces layout, scale
does not. The Chrome guide builds its reading bar the same way.
[S617]

Decision rule for the range: a reveal that finishes by `cover 30%`
is complete before the element is a third up the screen, so the
reader never waits on it. Default `entry 10% cover 30%`; for a long
element use `entry 0% entry 100%`.

Depart when: the animation needs to react to scroll direction or
velocity, or run a callback. Use a script (Motion `scroll()`), as in
[open twins](open-twins.md).

Trap: a reveal whose CSS default is `opacity: 0`. If the property is
ignored (older phone) the content never shows. The default CSS must
show the content. Trap: parallax that moves text; guard with the
reduced-motion query and keep body text still. [judgment]

## View transitions on one page

`document.startViewTransition(update)` snapshots the page, runs the
update, and cross-fades old to new through pseudo-elements. Give
matching elements the same `view-transition-name` and the browser
morphs them. [S612][S613]

The helper below skips the transition when the API is missing or
reduced motion is on, and always runs the update:

```js
const calm = matchMedia('(prefers-reduced-motion: reduce)');

export function transition(update, types = []) {
  if (!document.startViewTransition || calm.matches) {
    update();
    return Promise.resolve();
  }
  const vt = document.startViewTransition({ update, types });
  return vt.finished.catch(() => {});
}
```

```css
@view-transition { navigation: auto; }
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 350ms;
  animation-timing-function: cubic-bezier(0.22, 1, 0.36, 1);
}
.card-img { view-transition-name: hero-img; }
@media (prefers-reduced-motion: reduce) {
  ::view-transition-group(*),
  ::view-transition-old(*),
  ::view-transition-new(*) { animation: none !important; }
}
```

Measured: with motion allowed, the pseudo-elements for `root` and for
the named `hero-img` element were animating 60 ms after the call and
the text had changed; with reduce, no transition animation ran and
the text still changed. Under the reduce query the CSS removes the
animations even for the cross-page rule, with `!important` so a
later rule cannot restore them.

Decision rule: names must be unique on the page at the moment of the
transition. Name one hero image, not every card; to morph one card of
many, set its name just before the call and clear it after
`finished`. [S612]

Depart when: the update is slow. The snapshot freezes the page until
the update ends, so a fetch inside it feels like a stall. Fetch first,
then call `startViewTransition` with the swap alone.

## View transitions between pages

Two lines opt in: `@view-transition { navigation: auto; }` in the
CSS of both pages (in `vt.css` above). It works for same-origin
navigations; address-bar entries, bookmarks and reloads are excluded.
[S618]

Two events let you shape it. `pageswap` fires on the old page just
before its last frame; `pagereveal` fires on the new page before its
first paint. The `pagereveal` listener must be a classic script in
the `head`, not a module, `async` or `defer`, or it runs too late.
[S618] The types do not carry over between pages: set them on the
new page. [S618] A direction-aware version:

```js
addEventListener('pagereveal', (e) => {
  const vt = e.viewTransition;
  if (!vt) return;
  const a = navigation.activation;
  const back = a.navigationType === 'traverse'
    && a.from.index > a.entry.index;
  vt.types.add(back ? 'back' : 'forward');
});
```

```css
:root { --s: 1; }
:root:dir(rtl) { --s: -1; }
@keyframes out-fwd { to { translate: calc(var(--s) * -40px) 0; opacity: 0; } }
@keyframes in-fwd { from { translate: calc(var(--s) * 40px) 0; opacity: 0; } }
@keyframes out-back { to { translate: calc(var(--s) * 40px) 0; opacity: 0; } }
@keyframes in-back { from { translate: calc(var(--s) * -40px) 0; opacity: 0; } }
html:active-view-transition-type(forward) {
  &::view-transition-old(root) { animation: 250ms out-fwd both; }
  &::view-transition-new(root) { animation: 250ms in-fwd both; }
}
html:active-view-transition-type(back) {
  &::view-transition-old(root) { animation: 250ms out-back both; }
  &::view-transition-new(root) { animation: 250ms in-back both; }
}
```

Measured across two pages, `a` then `b` then the back button: the
first transition carried the type `forward`, the matching CSS
selector `:active-view-transition-type(forward)` matched, and on
the back navigation the type was `back`. Both ran with and without
reduced motion; under reduce the animations were suppressed.

Right to left: the offsets multiply by `--s`, which is 1 in English and
-1 under `:root:dir(rtl)`, so the page slides the other way in Arabic.
Measured on a `dir="rtl"` pair of pages: `--s` was -1 and the forward
transition carried the `forward` type, as in English.

Default: 250 to 350 ms, an ease-out, a small offset (40 px). [S631]
Depart when: the next page needs a moment of data. Render-block on
the one element the transition needs
(`<link rel="expect" blocking="render" href="#id">`) and no more;
Chrome warns that blocking render must be weighed case by case. [S618]
[docs only, not run here]

Trap: forgetting that a cross-page transition keeps the old page
visible until the new page is ready, so a slow server turns into a
frozen click. Measure the next page's time to first byte before you
add it.

## Fits and does not fit

Fits: Reveals, progress bars, parallax on non-text, same-page state changes,
  plain multi-page sites.
Does not fit: Logic-heavy sequences, scroll direction or velocity reactions, a
  slow next page, an audience on older phones that cannot be left with a blank
  state.
Fallback when it does not fit: Motion scroll() or no motion. Name why this
  choice fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).

## Failure modes

- A transition played on every link including in-page anchors.
- Two elements with the same name on one page: measured, the
  transition aborts, `ready` rejects with an `InvalidStateError` and
  the console logs "Unexpected duplicate view-transition-name".
- The `pagereveal` listener in a module script: it never sees the
  event.
- Animating `width` or `height` in a keyframe because it looked
  right in the demo. Use `transform`, `translate`, `scale`, `opacity`.
- No reduced-motion rule for `::view-transition-*`: the transitions
  still run for a visitor who asked for none.
