# Card page redesign (4ns, 4nk, 4nh): pictures for lead review

Run on 2026-12-17. Nothing here claims a result: the lead judges by eye.

## Pictures

- `side-by-side/blinq-en.png`, `blinq-ar.png` - ours beside a crop of the
  blinq.me product-page phone mockup.
- `side-by-side/hihello-en.png`, `hihello-ar.png` - the same, hihello.com.
- `side-by-side/popl-en.png`, `popl-ar.png` - the same, popl.co.
- `samples/three-samples-light.png`, `three-samples-dark.png` - three
  made-up clients of different sectors (contracting, clinic, cafe),
  English and Arabic.
- `shots/<client>-<lang>-<light|dark>[-share].png` - every page at 390 px;
  `-share` has the share sheet (the QR) open. `shots/*.html` are the pages.

The rivals' real card pages sit behind accounts, so the references are the
phone mockups on their public product pages (`rivals/`, captured with
`tools/capture.mjs --phone-only`). linktr.ee refused the capture
(robots.txt) and was left out. The sample photo is a drawn placeholder.

## What we looked at in the rivals (copied nothing)

Photo-led header with the name over a soft curve; one accent colour; the
QR is a secondary sheet, not the page; save and share pinned at the foot;
rounded detail cards with small icons.

## Live run

`live-run/run.txt`: `scripts/live-cards.ts` builds the whole kit for three
clients through `buildBusinessKit` (55 checks each, none failing) and files
the card pages. Planted faults and their failures: `planted/planted-faults.txt`.
No paid model call is made by this unit (cost: 0).

Regenerate: `pnpm --filter @payroll/marketing-business-kit exec tsx
scripts/shots.ts ../../lab/w-card-redesign/shots` then `python3 compose.py`.

## Round 2 (lead review of 2f40aad7)

- `side-by-side/nine-refs-1-of-2.png`, `nine-refs-2-of-2.png`: ours beside
  blinq, hihello, popl, brandmark, brandcrowd, skyne, marrow.red,
  aimstyle. Not seen: looka (walled) and vowels.ae (only a loader came,
  three tries). The w-visual-evidence branch was not on the remote, so
  its pictures were not used.
- `video/contracting-en.webm`, `cafe-ar.webm`: the entrance sequence,
  recorded with Playwright (capture.mjs takes a public URL, not a file).
- Imagery is NOT done: no job number or cap was given for image
  generation, so no portrait, cover or work picture was generated. The
  slots (`cover`, `work`, `photo` on the sheet) take them; today the
  samples show the mark-built cover, the monogram and brand tiles.
- Display type is the kit's faces drawn as outlines (Inter Bold, Noto
  Sans Arabic Bold: the only two faces the kit holds). Body text still
  names Inter in a system stack: embedding a font needs a subsetter
  that business-kit does not have.
- Planted faults: `planted/planted-faults-round2.txt`.

## Round 3: pictures and kit faces

- `images/*.jpg`: the 15 generated pictures (made-up people and places),
  resized copies in `packages/business-kit/tests/assets/`. Job record:
  `jobs/internal/INT-card-samples/usage.jsonl` (cap 100, runaway guard).
  Model gemini-nano-banana-3 through the metered gateway,
  a script since removed. One earlier call (cafe portrait) went to the
  `/interactions` route, which the gateway does not meter; it is not in
  usage.jsonl (about one picture, under USD 0.06).
- All card text is set in the kit's faces, embedded unmodified as data
  (Inter Bold; Noto Sans Arabic Bold plus Inter on Arabic pages). Pages
  are about 1.0 MB (English) and 1.4 MB (Arabic) with pictures. fontkit
  cannot subset to a usable web font (its subsets have no cmap), so the
  whole files are embedded; the kit holds bold faces only.
- Page html files are not kept here (1 MB each); `scripts/shots.ts` and
  `scripts/live-cards.ts` rebuild them.

