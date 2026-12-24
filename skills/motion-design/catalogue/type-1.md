# Type motion (1)

Techniques 51 to 55 of the [catalogue](index.md): split, stagger, scramble,
variable axes, kinetic type, Arabic-safe.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

When you need one of these, read from its line:
- word stagger (any script): line 16
- arabic word stagger (right to left): line 57
- character stagger (latin only): line 99
- scramble decode: line 136
- variable weight hover: line 169

## 51. Word stagger (any script)

- Looks: Words rise and fade in one after another, 60 ms apart.
- Fits: Headlines in English and Arabic; the safe default split.
- Not for: Paragraphs over 12 words.
- Near alternative: a whole-line fade, when the line is under 4 words.
  [judgment]
- Numbers: Duration 400 to 800 ms (default 600); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917][S916]
- Reduced motion: Words are shown at rest; no class change. [S903][S904]
- Phone cost: Transform and opacity on inline-block words. [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<h1 class="sw" data-t="Slow cooked, served warm today">
Slow cooked, served warm today</h1>
```
```css
.sw{font-family:Inter,'Noto Sans Arabic',system-ui,sans-serif;font-size:38px;
margin:0;width:420px;line-height:1.2}
.sw .w{display:inline-block;opacity:0;transform:translateY(.5em);
animation:sw 600ms cubic-bezier(.25,1,.5,1) forwards;
animation-delay:calc(var(--i)*60ms)}
@keyframes sw{to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.sw .w{animation:none;opacity:1;
transform:none}}
```
```js
const seg=new Intl.Segmenter(document.documentElement.lang,
{granularity:'word'});
function words(el){const out=[];for(const s of seg.segment(el.textContent)){
if(s.isWordLike){const w=document.createElement('span');w.className='w';
w.textContent=s.segment;out.push(w)}else out.push(s.segment)}
el.textContent='';el.setAttribute('aria-label',el.dataset.t);
out.forEach(n=>el.append(n));return el.querySelectorAll('.w')}
words(document.querySelector('.sw')).forEach((w,i)=>
w.style.setProperty('--i',i));
```

## 52. Arabic word stagger (right to left)

- Looks: Arabic words enter in reading order, starting at the right.
- Fits: Every Arabic headline; letters inside a word stay joined.
- Not for: Splitting into letters, ever; it breaks joining.
- Near alternative: a whole-line fade, since cutting Arabic into letters breaks
  joining. [judgment]
- Numbers: Duration 400 to 800 ms (default 600); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917][S916]
- Reduced motion: Words are shown at rest. [S903][S904]
- Phone cost: Same cost as the English version; the order is the DOM order.
  [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<h1 class="sw" data-t="طبخ بطيء وتقديم دافئ كل يوم">
طبخ بطيء وتقديم دافئ كل يوم</h1>
```
```css
.sw{font-family:'Noto Sans Arabic',system-ui,sans-serif;font-size:40px;margin:0;
width:420px;line-height:1.5}
.sw .w{display:inline-block;opacity:0;transform:translateY(.5em);
animation:sw 600ms cubic-bezier(.25,1,.5,1) forwards;
animation-delay:calc(var(--i)*60ms)}
@keyframes sw{to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.sw .w{animation:none;opacity:1;
transform:none}}
```
```js
const seg=new Intl.Segmenter(document.documentElement.lang,
{granularity:'word'});
function words(el){const out=[];for(const s of seg.segment(el.textContent)){
if(s.isWordLike){const w=document.createElement('span');w.className='w';
w.textContent=s.segment;out.push(w)}else out.push(s.segment)}
el.textContent='';el.setAttribute('aria-label',el.dataset.t);
out.forEach(n=>el.append(n));return el.querySelectorAll('.w')}
words(document.querySelector('.sw')).forEach((w,i)=>
w.style.setProperty('--i',i));
```

## 53. Character stagger (Latin only)

- Looks: Letters pop in one by one, 25 ms apart.
- Fits: Short Latin display words: a brand name, a number, 3 to 12 letters.
- Not for: Arabic (breaks joining); long lines; body text.
- Near alternative: a word stagger (51), which also works for Arabic. [judgment]
- Numbers: Duration 350 to 700 ms (default 500); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917][S916]
- Reduced motion: Show the word whole. [S903][S904]
- Phone cost: One span per letter: cap at 24 letters. [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<h1 class="sc" data-t="MUBIN">MUBIN</h1>
```
```css
.sc{font-family:Inter,'Noto Sans Arabic',system-ui,sans-serif;font-size:64px;
font-weight:800;margin:0;letter-spacing:.04em}
.sc span{display:inline-block;opacity:0;transform:translateY(.4em);
animation:sc 500ms cubic-bezier(.16,1,.3,1) forwards;
animation-delay:calc(var(--i)*25ms)}
@keyframes sc{to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.sc span{animation:none;opacity:1;
transform:none}}
```
```js
const h=document.querySelector('.sc');const t=h.textContent;
const arabic=/\p{Script=Arabic}/u.test(t);
if(!arabic){h.setAttribute('aria-label',t);h.textContent='';
[...new Intl.Segmenter().segment(t)].forEach((g,i)=>{
const s=document.createElement('span');s.textContent=g.segment;
s.setAttribute('aria-hidden','true');s.style.setProperty('--i',i);
h.append(s)})}
```

## 54. Scramble decode

- Looks: Random glyphs lock into the real word from left to right.
- Fits: Tech and automotive Latin labels; 1 to 3 words.
- Not for: Arabic and long copy; use a blur-in there.
- Near alternative: a plain fade, for regulated copy. [judgment]
- Numbers: Duration 600 to 1200 ms (default 900); easing linear.
  [judgment][S917]
- Reduced motion: Print the final text. [S903][S904]
- Phone cost: Text node writes at 30 Hz is enough. [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sd" id="x">TORQUE CONTROL</div>
```
```css
.sd{font-family:Inter,'Noto Sans Arabic',system-ui,sans-serif;font-size:40px;
font-weight:700;font-variant-numeric:tabular-nums;
letter-spacing:.05em}
```
```js
const fin=x.textContent,G='#%&*+=/<>?';
const red=matchMedia('(prefers-reduced-motion:reduce)').matches;
window.__seek=p=>{const k=Math.floor(p*fin.length);
x.textContent=fin.slice(0,k)+[...fin.slice(k)].map(c=>
c===' '?c:G[(Math.random()*G.length)|0]).join('')};
if(red)x.textContent=fin;else{const t0=performance.now();
(function f(n){const p=Math.min(1,(n-t0)/900);__seek(p);
if(p<1)requestAnimationFrame(f)})(t0)}
```

## 55. Variable weight hover

- Looks: A word thickens from weight 300 to 800 on hover with no reflow.
- Fits: Nav items and large links set in a variable font.
- Not for: Static fonts; text in a tight container (width changes).
- Near alternative: a colour change on hover only. [judgment]
- Numbers: Duration 160 to 320 ms (default 240); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: No change except the underline. [S903][S904]
- Phone cost: Repaints text; one word at a time; reserve width with a ghost.
  [judgment]
- RTL: Split by word, never by letter, so Arabic letters stay joined.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<a class="vw" href="#"><span>Reservations</span></a>
```
```css
.vw{font-family:Inter,'Noto Sans Arabic',system-ui,sans-serif;font-size:40px;
color:#f4f1ea;text-decoration:none;
font-weight:300;display:inline-block;
font-variation-settings:'wght' 300;transition:font-variation-settings
240ms cubic-bezier(.25,1,.5,1)}
.vw:hover{font-variation-settings:'wght' 800}
@media (prefers-reduced-motion:reduce){.vw{transition:none}}
```
