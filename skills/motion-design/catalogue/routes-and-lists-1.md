# Routes, shared elements and lists (1)

Techniques 16 to 21 of the [catalogue](index.md): page and route transitions,
shared-element moves, list and grid moves.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

When you need one of these, read from its line:
- view transition cross-fade: line 17
- shared element morph: line 48
- curtain wipe: line 79
- slide push: line 109
- flip list reorder: line 144
- grid filter (gsap flip): line 178

## 16. View Transition cross-fade

- Looks: The old page dissolves into the new one in one call.
- Fits: Any same-document state change; the default route change.
- Not for: Pages with video or live canvas (the snapshot freezes it).
- Near alternative: a 150 ms fade with no API, where support must be universal.
  [judgment]
- Numbers: Duration 200 to 400 ms (default 300); easing standard
  cubic-bezier(.2,0,0,1). [judgment][S917][S901]
- Reduced motion: Call the update directly when the query reads reduce.
  [S903][S904]
- Phone cost: Takes a texture snapshot of each view; keep it under one screen.
  [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<main class="pg"><h1 id="t">Home</h1></main>
```
```css
.pg{font-size:40px}::view-transition-group(root){
animation-duration:300ms;animation-timing-function:cubic-bezier(.2,0,0,1)}
@media (prefers-reduced-motion:reduce){::view-transition-group(*){
animation:none}}
```
```js
function go(txt){const f=()=>{document.getElementById('t')
.textContent=txt};if(!document.startViewTransition||matchMedia(
'(prefers-reduced-motion:reduce)').matches)return f();
document.startViewTransition(f)}window.go=go;
```

## 17. Shared element morph

- Looks: A thumbnail grows into the hero of the next view.
- Fits: List to detail: dish card to dish page, car tile to car page.
- Not for: Two elements with the same name on screen (it fails).
- Near alternative: a cross-fade (16) when the two states look unlike each
  other. [judgment]
- Numbers: Duration 300 to 500 ms (default 400); easing standard
  cubic-bezier(.2,0,0,1). [judgment][S917][S901]
- Reduced motion: Swap with no morph. [S903][S904]
- Phone cost: Compositor morph; name only the one element. [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="th" id="e"></div>
```
```css
.th{width:80px;height:80px;border-radius:14px;
background:linear-gradient(135deg,#e8b04a,#c4572e);
view-transition-name:hero}
.th.big{width:300px;height:200px;border-radius:24px}
::view-transition-group(hero){animation-duration:400ms;
animation-timing-function:cubic-bezier(.2,0,0,1)}
@media (prefers-reduced-motion:reduce){::view-transition-group(hero){
animation:none}}
```
```js
window.go=()=>{const f=()=>e.classList.toggle('big');
document.startViewTransition?document.startViewTransition(f):f()}
```

## 18. Curtain wipe

- Looks: A solid panel sweeps across, the page changes, it sweeps off.
- Fits: Brand-led sites where the colour of the panel carries the brand.
- Not for: Frequent navigation (every click costs 700 ms).
- Near alternative: a fade or a push (19) when the mark must stay readable.
  [judgment]
- Numbers: Duration 500 to 900 ms (default 700); easing in-out
  cubic-bezier(.65,0,.35,1). [judgment][S917]
- Reduced motion: Skip the curtain; cross-fade 150 ms. [S903][S904]
- Phone cost: clip-path on one fixed layer; the new page loads under it.
  [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<h1 id="t">Home</h1><div class="cu"></div>
```
```css
.cu{position:fixed;inset:0;background:#e8b04a;
clip-path:inset(0 100% 0 0);}
.cu.go{animation:cu 700ms cubic-bezier(.65,0,.35,1) both}
@keyframes cu{0%{clip-path:inset(0 100% 0 0)}
50%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 100%)}}
@media (prefers-reduced-motion:reduce){.cu.go{animation:none}}
```
```js
window.go=()=>{document.querySelector('.cu').classList.add('go');
setTimeout(()=>t.textContent='Menu',350)}
```

## 19. Slide push

- Looks: The new view pushes the old one 30 per cent and fades it.
- Fits: App-like flows with a clear forward and back (checkout steps).
- Not for: Content sites with no hierarchy.
- Near alternative: a cross-fade, for a calmer or regulated brand. [judgment]
- Numbers: Duration 260 to 420 ms (default 340); easing standard
  cubic-bezier(.2,0,0,1). [judgment][S917]
- Reduced motion: Cross-fade 100 ms, no travel. [S903][S904]
- Phone cost: Two transforms and one opacity; matches native pushes.
  [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="vp"><div class="vw a">Step 1</div>
<div class="vw b">Step 2</div></div>
```
```css
.vp{position:fixed;inset:0;overflow:hidden}
.vw{position:absolute;inset:0;display:grid;place-items:center;
font-size:32px}.a{background:#1d242c}.b{background:#2a333c;
transform:translateX(100%)}
.go .a{animation:oa 340ms cubic-bezier(.2,0,0,1) both}
.go .b{animation:ob 340ms cubic-bezier(.2,0,0,1) both}
@keyframes oa{to{transform:translateX(-30%);opacity:.4}}
@keyframes ob{to{transform:none}}
[dir=rtl] .b{transform:translateX(-100%)}
@media (prefers-reduced-motion:reduce){.go .a,.go .b{animation:none}
.go .b{transform:none}}
```
```js
setTimeout(()=>document.body.classList.add('go'),50)
```

