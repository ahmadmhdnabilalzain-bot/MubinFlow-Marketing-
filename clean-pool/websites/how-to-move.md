# Websites: how to move

For whoever designs or builds movement. Scroll scenes, masks, walking into
a panel, film and 3D loading are in `how-to-build.md` (H2-H6). Colours are
the brand's names from its base. Every figure here ran at 1440 x 900 and
390 x 844 on stand-in boxes; on a site they are the client's pictures.

## M1. One lead movement

When: always, and first. A page with all of these moving at once fails
(C79).
1. For each moment of the page name ONE mover: the arrival, then the
   scroll scene, then the thing under the hand.
2. While the page scrolls, pointer answers rest. While a thing is held,
   nothing else moves. Idle means still, or one slow loop (B29).
3. Choose what this idea needs, not one of each. Two or three of M2-M10
   usually carry a whole page.
4. Under reduced motion all of it stops; states and words stay.

## M2. Arrival: parts unfold into place

1. Each part starts 40 px low and tipped 35 degrees back, and settles at
   10 degrees with one small overshoot, 0.9 s, 80 ms apart.
2. Parent has `perspective:1200px`. Start faint (opacity .2), not 0: at 0
   our run recorded no first content.
3. The words and the action are readable at once; it never gates (B27).
```css
.row{perspective:1200px;transform-style:preserve-3d}
.panel{--rx:10deg;--y:0px;--s:1;
  transform:translateY(var(--y)) rotateX(var(--rx)) scale(var(--s));
  transition:transform .9s cubic-bezier(.2,1.5,.4,1),opacity .3s}
.folded .panel{--rx:35deg;--y:40px;opacity:.2}
.panel:nth-child(2){transition-delay:.08s}
.panel:nth-child(3){transition-delay:.16s}
.arrived .panel{transition-delay:0s}
```
Add the class `folded` in the markup, remove it after two frames, add
`arrived` 1.1 s later so hovers are not delayed. The curve is the spring.
Phone: rest at 4 degrees, one column. Case: springs 13-20.

## M3. Pointer: one panel leans, its middle stands forward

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

The panel is a real link; the walk is `how-to-build.md` H4 (give the
pressed panel the `view-transition-name`). It lands on that subject's own
page (R18). Phone: the same, with a press state first. Case: oryzo 25-30.

## M6. A thing turned by the hand, with weight

When: a real model the visitor should examine (H5).
1. A drag turns it 0.008 radians a pixel; on release it keeps the last
   speed, capped at 0.12 a step, losing 6 per cent each 1/60 s of TIME.
2. `touch-action:pan-y`, so a vertical swipe still scrolls the page.
```js
let turn=0,speed=0,held=null,raf=0,last=0;
function draw(now){raf=0;const f=last?Math.min((now-last)/16.7,6):1;
  last=now;if(held===null){turn+=speed*f;speed*=.94**f;}
  spin.rotation.y=turn;renderer.render(scene,camera);
  if(held!==null||Math.abs(speed)>.0005)raf=requestAnimationFrame(draw);
  else last=0;}
function ask(){if(!raf)raf=requestAnimationFrame(draw);}
c.addEventListener('pointerdown',e=>{held=e.clientX;speed=0;
  c.setPointerCapture(e.pointerId);ask();});
c.addEventListener('pointermove',e=>{if(held===null)return;
  const d=(e.clientX-held)*.008;turn+=d;held=e.clientX;
  speed=Math.max(-.12,Math.min(.12,d));ask();});
for(const t of ['pointerup','pointercancel'])
  c.addEventListener(t,()=>{held=null;ask();});
```
Film instead of a model: the same hand on a pre-rendered or filmed turn
(key frame every 6 frames), `v.currentTime` moved by
`d/innerWidth*v.duration`, `touch-action:pan-y`, arrow keys too.
Measured: it coasted on after release and came to rest, both widths. Give
a keyboard way too (arrow keys). Case: dior-dioriviera 6, 10.

