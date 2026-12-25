# Pictures: a picture in layers

Untried: no paid call has made layers for us. The maker's field names are
from our copy of its schema; the rest is the plan to prove. [J]

## When

- Parts move apart: depth on pointer tilt or scroll.
- One part the client may change: a season's product, a sign, a price board.
- A part is lit, hidden or animated by itself.

A flat picture is better when nothing moves, when parts touch in a way
that must stay true (hair in wind, smoke, water on skin, reflections), or
when a slow push on one still says the same.

## Plan the scene before the prompt

1. Name 3 to 6 planes, back to front: `background`, `middle`, `subject`,
   `front`. Fewer planes, cleaner edges.
2. Leave air between planes; no hand, leg or leaf crossing two of them.
3. Say what stands behind each part, so it can be rebuilt: "the wall and
   table continue behind the jar".
4. Light every plane from one source; decide which layer owns each shadow.
5. No text, logo or screen in the picture: code sets them.
6. Leave a margin round parts that will move, or their edge shows.

## Make

First make and approve the flat picture, then split it. The maker's tool
(`google/nano-banana-3/layer-decomposition`) takes `image_url`, then
`layers` (3 to 6 names) or `num_layers`, a `prompt`, `resolution`,
`aspect_ratio` (`auto` keeps the source) and `thinking_level` (its default
is `high`). [M] `media_make` does not send it. [C]

In the prompt: name each layer background first, say the hidden parts to
rebuild, "keep exact position and size", group small props together. [M]
Names are plain and unique: `wall`, `table`, `jar`, `front-leaves`.

## Check that they stack back

All layers one size, 8-bit RGBA PNG, listed back to front. Run from the
repository root: `node stack.mjs flat.png wall.png table.png jar.png`.

```js
import fs from 'node:fs';
import { decodePng } from './tools/lib/texture/png.mjs';
const [flat, ...layers] = process.argv.slice(2)
  .map((f) => decodePng(fs.readFileSync(f)));
let off = 0;
for (let i = 0; i < flat.data.length; i += flat.channels) {
  const px = [0, 0, 0];
  for (const l of layers) {
    const at = i / flat.channels * 4, a = l.data[at + 3] / 255;
    for (let c = 0; c < 3; c++) px[c] = l.data[at + c] * a + px[c] * (1 - a);
  }
  if (px.some((v, c) => Math.abs(v - flat.data[i + c]) > 16)) off++;
}
console.log((100 * off * flat.channels / flat.data.length).toFixed(2),
  '% of pixels differ');
```

The script has run on made-up layers only; the pass mark is not set. Then
look: each layer alone on magenta (halos, holes, ghost of another part),
and the stack beside the flat at full size. Move each layer by its largest
travel and look for gaps behind it. A bad layer: split again, or go flat.
