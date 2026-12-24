# Websites: how to build (pictures, 3D, film, page code, phone, Arabic)

For whoever builds. Direction: `how-to-think.md`. No is in `blacklist.md`
and `cheap-look.md`. Our tools only: plain HTML, CSS, JavaScript and
three 0.187.0 for 3D. No GSAP, Remotion, Lenis, OGL, no other 3D library,
no smooth-scroll library. The code below ran in a browser at 1440 x 900
and 390 x 844; the box in it stands for the client's own picture. Recipes are
H1-H14; a bare B or C number is the blacklist's or the cheap list's.

## Base for every page
```css
:root{--ink:#1c1a17;--paper:#f4f1ea;--accent:#9a3b12; /* brand's */
  --h:clamp(2.5rem,8vw,7.5rem);--sub:clamp(1.5rem,3vw,2.5rem);
  --body:clamp(1rem,.95rem + .25vw,1.125rem)}
body{margin:0;background:var(--paper);color:var(--ink);
  font:400 var(--body)/1.5 Inter,sans-serif}
h1{font-size:var(--h);line-height:1;letter-spacing:-.02em;
  text-wrap:balance}
h2{font-size:var(--sub);line-height:1.15}
p{max-width:66ch}
a{color:var(--accent)} /* else the browser's blue shows */
```
Add `<meta name="viewport" content="width=device-width">`, self-host the
brand's fonts (else Inter and IBM Plex Sans Arabic, `font-display:swap`).

## H1. Large type and one accent
When: every page.
1. Measured from the base: headline 115 px at 1440, 40 px at 390; second
   level 40 and 24 px; body 18 and 16.2 px.
2. Headline of 2-4 words; rewrite if one word sits alone (C28).
3. Sample the accent from the logo or the client's own picture. Use it for
   the action, focus and one emphasis; nothing else. One hue (C31).
4. Check text contrast 4.5:1 on its real ground; off-white not #FFF (B8).
Goes wrong: seven and more sizes (C20); tracked lowercase (C25). Case: zentry 1, bennos-light 13-18; colour held then released,
chartogne-taillet 19-24.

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
  const p=Math.min(1,Math.max(0,-r.top/(r.height-track.firstElementChild.offsetHeight)));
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

## H3. A clip mask that grows
When: one world opens into the next.
1. H2's markup and script with `.track{height:250vh}`; `overflow:hidden`
   on the stage; two full layers inside it, the second on top.
2. `clip-path:circle(calc(6% + var(--p,0)*79%) at 50% 60%)` on the top
   layer. Put the centre on the thing that "opens" (a door, a lens).
