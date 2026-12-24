# Building: a clip mask that grows

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## H3. A clip mask that grows
When: one world opens into the next.
1. H2's markup and script with `.track{height:250vh}`; `overflow:hidden`
   on the stage; two full layers inside it, the second on top.
2. `clip-path:circle(calc(6% + var(--p,0)*79%) at 50% 60%)` on the top
   layer. Put the centre on the thing that "opens" (a door, a lens).
3. Rectangle instead: `inset(calc(40%*(1 - var(--p,0))) round 4px)`.
4. The end radius must reach the far corner on the tallest screen: at
   this centre a phone needs 83%, so the recipe ends at 85%. Re-check
   every width if the centre moves (71% left a phone's corners bare).
5. Words: one short line per layer, placed so the two never collide (one
   high, one low). No link or button inside either layer; the action sits
   outside the track, so nothing hidden takes a tap or the Tab key.
6. On a dark layer set words, links and focus ring to `currentColor`.
```css
.stage{position:sticky;top:0;height:100svh}
.under,.over{position:absolute;inset:0;display:flex;
  flex-direction:column;align-items:center;padding:12svh 5vw}
.over{justify-content:flex-end}
.over{clip-path:circle(calc(6% + var(--p,0)*79%) at 50% 60%)}
@media (prefers-reduced-motion:reduce){.track{height:auto}
  .stage{position:static;height:auto}
  .under,.over{position:static;min-height:80svh;clip-path:none}}
```
Keep the reduced-motion block last.
Measured: 6%, 45.5%, 85% at start, middle, end; all four corners covered
from 320 to 1920 px and sideways; `none` under reduced motion.
Goes wrong: half-cut words mid-way (keep them clear of the edge's path).
Case: rivian 17-22; oryzo 25-30.
