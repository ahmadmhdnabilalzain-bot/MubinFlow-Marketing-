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

| Kind of block | Offered by others | Ours now | Gap | Where we differ |
| --- | --- | --- | --- | --- |
| Hero | HorizonX 21+ | stage, split, type, scenes | fewer | built from the order's own words |
| Bento overview | HorizonX | `bento` | one design | lead size follows the words, any count |
| Story on scroll | Apple | `story` | no video | no script; stacks cleanly without a picture |
| 3D object | HorizonX scenes, Apple | `object` | no true model | still by default, nothing to download |
| Data story | Apple numerals | `figures` | no charts | only numbers in the signed words |
| Comparison | Apple columns | `compare` | one design | never names a rival |
| Before and after | HorizonX | `switch` | lists only | keyboard radios, no script |
| Process | NVIDIA, HorizonX | `timeline` | one design | real order only |
| Customer proof | HorizonX | `proof` | no logo wall | only with filed, consented quotes |
| Pricing | HorizonX | `pricing` | no billing toggle | only with a filed AED list |
| Footer | HorizonX 4, NVIDIA | plain, `index` | two | every page listed, name set large |
| Card rows, news | NVIDIA | none | open | |
| Contact, sign-in, newsletter | HorizonX | contact page only | open | |
| Gallery, logo wall, team | HorizonX, NVIDIA | none | open | |
| Templates by trade | HorizonX 34+ | page plans | open | |
| Dashboards, app screens | HorizonX | app platforms | not a site block | |

All of ours: English and Arabic mirrored from one layout, the client's
own colours and a corner radius drawn from them, and CSS only for the
blocks a page places. We do **not** beat them on number of designs, and
the typefaces are still the same two for every client.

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
- `lab/w-blocks/`: pictures, stand-in content marked as such.
  `node tools/live/site-blocks-shoot.mjs` remakes them.

The design seat was a stand-in: no model was called.

## Open

- No intake step files `siteProof` or `priceList` yet.
- The copy writers are not told the content shapes above, so a real
  order's words may not fit a block until they are.
- Composed pages (product, contact, about, legal, staged home) and the
  single-page maker do not use these blocks.
- Scroll motion depends on the browser; others get the still layout.
- Next by gap: card rows, gallery, logo wall, team, forms, charts, a
  second design for the most used kinds, type pairs per client.
