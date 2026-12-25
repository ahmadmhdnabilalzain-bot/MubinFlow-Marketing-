# CSS keyframes and springs

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

When: arrivals, press and hover. The first tool to reach for.
The shape of an arrival is `panels.md` M2.

A spring is one `linear()` list: points on a curve that passes 1 and
comes back. Print one with `motion-demos/spring.mjs` (0.62 gives one soft
overshoot of 8 per cent; nearer 1 gives none).

```css
:root{--spring:linear(0,.088,.284,.509,.715,.876,.987,1.052,1.079,
  1.082,1.071,1.053,1.034,1.018,1.006,.999,.995,.993,.993,.995,.996,
  .998,.999,1,1)}
@keyframes rise{from{translate:0 48px;opacity:.2}
  to{translate:0 0;opacity:1}}
.card{animation:rise .9s var(--spring) both;
}
.card{transition:scale .7s var(--spring)}
.card:active{scale:.96}
@media (prefers-reduced-motion:reduce){
  .card{animation:none;transition:none}}
```
`.card` is the ONE lead thing of the moment, not every block: cards
rising one after another is a template (`choose.md`).

- Use `translate` and `scale`, not `transform`, so an arrival and a press
  do not overwrite each other.
- One element takes one `animation`. For an arrival here and a scroll
  entrance (`scroll-driven.md`) on the same card, wrap it and give each
  its own element.
- A spring needs time: under 0.6 s the overshoot reads as a twitch.
- Goes wrong: the same rise on every block of the page (B25, C72).

Seen (the demo staggers three to show the curve): they pass their place
a little and settle; reduced motion shows them at rest from the first frame.
