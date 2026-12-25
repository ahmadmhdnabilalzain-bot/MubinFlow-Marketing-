# SVG and masks: draw, change shape, uncover

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

A connector line or a timeline drawn by us is out (B14).
When: the client's own line work (a plan, a route, a mark given as
vectors) or a picture that opens. Code never draws the subject (B14) and
never remakes a logo (B21).

## A line that draws itself
`pathLength=1` on the path makes the sum the same for any shape.
```css
.draw{stroke-dasharray:1;stroke-dashoffset:1;
  animation:draw 1.6s ease-in-out .2s forwards}
@keyframes draw{to{stroke-dashoffset:0}}
```

Both run on load. To start them when reached, add the class by script
as in `words.md` M9, hiding only under that script's class, so
the line shows with script off.

## A picture uncovered
```css
.shot{mask:linear-gradient(#000 0 0) 0 0/0 100% no-repeat;
  animation:wipe 1s .6s cubic-bezier(.6,0,.2,1) forwards}
@keyframes wipe{to{mask-size:100% 100%}}
@media (prefers-reduced-motion:reduce){.draw,.shot{animation:none}
  .draw{stroke-dashoffset:0}.shot{mask:none}}
```

## One shape into another
Do NOT use the CSS `d` property: no Safari, so no iPhone (`choose.md`).
Step the numbers by script; both paths need the same commands in the
same order.
```js
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const num=/-?[\d.]+/g,to=d=>d.match(num).map(Number);let raf=0;
function morph(path,target){const a=to(path.getAttribute('d')),
  z=to(target),t0=performance.now(),ms=calm.matches?0:600;
  cancelAnimationFrame(raf);
  (function step(t){const k=ms?Math.min(1,(t-t0)/ms):1,e=1-(1-k)**3;
    let i=0;path.setAttribute('d',target.replace(num,()=>{
      const v=a[i]+(z[i]-a[i])*e;i++;return v.toFixed(1);}));
    if(k<1)raf=requestAnimationFrame(step);})(t0);}
```
Seen: the line drew left to right, the picture wiped open, the wave
eased flat.
