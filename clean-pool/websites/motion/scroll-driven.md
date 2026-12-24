# Movement tied to the scroll, with no script

When: a progress line, or parts that come in as they are reached, both
ways. For a pinned stage with its own maths use `../how-to-build.md` H2.

```css
.bar{position:fixed;inset:0 0 auto 0;height:4px;transform-origin:0 50%;
  scale:0 1}
@supports (animation-timeline:view()){
  .bar{animation:grow linear both;animation-timeline:scroll(root)}
  .card{animation:in linear both;animation-timeline:view();
    animation-range:entry 0% cover 35%}
}
@keyframes grow{to{scale:1 1}}
@keyframes in{from{translate:-60px 0;opacity:.2;rotate:-2deg}}
@media (prefers-reduced-motion:reduce){.card{animation:none}}
```

- Give `view()` only to things below the first screen. On the first
  screen it rests half arrived, faint and tilted.
- Write `animation-timeline` AFTER the `animation` shorthand, which
  resets it.
- Keep it inside `@supports`: an older browser then shows every card in
  place (from the code; we had no older browser to run).
- `view()` follows the element; `scroll(root)` follows the whole page.
- The progress line may stay under reduced motion: it reports, it does
  not travel by itself.
- Goes wrong: a range ending late leaves text faint where people read
  it. End by about 35 per cent of `cover`.

Seen: the line filled to the end and emptied on the way back; cards came
in from the side and were whole well before the middle of the screen.
