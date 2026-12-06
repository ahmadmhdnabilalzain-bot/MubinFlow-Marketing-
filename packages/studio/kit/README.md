# Scene kit

For an agent that writes a scene: a folder with `index.html` and its
local files. The render service draws any moment of it and films it.
Contract and limits: `docs/research/s3-scene-route.md`.

## The page contract

```html
<script src="__kit/studio-kit.js"></script>
<script>
  window.VIDEO = { w: 1920, h: 1080, duration: 6, fps: 30 };
  window.seek = (t, meta) => { /* show exactly moment t, seconds */ };
</script>
```

- `seek(t)` is a pure function of `t`. No timer, no clock, no CSS
  transition or animation, no `Math.random` (use `StudioKit.rng`), no
  network. Anything that needs history is baked once at load.
- Mark text you care about with `data-ink`: it is refused if an edge
  of the canvas cuts it while it is at rest.
- `meta = { frame, frameTime, sub, subs, fps }`: read a counter's
  number at `meta.frameTime`, so blur never cross-fades digits.
- Optional `window.buildAudio(ctx)` schedules the soundtrack on the
  `OfflineAudioContext` it is given. Or bring `audio.wav`, and
  `cues.json`: `{ "cues": [{ "file": "tick.wav", "at": 1.2,
  "gainDb": -6 }] }` (seconds). A cue with `event` and no `file` is
  made by the studio's own kit: `whoosh`, `tick`, `rise`, `hit`,
  `bed` (also `pop`, `sub`, `click`), e.g. `{ "event": "hit",
  "at": 2.5 }`. The sound is mixed into the film at the platform's
  loudness. Sounds that peak at their start (tick, hit, click, pop)
  land on `at`; a whoosh or rise built up to a peak is placed by the
  scene route at `at` as well, so give it an earlier `at`.
  Nobody has listened to the kit yet: it is measured, not heard.

## Files a page may load

Its own folder, `__kit/studio-kit.js`, `__kit/three.js` (global
`THREE`, no CDN) and `__kit/fonts/<file>` (IBM Plex Sans and Plex Sans
Arabic). Anything else is refused and listed.

## StudioKit

- `spring(t, w = 14, z = 0.82)`, `track(v0, keys)`, `kf(keys)`,
  `ease`, `lerp`, `clamp`, `seg`, `rng(seed)`: the helpers the public
  skills teach, on the studio's exact springs.
- `camera(start, moves)`: `{ x, y, zoom }` each on a spring, zoom in
  its logarithm. `cam.apply(el, t, { w, h })`.
- `wrapWords(el)`, `splitText(text, 'word' | 'char')`,
  `wordStarts(n, { each, from })`, `hasArabic(text)`: words for
  Arabic, letters only for Latin.
- `core`: the motion core (curves, `springValue`, `stagger`, settle,
  timeline, seeded random).

## Check it

```
pnpm --filter @payroll/marketing-studio scene <folder> \
  --mode stills --out <out>        # look at the sheet first
  --mode draft  --out <out>        # half size, 30 a second
  --mode final  --out <out> --fps 60 --samples auto
```
