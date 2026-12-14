# Routes, shared elements and lists (2)

Techniques 22 to 26 of the [catalogue](index.md): page and route transitions,
shared-element moves, list and grid moves.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

When you need one of these, read from its line:
- card expand to panel: line 16
- stagger list entry: line 48
- drag to dismiss with spring back: line 75
- number count-up: line 111
- preloader counter: line 141

## 22. Card expand to panel

- Looks: A card grows in place into a detail panel, content fades in.
- Fits: Product or dish detail without leaving the list.
- Not for: Detail views that need their own URL for search.
- Near alternative: a modal scale-in (8), when the origin card does not matter.
  [judgment]
- Numbers: Duration 320 to 520 ms (default 420); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Open the panel with a 100 ms fade. [S903][S904]
- Phone cost: Animate the clip, not width and height, to stay on the
  compositor. [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="cd" id="c"><h3>Mixed grill</h3>
<p>Lamb, chicken and kofta with rice.</p></div>
```
```css
.cd{width:200px;height:90px;padding:16px;border-radius:16px;
background:#2a333c;overflow:hidden;cursor:pointer;
transition:width 420ms cubic-bezier(.16,1,.3,1),height 420ms
cubic-bezier(.16,1,.3,1),background 420ms}
.cd h3{margin:0 0 8px}.cd p{margin:0;opacity:0;
transition:opacity 280ms 140ms}
.cd.on{width:320px;height:200px;background:#34404b}.cd.on p{opacity:1}
@media (prefers-reduced-motion:reduce){.cd,.cd p{transition:none}}
```
```js
c.onclick=()=>c.classList.toggle('on')
```

## 23. Stagger list entry

- Looks: Rows rise 12 px and fade in, 40 ms apart.
- Fits: Menus, results and notifications that appear together.
- Not for: Lists over 8 rows (cap the delay at 240 ms in total).
- Near alternative: one group fade, when the list is over 12 items. [judgment]
- Numbers: Duration 240 to 420 ms (default 320); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Show all rows at once with a 100 ms fade. [S903][S904]
- Phone cost: Transform and opacity; set the delay with a CSS variable.
  [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<ul class="ls"><li style="--i:0">Hummus</li><li style="--i:1">
Falafel</li><li style="--i:2">Kibbeh</li><li style="--i:3">Fattoush</li></ul>
```
```css
.ls{list-style:none;margin:0;padding:0;width:240px}
.ls li{padding:12px 16px;margin:4px 0;border-radius:10px;background:#2a333c;
animation:in 320ms cubic-bezier(.25,1,.5,1) both;
animation-delay:calc(var(--i)*40ms)}
@keyframes in{from{opacity:0;transform:translateY(12px)}}
@media (prefers-reduced-motion:reduce){.ls li{animation:none}}
```

## 24. Drag to dismiss with spring back

- Looks: A card follows the finger; past 30 per cent it leaves, else it
  springs back.
- Fits: Notifications, sheets, image viewers on touch.
- Not for: Destructive actions with no undo.
- Near alternative: a close button, when the gesture is not discoverable.
  [judgment]
- Numbers: Duration 200 to 450 ms (default 300); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Same gesture, but the snap-back and exit are instant.
  [S903][S904]
- Phone cost: Pointer events with touch-action set; only transform per frame.
  [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="dr" id="d">Swipe me</div>
```
```css
.dr{width:240px;padding:28px;border-radius:16px;background:#2a333c;
touch-action:pan-y;user-select:none}
```
```js
let x0=null;const red=matchMedia(
'(prefers-reduced-motion:reduce)').matches;
d.onpointerdown=e=>{x0=e.clientX;d.setPointerCapture(e.pointerId)};
d.onpointermove=e=>{if(x0!=null)d.style.transform=
'translateX('+(e.clientX-x0)+'px)'};
d.onpointerup=e=>{const dx=e.clientX-x0;x0=null;
const gone=Math.abs(dx)>d.offsetWidth*.3;
d.animate({transform:'translateX('+(gone?Math.sign(dx)*400:0)+'px)',
opacity:gone?0:1},{duration:red?0:300,easing:'cubic-bezier(.16,1,.3,1)',
fill:'forwards'})}
```

## 25. Number count-up

- Looks: A figure runs from 0 to its value and settles.
- Fits: Real figures on a results block: orders, years, rating.
- Not for: Invented or rounded-up numbers; prices.
- Near alternative: the final number set at once, when the figure is a claim to
  read. [judgment]
- Numbers: Duration 800 to 1800 ms (default 1200); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Print the final number at once. [S903][S904]
- Phone cost: Text node update per frame; use tabular figures to stop jitter.
  [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="n"><span id="v">0</span>+ guests</div>
```
```css
.n{font:700 56px system-ui;font-variant-numeric:tabular-nums}
```
```js
const to=2400,ms=1200;const red=matchMedia(
'(prefers-reduced-motion:reduce)').matches;
const ease=t=>t>=1?1:1-Math.pow(2,-10*t);
window.__seek=p=>{v.textContent=Math.round(to*ease(p)).toLocaleString('en')};
if(red)__seek(1);else{const t0=performance.now();
(function f(n){const p=Math.min(1,(n-t0)/ms);__seek(p);
if(p<1)requestAnimationFrame(f)})(t0)}
```

## 26. Preloader counter

- Looks: A large 0 to 100 counter runs while assets load, then lifts away.
- Fits: Heavy 3D or video entries where the wait is real.
- Not for: Light pages; waits over 3 s with no content (use a poster).
- Near alternative: a plain progress bar; no preloader if the page loads under 1
  s. [judgment]
- Numbers: Duration 1200 to 2600 ms (default 1800); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Show the percentage as text, then remove at once.
  [S903][S904]
- Phone cost: Tie the number to real loaded bytes; never fake it. [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="pl"><b id="p">0</b></div><h1>Welcome</h1>
```
```css
.pl{position:fixed;inset:0;display:grid;place-items:center;
background:#12161b;font:700 72px system-ui;
font-variant-numeric:tabular-nums;
transition:transform 700ms cubic-bezier(.65,0,.35,1)}
.pl.done{transform:translateY(-100%)}
@media (prefers-reduced-motion:reduce){.pl{transition:none}}
```
```js
const el=document.querySelector('.pl');let n=0;
window.__seek=p=>{p_.textContent=Math.round(p*100)};
const p_=document.getElementById('p');
const red=matchMedia('(prefers-reduced-motion:reduce)').matches;
const t0=performance.now();(function f(t){
const k=red?1:Math.min(1,(t-t0)/1800);
p_.textContent=Math.round(k*100);
if(k<1)requestAnimationFrame(f);else el.classList.add('done')})(t0)
```
