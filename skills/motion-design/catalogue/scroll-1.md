# Scroll motion (1)

Techniques 27 to 34 of the [catalogue](index.md): reveal, pin, scrub,
parallax, horizontal scroll, sequences, masks.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

When you need one of these, read from its line:
- reveal on enter (intersectionobserver), reveal with view() timeline: line 15
- scroll progress bar, sticky pin with steps: line 79
- text fill on scroll, parallax layers (css): line 143
- horizontal scroll section, image sequence scrub: line 206

## 27. Reveal on enter (IntersectionObserver)

- Looks: Blocks rise 24 px and fade in once as they enter the screen.
- Fits: Long pages of text and cards; the default scroll reveal.
- Not for: Above the fold (it delays the first paint of content).
- Near alternative: the view() timeline reveal (28), where supported. [judgment]
- Numbers: Duration 400 to 800 ms (default 600); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917][S920]
- Reduced motion: Show everything; no class is ever added. [S903][S904]
- Phone cost: One observer, unobserve after first hit; transform and opacity.
  [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sp"></div><div class="box rv">Grills</div>
<div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.rv{opacity:0;
transform:translateY(24px);
transition:opacity 600ms cubic-bezier(.25,1,.5,1),
transform 600ms cubic-bezier(.25,1,.5,1)}.rv.in{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.rv{opacity:1;transform:none;
transition:none}}
```
```js
const io=new IntersectionObserver(es=>es.forEach(e=>{
if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),
{rootMargin:'0px 0px -10% 0px'});
document.querySelectorAll('.rv').forEach(n=>io.observe(n));
```

## 28. Reveal with view() timeline

- Looks: An element fades and rises as it crosses the lower third.
- Fits: The same reveal with no JavaScript; Chrome 115, Firefox 159 and
  Safari 26 or later [S17806][S17807].
- Not for: Phones older than those versions (guard with @supports).
- Near alternative: an observer reveal (27), for older Safari and Firefox.
  [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S900][S913]
- Reduced motion: animation:none inside the reduce query. [S903][S904]
- Phone cost: Runs on the compositor thread; the cheapest scroll reveal.
  [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sp"></div><div class="box vt">Desserts</div>
<div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}
@supports (animation-timeline:view()){.vt{
animation:vt linear both;animation-timeline:view();
animation-range:entry 0% entry 80%}
@keyframes vt{from{opacity:0;transform:translateY(40px)}}}
@media (prefers-reduced-motion:reduce){.vt{animation:none}}
```

## 29. Scroll progress bar

- Looks: A 3 px bar at the top fills with the page scroll.
- Fits: Articles, case studies and long guides.
- Not for: Short pages and app screens.
- Near alternative: a thin static header rule; none on short pages. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S900][S913]
- Reduced motion: Keep it; it is a position cue, not decoration. [S903][S904]
- Phone cost: scroll() timeline on scaleX; no scroll listener. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Support: scroll() and view() timelines are Baseline 2026: Chrome 115,
  Firefox 159, Safari 26 [S17806][S17807]. Guard with @supports; older
  phones get the final state (see vendor-reads.md).
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<i class="pb"></i><div class="sp"></div><div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.pb{position:fixed;top:0;
inset-inline:0;height:3px;
background:#e8b04a;transform-origin:left;transform:scaleX(0);
animation:pb linear both;animation-timeline:scroll(root)}
[dir=rtl] .pb{transform-origin:right}
@keyframes pb{to{transform:scaleX(1)}}
```

## 30. Sticky pin with steps

- Looks: A visual stays put while text steps change beside it.
- Fits: Product stories: one image, four claims.
- Not for: Phones with short screens (stack instead).
- Near alternative: stacked sections with no pin, for phones. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917]
- Reduced motion: Same layout; the step swap is a cut. [S903][S904]
- Phone cost: position:sticky costs nothing; steps use IntersectionObserver.
  [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="pn"><div class="st">Visual</div><div>
<p class="s" data-i="0">Fresh daily</p><p class="s" data-i="1">Cooked to order
</p><p class="s" data-i="2">Delivered hot</p></div></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.pn{display:grid;
grid-template-columns:1fr 1fr;gap:24px;
padding:0 24px}.st{position:sticky;top:60px;height:180px;border-radius:16px;
background:#c4572e;display:grid;place-items:center;transition:background
300ms}.s{height:600px;font:700 28px system-ui;opacity:.3;
transition:opacity 300ms}.s.on{opacity:1}
@media (prefers-reduced-motion:reduce){.s,.st{transition:none}}
```
```js
const io=new IntersectionObserver(es=>es.forEach(e=>{
e.target.classList.toggle('on',e.isIntersecting)}),
{rootMargin:'-45% 0px -45% 0px'});
document.querySelectorAll('.s').forEach(n=>io.observe(n));
```

## 31. Text fill on scroll

- Looks: A paragraph turns from dim to bright word by word as you read.
- Fits: A manifesto or about statement of 20 to 40 words.
- Not for: Body copy people must scan.
- Near alternative: a static heading in the final colour. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S900]
- Reduced motion: Full-bright text from the start. [S903][S904]
- Phone cost: Colour paint per word; keep it under 40 words. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Support: scroll() and view() timelines are Baseline 2026: Chrome 115,
  Firefox 159, Safari 26 [S17806][S17807]. Guard with @supports; older
  phones get the final state (see vendor-reads.md).
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sp"></div><p class="tf">We cook slowly, serve warmly and
remember every guest by name.</p><div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.tf{font:700 34px/1.3 system-ui;
width:420px;margin:0 auto;
background:linear-gradient(90deg,#f4f1ea 50%,#4a5560 50%) 100%/200% 100%;
-webkit-background-clip:text;background-clip:text;color:transparent;
animation:tf linear both;animation-timeline:view();
animation-range:entry 20% cover 60%}
@keyframes tf{to{background-position:0}}
@media (prefers-reduced-motion:reduce){.tf{animation:none;
background-position:0}}
```

## 32. Parallax layers (CSS)

- Looks: Far layers move slower than near ones as the page scrolls.
- Fits: A hero with a skyline, a dune or a product on a set.
- Not for: Text layers; travel over 20 per cent of the layer height.
- Near alternative: one slow background drift, or a still image. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S900][S913]
- Reduced motion: No parallax: layers sit at rest. [S903][S904]
- Phone cost: Compositor timeline; cap at 3 layers. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Support: scroll() and view() timelines are Baseline 2026: Chrome 115,
  Firefox 159, Safari 26 [S17806][S17807]. Guard with @supports; older
  phones get the final state (see vendor-reads.md).
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="hx"><i class="l1"></i><i class="l2"></i><i class="l3">
</i></div><div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.hx{position:relative;height:300px;
overflow:hidden;
background:#1a2a3a}.hx i{position:absolute;inset:auto 0 0;display:block;
animation:px linear both;animation-timeline:scroll(root);
animation-range:0 400px}
.l1{height:120px;background:#2e4a5e;--d:-20px}
.l2{height:90px;background:#3d6178;--d:-60px}
.l3{height:60px;background:#e8b04a;--d:-120px}
@keyframes px{to{transform:translateY(var(--d))}}
@media (prefers-reduced-motion:reduce){.hx i{animation:none}}
```

## 33. Horizontal scroll section

- Looks: Vertical scroll slides a row of panels sideways while pinned.
- Fits: A menu of 4 to 6 chapters, a process, a timeline.
- Not for: Content people must compare side by side; phones (swipe instead).
- Near alternative: a snap carousel (37); a vertical stack on phones. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S900]
- Reduced motion: Panels stack vertically. [S903][S904]
- Phone cost: On a phone use native swipe with scroll-snap. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Support: scroll() and view() timelines are Baseline 2026: Chrome 115,
  Firefox 159, Safari 26 [S17806][S17807]. Guard with @supports; older
  phones get the final state (see vendor-reads.md).
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<section class="hs"><div class="pin"><div class="trk">
<b>One</b><b>Two</b><b>Three</b><b>Four</b></div></div></section>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.hs{height:1200px}.pin{
position:sticky;top:0;height:300px;
overflow:hidden}.trk{display:flex;width:400%;height:100%;
animation:hs linear both;animation-timeline:scroll(root);
animation-range:0 900px}.trk b{flex:1;display:grid;place-items:center;
font-size:48px;background:#2a333c;border-inline-end:2px solid #12161b}
@keyframes hs{to{transform:translateX(-75%)}}
[dir=rtl] .trk{flex-direction:row-reverse}
@media (prefers-reduced-motion:reduce){.hs{height:auto}.pin{position:static;
height:auto}.trk{animation:none;width:auto;display:block}.trk b{
display:block;padding:40px}}
```

## 34. Image sequence scrub

- Looks: Scrolling plays 60 pre-rendered frames of a product turning.
- Fits: A hero object rendered in Blender (frames from a turntable).
- Not for: More than 90 frames on a phone; bright flat gradients (banding).
- Near alternative: a looping video, when the sequence is over 3 MB. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917]
- Reduced motion: Show the poster frame; no scrub. [S903][S904]
- Phone cost: Load 40 to 60 WebP frames, 960 px wide, about 12 KB each.
  [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Support: scroll listener and canvas, widely available [S17814]; no
  timeline needed, and scroll() cannot draw a canvas (vendor-reads.md).
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sq"><canvas id="cv" width="320" height="200"></canvas>
</div><div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.sq{position:sticky;top:20px;
display:grid;
place-items:center}canvas{border-radius:16px;background:#1d242c}
```
```js
const N=60,fr=[];const g=cv.getContext('2d');
for(let i=0;i<N;i++){const o=new OffscreenCanvas(320,200);
const c=o.getContext('2d');c.fillStyle='#1d242c';c.fillRect(0,0,320,200);
c.fillStyle='#e8b04a';c.save();c.translate(160,100);
c.rotate(i/N*Math.PI*2);c.fillRect(-60,-30,120,60);c.restore();
fr.push(o)}
let last=-1;function draw(){const m=document.documentElement;
const p=scrollY/Math.max(1,m.scrollHeight-innerHeight);
const i=Math.min(N-1,Math.round(p*(N-1)));
if(i!==last){last=i;g.drawImage(fr[i],0,0)}}
if(matchMedia('(prefers-reduced-motion:reduce)').matches)g.drawImage(fr[0],0,0);
else{addEventListener('scroll',draw,{passive:true});draw()}
```
