# Block library: what we have, what others offer

Status of every block below: **not yet judged**. Tests and gates show a
block works; nothing here says it is good enough to sell.

## Stock-take (before this work)

- Element library (`node tools/element-library.mjs status`): 371
  interface elements ready, 251 shaders, 84 image looks, 41 cursors and
  75 logo marks filed, none passed by a judge.
- Web blocks (`org/web-blocks.json`): 92 (68 mounted, 15 markup, 9
  baked). The single-page maker can place these.
- Whole-site build (a website order with several pages): the design
  seat could choose seven section layouts only (prose, statement,
  showcase, rows, steps, faq, band), with hero types and scenes. The
  rest of the library could not be reached by such an order.

## What others offer

Public pages only, no sign-in, no form sent. Sources: our filed study
in `org/horizonx-catalogue/` (7,460 addresses on their sitemap),
captures of HorizonX's bento and footer collections, an Apple product
page and an NVIDIA data-centre page. Tesla answered 403 and was not
seen. Nothing was copied.

Short names: HX = HorizonX (number = designs in their collection).

| Kind | Others | Ours | Gap | Our difference |
| --- | --- | --- | --- | --- |
| Hero | HX 33 | 3 types, scenes | fewer | the order's words |
| Bento | HX 17 | `bento` | 1 design | any count of parts |
| Scroll story | Apple | `story` | no video | no script |
| 3D object | HX, Apple | `object` | no model | nothing to load |
| Data story | Apple | `figures` | no charts | signed numbers only |
| Comparison | Apple | `compare` | 1 design | never names a rival |
| Before, after | HX | `switch` | lists only | keyboard, no script |
| Process | NVIDIA, HX | `timeline` | 1 design | real order only |
| Proof | HX | `proof` | no logo wall | filed consent only |
| Pricing | HX | `pricing` | no toggle | filed AED list only |
| Footer | HX 4, NVIDIA | plain, `index` | fewer | name set large |
| Card rows, news | NVIDIA | none | open | |
| Forms, sign-in | HX | contact page | open | |
| Gallery, team | HX, NVIDIA | none | open | |
| Templates by trade | HX 62 | page plans | open | |
| Dashboards | HX 68 | app platforms | not a block | |

All of ours: English and Arabic mirrored from one layout, the client's
own colours, and CSS only for the blocks a page places. We do **not**
beat them on number of designs.

## Design directions

The design seat names one (`"direction"`), else it is read from the
picked concept (`blocks/direction.mjs`), never at random. It picks each
block's composition and the heading faces.

| Direction | Headings, Latin / Arabic | Composition |
| --- | --- | --- |
| precision | Inter / IBM Plex Sans Arabic | product grid, boards |
| editorial | Fraunces / Amiri | spreads, rules, large pictures |
| cinematic | Bricolage / Noto Kufi Arabic | dark stage, full bleed |

A page declares at most that one heading pair beside the text pair: one
filed subset each, checked byte for byte (`site-fonts.mjs`,
`displayFaults`).

## Tile pictures

Every thing in a picture has a plain reason to be there, so nothing is
drawn to fill a place. A tile's picture is, in this order:

1. the client's own filed picture, named as the tile (`price-list.png`);
2. one the paid picture step (`website-visuals`) made for the tile's
   English words, filed as `tile-<hash>.png`;
3. none: the tile is set in type (`blocks/type.css`).

The build writes what is still wanted to `shot-list.json`
(`blocks/shots.mjs`). Before a first build the step reads the filed
copy's list sections instead. It makes at most six a run, each a paid
call with its own review under the order's spend rule; the writer must
name who, the moment, the thing and why, from the tile's words.

`object` turns the order's `productModel.file` (.glb) with the existing
`ar-viewer`, else shows the tilted screen. Product pages composed in code
set a list section in its block.

## The blocks and how an order reaches them

The seat sees the fitting ones for each section in its task, and picks
`layout` in the page plan. A block a section cannot fill is refused.
Rules, copy shape and schema are in each module under
`tools/lib/site-build/blocks/`. There are no length ceilings.

| Block | Section content it reads |
| --- | --- |
| `bento` | four or more "### " parts or "- Name: what" items |
| `compare` | "- Question \| Other way \| Ours" items |
| `figures` | two or more "- 40% of …" items |
| `object` | words, plus a supplied screen |
| `story` | three or more "### " chapters |
| `switch` | two "### " sides, each with "- " items |
| `timeline` | three or more "- Name: what happens" items |
| `proof` | heading and words; quotes from the order |
| `pricing` | heading and words; plans from the order |
| footer `index` | `"footer": "index"` in the design answer |

Filed records named by the order:

- `siteProof.file`: `{ "quotes": [{ "quote": {en,ar}, "name": {en,ar},
  "role", "source", "consentedOn": "YYYY-MM-DD" }] }`
- `priceList.file`: `{ "currency": "AED", "source", "note"?, "plans":
  [{ "name": {en,ar}, "amount", "per", "points": {en,ar},
  "featured" }] }`

## Proof on file

- `tools/site-blocks.test.mjs`: an order reaches every block in both
  languages; unfiled proof and prices are never offered.
- `node tools/live/site-blocks-gates.mjs` (output:
  `lab/w-blocks/gates.txt`): the build's own browser gates on a page
  holding every block, two looks, both languages; keyboard switch;
  1920 px.
- `lab/w-blocks/`: sheets, stand-in content marked as such (left to
  right: precision, editorial, cinematic; Arabic sheets are one
  direction each). `node tools/live/site-blocks-shoot.mjs --out DIR`
  remakes the single pictures.
- `tools/review-blocks.test.mjs`: the review's findings.

The design seat was a stand-in: no model was called.

## Open

- No intake step files `siteProof`, `priceList` or `productModel` yet.
- No real writer run has used the new shapes; `BLOCK_SHAPES` must fit
  inside the 1800 characters the copy shape asks for.
- Contact, about, legal, the staged home and the single-page maker do
  not use these blocks.
- Scroll motion depends on the browser; others get the still layout.
- No real picture run has made a tile picture: stand-ins only, and the
  layouts were judged with the repository's product posters.
- A second round of tiles is made only when the picture step runs again
  after a build.
- Next by gap: card rows, gallery, logo wall, team, forms, charts.

## Lane-a section designs

`tools/lib/site-build/blocks/set-a.mjs` adds thirty designs: openings,
product stories, features, comparisons, object scenes and galleries. They
read the same section shapes as the blocks above, take every word from the
order's own copy, and move only with the visitor's scroll, so nothing
loops and each stands still when less motion is asked for. Each says in its
module when to use it and when not.
