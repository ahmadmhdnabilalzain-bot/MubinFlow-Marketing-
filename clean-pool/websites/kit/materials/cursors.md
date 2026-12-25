# The pointer

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

The system cursor is the default: nearly every case that names its pointer
uses it. A ring that follows is the only extra in the pool: it keeps the real
pointer, and is off for touch and reduced motion. Run at 1440, at 390 with a
phone (nothing drawn) and with reduced motion (nothing drawn).

```html
<!doctype html><meta charset=utf-8>
<meta name=viewport content="width=device-width">
<style>
body{margin:0;background:#f4f1ea;color:#1d1b18;padding:24px;
  font:17px/1.5 sans-serif}
a{display:inline-block;margin:120px 40px;padding:14px 20px;
  border:1px solid;color:inherit}
.ring{position:fixed;left:0;top:0;width:28px;height:28px;margin:-14px;
  border:1.5px solid #1d1b18;border-radius:50%;pointer-events:none;
  opacity:0;transition:width .18s,height .18s,margin .18s,opacity .18s}
.ring.on{opacity:1}.ring.over{width:52px;height:52px;margin:-26px}
@media (hover:none),(prefers-reduced-motion:reduce){
  .ring{display:none}}
</style>
<a href="#">See the menu</a><a href="#">Order on WhatsApp</a>
<div class=ring aria-hidden=true></div>
<script>
const ring=document.querySelector('.ring');
addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse') return;
  ring.style.translate = `${e.clientX}px ${e.clientY}px`;
  ring.classList.add('on');
  ring.classList.toggle('over', !!e.target.closest('a,button'));
});
document.documentElement.addEventListener('pointerleave',
  () => ring.classList.remove('on'));
</script>
```

Looks cheap: hiding the real pointer; a trail; a blob that lags; a ring that
hides the words of a button.

Our `packages/cursor-library` holds 41 drawn cursors. None was looked at for
this page, so none is in the pool yet.
