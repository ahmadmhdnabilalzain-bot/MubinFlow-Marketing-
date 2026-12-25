# Drag and throw with no library

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

When: a strip of pictures or rooms. A finger already throws a scrolling
strip; this gives a mouse the same. A 3D thing turned by the hand is
`by-hand.md` M6.

```css
.strip{display:flex;gap:16px;overflow-x:auto;cursor:grab;
  scroll-snap-type:x mandatory}
.strip>div{flex:0 0 min(70%,360px);scroll-snap-align:start;
  user-select:none}
.strip.held{scroll-snap-type:none;cursor:grabbing}
```
```js
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let x=null,v=0,raf=0;
s.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;
  cancelAnimationFrame(raf);x=e.clientX;v=0;s.classList.add('held');
  s.setPointerCapture(e.pointerId);});
s.addEventListener('pointermove',e=>{if(x===null)return;
  v=x-e.clientX;s.scrollLeft+=v;x=e.clientX;});
function coast(){v*=.93;s.scrollLeft+=v;
  if(Math.abs(v)>1)raf=requestAnimationFrame(coast);
  else s.classList.remove('held');}
for(const t of ['pointerup','pointercancel'])s.addEventListener(t,()=>{
  if(x===null)return;x=null;if(calm)v=0;coast();});
```

- Give the strip `tabindex=0` and an `aria-label`: arrow keys then work.
- Snap is off while held and coasting, or it fights the hand.
- Show the next item's edge; that is what says "drag me" (the strip
  items are 70 per cent wide at most).
- If the items are links, cancel the click after a drag (not in this
  recipe, not tried).

Seen: it followed the hand, coasted on after release and snapped; under
reduced motion it stopped where it was let go and snapped.
