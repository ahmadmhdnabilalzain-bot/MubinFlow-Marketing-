# Movement: words in the scene and the travelling mark

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## M9. Words as part of the scene

1. Put words at a depth inside a room (`translateZ(120px)`): the camera
   reaches them, passes them, and the next are ahead. They are real text.
2. Or let a real object pass in front of huge letters (rivian 3-4), or a
   wipe change one word with its edge (good-meat 11-16).
3. Ordinary entrances: words arrive whole, under 1 s, not the same rise
   everywhere (C72, C74). Hide them only under a class that script adds:
```html
<script>document.documentElement.className='js'</script>
<style>.js .in{opacity:0;transform:translateY(.4em);
  transition:opacity .6s,transform .6s cubic-bezier(.2,.7,0,1)}
.js .in.on{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.js .in{transform:none}}</style>
<script type="module">const seen=new IntersectionObserver(l=>{
  for(const x of l)if(x.isIntersecting){x.target.classList.add('on');
    seen.unobserve(x.target);}},{threshold:.4});
document.querySelectorAll('.in').forEach(e=>seen.observe(e));</script>
```
Measured: shown on reaching them; with script off all show.

## M10. One mark that travels

1. One small mark of theirs (from the logo) sits above the scene and moves
   between anchor points as progress runs:
   `left:calc(5vw + var(--p)*(90vw - 48px))`, `top` the same way.
2. It does a job where it lands: marks the step, fills, becomes the button.
3. Phone: a shorter path down one edge. Never over words.
Measured: corner to corner and back. Case: bbf 25-28, hubtown 13-18.
