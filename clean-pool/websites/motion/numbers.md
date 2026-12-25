# A figure that counts once

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

When: one figure that matters and is TRUE, from the client (B20). Count
once, when seen; never on every scroll past.

```css
@property --n{syntax:'<integer>';inherits:false;initial-value:0}
.num{font-size:96px;font-variant-numeric:tabular-nums;
  transition:--n 1.2s cubic-bezier(.2,.8,.2,1);counter-reset:n var(--n)}
.num::after{content:counter(n)}
.num.on{--n:240} /* the client's figure */
.sr{position:absolute;width:1px;height:1px;overflow:hidden;
  clip-path:inset(50%)}
@media (prefers-reduced-motion:reduce){.num{transition:none}}
```
```html
<span class=num id=m aria-hidden=true></span><span class=sr>240</span>
<script>new IntersectionObserver((l,o)=>{for(const e of l)
  if(e.isIntersecting){m.classList.add('on');o.disconnect();}},
  {threshold:1}).observe(m);</script>
```

- The hidden span holds the real figure for readers and search.
- `tabular-nums` stops the digits shaking as they change.
- With script off the visible figure stays 0: where that matters, write
  the figure in the page and add the counting class by script (not tried
  here).

Seen: 0, 27, 54, up to 240, slowing at the end; reduced motion showed 240
at once.
