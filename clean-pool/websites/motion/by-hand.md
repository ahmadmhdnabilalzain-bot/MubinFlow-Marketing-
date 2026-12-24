# Movement: a thing turned or switched by the hand

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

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

## M11. A switch that changes the object on the same stage

1. The stage and camera stay; only the thing changes state (second model,
   picture or film frame), 0.2 to 1 s.
2. Real buttons with `aria-pressed`, 48 px; the state also in words.
```js
buttons.forEach(b=>b.onclick=()=>{object.dataset.state=b.dataset.to;
  buttons.forEach(o=>o.setAttribute('aria-pressed',o===b));});
```
Phone: buttons under the thing, in thumb reach. Case: lightship 17-22.
