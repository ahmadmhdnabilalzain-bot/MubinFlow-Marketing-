# Techniques: wipes, chapter ground, grain mesh, draggable cards

Verified: 2026-12-14

## Diagonal clip-path wipe

```css
.wipe { animation: wipe linear both; animation-timeline: view();
  animation-range: entry 0% entry 100%; }
@keyframes wipe {
  from { clip-path: polygon(0 100%, 100% 100%, 100% 100%, 0 100%); }
  to { clip-path: polygon(0 -20%, 100% -20%, 100% 100%, 0 100%); } }
```
For a slanted edge give the first and last vertices different y values
(`0 100%, 100% 80%`). Inside `prefers-reduced-motion: no-preference` only.

## Ground colour per chapter

Each chapter carries `data-ground`; an IntersectionObserver with
`rootMargin: '-45% 0px -45% 0px'` writes the active one to the wrapper;
CSS transitions the background 0.7 s.

```js
new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) root.dataset.g = e.target.dataset.ground;
}), { rootMargin: '-45% 0px -45% 0px' });
```
Pitch changes its ground between chapters (white, deep purple, black);
the page colours of the home measured as #ffffff 66 percent, #280f62 14
percent. [S39115] Contrast: text colour switches with the ground.

## Grain over a mesh gradient

```css
.mesh { background: radial-gradient(60% 80% at 15% 20%, #f0b43c, transparent
  60%), radial-gradient(60% 70% at 85% 30%, #0e6b58, transparent
  60%), #0a1512; }
.mesh::after { content: ''; position: absolute; inset: 0; opacity: .35;
  mix-blend-mode: overlay; pointer-events: none;
  background-image: url("data:image/svg+xml,...feTurbulence
  type='fractalNoise' baseFrequency='.9' numOctaves='2'..."); }
```
`baseFrequency` .9 gives fine grain; 0.35 opacity keeps text contrast
above 4.5:1 (check). The tile is 220 px, under 1 KB, no image request.

## Draggable cards without GSAP

Pointer events plus Motion `animate` for the throw (`src/choreo.js`):

```js
c.addEventListener('pointermove', (e) => { /* x = e.clientX - sx */ });
animate(0, 1, { type: 'spring', stiffness: 120, damping: 18,
  onUpdate: (t) => { x = x0 + (tx - x0) * t; put(); } });
```
Needs `touch-action: none` on cards and area, `setPointerCapture`,
clamping to the area, and arrow keys (24 px steps) for keyboard users.
Reduced motion: no spring, drop in place.

## Failure prevented

Flat hand-offs; one colour for a whole page; gradients that band;
drag effects that break on touch or keyboard.

## Phone and RTL

Phone: cards 130 px wide, area 300 px tall, `touch-action: none` only
inside the area so the page still scrolls. RTL: wipes are vertical and
need no change; place initial card offsets with logical values.

## Sources

[S39115] [S39116] `5-choreo.html`.