## Rebuild every side-by-side (one command)

Rival pictures are not committed (LEDGER 4mg). From the repository root,
after `pnpm install --frozen-lockfile`:

    python3 lab/w-card-redesign/compose.py

It fetches any missing rival page with `tools/capture.mjs` (public URLs,
phone view) into `rivals/` (git-ignored) and writes the side-by-side
pictures. `side-by-side.sha256` lists the pictures as built on 2026-12-17
(sha256 and path); a rebuild differs where the rival pages have changed.
Our own pictures (`shots/`, `samples/three-samples-*.png`) are kept.

## Round 4

- Real made-up services and believable names in the samples (a test
  refuses placeholder copy and "Example" in a person's name).
- Regular, medium and bold: the page embeds the kit families' variable
  web faces (Inter latin 48 KB, Noto Sans Arabic arabic 166 KB woff2,
  from fontsource, OFL; vendored with their OFL texts and sources in
  `packages/brand-kit/fonts/web/`); body 400, name drawn in the bold kit
  face. Pages: 183 to 286 KB English, 408 to 509 KB Arabic with pictures.
- Two layouts, `layoutFor` picks one per client, `cardPage(..., layout)`
  forces one: cover-led, and portrait-led (large portrait under a brand
  band built from the mark, logo in the band). Both shown for all three
  samples (`shots/<client>-<cover|portrait>-<en|ar>-<light|dark>`).
- One contact list, every row a link; the icon row is gone.
- Arabic: the cut under the cover is mirrored.
- `side-by-side/full-<rival>-<cover|portrait>.png`: ours beside the
  rival's whole phone screenshot (half size, in columns). vowels.ae
  gives only a loader page, so it has no full sheet.
- Planted faults: `planted/planted-faults-round4.txt`.

## Round 5

- Brand band is one svg whose outline is the only clip: the device runs
  to the band's real edge. A Chromium test checks one clip, no nested
  box, the device crossing the old flat edge, in both directions.
- The device is built from the client's mark: half-drop repeat, one large
  mark bleeding off the inline-end edge, one ring and a small copy
  orbiting it. No rotation, no scatter.
- The cut is bigger and deliberate (step riser at least 18 px); the
  portrait's own cut is 84 px high.
- New 3:4, 2K, waist-up portraits of the same made-up people (reference
  picture given), served at 780 x 1040 (2x of 390), about 55 KB each,
  only on the portrait-led page (`photoLarge`).
- Hyphens: tabular figures are set on numbers only, not on running text.
- Planted faults: `planted/planted-faults-round5.txt`.

## Round 6

- Portrait frame: the sheet stores the face box with the large portrait
  (`photoFace`); the page frames the 1:1 picture on it (`framePosition`),
  eyes at a third of the picture, face below the band and in the top half
  of the visible picture (Chromium test, three kits).
- Large mark: whole, in the page's own primary (CSS variable, so light
  and dark agree), cropped only slightly off the inline-end edge; no
  slab. Band and cover are painted in the darker brand colour.
- Repeat at half strength, with a hole for the logo pill plus 18 px
  (hit-tested in Chromium at 390 and 340 px wide, both languages).
- Planted faults: `planted/planted-faults-round6.txt`.

## Round 7

- Portrait-led first screen: the portrait box is 10:7 (it was the image's
  own 3:4 because the height attribute beat the CSS ratio), the name is
  40 px and the tagline two lines at most, so name, role and the main
  action sit above the save bar at 390x844 and 360x740 (Chromium test,
  every portrait kit, en and ar, light and dark).
- Rectangle marks get one clean straight cut (no step); arc and angle
  stay. Own sample sheets moved to `samples/` (the 4mg test treats any
  picture under `side-by-side/` as a rival's); shots and sheets are JPEG,
  the 2x originals of the generated pictures are untracked (`images/`).
- Planted faults: `planted/planted-faults-round7.txt`.
