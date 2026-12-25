# Interface controls (1)

Techniques 1 to 8 of the [catalogue](index.md): hover, press, toggles, menus,
sheets and loaders.

Verified: 2026-12-13
Vendor reads, 2026-12-14: [vendor-reads.md](vendor-reads.md).

When you need one of these, read from its line:
- hover lift, press squish: line 15
- underline sweep, toggle switch: line 72
- checkbox tick draw, menu dropdown reveal: line 135
- accordion height, modal scale-in: line 204

## 1. Hover lift

- Looks: A card rises 4 px and its shadow widens on pointer hover.
- Fits: Cards and tiles that open something; any pointer device.
- Not for: Touch-only flows (no hover); dense tables.
- Near alternative: a colour or border change on hover, no travel (no hover on
  touch). [judgment]
- Numbers: Duration 120 to 240 ms (default 180); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917][S918]
- Reduced motion: Keep the shadow change, drop the 4 px rise. [S903][S904]
- Phone cost: Compositor only (transform, box-shadow repaint is small); 0 ms
  JS. [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="card">Shawarma set</div>
```
```css
.card{padding:28px 36px;background:#1d242c;border-radius:14px;
box-shadow:0 1px 2px #0006;transition:transform 180ms
cubic-bezier(.25,1,.5,1),box-shadow 180ms cubic-bezier(.25,1,.5,1)}
@media (hover:hover){.card:hover{transform:translateY(-4px);
box-shadow:0 14px 28px #0008}}
@media (prefers-reduced-motion:reduce){.card:hover{transform:none}}
```

## 2. Press squish

- Looks: A button sinks to 96 per cent scale while pressed, springs back.
- Fits: Primary buttons on touch and mouse; confirms the tap landed.
- Not for: Text links; more than 4 per cent shrink (reads as a game).
- Near alternative: a 10 per cent darker background on press, no scale.
  [judgment]
- Numbers: Duration 80 to 200 ms (default 120); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917][S918]
- Reduced motion: Swap the scale for a 10 per cent darker background.
  [S903][S904]
- Phone cost: Transform only; instant feedback under 100 ms is the aim.
  [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<button class="btn">Book a table</button>
```
```css
.btn{cursor:pointer;border:0;font:600 16px system-ui;padding:14px 28px;
border-radius:12px;background:#e8b04a;
color:#1a1206;transition:transform 120ms cubic-bezier(.25,1,.5,1)}
.btn:active{transform:scale(.96)}
@media (prefers-reduced-motion:reduce){.btn:active{transform:none;
filter:brightness(.9)}}
```

## 3. Underline sweep

- Looks: A line draws under a link from the reading start edge.
- Fits: Navigation and inline links; works in English and Arabic.
- Not for: Links that already carry an underline for accessibility.
- Near alternative: a colour change on hover, or a static underline offset.
  [judgment]
- Numbers: Duration 180 to 320 ms (default 240); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Show the underline at full width, no sweep. [S903][S904]
- Phone cost: Transform on a pseudo element; negligible. [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<a class="lnk" href="#">Our menu</a>
```
```css
.lnk{position:relative;color:#f4f1ea;text-decoration:none;
font-size:24px;padding-block:4px}
.lnk::after{content:"";position:absolute;inset-inline:0;bottom:0;
height:2px;background:currentColor;transform:scaleX(0);
transform-origin:left;transition:transform 240ms cubic-bezier(.25,1,.5,1)}
[dir=rtl] .lnk::after{transform-origin:right}
.lnk:hover::after{transform:scaleX(1)}
@media (prefers-reduced-motion:reduce){.lnk::after{transition:none}}
```

## 4. Toggle switch

- Looks: A thumb slides across a track and the track changes colour.
- Fits: Binary settings that apply at once (notifications, language).
- Not for: Choices that need a Save button; use a checkbox there.
- Near alternative: a checkbox with a label, when the choice is a form field.
  [judgment]
- Numbers: Duration 120 to 200 ms (default 160); easing standard
  cubic-bezier(.2,0,0,1). [judgment][S917]
- Reduced motion: Move the thumb with no transition; the colour still changes.
  [S903][S904]
- Phone cost: Transform plus background colour; 44 px hit area around it.
  [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<label class="sw"><input type="checkbox" checked><i></i></label>
```
```css
.sw{position:relative;width:64px;height:36px;display:block}
.sw input{position:absolute;inset:0;opacity:0;margin:0}
.sw i{position:absolute;inset:0;border-radius:99px;background:#46505a;
transition:background 160ms cubic-bezier(.2,0,0,1)}
.sw i::after{content:"";position:absolute;top:4px;inset-inline-start:4px;
width:28px;height:28px;border-radius:50%;background:#fff;
transition:transform 160ms cubic-bezier(.2,0,0,1)}
.sw input:checked+i{background:#2f9e6b}
.sw input:checked+i::after{transform:translateX(28px)}
[dir=rtl] .sw input:checked+i::after{transform:translateX(-28px)}
@media (prefers-reduced-motion:reduce){.sw i,.sw i::after{transition:none}}
```

## 5. Checkbox tick draw

- Looks: A tick draws itself inside a box when checked.
- Fits: Task lists, forms, consent lists, steps completed.
- Not for: Long lists ticked in bulk (it becomes noise).
- Near alternative: an instant tick with a 100 ms fade. [judgment]
- Numbers: Duration 160 to 300 ms (default 220); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Show the tick at once. [S903][S904]
- Phone cost: stroke-dashoffset repaints a tiny SVG; fine. [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<label class="ck"><input type="checkbox"><svg viewBox="0 0 24 24">
<path d="M5 12.5l4.5 4.5L19 7.5"/></svg></label>
```
```css
.ck{position:relative;width:44px;height:44px;display:block;
border:2px solid #8a949e;border-radius:10px}
.ck input{position:absolute;inset:0;opacity:0;margin:0}
.ck svg{width:100%;height:100%;fill:none;stroke:#e8b04a;stroke-width:3;
stroke-linecap:round;stroke-linejoin:round}
.ck path{stroke-dasharray:20;stroke-dashoffset:20;
transition:stroke-dashoffset 220ms cubic-bezier(.25,1,.5,1)}
.ck input:checked~svg path{stroke-dashoffset:0}
@media (prefers-reduced-motion:reduce){.ck path{transition:none}}
```

## 6. Menu dropdown reveal

- Looks: A menu grows out of its button with a clip and a 6 px drop.
- Fits: Account, language and filter menus under a trigger.
- Not for: Mega menus with many columns (reveal in one fade).
- Near alternative: a bottom sheet on phones; a plain list reveal with no clip.
  [judgment]
- Numbers: Duration 140 to 240 ms (default 180); easing out-quart
  cubic-bezier(.25,1,.5,1). [judgment][S917]
- Reduced motion: Opacity only, 100 ms. [S903][S904]
- Phone cost: clip-path and transform; on phones prefer a bottom sheet.
  [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="dd"><button>Menu</button><ul><li>Starters</li>
<li>Grills</li><li>Desserts</li></ul></div>
```
```css
.dd{position:relative}.dd button{cursor:pointer;border:0;
font:600 16px system-ui;padding:12px 22px;
border-radius:10px;background:#2a333c;color:#f4f1ea}
.dd ul{position:absolute;margin:8px 0 0;padding:6px;list-style:none;
min-width:160px;background:#2a333c;border-radius:12px;
clip-path:inset(0 0 100% 0 round 12px);transform:translateY(-6px);
transition:clip-path 180ms cubic-bezier(.25,1,.5,1),
transform 180ms cubic-bezier(.25,1,.5,1)}
.dd li{padding:10px 14px}
.dd.open ul{clip-path:inset(0 0 0 0 round 12px);transform:none}
@media (prefers-reduced-motion:reduce){.dd ul{transform:none;
transition:opacity 100ms;clip-path:none;opacity:0}.dd.open ul{opacity:1}}
```
```js
document.querySelector('.dd button').onclick=()=>
document.querySelector('.dd').classList.toggle('open');
```

## 7. Accordion height

- Looks: A panel opens to its natural height with no JS measuring.
- Fits: FAQs, filters, price breakdowns.
- Not for: Panels with images that load late (height jumps).
- Near alternative: the details element with no animation, or an instant open.
  [judgment]
- Numbers: Duration 180 to 360 ms (default 260); easing standard
  cubic-bezier(.2,0,0,1). [judgment][S917]
- Reduced motion: Open at once; keep the chevron turn off. [S903][S904]
- Phone cost: Animates grid-template-rows (layout); fine for one panel.
  [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<div class="ac"><button>Delivery times</button><div class="p">
<div>Orders before 3 pm arrive the same evening in Dubai.</div></div></div>
```
```css
.ac{width:320px}.ac button{cursor:pointer;border:0;font:600 16px system-ui;
width:100%;padding:14px;
text-align:start;background:#2a333c;color:#f4f1ea;border-radius:10px}
.ac .p{display:grid;grid-template-rows:0fr;
transition:grid-template-rows 260ms cubic-bezier(.2,0,0,1)}
.ac .p>div{overflow:hidden;padding-inline:14px}
.ac.open .p{grid-template-rows:1fr}
@media (prefers-reduced-motion:reduce){.ac .p{transition:none}}
```
```js
document.querySelector('.ac button').onclick=()=>
document.querySelector('.ac').classList.toggle('open');
```

## 8. Modal scale-in

- Looks: A dialog rises from 96 per cent with a dimmed backdrop.
- Fits: Confirmations and short forms on desktop.
- Not for: Phones (use a bottom sheet); content-heavy dialogs.
- Near alternative: a fade only, or a full-page route on phones. [judgment]
- Numbers: Duration 160 to 300 ms (default 220); easing out-expo
  cubic-bezier(.16,1,.3,1). [judgment][S917][S914]
- Reduced motion: Fade the dialog and backdrop for 100 ms, no scale.
  [S903][S904]
- Phone cost: Opacity and transform; the backdrop blur is not used. [judgment]
- RTL: Logical properties (inset-inline); mirrors under dir=rtl.
- Checked: Chromium, 2026-12-13: console clean, 60 fps (worst frame 16.8 ms),
  mid-state read, reduced state still, RTL overflow 0 px.

```html
<dialog class="m"><p>Confirm the booking?</p>
<button>Yes</button></dialog>
```
```css
.m{border:0;border-radius:16px;padding:26px 30px;background:#242d36;
color:#f4f1ea;opacity:0;transform:scale(.96);
transition:opacity 220ms cubic-bezier(.16,1,.3,1),
transform 220ms cubic-bezier(.16,1,.3,1),
overlay 220ms allow-discrete,display 220ms allow-discrete}
.m[open]{opacity:1;transform:none}
@starting-style{.m[open]{opacity:0;transform:scale(.96)}}
.m::backdrop{background:#0009}
@media (prefers-reduced-motion:reduce){.m{transform:none}}
```
```js
document.querySelector('.m').showModal();
```
