# Scroll motion (2)

Techniques 35 to 42 of the [catalogue](index.md): reveal, pin, scrub,
parallax, horizontal scroll, sequences, masks.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

When you need one of these, read from its line:
- clip-path image reveal, line mask reveal: line 15
- snap carousel with scale, header hides on scroll down: line 74
- zoom-through hero, marquee loop: line 138
- gsap pin and scrub, gsap batch reveal: line 196

## 35. Clip-path image reveal

- Looks: An image opens from a thin slit to full frame as it enters.
- Fits: Editorial photo of a dish, room or showroom.
- Not for: Many images in a row (it tires).
- Near alternative: a fade on the image, with no mask. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S900]
- Reduced motion: Show the image whole. [S903][S904]
- Phone cost: clip-path on one element; add a slight scale 1.1 to 1 inside.
  [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sp"></div><div class="cr"><i></i></div>
<div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.cr{width:300px;height:180px;
margin:0 auto;
clip-path:inset(40% 0 40% 0);overflow:hidden;
animation:cr linear both;animation-timeline:view();
animation-range:entry 0% entry 90%}
.cr i{display:block;height:100%;
background:linear-gradient(135deg,#e8b04a,#c4572e)}
@keyframes cr{to{clip-path:inset(0)}}
@media (prefers-reduced-motion:reduce){.cr{animation:none;clip-path:none}}
```

## 36. Line mask reveal

- Looks: Each headline line slides up from behind its own mask.
- Fits: Headlines of 2 to 4 lines on any site.
- Not for: Long paragraphs; Arabic split by letter (split by line only).
- Near alternative: a plain fade of the whole line. [judgment]
- Numbers: Duration 600 to 1000 ms (default 800); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917]
- Reduced motion: Lines are visible from the start. [S903][S904]
- Phone cost: Transform on inline-block children. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<h1 class="mk"><span><i>Flavour built</i></span>
<span><i>for the table</i></span></h1>
```
```css
.mk{font:700 40px/1.15 system-ui;margin:0}
.mk span{display:block;overflow:hidden}
.mk i{display:block;font-style:normal;transform:translateY(105%);
animation:mk 800ms cubic-bezier(.16,1,.3,1) forwards}
.mk span:nth-child(2) i{animation-delay:90ms}
@keyframes mk{to{transform:none}}
@media (prefers-reduced-motion:reduce){.mk i{animation:none;transform:none}}
```

## 37. Snap carousel with scale

- Looks: Cards snap to centre; the centred card is full size, others 90 per
  cent.
- Fits: Dish, room, car-model or testimonial rows on a phone.
- Not for: Rows with a single card.
- Near alternative: a static swipe row with no scale. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S921]
- Reduced motion: Same snap, no scale change. [S903][S904]
- Phone cost: Native scroll-snap plus a view() timeline; no JS. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="cs"><b>1</b><b>2</b><b>3</b><b>4</b></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.cs{display:flex;gap:16px;
overflow-x:auto;padding:40px 150px;
scroll-snap-type:x mandatory;scrollbar-width:none}
.cs b{flex:none;width:180px;height:200px;border-radius:16px;
background:#c4572e;display:grid;place-items:center;font-size:40px;
scroll-snap-align:center;animation:cs linear both;
animation-timeline:view(inline);animation-range:cover 30% cover 70%}
@keyframes cs{50%{transform:scale(1)}0%,100%{transform:scale(.9)}}
@media (prefers-reduced-motion:reduce){.cs b{animation:none}}
```

## 38. Header hides on scroll down

- Looks: The bar slides away when scrolling down and returns on scroll up.
- Fits: Long pages on phones where the header costs 56 px.
- Not for: Checkout and forms (keep the bar visible).
- Near alternative: an always-visible compact header. [judgment]
- Numbers: Duration 200 to 320 ms (default 260); easing standard
  cubic-bezier(.2,0,0,1). [judgment][S917]
- Reduced motion: Keep the header fixed and still. [S903][S904]
- Phone cost: One passive scroll listener; transform only. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<header class="hd">Logo</header><div class="sp"></div>
<div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.hd{position:fixed;top:0;
inset-inline:0;height:56px;
display:flex;align-items:center;padding:0 20px;background:#242d36;
transition:transform 260ms cubic-bezier(.2,0,0,1)}.hd.hide{
transform:translateY(-100%)}
@media (prefers-reduced-motion:reduce){.hd{transition:none}}
```
```js
let y=0;addEventListener('scroll',()=>{const n=scrollY;
document.querySelector('.hd').classList.toggle('hide',n>y&&n>80);y=n},
{passive:true})
```

## 39. Zoom-through hero

- Looks: The hero scales up and fades as you scroll, the next section is
  behind.
- Fits: An opening that hands over to the first section.
- Not for: Scale over 2.5 (blur and memory cost); heroes with small text.
- Near alternative: a slow push-in (84) on a still. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S900]
- Reduced motion: Hero scrolls away normally. [S903][S904]
- Phone cost: Scale on one layer; cap at 1.6 on phones. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="zt"><h1>Dubai nights</h1></div><div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.zt{position:sticky;top:0;
height:300px;display:grid;
place-items:center;font-size:44px;animation:zt linear both;
animation-timeline:scroll(root);animation-range:0 300px}
@keyframes zt{to{transform:scale(1.6);opacity:0}}
@media (prefers-reduced-motion:reduce){.zt{animation:none;position:static}}
```

## 40. Marquee loop

- Looks: A line of logos or words drifts forever at a calm speed.
- Fits: Partner names, service lists, a ticker of cuisines.
- Not for: Anything people must read; speeds over 60 px per second.
- Near alternative: a static logo row, or a slower single row. [judgment]
- Numbers: Duration 20000 to 45000 ms (default 30000); easing linear.
  [judgment][S917]
- Reduced motion: Static row, wrapped over two lines. [S903][S904]
- Phone cost: One transform on a doubled track; pause on hover and focus.
  [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="mq"><div class="tk"><span>Grill</span><span>Mezze</span>
<span>Sweets</span><span>Coffee</span><span>Grill</span><span>Mezze</span>
<span>Sweets</span><span>Coffee</span></div></div>
```
```css
.mq{width:460px;overflow:hidden}.tk{display:flex;width:max-content;
animation:mq 30s linear infinite}
.tk span{font:700 40px system-ui;padding-inline:20px}
.mq:hover .tk{animation-play-state:paused}
@keyframes mq{to{transform:translateX(-50%)}}
[dir=rtl] .tk{animation-direction:reverse}
@media (prefers-reduced-motion:reduce){.tk{animation:none;flex-wrap:wrap;
width:auto}}
```

## 41. GSAP pin and scrub

- Looks: A section pins while a timeline of 3 moves scrubs with the scroll.
- Fits: Story scenes needing sequenced steps CSS timelines cannot chain.
- Not for: Anything CSS animation-timeline already does.
- Near alternative: CSS view() timelines (28) for one-off reveals. [judgment]
- Numbers: Scroll-linked: no duration; the scroll sets the pace.
  [judgment][S917][S905][S907]
- Reduced motion: Skip the ScrollTrigger; show the end state. [S903][S904]
- Phone cost: Use matchMedia to pin on desktop only; scrub 0.5 smooths.
  [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.7 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<section class="g"><b class="a">A</b><b class="b">B</b></section>
<div class="sp"></div><div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.g{height:300px;position:relative}
.g b{position:absolute;
top:100px;left:60px;width:80px;height:80px;border-radius:16px;
background:#e8b04a;display:grid;place-items:center;color:#12161b}
.g .b{background:#c4572e;left:300px;opacity:0}
```
```js
gsap.registerPlugin(ScrollTrigger);
gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
const tl=gsap.timeline({scrollTrigger:{trigger:'.g',start:'top top',
end:'+=500',scrub:.5,pin:true}});
tl.to('.a',{x:200,duration:1}).to('.b',{opacity:1,duration:.5})
.to('.a',{rotate:90,duration:1})});
```

## 42. GSAP batch reveal

- Looks: Cards entering together stagger in as one group.
- Fits: Grids of 12 or more cards where per-card observers cost too much.
- Not for: Few elements; plain IntersectionObserver is enough.
- Near alternative: the observer reveal (27), with a CSS stagger delay.
  [judgment]
- Numbers: Duration 500 to 900 ms (default 700); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917][S905][S907]
- Reduced motion: Cards visible, no tween. [S903][S904]
- Phone cost: ScrollTrigger.batch groups callbacks in one frame. [judgment]
- RTL: Vertical motion is neutral; horizontal tracks reverse in RTL.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="sp"></div><div class="bg"><b>1</b><b>2</b><b>3</b>
<b>4</b></div><div class="sp"></div>
```
```css
.sp{height:600px}body{background:#12161b}
.box{font:700 28px system-ui;padding:24px;border-radius:16px;
background:#2a333c;width:280px;margin:0 auto}.bg{display:grid;
grid-template-columns:repeat(4,1fr);gap:10px;
padding:0 20px}.bg b{height:80px;border-radius:12px;background:#2a333c;
display:grid;place-items:center}
```
```js
gsap.registerPlugin(ScrollTrigger);
gsap.matchMedia().add('(prefers-reduced-motion:no-preference)',()=>{
gsap.set('.bg b',{opacity:0,y:30});
ScrollTrigger.batch('.bg b',{start:'top 90%',onEnter:b=>gsap.to(b,
{opacity:1,y:0,stagger:.08,duration:.7,ease:'power3.out'})})});
```