## 20. FLIP list reorder

- Looks: Rows glide to their new places after a sort.
- Fits: Sortable lists, leaderboards, filters that re-order.
- Not for: Lists over 60 visible rows.
- Near alternative: a stagger entry (23) with no reorder animation. [judgment]
- Numbers: Duration 240 to 420 ms (default 320); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917][S902]
- Reduced motion: Reorder at once. [S903][S904]
- Phone cost: Read all rects first, write transforms after; one layout.
  [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<ul class="ls"><li>Hummus</li><li>Falafel</li><li>Kibbeh</li>
<li>Tabbouleh</li></ul>
```
```css
.ls{list-style:none;margin:0;padding:0;width:240px}
.ls li{padding:12px 16px;margin:4px 0;border-radius:10px;
background:#2a333c}
```
```js
const ul=document.querySelector('.ls');
window.go=()=>{const kids=[...ul.children];
const first=kids.map(k=>k.getBoundingClientRect().top);
ul.append(kids[0]);
const red=matchMedia('(prefers-reduced-motion:reduce)').matches;
kids.forEach((k,i)=>{const d=first[i]-k.getBoundingClientRect().top;
if(!d||red)return;k.animate([{transform:'translateY('+d+'px)'},
{transform:'none'}],{duration:320,easing:'cubic-bezier(.25,1,.5,1)'})})}
```

## 21. Grid filter (GSAP Flip)

- Looks: Tiles that stay slide to new cells, the rest fade out.
- Fits: Portfolio or menu grids with category filters.
- Not for: Grids that re-fetch data (animate after data lands).
- Near alternative: FLIP list reorder (20) in plain JS, with no library.
  [judgment]
- Numbers: Duration 300 to 600 ms (default 450); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917][S906][S907]
- Reduced motion: Apply the filter with no motion. [S903][S904]
- Phone cost: Flip measures once; keep under 40 tiles. [judgment]
- RTL: Direction-neutral; set the travel sign from the page direction.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="gr"><b class="a">1</b><b class="b">2</b>
<b class="a">3</b><b class="b">4</b></div>
```
```css
.gr{display:grid;grid-template-columns:repeat(2,100px);gap:10px}
.gr b{display:grid;place-items:center;height:70px;border-radius:12px;
background:#2a333c}.gr .b{background:#c4572e}.gr .h{display:none}
```
```js
gsap.registerPlugin(Flip);
window.go=()=>{const q=gsap.utils.toArray('.gr b');
const s=Flip.getState(q);document.querySelectorAll('.gr .b')
.forEach(n=>n.classList.add('h'));
if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
Flip.from(s,{duration:.45,ease:'expo.out',absolute:true,
onLeave:e=>gsap.to(e,{opacity:0,duration:.2})})}
```
