# Building: a scene tied to the native scroll

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## H2. A scene tied to the native scroll, both ways
When: a change the visitor drives.
1. A tall wrapper (300vh) holds a `position:sticky; top:0; height:100svh`
   stage. The page scrolls normally; nothing is locked. Every turn of the
   wheel must change something, or it reads as a held scroll (C82).
2. Progress is read from the wrapper's position, 0 to 1, so scrolling up
   runs it backwards with no extra code.
3. Draw only when a scroll or resize asked for it, once a frame.
4. CSS does the movement from one variable; transform and opacity only.
```html
<style>.track{height:300vh}.stage{position:sticky;top:0;height:100svh;
overflow:hidden}.thing{transform:translateY(calc((1 - var(--p,0))*40vh))
scale(calc(.6 + var(--p,0)*.4))}</style>
<div class="track"><div class="stage"><div class="thing"></div></div></div>
<script>
const track=document.querySelector('.track');let queued=false;
function draw(){queued=false;const r=track.getBoundingClientRect();
  const h=r.height-track.firstElementChild.offsetHeight;
  const p=Math.min(1,Math.max(0,-r.top/h));
  track.style.setProperty('--p',p.toFixed(4));}
function ask(){if(!queued){queued=true;requestAnimationFrame(draw);}}
addEventListener('scroll',ask,{passive:true});
addEventListener('resize',ask);draw();
</script>
```
Measured: p 0, 0.5, 1, back to 0.5 and 0; 61 frames a second (headless).
Goes wrong: `overflow:hidden` on a parent breaks sticky; `wheel` handlers
take the scroll over (B26, C82). Reduced motion: see H8.
Case: anduril 19-24, rivian 17-22.
