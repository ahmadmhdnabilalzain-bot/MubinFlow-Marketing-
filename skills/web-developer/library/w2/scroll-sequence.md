# Scroll-scrubbed image sequence on a canvas

Use when an object should turn, open or assemble as the visitor
scrolls and a video would stutter on seeking: a product spin, a dish
that unwraps, a car that opens its doors. Pairs with [video-led
pages](../../frameworks/video-led-pages.md), which sets the frame counts and
encodings,
and [scroll and frame budgets](../../frameworks/scroll-and-frame-budgets.md).

Decision rule: pick the sequence when the move is short (60 frames or
fewer) and the visitor controls the pace; pick scroll-scrubbed video
with a key frame every two frames for longer moves; pick a live 3D
scene only when the visitor must change something. The sequence is
the lightest of the three. [judgment]

Default: 24 to 60 frames, poster (last frame) first, gap-filling load
order, one draw per animation frame.

Verified: 2026-12-13. Built and run in Chromium 158 with Playwright;
24 synthetic frames of 160 by 90 pixels whose colour encodes the frame
number, so the drawn frame can be read back; no console error.

Map: the method, line 26; the run, line {{L:What the
run showed}}; the rules, line 92.

## The method

1. The last frame loads first and is drawn at once. It is the poster
   and the reduced-motion state.
2. The first frame loads next; then the rest in an order that fills
   gaps (every fourth frame, then the rest), so a fast scroll finds a
   nearby frame.
3. Each frame is decoded to an `ImageBitmap` so drawing is a copy, not
   a decode. [S658]
4. Scroll sets which frame is wanted; a single `requestAnimationFrame`
   draws the nearest loaded frame at or before it.
5. A sticky canvas inside a tall wrapper holds the scene; the wrapper's
   progress is the scroll position. No pin library.

```js
import { scroll } from 'motion';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

export async function mountSequence(canvas, wrap, urls) {
  const ctx = canvas.getContext('2d');
  const frames = new Array(urls.length);
  let want = 0;
  let queued = false;
  const draw = () => {
    queued = false;
    let i = want;
    while (i > 0 && !frames[i]) i--;
    if (frames[i]) ctx.drawImage(frames[i], 0, 0, canvas.width, canvas.height);
  };
  const load = async (i) => {
    const blob = await (await fetch(urls[i])).blob();
    frames[i] = await createImageBitmap(blob);
  };
  await load(urls.length - 1);
  want = urls.length - 1;
  draw();
  if (calm.matches) return frames;
  await load(0);
  const order = urls.map((_, i) => i).sort((a, b) => (a % 4) - (b % 4));
  for (const i of order) if (!frames[i]) await load(i);
  scroll((p) => {
    want = Math.round(p * (urls.length - 1));
    if (!queued) {
      queued = true;
      requestAnimationFrame(draw);
    }
  }, { target: wrap, offset: ['start start', 'end end'] });
  return frames;
}
```

Markup: a wrapper `div` (400 vh), a sticky child at `top: 0` and
`height: 100vh`, and the `canvas` at the frames' pixel size with CSS
width and height of 100%. Text for the section stays in the HTML.

## What the run showed

- Measured: with motion allowed, all 24 frames loaded in 72 ms from a local
  server, and four wheel steps of 540 px (a quarter of the travel each)
  drew frames 6, 12, 17 and 23: `round(progress * 23)`. The frame rate
  stayed at 60 with no error.
- With reduce, only the last frame loaded (1 of 24) and it stayed on
  the canvas whatever the scroll: the bytes of 23 frames were not
  fetched.

## Rules

- Frame size and count: 60 frames or fewer, each AVIF or WebP at the
  canvas size times device pixel ratio capped at 2; the whole set under
  1.5 MB. [judgment]
- Load order matters more than speed: poster first, then gap-filling.
  Never block the first paint on the sequence.
- Draw on `requestAnimationFrame`, once per frame, from the scroll
  callback's state; never draw inside the scroll event.
- Memory: 60 frames of 1280 by 720 are about 220 MB as bitmaps. Cap the
  canvas size on phones, or draw from a smaller set. [judgment]
- Arabic: the sequence is image-only, so text and direction belong to
  the HTML around it; the scroll direction does not change.
- Depart when the object must be rotated by the visitor's hand: a real
  3D scene.
- Trap: scrubbing a video's `currentTime` with the wrong key-frame
  spacing: seeking stalls. That is why this method exists.
- Trap: a sequence with no poster state under reduced motion. The
  last frame must tell the whole story alone.

## Choosing

- **Image sequence on canvas**: a short move of 60 frames or fewer
  that the visitor paces (a product spin, a dish unwrapping).
  Frame-exact on every phone and no model needed.
- **Scrubbed video**: a long film; heavier to seek smoothly.
- **Live 3D**: the visitor rotates the object by hand.
- **Poster plus looped video**: a tight image budget on phones; the
  fallback rung for the other three.
- Decide by who controls the move and the phone image budget.
  [judgment]

## Fits and does not fit

Fits: A short move of 60 frames or fewer that the visitor paces: a product
  spin, a dish unwrapping.
Does not fit: A move the visitor must rotate by hand (live 3D); a long film
  (scrubbed video); a page with a tight image budget on phones.
Fallback when it does not fit: a poster plus a looped video. Name why this
  choice fits the
brief and why the near alternatives do not; no technique here is a
default (LEDGER 4gx).
