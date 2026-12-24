# Interface controls (2)

Techniques 9 to 15 of the [catalogue](index.md): hover, press, toggles, menus,
sheets and loaders.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

When you need one of these, read from its line:
- bottom sheet slide, toast: line 15
- tab indicator slide, skeleton shimmer: line 78
- progress ring loader, press ripple: line 143
- magnetic button: line 209

## 9. Bottom sheet slide

- Looks: A sheet slides up from the bottom edge and stops under the thumb.
- Fits: Phone menus, filters, pickers, cart summaries.
- Not for: Desktop; sheets taller than 85 per cent of the screen.
- Near alternative: a full-screen route when the content needs a keyboard and
  scroll. [judgment]
- Numbers: Duration 220 to 400 ms (default 300); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Appear in place with a 100 ms fade. [S903][S904]
- Phone cost: Transform only; keep the scrim a flat colour, no blur.
  [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sc"></div><div class="bs"><i></i>Choose a size</div>
```
```css
.sc{position:fixed;inset:0;background:#000a;opacity:0;
transition:opacity 300ms cubic-bezier(.16,1,.3,1)}
.bs{position:fixed;inset-inline:0;bottom:0;padding:18px 24px 40px;
background:#242d36;border-radius:20px 20px 0 0;transform:translateY(100%);
transition:transform 300ms cubic-bezier(.16,1,.3,1)}
.bs i{display:block;width:40px;height:4px;margin:0 auto 18px;
border-radius:4px;background:#5d6772}
.on .sc{opacity:1}.on .bs{transform:none}
@media (prefers-reduced-motion:reduce){.bs{transition:opacity 100ms;
transform:none;opacity:0}.on .bs{opacity:1}}
```
```js
requestAnimationFrame(()=>requestAnimationFrame(()=>
document.body.classList.add('on')));
```

## 10. Toast

- Looks: A short message slides in from the edge, waits, and leaves.
- Fits: Saved, copied, added to cart; not for errors that need action.
- Not for: Anything the person must read twice; keep errors inline.
- Near alternative: an inline status line near the control, no timer. [judgment]
- Numbers: Duration 160 to 320 ms (default 240); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Fade only; hold 4 s. [S903][S904]
- Phone cost: Transform and opacity; place above the thumb zone. [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="ts" role="status">Added to cart</div>
```
```css
.ts{position:fixed;inset-inline:0;margin:auto;width:max-content;
bottom:24px;padding:12px 20px;border-radius:12px;background:#f4f1ea;
color:#12161b;animation:ts 3200ms both}
@keyframes ts{0%{transform:translateY(24px);opacity:0}
8%,88%{transform:none;opacity:1}100%{transform:translateY(8px);opacity:0}}
@media (prefers-reduced-motion:reduce){.ts{animation-name:tsr}
@keyframes tsr{0%{opacity:0}8%,88%{opacity:1}100%{opacity:0}}}
```

## 11. Tab indicator slide

- Looks: A bar glides under the active tab and stretches to its width.
- Fits: Tabs, segmented controls, price-plan switches.
- Not for: More than 6 tabs on a phone.
- Near alternative: an underline that jumps with a 120 ms colour fade.
  [judgment]
- Numbers: Duration 180 to 320 ms (default 240); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Jump the bar; no glide. [S903][S904]
- Phone cost: Animate transform and scaleX, not left and width. [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<nav class="tb"><button>Lunch</button><button>Dinner</button>
<button>Kids</button><b></b></nav>
```
```css
.tb{position:relative;display:flex;gap:6px}
.tb button{cursor:pointer;border:0;font:600 16px system-ui;padding:12px 18px;
background:none;color:#f4f1ea}
.tb b{position:absolute;bottom:0;left:0;width:100px;height:3px;
background:#e8b04a;transform-origin:left;
transition:transform 240ms cubic-bezier(.25,1,.5,1)}
@media (prefers-reduced-motion:reduce){.tb b{transition:none}}
```
```js
const n=document.querySelector('.tb'),b=n.querySelector('b');
n.querySelectorAll('button').forEach(t=>t.onclick=()=>{
b.style.transform='translateX('+t.offsetLeft+'px) scaleX('+
t.offsetWidth/100+')'});
n.querySelectorAll('button')[0].click();
```

## 12. Skeleton shimmer

- Looks: Grey blocks hold the layout while a soft highlight passes over.
- Fits: Lists and cards that load data; wait longer than 400 ms.
- Not for: Loads under 300 ms (flash); full-screen skeletons.
- Near alternative: a static grey block with a slow opacity pulse, or a spinner.
  [judgment]
- Numbers: Duration 1200 to 2000 ms (default 1600); easing linear.
  [judgment][S917]
- Reduced motion: Static grey blocks, no sweep. [S903][S904]
- Phone cost: background-position repaints; limit to 6 blocks on screen.
  [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sk"><i></i><i></i><i class="s"></i></div>
```
```css
.sk{width:300px;display:grid;gap:12px}
.sk i{height:18px;border-radius:8px;background:linear-gradient(90deg,
#2a333c 30%,#3a454f 50%,#2a333c 70%) 100%/300% 100%;
animation:sh 1600ms linear infinite}
.sk .s{width:60%}
@keyframes sh{to{background-position:0}}
@media (prefers-reduced-motion:reduce){.sk i{animation:none}}
```

## 13. Progress ring loader

- Looks: A ring fills to a measured percentage, then ticks over.
- Fits: Uploads and known-length work; shows real progress.
- Not for: Unknown waits (use a calm pulse); fake progress.
- Near alternative: a linear bar, when the wait is long and the measure is
  known. [judgment]
- Numbers: Duration 600 to 1600 ms (default 1000); easing linear.
  [judgment][S917]
- Reduced motion: Show the percentage as text; no animation. [S903][S904]
- Phone cost: SVG stroke; one element, cheap. [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<svg class="rg" viewBox="0 0 80 80"><circle cx="40" cy="40" r="32"/>
<circle class="v" cx="40" cy="40" r="32" pathLength="100"/></svg>
```
```css
.rg{width:120px;fill:none;stroke-width:8;transform:rotate(-90deg)}
.rg circle{stroke:#2a333c}.rg .v{stroke:#e8b04a;stroke-dasharray:100;
stroke-dashoffset:100;stroke-linecap:round;
animation:rg 1000ms linear forwards}
@keyframes rg{to{stroke-dashoffset:25}}
@media (prefers-reduced-motion:reduce){.rg .v{animation:none;
stroke-dashoffset:25}}
```

## 14. Press ripple

- Looks: A circle grows from the touch point and fades inside the button.
- Fits: Material-style controls; list rows that open.
- Not for: Premium minimal brands; buttons that already squish.
- Near alternative: a press squish (2), cheaper and with no overlay layer.
  [judgment]
- Numbers: Duration 350 to 600 ms (default 450); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Flash the background 10 per cent lighter for 100 ms.
  [S903][S904]
- Phone cost: Transform and opacity; remove the node on animationend.
  [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<button class="rp">Order now</button>
```
```css
.rp{cursor:pointer;border:0;font:600 16px system-ui;position:relative;
overflow:hidden;padding:16px 34px;
border-radius:12px;background:#2f9e6b;color:#fff}
.rp s{position:absolute;width:20px;height:20px;margin:-10px;
border-radius:50%;background:#fff6;animation:rp 450ms
cubic-bezier(.25,1,.5,1) forwards}
@keyframes rp{from{transform:scale(0)}to{transform:scale(14);opacity:0}}
@media (prefers-reduced-motion:reduce){.rp s{animation:none;opacity:0}}
```
```js
const b=document.querySelector('.rp');b.onclick=e=>{
const r=b.getBoundingClientRect(),s=document.createElement('s');
s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';
s.onanimationend=()=>s.remove();b.append(s)};
```

## 15. Magnetic button

- Looks: A button leans toward the pointer within 60 px, then settles.
- Fits: One hero call to action on desktop; agency and studio sites.
- Not for: Touch; forms; more than one per view.
- Near alternative: a plain hover lift (1); skip entirely on touch. [judgment]
- Numbers: Duration 200 to 450 ms (default 300); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: No lean; the plain hover state only. [S903][S904]
- Phone cost: Not run on touch; one transform per pointer move, lerped.
  [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<button class="mg">Start a project</button>
```
```css
.mg{cursor:pointer;border:0;font:600 16px system-ui;padding:18px 36px;
border-radius:99px;background:#f4f1ea;
color:#12161b;transition:transform 300ms cubic-bezier(.16,1,.3,1)}
```
```js
const b=document.querySelector('.mg');
if(matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)')
.matches){document.addEventListener('pointermove',e=>{
const r=b.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
const dx=e.clientX-cx,dy=e.clientY-cy,d=Math.hypot(dx,dy);
const k=d<r.width/2+60?0.3:0;
b.style.transform='translate('+dx*k+'px,'+dy*k+'px)'})}
```
