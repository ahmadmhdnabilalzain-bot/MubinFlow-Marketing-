# Weight ledger: read a page's bytes, then set ours

Use when a rich page needs a budget, when a reference site is judged, before a
scene is promised to a client, and when a finished build's network is reviewed.
It extends [performance budget](../../frameworks/performance-budget.md) (the
flat page) and [3D asset rules](../../frameworks/3d-asset-rules.md) (the asset
limits) to staged, scene-heavy pages.

Verified: 2026-12-13. Evidence: the 41-site teardown [S724], findings 2
to 5 and 12; loader documentation [S721][S722].

## 1. Read the bytes by kind before arguing

Build a ledger for any page, ours or a reference: bytes on the wire per
resource type, on the desktop and the phone profile, after load plus a
full scroll. Built and run on a local page (Playwright 1.63, Chromium):
it printed `{"Document":1256,"Image":360,"Script":1319625}` with an
LCP of 24 ms. A DevTools session gives the bytes [S719]; an init script
gives the paint marks before any page code runs [S718].

```js
const cdp = await ctx.newCDPSession(page);
await cdp.send('Network.enable');
const seen = new Map(); const bytes = {};
cdp.on('Network.responseReceived', (e) => seen.set(e.requestId, e.type));
cdp.on('Network.loadingFinished', (e) => {
  const t = seen.get(e.requestId) || 'Other';
  bytes[t] = (bytes[t] || 0) + e.encodedDataLength;
});
await page.goto(url, { waitUntil: 'load' });
```

Add the init script from [probe a site](probe-a-site.md) for LCP and
layout shift. Done when the ledger has one row per type (script, image,
media, font, fetch for models) and a phone column.

## 2. Three stages, not one number

- **Stage 0, first paint**: HTML, CSS, script for the shell, fonts and
  the poster. Default: inside the flat-page budget of 500 KB total
  transfer in [performance budget](../../frameworks/performance-budget.md).
- **Stage 1, the scene**: loaded after idle, before the first
  interaction. Default: 5 MB or less on desktop and 3 MB or less on a
  phone; the asset rules start from a 1.5 MB model and 4 MB of textures,
  so textures are shared or trimmed to fit. These are starting budgets,
  not a whole-page ceiling. [judgment]
- **Stage 2, later scenes**: each loads when the visitor is one screen
  away, and each fits the stage-1 limit. Done when no scene is fetched
  before it can be seen.
- **Depart when**: the idea is the entrance and the client signs a
  written cost line (weight, what waits, what the visitor sees while it
  loads). **Trap**: counting stage 0 only; one story site's loader screen sat
  on a 67 MB total on the phone profile.

## 3. What the best sites actually weighed

Of 41 sites, 6 weighed under 5 MB in total, 17 from 5 to 15, 12 from 15
to 30 and 6 over 30; the award-style 3D showcases had a median of 22.8
MB. [S724] Do not copy that: the budget above stands for client sites.
The lesson is where the megabytes sat, and each has a rule.

- **PNG textures**: one game site sent 17 MB as two PNGs (10.0 and 7.3
  MB). Rule: no PNG for roughness, ground or any texture the GPU
  uses; author in KTX2 (ETC1S for colour, UASTC for data maps) per
  rule 4 of the [asset rules](../../frameworks/3d-asset-rules.md).
- **Big KTX2**: a resort site sent two seasonal maps of about 10 MB each.
  Rule: KTX2 at 4096 on a side is still large; 2048 at most, and one
  season loads, the second only on choice.
- **One big glb**: a developer's map was 8.1 MB; one story site pulled
  five scenes of 3.9 to 14.4 MB (41 MB) onto a phone. Rule: split by
  scene, simplify and compress in the build with glTF Transform [S715],
  and keep the stage limits above.
- **Photographs**: a restaurant site sent three JPEGs of 7.5, 6.1 and
  3.0 MB; a video-AI site one 11.7 MB WebP. Rule: a hero photo is 150 KB
  or less at the size shown (flat-page budget); art-direct per width.
- **Video**: hero films of 6.8 to 11 MB were common on car and hotel pages.
  Rule: hero loop 1.5 MB or less as in
  [video-led pages](../../frameworks/video-led-pages.md); long films play on a
  tap, in segments.

## 4. The phone is its own budget

Median phone bytes were 0.97 of desktop: 19 of 41 sites sent the phone
at least 10 per cent less, 12 the same, 10 more (one went from 5.9 to
67.0 MB). [S724] Rule: write a phone column in the ledger and a smaller
asset set chosen by `matchMedia` and device tier; test on the
emulated phone profile and say it is emulated.
**Trap**: assuming responsive CSS lightens
assets; it does not.

## 5. Decoders and runtimes are ours to host

Three.js decoders do not come from a CDN by default: the Draco decoder
path and the KTX2 transcoder path are set by the page [S722][S721]; one
loader instance is reused and glTF loading uses it internally. [S720] The
teardown found a Rive runtime wasm fetched from a public CDN at a pinned
version, and a scene exported for one graphics backend only. [S724]
Rules:

- Self-host decoders, transcoders and wasm from the site's own origin,
  with the versions pinned in the lockfile, and cache them for a year.
- Export or build a path for both WebGPU and WebGL, or ship the poster.
- **Trap**: a CDN outage or a version bump turns the scene into a blank
  box on launch day. Done when the network tab shows no third-party
  host for any runtime file.

## 6. Pair the numbers

Report LCP with the scene's first-frame mark
([first frame and gates](first-frame-and-gates.md)): LCP cannot see a canvas
[S717]. Report layout shift next to it; six teardown sites shifted over 0.1.
Report script weight separately; the median was 1.5 MB and the heaviest 6.3 MB.
[S724]

## 7. Failure modes

- A ledger from one run quoted to the digit. LCP moved by seconds
  between two runs of one site; quote bands.
- A hidden download behind a counter. Weight is weight.
- Tools in the bundle taken as proof of a light page: Draco, KTX2 and
  Meshopt appear on sites with 17 MB of PNG.

## Code that was run

The ledger snippet and the staged limits were exercised on a local
three.js page and on the 41 sites (software graphics, one run per
mode). [S724]

## Fits and does not fit

Stages fit scene-heavy pages; a flat landing page uses the flat budget alone. A
phone column fits every build; it does not stand for a real handset,
which we cannot test.
Self-hosting fits any build with decoders or wasm; it does not fit a client page
already on a managed host that forbids it, which is escalated instead.
