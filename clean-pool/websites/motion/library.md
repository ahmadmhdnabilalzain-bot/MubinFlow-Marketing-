# Motion without React: order, springs, in view

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

When: CSS cannot say it: several things in one order, a count with them,
a spring that can be interrupted. Package `motion` 15.0.2 (MIT), already
ours in `packages/site-runtime`, bundled into the client's files.

```js
import { animate, inView, motionValue, stagger, scroll } from 'motion';
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const cards=[...document.querySelectorAll('.row .card')];
if(calm){document.body.classList.add('still');n.textContent='42';}
else{
  const count=motionValue(0);
  count.on('change',v=>{n.textContent=Math.round(v);});
  animate([
    [count,42,{duration:1.2,ease:'easeOut'}],
    [cards,{opacity:[0,1],y:[40,0]},{type:'spring',bounce:.3,
      duration:.8,delay:stagger(.09),at:'-0.6'}],
  ]);
  inView('#late',el=>{animate(el,{opacity:[0,1],x:[-60,0]},
    {duration:.6});},{amount:.6});
  scroll(animate('h1',{letterSpacing:['0em','0.06em']},{ease:'linear'}));
}
```
(42 is a stand-in; a figure on a site is the client's own, B20.)

- `at:'-0.6'` starts the next step 0.6 s before the last one ends.
- A count inside a sequence needs a `motionValue`. A plain number with
  `onUpdate` stayed at 0 in our first run, with no error.
- `bounce` 0 to 0.3. More looks like a toy.
- Reduced motion is yours to handle here: nothing does it for you.
- The last line moves letter spacing, which lays text out again; keep it
  to one heading or use `scale`.

Seen: the figure counted to 42, the cards sprang in over its end, the
late card slid in when reached.
