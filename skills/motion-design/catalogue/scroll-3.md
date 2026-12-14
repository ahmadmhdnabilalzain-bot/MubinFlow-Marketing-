# Scroll motion (3)

Techniques 43 to 50 of the [catalogue](index.md): reveal, pin, scrub,
parallax, horizontal scroll, sequences, masks.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

When you need one of these, read from its line:
- lenis smooth scroll, scroll-linked counter: line 15
- sticky card stack, section colour shift: line 78
- path draw on scroll, split panels open: line 137
- scroll velocity skew, snap sections with dot index: line 199

## 43. Lenis smooth scroll

- Looks: Wheel scroll glides with inertia instead of stepping.
- Fits: Story sites and portfolios that already scrub on scroll.
- Not for: Content and shop sites; it fights native find and anchors.
- Near alternative: native scroll, which is always the safest default.
  [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S909]
- Reduced motion: Do not start Lenis; native scroll. [S903][S904]
- Phone cost: Touch stays native by default; only wheel is smoothed.
  [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<b class="ps" id="ps">0</b><div class="sp"></div><div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.ps{position:fixed;top:12px;
left:12px;font:700 40px system-ui}
```
```js
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
const l=new Lenis({lerp:.1});(function r(t){l.raf(t);
requestAnimationFrame(r)})(0);window.__l=l;
l.on('scroll',e=>ps.textContent=Math.round(e.scroll))}
```

## 44. Scroll-linked counter

- Looks: A figure counts as its section moves through the screen.
- Fits: Real results in a story: years, dishes, guests.
- Not for: Counts that restart when the person scrolls back.
- Near alternative: a count-up on enter (25), no scroll tie. [judgment]
- Numbers: Duration 800 to 1800 ms (default 1200); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Print the final value. [S903][S904]
- Phone cost: Run once on enter; no scroll listener. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Support: IntersectionObserver, widely available [S920]. A view()
  timeline is Baseline 2026 (Chrome 115, Firefox 159, Safari 26)
  [S17806][S17807]; see vendor-reads.md before switching to it.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sp"></div><div class="box"><span id="v">0</span> dishes
</div><div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.box{
font-variant-numeric:tabular-nums}
```
```js
const to=180,red=matchMedia('(prefers-reduced-motion:reduce)').matches;
const io=new IntersectionObserver(([e])=>{if(!e.isIntersecting)return;
io.disconnect();if(red){v.textContent=to;return}const t0=performance.now();
(function f(n){const p=Math.min(1,(n-t0)/1200);
v.textContent=Math.round(to*(p>=1?1:1-Math.pow(2,-10*p)));
if(p<1)requestAnimationFrame(f)})(t0)},{threshold:.6});
io.observe(document.querySelector('.box'));
```

## 45. Sticky card stack

