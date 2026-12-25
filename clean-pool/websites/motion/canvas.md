# Canvas: frames made in advance, played by the scroll

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

When: a turn or a change that was rendered or filmed, and each step must
be exact. A film with `currentTime` is `camera.md` M12: try it
first, it is lighter than many pictures. Canvas draws only pictures
given to it (B14).

```js
const N=60,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const g=c.getContext('2d'),imgs=[];let want=0,queued=false;
for(let i=0;i<N;i++){const im=new Image();
  im.src=`frames/${String(i).padStart(3,'0')}.jpg`;imgs.push(im);
  im.onload=()=>{if(i===want)ask();};}
function draw(){queued=false;const im=imgs[want];
  if(!im.complete||!im.naturalWidth)return;
  const d=Math.min(devicePixelRatio,2),w=c.clientWidth*d,
    h=c.clientHeight*d;
  if(c.width!==w||c.height!==h){c.width=w;c.height=h;}
  const k=Math.max(w/im.naturalWidth,h/im.naturalHeight);
  const iw=im.naturalWidth*k,ih=im.naturalHeight*k;
  g.drawImage(im,(w-iw)/2,(h-ih)/2,iw,ih);}
function ask(){if(!queued){queued=true;requestAnimationFrame(draw);}}
function read(){const t=c.closest('.track');
  const p=Math.min(1,Math.max(0,scrollY/(t.offsetHeight-innerHeight)));
  want=calm?0:Math.round(p*(N-1));ask();}
addEventListener('scroll',read,{passive:true});
addEventListener('resize',read);read();
```
The track and pinned stage are `../build/scroll-scene.md` H2. `read()` above
assumes the track starts at the top of the page.

- Give the canvas the same picture as its CSS background, or the first
  frame is an empty box while it loads.
- A canvas says nothing to a reader: give it the img role and an
  `aria-label`.
- Weight: our 60 stand-in frames at 1280 x 720 were 2.2 MB. Real
  photographs will differ; measure, and send a phone a smaller set.

Seen: frames followed the scroll down and back; reduced motion held the
first.
