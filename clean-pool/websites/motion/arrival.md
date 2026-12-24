# Movement: one lead movement, and parts arriving

## M1. One lead movement

When: always, and first. A page with all of these moving at once fails
(C79).
1. For each moment of the page name ONE mover: the arrival, then the
   scroll scene, then the thing under the hand.
2. While the page scrolls, pointer answers rest. While a thing is held,
   nothing else moves. Idle means still, or one slow loop (B29).
3. Choose what this idea needs, not one of each. Two or three of M2-M10
   usually carry a whole page.
4. Under reduced motion all of it stops; states and words stay.

## M2. Arrival: parts unfold into place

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
Phone: rest at 4 degrees, one column. Case: springs 13-20.