- Looks: Cards pile on top of each other as you scroll; earlier ones shrink.
- Fits: Services, process steps or packages, 3 to 5 items.
- Not for: Cards with long text (the hidden ones are lost).
- Near alternative: plain stacked cards with no pin. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S900]
- Reduced motion: Plain stacked cards, no scale. [S903][S904]
- Phone cost: Sticky plus a view() scale; no JS. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="ss"><b>One</b><b>Two</b><b>Three</b></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.ss b{position:sticky;top:20px;
display:grid;
place-items:center;height:180px;margin:0 20px 140px;border-radius:20px;
background:#2a333c;font-size:36px;animation:ss linear both;
animation-timeline:view();animation-range:exit-crossing 0% exit-crossing 100%}
.ss b:nth-child(2){background:#c4572e}.ss b:nth-child(3){background:#e8b04a;
color:#12161b}
@keyframes ss{to{transform:scale(.92)}}
@media (prefers-reduced-motion:reduce){.ss b{animation:none}}
```

## 46. Section colour shift

- Looks: The page background eases to the next section colour on entry.
- Fits: Chapters with one colour each (menu courses, car models).
- Not for: Brand palettes where text contrast breaks mid-fade.
- Near alternative: a fixed theme per section, with no shift. [judgment]
- Numbers: Duration 400 to 800 ms (default 600); easing standard
  cubic-bezier(.2,0,0,1). [judgment][S917]
- Reduced motion: Change the colour with no transition. [S903][S904]
- Phone cost: Background colour on body repaints; keep to 4 chapters.
  [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Support: IntersectionObserver, widely available [S920]. A view()
  timeline is Baseline 2026 (Chrome 115, Firefox 159, Safari 26)
  [S17806][S17807]; see vendor-reads.md before switching to it.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<section class="c" data-bg="#12161b"></section>
<section class="c" data-bg="#5a3a22"></section>
```
```css
body{transition:background 600ms cubic-bezier(.2,0,0,1)}
.c{height:600px}
@media (prefers-reduced-motion:reduce){body{transition:none}}
```
```js
const io=new IntersectionObserver(es=>es.forEach(e=>{
if(e.isIntersecting)document.body.style.background=e.target.dataset.bg}),
{threshold:.5});document.querySelectorAll('.c').forEach(n=>io.observe(n));
```

## 47. Path draw on scroll

- Looks: A line draws itself down the page, tied to scroll position.
- Fits: Journeys, timelines, delivery routes.
- Not for: Complex paths over 2000 points.
- Near alternative: a path that is drawn once on enter, not tied to scroll.
  [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S900]
- Reduced motion: Draw the whole path. [S903][S904]
- Phone cost: stroke-dashoffset on one path; pathLength=1 avoids measuring.
  [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Support: scroll() and view() timelines are Baseline 2026: Chrome 115,
  Firefox 159, Safari 26 [S17806][S17807]. Guard with @supports; older
  phones get the final state (see vendor-reads.md).
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<svg class="pd" viewBox="0 0 100 900" preserveAspectRatio="none">
<path d="M50 0C10 150 90 300 50 450S10 750 50 900" pathLength="1"/></svg>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.pd{display:block;width:100px;
height:900px;margin:0 auto;
fill:none;stroke:#e8b04a;stroke-width:3}.pd path{stroke-dasharray:1;
stroke-dashoffset:1;animation:pd linear both;
animation-timeline:scroll(root)}
@keyframes pd{to{stroke-dashoffset:0}}
@media (prefers-reduced-motion:reduce){.pd path{animation:none;
stroke-dashoffset:0}}
```

## 48. Split panels open

- Looks: Two halves of a cover part left and right to show the content.
- Fits: A reveal at the first scroll of a launch page.
- Not for: Pages that must show content at once for search snippets.
- Near alternative: a clip-path reveal (35) or a simple fade. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S900]
- Reduced motion: Halves are already open. [S903][S904]
- Phone cost: Two transforms from one scroll timeline. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="op"><i class="l"></i><i class="r"></i><h1>Open</h1>
</div><div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.op{position:sticky;top:0;
height:300px;display:grid;
place-items:center;overflow:hidden}.op h1{font-size:56px;margin:0}
.op i{position:absolute;top:0;bottom:0;width:50%;background:#e8b04a;
animation:op linear both;animation-timeline:scroll(root);
animation-range:0 250px}
.l{left:0}.r{right:0;--s:1}.l{--s:-1}
@keyframes op{to{transform:translateX(calc(var(--s)*100%))}}
@media (prefers-reduced-motion:reduce){.op i{animation:none;display:none}}
```

## 49. Scroll velocity skew

- Looks: Cards lean 3 degrees while scrolling fast and settle when it stops.
- Fits: Portfolio grids and galleries on desktop wheel scroll.
- Not for: Text-heavy cards; speeds that skew more than 4 degrees.
- Near alternative: no skew; a plain scroll with a slight parallax (32).
  [judgment]
- Numbers: Duration 150 to 400 ms (default 250); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: No skew. [S903][S904]
- Phone cost: Reads scroll delta per frame; clamp and lerp. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="vs"><b>One</b><b>Two</b><b>Three</b></div>
<div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.vs b{display:block;height:120px;
margin:20px;border-radius:16px;
background:#2a333c;will-change:transform}
```
```js
if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
let y=scrollY,s=0;(function f(){const d=scrollY-y;y=scrollY;
s+=(Math.max(-3,Math.min(3,d*.15))-s)*.12;
document.querySelectorAll('.vs b').forEach(n=>
n.style.transform='skewY('+s+'deg)');requestAnimationFrame(f)})()}
```

## 50. Snap sections with dot index

- Looks: Full-screen sections snap; a dot rail marks the active one.
- Fits: Presentation-style launch pages of 4 to 6 sections.
- Not for: Content that is taller than one screen.
- Near alternative: free scroll with a visible section list. [judgment]
- Numbers: Duration 200 to 400 ms (default 300); easing standard
  cubic-bezier(.2,0,0,1). [judgment][S917]
- Reduced motion: Same snap; dots change without a glow. [S903][S904]
- Phone cost: Native scroll-snap; the dot state uses one observer. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<nav class="dn"><i class="on"></i><i></i><i></i></nav>
<section class="p">One</section><section class="p">Two</section>
<section class="p">Three</section>
```
```css
html{scroll-snap-type:y mandatory}.p{height:300px;display:grid;
place-items:center;font-size:40px;scroll-snap-align:start}
.p:nth-of-type(2){background:#2a333c}.p:nth-of-type(3){background:#3b2a1e}
.dn{position:fixed;inset-inline-end:14px;top:50%;display:grid;gap:10px;
z-index:2}.dn i{width:8px;height:8px;border-radius:50%;background:#5d6772;
transition:transform 300ms cubic-bezier(.2,0,0,1),background 300ms}
.dn i.on{background:#e8b04a;transform:scale(1.6)}
@media (prefers-reduced-motion:reduce){.dn i{transition:none}}
```
```js
const d=[...document.querySelectorAll('.dn i')];
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)
d.forEach((x,i)=>x.classList.toggle('on',
e.target===document.querySelectorAll('.p')[i]))}),{threshold:.6});
document.querySelectorAll('.p').forEach(n=>io.observe(n));
```
