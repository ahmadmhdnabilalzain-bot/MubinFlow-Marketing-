# Template: website-visuals

One per website, written after `website-concept` and `brand-guidelines`
are signed off, in step with `website-copy`. It stays inside the agency.
Maker: `generation-specialist`, with Blender for 3D scenes; the
`graphic-designer` makes the graphics. Reviewers: `creative-director`,
`quality-reviewer`; signer: `creative-director`. The
`generation-specialist` reviews every prompt before any final is made,
and a paid request needs a signed `generation-plan` as usual. Fill every
field. Where something does not apply write "Not applicable:" and why.
Examples follow this block heading for heading.

```
# Website visuals (`website-visuals`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `generation-specialist`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `website-concept` v<n> (signed off, required),
  `brand-guidelines` v<n> (signed off, required)
- Reviews: `creative-director`: agree | change | object, YYYY-MM-DD;
  `quality-reviewer`: agree | change | object, YYYY-MM-DD
- Sign-off: `creative-director`, YYYY-MM-DD

## Assets
One block per asset, grouped by page of the concept's page map. Fields,
in order:

### Asset <id>
- id: lower case with hyphens, unique in the document.
- page: the page id of the concept it sits on.
- kind: image | scene-3d | graphic.
- maker: generation-specialist | blender | graphic-designer. A graphic is
  made by the `graphic-designer`; an image or a 3D scene is not.
- prompt: the prompt or the brief the maker works from, written as data:
  subject, setting, light, framing, style, exclusions. No lettering, logo
  or Arabic text inside a picture.
- model: the model or the tool as the host lists it, with its variant; for
  a Blender scene, the Blender version and the render engine.
- size: pixels, or the ratio and the long edge; for a 3D scene the
  render size and the file size budget.
- format: the delivered file type (WebP, PNG, SVG, GLB, MP4 loop).
- alt: the alternative text for the page, one line, plain words;
  "Not applicable: decorative" for a decorative asset.
- checks: at least two, one per line, each naming what is looked at and
  what passes (brand colour, no stray text, file weight, phone crop).
- licence: the source and the licence line: "generated for the client",
  a supplied file with its id, or a stock licence with its number.

## Prompt review
One row per review of a prompt by `generation-specialist`, before any
final of the asset is made. Every asset has a row; the last row of an
asset is `agree`.
| Asset | Verdict | Note | Date |
|-------|---------|------|------|

## Alternatives rejected
One block per asset or group of assets, named with the asset ids. Fields,
in order:
- Chosen: the model or route and the one fact that chose it.
- Rejected 1: the nearest route not taken; Why: a fact (a limit, a
  weight, a licence line, a test result); Tried: yes (result) or no.
- Rejected 2: the same.
- Reopen when: what would change the choice.
Where only one route exists write "Not applicable:" and say so.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Pictures awaited, consents, licences still to be shown, decisions; owner
is an agent id, `client` or a named person with their role; due is
YYYY-MM-DD or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | places each asset on its page from this list | - |
| `graphic-designer` | makes the graphics and takes the accepted images | - |
| `seo-specialist` | reads the alt texts and file names | - |
| `creative-director` | reviews and signs the set | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
