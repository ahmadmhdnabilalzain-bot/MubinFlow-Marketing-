# The Web Animations API: rows that move, not jump

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

When: a short list is sorted or filtered and there is no React. Note
where each row was, change the page, then animate from the old place.

```js
const calm=matchMedia('(prefers-reduced-motion:reduce)');
function sort(){const items=[...list.children];
  const before=new Map(items.map(e=>[e,e.getBoundingClientRect().top]));
  items.forEach(e=>e.getAnimations().forEach(a=>a.cancel()));
  items.sort(by).forEach(e=>list.append(e)); // by = your own order
  if(calm.matches)return;
  items.forEach((e,i)=>e.animate(
    [{translate:`0 ${before.get(e)-e.getBoundingClientRect().top}px`},
     {translate:'0 0'}],
    {duration:500,delay:i*40,easing:'cubic-bezier(.2,.8,.2,1)',
     fill:'backwards'}));}
```

- Read the old places BEFORE cancelling: a second press mid-move then
  starts from where the row is seen.
- `fill:'backwards'` holds a delayed row at its old place; without it the
  row flashes to the new one first.
- Also for any one-off move a script decides: `el.animate(frames, {...})`
  and `await animation.finished` before the next step.
- Over about 30 rows, move only those on screen.

Seen: pressed twice quickly, the rows turned round mid-way and ended in
the right order.
