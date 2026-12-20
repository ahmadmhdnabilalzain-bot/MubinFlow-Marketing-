# logo-library

75 placeholder logos drawn in code, and a builder of brand packs. Each
logo is a mark and a placeholder name set together, with the controls and
the files a page needs to offer it. Licence: CC0 (see `LICENCE.md`); the
faces are SIL Open Font Licence 1.1, each with its licence in `fonts/`
(Inter's is in the brand-kit).

## Use

```ts
import { marketingLogoSvg, marketingLogoPng }
  from "@payroll/marketing-logo-library";

marketingLogoSvg("finch", { name: "Acme", colours: ["#112233"],
  layout: "stack", font: "poppins" });          // moving svg
marketingLogoSvg("finch", { animate: false, part: "mark" }); // still mark
await marketingLogoPng("finch", { width: 1200 });            // png buffer
```

- `MARKETING_LOGOS`: the list (`id`, `name`, `family`, `category`, `tags`,
  `about`, `rows`, `motion`, `roles`, `colours`, `type`).
- `marketingLogoSvg(id, options)`: `colours` (one `#rrggbb` per role, the
  name's ink last), `name` (1 to 40 characters), `layout` (`side`,
  `split`, `stack`, `after`, `under`), `font` (eight open faces), `part`
  (`lockup`, `mark`, `name`), `finish` (`soft` or `flat`), `animate`,
  `ground`, `width`. A bad value throws.
- `marketingLogoSchema(id)` and `marketingLogoNormalise(id, raw)`: the
  controls (a colour for each role, name, layout, face, motion) and
  settings read back from a page; an unknown key throws.
- `marketingLogoExport(id, kind)`: `svg`, `svg-still`, `mark-svg`, `png`,
  `mark-png`. `marketingLogoCover(id)`: the logo on a soft grey panel.

## What each logo does

- Every word is outlined, so a copied svg looks the same everywhere.
- It moves when it loads (pop, turn, draw, rise or slide) and on hover;
  the css is inside the svg and stops for reduced motion.
- The soft finish shades each colour gently, light from the top left; the
  colour given is the middle stop.
- The name's ink is, by default, a deep shade of the mark's first colour.

## Brand packs

`marketingBrandPack(spec)` (`src/pack.ts`) returns the files of a pack in
memory; `marketingPackZip` zips it with a manifest of hashes. Three kinds:
a suite (6 logos, 5 slides, pdf, pptx, board, guide, notes), a series
(30, 32, 36 or 7 logos as svg and png, 4 slides, overview board) and a
deck (6 slides as png and webp, pdf, pptx, overviews in 4:3 and 16:9, an
overview sheet, usage guide). Applications (card, bag, carton, jar,
bottle, phone, cup, shopfront, payment card, book, tag) are vector scenes
drawn in code. `PACK_BRANDS` holds ten made-up brands, one for each pack
row of the catalogue. No photograph and no generated picture is used.

## Checks

- `pnpm --filter @payroll/marketing-logo-library test`: every logo draws,
  uses every colour role, recolours, moves and stops; the controls; the
  faces and their licences; the judge with the real floor comparison; the
  packs (counts, sizes, pdf, pptx, zip round trip, hashes, same bytes).
- `node --import tsx tools/logo-beat.mjs`: each logo beside its HorizonX
  page, judged blind (the floor's scale and margin). `tools/pack-beat.mjs`
  does the same for the packs. `node tools/logo-rows.mjs` moves the
  catalogue rows by the verdict files.
- `pnpm --filter @payroll/marketing-logo-library sheet <out.png> [ids]`
  draws a contact sheet; `live/packs.ts` builds the ten packs.

## Starting geometry only (LEDGER 4ta, ruling 4)

A library mark is never delivered as it stands. It may be a starting
geometry; every delivered mark gets at least one bespoke optical cut or
proportion for its client, and no mark, nor a near copy by shape, is
delivered to two clients (`tools/lib/logo-ban-reuse.mjs`). Each mark
carries the cliché tags of `src/ban-tags.ts` (vocabulary in
`org/logo-bans.json`); the gate refuses a banned tag unless the route's
sector is the named exception. No picture model draws a logo, letters or
Arabic (LEDGER 4mn): logos are vector work.
