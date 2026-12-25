# Building: film in a page

First: the idea and the frame (`concept/idea.md`, `concept/frame.md`).
A tool page alone makes a template.

## H6. Film in a page
When: T6 said film. 1080p and 720p only, never 4K (B22).
1. Make two files: 1080p for wide screens, 720p for phones, H.264,
   `+faststart`. Cinematic film runs at 24; motion graphics 30 or more.
2. Loop without a jump: dissolve the last second into the first:
```
ffmpeg -i raw.mp4 -filter_complex "[0:v]split[a][b];\
[a]trim=1:7,setpts=PTS-STARTPTS,fps=30[body];\
[b]trim=0:1,setpts=PTS-STARTPTS,fps=30[head];\
[body][head]xfade=transition=fade:duration=1:offset=5[v]" \
-map "[v]" -c:v libx264 -pix_fmt yuv420p -crf 26 \
-movflags +faststart loop.mp4
```
   (7 s source; for n seconds use trim=1:n and offset=n-2.)
3. First picture: the loop's own first frame as `poster`.
4. Silent until pressed: `muted loop playsinline`, a button naming sound.
5. Set `src` by width in script; pause off screen; none when reduced
   motion is asked.
```html
<video muted loop playsinline preload="none" poster="poster.jpg"></video>
<button aria-pressed="false">Play sound</button>
<script>
const v=document.querySelector('video'),b=document.querySelector('button');
if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
  v.src=innerWidth<700?'loop-720.mp4':'loop-1080.mp4';
  new IntersectionObserver(([x])=>{if(!x.isIntersecting)return v.pause();
    v.play().catch(e=>console.warn('film did not start',e.name));
  }).observe(v);}
b.onclick=()=>{v.muted=!v.muted;b.setAttribute('aria-pressed',!v.muted);
  b.textContent=v.muted?'Play sound':'Sound off';};
</script>
```
Measured: muted and playing by itself, 1080 file at 1440 and 720 file at
390; one press turned sound on; no film source under reduced motion.
Goes wrong: words over a busy frame (C29); the phone crop loses the thing
(C98): make a phone cut. Length: a home loop of about 20 s with a cut
every 2-4 s is what lightship runs; take the nearest case.
Case: forge-automotive 1-3; lightship 2-3; siena-film for film controls.