## M7. A camera that dives from room to room

When: the place is the idea (T6).
1. H2's tall track (400vh) and pinned stage with `perspective:1200px`.
2. Rooms stand 1600 px apart in depth; progress moves the whole world
   forward: `translateZ(calc(var(--p)*3200px))` for three rooms.
3. Hide rooms behind the camera and far ahead (`visibility`).
```css
.stage{position:sticky;top:0;height:100svh;overflow:hidden;
  perspective:1200px}
.world,.room{position:absolute;inset:0;transform-style:preserve-3d}
.room{transform:translateZ(calc(var(--n)*-1600px))}
.world{transform:translateZ(calc(var(--p,0)*3200px))}
```
Phone: same dive, each room's picture cut upright. Reduced motion: rooms
stacked and static. Measured: rooms 1, then 2, then 3, and back; 58-61
frames a second (plain boxes). Case: kriss-ai 19-24, montfort 13-18.

## M8. Cloud or matter that hides a change

1. The cloud, steam, dust or fabric is a picture or film made by our
   models on a clear or dark ground; code never draws it (B14).
2. It is thickest half way between two states; swap under it:
   `c=Math.max(0,1-Math.abs(at%1-.5)*5)`, its opacity, `at` = room number.
3. It takes no taps (`pointer-events:none`) and is gone at rest.
Phone: the same plate, cropped. Case: igloo-inc 11-16, montfort 19-24.

## M9. Words as part of the scene

1. Put words at a depth inside a room (`translateZ(120px)`): the camera
   reaches them, passes them, and the next are ahead. They are real text.
2. Or let a real object pass in front of huge letters (rivian 3-4), or a
   wipe change one word with its edge (good-meat 11-16).
3. Ordinary entrances: words arrive whole, under 1 s, not the same rise
   everywhere (C72, C74). Hide them only under a class that script adds:
```html
<script>document.documentElement.className='js'</script>
<style>.js .in{opacity:0;transform:translateY(.4em);
  transition:opacity .6s,transform .6s cubic-bezier(.2,.7,0,1)}
.js .in.on{opacity:1;transform:none}
@media (prefers-reduced-motion:reduce){.js .in{transform:none}}</style>
<script type="module">const seen=new IntersectionObserver(l=>{
  for(const x of l)if(x.isIntersecting){x.target.classList.add('on');
    seen.unobserve(x.target);}},{threshold:.4});
document.querySelectorAll('.in').forEach(e=>seen.observe(e));</script>
```
Measured: shown on reaching them; with script off all show.

## M10. One mark that travels

1. One small mark of theirs (from the logo) sits above the scene and moves
   between anchor points as progress runs:
   `left:calc(5vw + var(--p)*(90vw - 48px))`, `top` the same way.
2. It does a job where it lands: marks the step, fills, becomes the button.
3. Phone: a shorter path down one edge. Never over words.
Measured: corner to corner and back. Case: bbf 25-28, hubtown 13-18.

## M11. A switch that changes the object on the same stage

1. The stage and camera stay; only the thing changes state (second model,
   picture or film frame), 0.2 to 1 s.
2. Real buttons with `aria-pressed`, 48 px; the state also in words.
```js
buttons.forEach(b=>b.onclick=()=>{object.dataset.state=b.dataset.to;
  buttons.forEach(o=>o.setAttribute('aria-pressed',o===b));});
```
Phone: buttons under the thing, in thumb reach. Case: lightship 17-22.

## M12. Film scrubbed by the scroll

Encode with a key frame every 6 frames (`-g 6 -an`); H2's track, a
`muted playsinline` video pinned, and each frame:
`if(v.duration&&!v.seeking)v.currentTime=p*(v.duration-.05)`, asked again
on `seeked`. Phone: a lighter cut. Reduced motion: the still. Measured: 0,
about 2.9 of 6 s at half, 0 again. Case: anduril 19-24.
