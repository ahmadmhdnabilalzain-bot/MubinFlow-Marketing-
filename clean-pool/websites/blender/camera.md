# Blender: camera moves and loops on scroll

- One move, one direction, one idea: start a little high and turned, settle
  level and square. Ease both ends (`smoothstep`); no bounce.
- The page maps scroll 0..1 to the frame number (`build/scroll-scene.md`, H2),
  so
  time is the visitor's. 24 frames made a short move; 48 to 72 for a long
  one.
- EVERY frame must show the whole product and its name. Make a contact
  sheet and look: the first try here cut the base and half the name.
```sh
ffmpeg -i mv/f%04d.png -vf "select='not(mod(n\,3))',scale=240:-2,tile=8x1" \
  -frames:v 1 sheet.png
```
- Scrubbing was run in headless Chromium at 1440 and 390 wide, down and
  back up. Video: `motion/camera.md`, M12 (0, 0.47, 0.95 s, then 0 again).
  Frames on a canvas: the script below (frames 0, 12, 23, then 0 again;
  reduced motion held 23). 24 frames of 360 x 450 as WebP are 86 KB, the
  MP4 with a key each 6 frames 26 KB: take the video unless a browser of
  yours seeks badly.
```sh
for f in mv/f*.png; do ffmpeg -i $f -c:v libwebp -quality 82 ${f%png}webp
done
```
Inside H2's `.track` and `.stage`, a `<canvas width="360" height="450"
role="img" aria-label="...">`, styled `max-width:100%;max-height:100svh`:
```js
const track = document.querySelector('.track');
const cv = document.querySelector('canvas'), g = cv.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let asked = false;
const frames = Array.from({length: 24}, (_, i) => {
  const im = new Image();
  im.onload = ask;
  im.onerror = () => console.error('frame missing', im.src);
  im.src = `mv/f${String(i).padStart(4, '0')}.webp`;
  return im;
});
function draw() {
  asked = false;
  const r = track.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  const f = frames[still ? 23 : Math.round(p * 23)];
  if (f.naturalWidth) g.drawImage(f, 0, 0, cv.width, cv.height);
}
function ask() { if (!asked) { asked = true; requestAnimationFrame(draw); } }
addEventListener('scroll', ask, {passive: true});
addEventListener('resize', ask);
```
```sh
ffmpeg -framerate 24 -i mv/f%04d.png -c:v libx264 -preset slow -crf 23 \
  -g 1 -pix_fmt yuv420p -movflags +faststart move.mp4
```
- First frame as `poster`; under reduced motion show the last frame still.

## Loops

`loop` sways 14 degrees each way on a sine, frame N being frame 0 again, so
there is no jump. Render frames 0 to N-1 only. Play `muted loop
playsinline`. A full turn shows a plain back: only for a model whose back
is real.