3. Rectangle instead: `inset(calc(40%*(1 - var(--p,0))) round 4px)`.
4. The end radius must reach the far corner on the tallest screen: at
   this centre a phone needs 83%, so the recipe ends at 85%. Re-check
   every width if the centre moves (71% left a phone's corners bare).
5. Words: one short line per layer, placed so the two never collide (one
   high, one low). No link or button inside either layer; the action sits
   outside the track, so nothing hidden takes a tap or the Tab key.
6. On a dark layer set words, links and focus ring to `currentColor`.
```css
.stage{position:sticky;top:0;height:100svh}
.under,.over{position:absolute;inset:0;display:flex;
  flex-direction:column;align-items:center;padding:12svh 5vw}
.over{justify-content:flex-end}
.over{clip-path:circle(calc(6% + var(--p,0)*79%) at 50% 60%)}
@media (prefers-reduced-motion:reduce){.track{height:auto}
  .stage{position:static;height:auto}
  .under,.over{position:static;min-height:80svh;clip-path:none}}
```
Keep the reduced-motion block last.
Measured: 6%, 45.5%, 85% at start, middle, end; all four corners covered
from 320 to 1920 px and sideways; `none` under reduced motion.
Goes wrong: half-cut words mid-way (keep them clear of the edge's path).
Case: rivian 17-22; oryzo 25-30.

## H4. Walking into a panel, landing on its own page
When: a press on a product, room or service (R18).
1. Both pages link this CSS; give the pressed panel and the next page's
   header the same `view-transition-name`.
```css
@view-transition{navigation:auto}
::view-transition-group(panel){animation-duration:.8s;
  animation-timing-function:cubic-bezier(.7,0,.2,1)}
.plate{view-transition-name:panel}
@media (prefers-reduced-motion:reduce){@view-transition{navigation:none}}
```
2. The panel is a real link to a real address: `<a class="plate"
   href="riding-lesson.html">`. Back works by itself.
3. The landing page shows what it is, who it is for, what it does, what to
   do next; never a bare screen.
4. For several panels set the name on the pressed one only, in a click
   handler; two live elements with one name cancel the transition.
Measured: the transition ran at both widths, the address changed and Back
returned. A browser without it just loads the next page: acceptable.
Goes wrong: faking it in one page with no address; a transition name on
every card.
Case: oryzo 25-30; casa-momo 29-36; cartier-watches-and-wonders 19-24.

## H5. A real 3D model: light, material, shadow, load
When: T6 said live 3D. The model is the client's thing (B16, C63).
1. Order of loading: the page's words and a poster picture first; then
   three and the model; hide the poster after the first real frame.
2. Light: a room environment for reflections (no file to download), one
   warm key from one side and above (C44), ACES tone mapping.
3. Contact shadow: a floor plane with `ShadowMaterial`, a key light that
   casts, `PCFShadowMap`, radius 6. Feet on y=0 or it floats (C45).
4. Glass or liquid needs an opaque `scene.background`: on a clear canvas
   our bottle's glass rendered flat white.
5. Our GLB files are meshopt-compressed: pass `MeshoptDecoder`.
6. Cap pixel ratio at 2 (desktop) and 1.5 (phone). Draw only when
   something moves. Phone: move the camera back and recompose.
```js
const r=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
r.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.5:2));
r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=.8;
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
scene.background=new THREE.Color(0x6b6258);
scene.environment=new THREE.PMREMGenerator(r)
  .fromScene(new RoomEnvironment(),.04).texture;
scene.environmentIntensity=.35;
const key=new THREE.DirectionalLight(0xfff1e0,1.1);
key.position.set(-.6,3,.8);key.castShadow=true;
key.shadow.mapSize.set(1024,1024);key.shadow.radius=6;
const gltf=await new GLTFLoader()
  .setMeshoptDecoder(MeshoptDecoder).loadAsync('model.glb');
gltf.scene.traverse(o=>{if(o.isMesh)o.castShadow=true;});
const floor=new THREE.Mesh(new THREE.PlaneGeometry(6,6),
  new THREE.ShadowMaterial({opacity:.3}));
floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
await r.compileAsync(scene,camera); // no stall on the first frame
```
Imports: `three`, then from `three/addons/`: `loaders/GLTFLoader.js`,
`environments/RoomEnvironment.js`, `libs/meshopt_decoder.module.js`, by an
import map. Start these exposure figures, then judge the material by eye:
satin, rough and metal differ (C59). Scale the model to height 1 and set
its base on the floor from a `Box3`.
Detail later: show a light model (or the poster), fetch the full one with
`requestIdleCallback` (or a timer), swap when ready, dispose the old.
Target: 30 new frames a second or more on an ordinary laptop and phone
(B28). Measured here: 13 draw calls, 63,428 triangles; frame rate on a
real graphics chip was not measured (software rendering only), so measure
it on the device before saying done. If under 30: lower pixel ratio, drop
shadow map to 512, simplify the model; else use a prepared film.
Case: m2-clinic 11-16 (cut by light: two models, a moving clip plane).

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

## H7. Speed: first content within 2.5 s
1. Words and poster need no script to appear. Scripts at the end or
   `type="module"`; three only on the screen that uses it.
2. Reserve space for every picture (width and height) so nothing jumps.
3. No loader holding the headline or action (B27).
4. Test on a slow line: 1.6 Mbit/s down, 150 ms delay.
Measured on that line: first content 0.36 s (form page) and 0.34 s (film
page) on these tiny pages; a real page must be measured again.

## H8. Reduced motion
Under `prefers-reduced-motion:reduce`: tall scroll tracks become plain
   stacked parts, no masks, no view transition, no film autoplay, no
   pointer turning. Every word and action stays.
Keep fades of 0.2 s or less. Goes wrong: the second state exists only in the animation.

## H9. States: hover, press, focus, loading, empty, error
```css
button,input{font:inherit;min-height:48px;padding:0 1.25rem}
button{background:var(--accent);color:var(--paper);border:0;
  transition:transform .18s,filter .18s}
@media (hover:hover){button:hover{filter:brightness(1.15);
  transform:translateY(-2px)}}
button:active{transform:translateY(1px);filter:brightness(.9)}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
button[aria-busy=true]{filter:saturate(.4);cursor:progress}
.error{color:#8c1d18}
@media (prefers-reduced-motion:reduce){button{transition:none}
  button:hover{transform:none}}
```
- Hover only on devices that hover; a phone learns it by press or sees it.
- Focus visible on keyboard, never removed.
- Loading: the button says "Sending" and keeps its size; block a second
  send; a spinner only after 1 s.
- Empty: say why and what to do ("No times are free today. Ring us").
- Error: beside the field, what to type, field `aria-invalid`, focus it,
  `role="alert"`; keep what was typed.
- Sent: say what happens next and when. Failed: say so and give the phone.
  Never pretend (B32).
Measured: focus ring 3 px, buttons 48 px, no sideways scroll. Look only:
wire it (H10) and show the sent and failed states.

## H10. Ask and enquire: call, WhatsApp, form
1. Call: `<a href="tel:+971...">`. WhatsApp:
   `<a href="https://wa.me/971...?text=...">` with a first line written
   for them. Use only the client's own numbers.
2. A form posts to an endpoint on the client's own account (their host or
   form service, named in the set-up guide); never our server (B54). Send
   one real test and see it arrive before saying done (R27).
3. Phone: a thin bottom bar with Call and WhatsApp is allowed when it
   covers nothing (pad the page by its height; C88). No floating bubble
   (C89).

## H11. A phone page of its own
1. Recompose, do not shrink: upright crop, its own picture if the thing is
   cut off (C98), words below busy pictures (C97).
2. Keep the story and the rich moment in a phone form (C100).
3. Targets 44 x 44 px or more, 8 px apart (R23); one or two buttons in
   view, the rest in a designed menu sheet (C96, C99).
4. `100svh` for full screens; phone number as `tel:`; `inputmode` on
   fields.
5. Check 320 to 1920 px and the phone held sideways (R23).
Case: casa-momo 37-42; forge-automotive 31-36; lightship 29-34.

## H12. Arabic, mirrored
None of the 54 cases is in Arabic: this comes from our own measured page.
1. `<html lang="ar" dir="rtl">`, formal Modern Standard Arabic, checked by
   a reader of Arabic; typeset by code (B23, B41).
2. Logical properties only: `margin-inline-start`, `padding-inline`,
   `inset-inline-end`, `text-align:start`. Grid and flex mirror themselves.
3. Font: the brand's Arabic face, else IBM Plex Sans Arabic, loaded.
4. Line height: body 1.8, headlines 1.6; never track (C102, C103).
5. Flip arrows and progress (`[dir=rtl] .arrow{transform:scaleX(-1)}`);
   never flip photos, logos, clocks or numbers.
6. Phone numbers and Latin names inside `<bdi dir="ltr">`. Do not put
   `dir="ltr"` on the flex item itself: its `margin-inline-start` then
   means left and it lands on the wrong side (we measured this).
7. One digit kind on the page (C106). Mirror scroll movement sideways:
   what enters from the right in English enters from the left.
Measured: headline 115 on 184 px (1440), 40 on 64 (390); body 18 on 32.4
and 16.2 on 29.1; link right, number left; no sideways scroll.

## H13. Text and part entrances, and the script failing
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
Words arrive whole, under 1 s, not the same rise everywhere (C72, C74).
Hidden only under `.js`, so without script all text shows (measured). A
model that fails to load leaves the poster and reports the error.

## H14. Film scrubbed by the scroll
Encode with a key frame every 6 frames (`-g 6 -an`); H2's wrapper, a
`muted playsinline` video pinned, then per frame:
`if(v.duration&&!v.seeking)v.currentTime=p*(v.duration-.05)`, asked again
on `seeked`. Phone: a 720p or lighter cut; reduced motion: the still.
Measured: 0 s, about 2.9 of 6 s at half, 0 again. Case: anduril 19-24.
