# Movement: one lead movement, and parts arriving

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## M1. One lead movement

When: always, and first. A page with all of these moving at once fails
(C79).
1. For each moment of the page name ONE mover: the arrival, then the
   scroll scene, then the thing under the hand.
2. While the page scrolls, pointer answers rest. While a thing is held,
   nothing else moves. At rest: one slow loop (M13,
   `motion/at-rest.md`), never a bounce (B29).
3. Choose what this idea needs, not one of each. Two or three of M2-M10
   usually carry a whole page.
4. Under reduced motion all of it stops; states and words stay.

## M2. Arrival: parts unfold into place

For panels that carry app screens (the owner's opening). For photographs
and scenes use M14 below, or a move the nearest case shows.

1. Each part starts 40 px low and tipped 35 degrees back, and settles at
   10 degrees with one small overshoot, 0.9 s, 80 ms apart.
2. Parent has `perspective:1200px`. Start faint (opacity .2), not 0: at 0
   our run recorded no first content.
3. The words and the action are readable at once; it never gates (B27).
```css
.row{perspective:1200px;transform-style:preserve-3d}
.panel{--rx:10deg;--y:0px;--s:1;
  transform:translateY(var(--y)) rotateX(var(--rx)) scale(var(--s));
  transition:transform .9s cubic-bezier(.2,1.5,.4,1),opacity .3s}
.folded .panel{--rx:35deg;--y:40px;opacity:.2}
.panel:nth-child(2){transition-delay:.08s}
.panel:nth-child(3){transition-delay:.16s}
.arrived .panel{transition-delay:0s}
```
Add the class `folded` in the markup, remove it after two frames, add
`arrived` 1.1 s later so hovers are not delayed. The curve is the spring.
Phone: rest at 4 degrees, one column.

## M14. Arrival: two halves uncovered in opposite directions

When: a photograph or scene arrives, or one replaces another. The eye
always has a picture, so it never reads as a fade (C72).
```css
.half{position:absolute;top:0;bottom:0;width:50%}
.half.l{left:0;clip-path:inset(100% 0 0 0)}
.half.r{right:0;clip-path:inset(0 0 100% 0)}
.go .half{clip-path:inset(0);
  transition:clip-path 1.3s cubic-bezier(.16,1,.3,1)}
@media (prefers-reduced-motion:reduce){
  .half{clip-path:none!important;transition:none}}
```
Each half holds its side of one picture: `background:url(..) 0 50%/200%
auto no-repeat` on the left, position `100% 50%` on the right; the join
does not show. Add `go` after two frames. The words are readable
throughout; nothing waits on it. Phone: the same. Measured at 1440 and
390 on a real photo: starts at `inset(100% 0 0)`, ends at `inset(0)`;
off under reduced motion. Case: springs 13-20, and a second opposite
pair at 1.65 s. More changes between stills: T10.6.
