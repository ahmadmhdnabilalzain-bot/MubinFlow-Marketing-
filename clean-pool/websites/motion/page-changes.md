# View transitions: the same things, new places

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

When: a layout changes, or a press lands on another page of ours and one
thing carries over (`../build/walk-in.md` H4).

## On one page
```css
.card{view-transition-name:var(--n)} /* one unique name each */
::view-transition-group(*){animation-duration:.5s;
  animation-timing-function:cubic-bezier(.2,.8,.2,1)}
::view-transition-old(*),::view-transition-new(*){height:100%;
  width:100%;object-fit:none;object-position:0 0;overflow:clip}
```
```js
const calm=matchMedia('(prefers-reduced-motion:reduce)');
button.onclick=()=>{const change=()=>row.classList.toggle('big');
  if(!document.startViewTransition||calm.matches)return change();
  document.startViewTransition(change);};
```

The `old` and `new` rule matters. Without it our first recording showed
the text stretched to giant ghost letters while the boxes grew. For a
picture use `object-fit:cover` instead of `none`.

## Between two pages
Both pages, no script; only pages on the same site:
```css
@view-transition{navigation:auto}
.card{view-transition-name:a} /* the same name on both pages */
@media (prefers-reduced-motion:reduce){
  @view-transition{navigation:none}}
```

- Two elements with one name on a page: the transition is skipped.
- No support: the page simply changes. Nothing is lost.
- Keep it under 0.6 s; the visitor cannot act while it runs.

Seen: three cards glided from a row to a column; one card grew into its
own page and shrank back on return.
