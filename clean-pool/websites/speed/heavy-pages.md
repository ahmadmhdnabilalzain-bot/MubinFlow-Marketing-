# A film and 3D page that still passes

The rule: the first screen is words and one small picture. Everything heavy
waits until the visitor is near it.

Run on a slowed phone (150 ms, 1.6 Mbps, processor four times slower), the
same content built twice:

| | All at once | As below |
|---|---|---|
| Largest paint | 9.7 s | 0.47 s |
| Blocking | 729 ms | 0 ms |
| Sent before any scroll | 1,815 KB | 16 KB |
| Sent after scrolling to all | - | 682 KB more |

The first had a 1.1 MB PNG, a film with `src` and `autoplay`, and the 3D
script in the head. The reading is a browser's own, not Lighthouse.

```html
<img src="img/hero-480-HASH.webp" srcset="img/hero-480-HASH.webp 480w,
img/hero-960-HASH.webp 960w"
  sizes="100vw" width="960" height="1200" fetchpriority="high"
  alt="The syrup bottle">
<video poster="img/poster-HASH.webp" preload="none" muted playsinline loop
  width="360" height="450" data-src="assets/move.mp4"></video>
<div id="live" style="height:80svh"></div>
```
`assets/scene.js` is the three.js view (`3d/`, `blender/`); the page's
import map
names `three`.
The script expects both the film and `#live`; drop the lines of one you
do not have.
```js
const near = (el, go) => new IntersectionObserver((seen, o) => {
  if (seen.some((s) => s.isIntersecting)) { o.disconnect(); go(); }
}, {rootMargin: '50% 0px'}).observe(el);
const v = document.querySelector('video');
const live = document.getElementById('live');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  near(v, () => {
    v.src = v.dataset.src;
    v.play().catch((e) => console.warn('film not started', e));
  });
}
near(live, () => import('./assets/scene.js').catch((e) => {
  live.textContent = 'The 3D view did not load.';
  console.error(e);
}));
```
Encode the film with `-movflags +faststart`, or it cannot start until it
has all arrived. Style pictures and films
`display:block;width:100%;height:auto` so their
boxes hold before they arrive. Under reduced motion the poster stays. For a
film tied to the scroll see `motion/camera.md` (M12): the same `data-src` rule.
