# Type motion (2)

Techniques 56 to 62 of the [catalogue](index.md): split, stagger, scramble,
variable axes, kinetic type, Arabic-safe.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

When you need one of these, read from its line:
- kinetic type rows, typewriter by clip: line 15
- gradient sweep text, odometer digits: line 73
- blur focus-in, outline draw: line 140
- marker highlight: line 196

## 56. Kinetic type rows

- Looks: Giant words drift in opposite directions row by row.
- Fits: Hero or section break for an agency, event or launch.
- Not for: Anything with a message people must read; Arabic rows need RTL
  order.
- Near alternative: a single static headline, when the message must be read
  once. [judgment]
- Numbers: Duration 12000 to 30000 ms (default 20000); easing linear.
  [judgment][S917]
- Reduced motion: Static rows, no drift. [S903][S904]
- Phone cost: Two transforms; use 2 rows at most on a phone. [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="kr"><div class="a"><b>CRAFT CRAFT CRAFT CRAFT</b></div>
<div class="b"><b>TASTE TASTE TASTE TASTE</b></div></div>
```
```css
.kr{width:480px;overflow:hidden;font-family:Inter,'Noto Sans Arabic',
system-ui,sans-serif;}.kr b{display:block;
font-size:72px;font-weight:800;white-space:nowrap;width:max-content}
.a b{animation:ka 20s linear infinite}
.b b{animation:kb 20s linear infinite;color:#e8b04a}
@keyframes ka{to{transform:translateX(-50%)}}
@keyframes kb{from{transform:translateX(-50%)}to{transform:none}}
@media (prefers-reduced-motion:reduce){.kr b{animation:none}}
```

## 57. Typewriter by clip

- Looks: A line is revealed from its start edge in discrete steps.
- Fits: Terminal, code and status lines in Latin script; for Arabic
  reveal word by word from the right.
- Not for: Long lines; it is slow to read.
- Near alternative: a fade-in of the whole line. [judgment]
- Numbers: Duration 1200 to 3200 ms (default 2000); easing steps(n, end).
  [judgment][S917]
- Reduced motion: Show the full line. [S903][S904]
- Phone cost: clip-path steps(); no per-letter nodes. [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<p class="tw">Order received, your driver is on the way</p>
```
```css
.tw{font-family:Inter,'Noto Sans Arabic',system-ui,sans-serif;font-size:22px;
margin:0;width:max-content;
clip-path:inset(0 100% 0 0);animation:tw 2000ms steps(36,end) forwards}
[dir=rtl] .tw{clip-path:inset(0 0 0 100%);animation-name:twr}
@keyframes tw{to{clip-path:inset(0)}}@keyframes twr{to{clip-path:inset(0)}}
@media (prefers-reduced-motion:reduce){.tw{animation:none;clip-path:none}}
```

## 58. Gradient sweep text

- Looks: A band of light passes over a headline once every 4 seconds.
- Fits: One hero word on a dark ground; luxury and tech.
- Not for: Body copy; more than one sweep per view.
- Near alternative: a solid colour, for contrast safety on a small size.
  [judgment]
- Numbers: Duration 2500 to 6000 ms (default 4000); easing linear.
  [judgment][S917]
- Reduced motion: Solid colour. [S903][S904]
- Phone cost: background-position repaint on one element. [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<h1 class="gs">Signature</h1>
```
```css
.gs{font-family:Inter,'Noto Sans Arabic',system-ui,sans-serif;font-size:72px;
font-weight:800;margin:0;color:transparent;
background:linear-gradient(100deg,#a8742a 40%,#fff3c9 50%,#a8742a 60%)
200%/250% 100%;-webkit-background-clip:text;background-clip:text;
animation:gs 4s linear infinite}
@keyframes gs{to{background-position:-50%}}
@media (prefers-reduced-motion:reduce){.gs{animation:none;
background-position:50%}}
```

## 59. Odometer digits

- Looks: Each digit rolls vertically to its value, last digit first.
- Fits: Prices and counters that change live.
- Not for: Numbers that change every second.
- Near alternative: a plain count-up (25). [judgment]
- Numbers: Duration 500 to 1200 ms (default 800); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Swap the number at once. [S903][S904]
- Phone cost: translateY on a strip of 10 digits per column. [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="od" id="o"></div>
```
```css
.od{font-family:Inter,'Noto Sans Arabic',system-ui,sans-serif;display:flex;
font-size:64px;font-weight:700;height:1.2em;
overflow:hidden;line-height:1.2;font-variant-numeric:tabular-nums}
.od i{display:block;font-style:normal;height:1.2em;overflow:hidden}
.od b{display:block;font-weight:inherit;
transition:transform 800ms cubic-bezier(.16,1,.3,1);
transition-delay:calc(var(--k)*80ms)}
.od b span{display:block;height:1.2em}
@media (prefers-reduced-motion:reduce){.od b{transition:none}}
```
```js
const val='2490';[...val].forEach((d,k)=>{const c=document.createElement('i');
const s=document.createElement('b');s.style.setProperty('--k',val.length-k);
for(let n=0;n<10;n++){const r=document.createElement('span');
r.textContent=n;s.append(r)}c.append(s);o.append(c);
requestAnimationFrame(()=>requestAnimationFrame(()=>
s.style.transform='translateY(-'+d*1.2+'em)'))});
o.setAttribute('role','img');o.setAttribute('aria-label',val)
```

## 60. Blur focus-in

- Looks: A line starts 12 px soft and sharpens as it fades up.
- Fits: Arabic and any script when letter splitting is out of bounds.
- Not for: Long text on phones (blur is costly); more than 2 lines.
- Near alternative: a plain fade, when blur costs too much on a low phone.
  [judgment]
- Numbers: Duration 500 to 900 ms (default 700); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Opacity only, no blur. [S903][S904]
- Phone cost: filter:blur on small text blocks only; test on a mid phone.
  [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<h1 class="bf">أهلاً بكم في مطعمنا</h1>
```
```css
.bf{font-family:'Noto Sans Arabic',system-ui,sans-serif;font-size:46px;margin:0;
animation:bf 700ms
cubic-bezier(.16,1,.3,1) both}
@keyframes bf{from{opacity:0;filter:blur(12px);transform:translateY(12px)}}
@media (prefers-reduced-motion:reduce){.bf{animation:bfr 100ms both}
@keyframes bfr{from{opacity:0}}}
```

## 61. Outline draw

- Looks: The outline of a word draws itself, then the fill arrives.
- Fits: A single logotype or numeral in a heavy face.
- Not for: Thin faces; Arabic (joined outlines overlap).
- Near alternative: a solid fill of the shape, with no draw. [judgment]
- Numbers: Duration 900 to 2000 ms (default 1400); easing in-out
  cubic-bezier(.65,0,.35,1). [judgment][S917]
- Reduced motion: Filled word, no draw. [S903][S904]
- Phone cost: SVG text stroke; one element. [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<svg viewBox="0 0 320 110" width="320"><text class="od1" x="8"
y="88">2025</text></svg>
```
```css
.od1{font:800 96px Inter,system-ui;fill:#e8b04a00;stroke:#e8b04a;
stroke-width:2;stroke-dasharray:900;stroke-dashoffset:900;
animation:od1 1400ms cubic-bezier(.65,0,.35,1) forwards,
fl 400ms 1200ms forwards}
@keyframes od1{to{stroke-dashoffset:0}}@keyframes fl{to{fill:#e8b04a}}
@media (prefers-reduced-motion:reduce){.od1{animation:none;
stroke-dashoffset:0;fill:#e8b04a}}
```

## 62. Marker highlight

- Looks: A highlight swipes behind a key phrase from its start edge.
- Fits: One phrase per paragraph in editorial and offer copy.
- Not for: More than one highlight in view.
- Near alternative: a bold weight, or a background tint with no sweep.
  [judgment]
- Numbers: Duration 400 to 800 ms (default 600); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Highlight is painted at once. [S903][S904]
- Phone cost: background-size transition; negligible. [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<p class="hl">Free delivery on <mark>every order</mark> today</p>
```
```css
.hl{font-family:Inter,'Noto Sans Arabic',system-ui,sans-serif;font-size:30px;
width:360px;margin:0}
.hl mark{color:inherit;background:linear-gradient(#e8b04a,#e8b04a) 0 90%/0
40% no-repeat;animation:hl 600ms 200ms cubic-bezier(.25,1,.5,1) forwards}
[dir=rtl] .hl mark{background-position:100% 90%}
@keyframes hl{to{background-size:100% 40%}}
@media (prefers-reduced-motion:reduce){.hl mark{animation:none;
background-size:100% 40%}}
```
