# Motion with 3D, and with film

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## Motion driving a 3D view
When: two or three fixed views of a real model. Animate a plain object
and draw from it. Light and materials are not this file's matter.

```js
import { animate } from 'motion';
const view={turn:0,dist:6};
function draw(){/* place the camera from view, then render once */}
let run;
function go(turn){run?.stop();
  run=animate(view,{turn,dist:turn?5:6},calm?{duration:0}
    :{type:'spring',bounce:.15,duration:1.2,onUpdate:draw});
  if(calm)run.then(draw);}
```
`calm` is the reduced-motion match. The whole page is
`motion-demos/three.js` (three.js 0.187.0).

- Draw only when something moved; a loop that always renders empties a
  phone's battery.
- `run?.stop()` lets a second press turn round from where it is.
- Buttons say which view is on with `aria-pressed`.

## Words that keep time with a film
```js
const cues=[...document.querySelectorAll('.cue')]; // data-at="2"
const show=t=>cues.forEach(c=>
  c.classList.toggle('on',t>=+c.dataset.at));
function tick(_,m){show(m.mediaTime);v.requestVideoFrameCallback(tick);}
v.requestVideoFrameCallback(tick);
v.addEventListener('ended',()=>show(v.duration));
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)v.play();
```
```css
.cue{opacity:0;translate:0 12px;transition:.3s}
.cue.on{opacity:1;translate:0 0}
@media (prefers-reduced-motion:reduce){
  .cue{opacity:1;translate:0 0;transition:none}}
```
The film is `muted playsinline` with a button to play it again. The cues
are real text below it, all shown when motion is reduced.

Film moved by the scroll: `camera.md` M12.

Seen: the box turned to the side and back; the first line appeared at
half a second and the second at two.
