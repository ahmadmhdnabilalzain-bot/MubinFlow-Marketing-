# Building: walking into a panel

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## H4. Walking into a panel, landing on its own page
When: a press on a product, room or service (R18).
1. Both pages link this CSS; give the pressed panel and the next page's
   header the same `view-transition-name`.
```css
@view-transition{navigation:auto}
::view-transition-group(panel){animation-duration:.8s;
  animation-timing-function:cubic-bezier(.7,0,.2,1)}
.plate{view-transition-name:panel}
@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}}
```
2. The panel is a real link to a real address: `<a class="plate"
   href="riding-lesson.html">`. Back works by itself.
3. The landing page shows what it is, who it is for, what it does, what to
   do next; never a bare screen.
4. For several panels set the name on the pressed one only, in a click
   handler; two live elements with one name cancel the transition.
Measured: the transition ran at both widths, the address changed and Back
returned. A browser without it just loads the next page: acceptable.
Goes wrong: faking it in one page with no address; a transition name on
every card.
Case: oryzo 25-30; casa-momo 29-36; cartier-watches-and-wonders 19-24.
