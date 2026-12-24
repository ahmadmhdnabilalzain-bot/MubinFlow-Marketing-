# Movement: pointer, hover and press

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## M3. Pointer: one panel leans, its middle stands forward

M3 and M4 are for panels that carry app screens (the owner's opening),
not a recipe for every row of things.

1. Only the lead panel answers (C76). At most 8 degrees each way.
2. The middle panel stands 30 px forward (`translateZ`), perspective 1200.
```js
addEventListener('pointermove',e=>{
  if(row.querySelector('.panel:hover'))return rest(); // M4 takes over
  lead.classList.add('lean'); // .lean: transition transform .15s linear
  lead.style.setProperty('--ly',(e.clientX/innerWidth-.5)*16+'deg');
  lead.style.setProperty('--lx',(.5-e.clientY/innerHeight)*16+'deg');});
```
Put `--lx` and `--ly` into the panel's `rotateX` and `rotateY`; `rest()`
removes them and the class. Phone: no lean and no tilt sensor; the panel
rests straight enough and answers a press. Measured: 8 degrees, z 30.

## M4. Hover: straight, larger, lit, the others dimmed

```css
@media (hover:hover){
  .row:has(.panel:hover) .panel{opacity:.55}
  .row:has(.panel:hover) .panel:hover{opacity:1;--rx:0deg;--ry:0deg;
    --s:1.04;border-color:var(--accent)}}
.panel:focus-visible{opacity:1;--rx:0deg;--ry:0deg;--s:1.04}
.panel:active{--s:.98}
```
Use `:has` on the panel, not `.row:hover`: that dimmed all three with the
pointer in a gap. The second selector must outrank the dimming one.
Keyboard gets the same. Phone: shown lit and straight at rest, or on
press. Measured: hovered straight, 1.04, full; others .55.

## M5. Press and walk in

The panel is a real link; the walk is `build/index.md` H4 (give the
pressed panel the `view-transition-name`). It lands on that subject's own
page (R18). Phone: the same, with a press state first. Case: oryzo 25-30.
