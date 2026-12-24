# A film that the scroll plays

Road: the browser. Export the film with every frame a key frame
(`ffmpeg -c:v libvpx-vp9 -g 1 -pix_fmt yuv420p`; our 2 s test clip was 0.9 MB,
so keep it short). The script loads the file whole: a host that ignores byte
ranges otherwise leaves the film stuck on its first frame. With reduced
motion nothing is fetched and the block stays empty: give the video a
`poster`. Sticky scenes, clip masks and page moves are in
`../build/scroll-scene.md`, `clip-mask.md` and `walk-in.md`.

```html scrub.html
<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;background:#e8e0d2}section{height:400vh}
video{position:sticky;top:0;width:100%;height:100vh;object-fit:cover}</style>
<section><video muted playsinline data-src="clip.webm"></video>
</section><script type="module" src="scrub.out.js"></script>
```

```js scrub.js
// scroll sets the film's time; every frame of the file is a key frame
const film = document.querySelector('video');
const track = film.closest('section');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let want = 0;
// loaded whole: seeking then needs no byte ranges from the host
fetch(film.dataset.src).then((res) => {
  if (!res.ok) throw new Error(`film ${res.status}`);
  return res.blob();
}).then((b) => { film.src = URL.createObjectURL(b); });
const read = () => {
  const { top, height } = track.getBoundingClientRect();
  want = Math.min(1, Math.max(0, -top / (height - innerHeight)));
};
addEventListener('scroll', read, { passive: true });
function tick() {
  const t = want * (film.duration || 0);
  if (!film.seeking && Math.abs(film.currentTime - t) > .02) {
    film.currentTime = t;
  }
    requestAnimationFrame(tick);
}
if (!still) { read(); tick(); }
```
