# Movement tied to the scroll, with no script

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

When: one picture or object must change in step with the reader's scroll,
both ways. Not for progress bars or cards sliding in (`choose.md`). For a
pinned stage with its own maths use `../build/scroll-scene.md` H2.

```css
@supports (animation-timeline:view()){
  .shot{animation:open linear both;animation-timeline:view();
    animation-range:entry 0% cover 35%}
}
@keyframes open{from{scale:.92;opacity:.2}}
@media (prefers-reduced-motion:reduce){.shot{animation:none}}
```

- Give `view()` only to things below the first screen. On the first
  screen it rests half arrived.
- Write `animation-timeline` AFTER the `animation` shorthand, which
  resets it.
- Keep it inside `@supports`: an older browser then shows the thing in
  place (from the code; we had no older browser to run).
- `view()` follows the element; `scroll(root)` follows the whole page.
- Goes wrong: a range ending late leaves it faint where people look. End
  by about 35 per cent of `cover`.

Seen: in the demo the same timelines ran down and back with no script.
