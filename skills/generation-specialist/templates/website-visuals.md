# Template: website-visuals

The picture plan and set of a website (`LEDGER.md` 4kp, 4ku). One per
website, written after `website-concept-pictures` is signed off and
`brand-guidelines` too. It stays inside the agency: the creative director
approves the set, so the owner and the client are not approvers here and
the document has no client approval or release. The base is the chosen
concept picture. The list of pictures follows where each is used on the
page and how many elements move; each moving element is its own layer,
made by edit prompts on the same base so the layers line up. An approved
picture is changed by an edit, never redrawn from zero. Words a visitor
reads or clicks are live text in code, never in a picture; any other word
in a picture is checked for spelling. Maker: `generation-specialist`; the
`graphic-designer` makes the graphics; Blender only where a real object
must keep its exact shape. Reviewers: `creative-director`,
`quality-reviewer`; signer: `creative-director`. The `generation-specialist`
reviews every prompt before a paid call, and a paid request needs a
signed `generation-plan` as usual. Where something does not apply write
"Not applicable:" and why.

```
# Website visuals (`website-visuals`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `generation-specialist`
- Status: draft | in review | changes requested | signed off |
  superseded
- Built from: `website-concept-pictures` v<n> (signed off, required),
  `brand-guidelines` v<n> (signed off, required)
- Reviews: `creative-director`: agree | change | object, YYYY-MM-DD;
  `quality-reviewer`: agree | change | object, YYYY-MM-DD
- Sign-off: `creative-director`, YYYY-MM-DD

## Base
Concept: the id of the concept the creative director chose.
Asset: the id of the asset that is the chosen concept picture.

## Picture plan
One row per place a picture is used on a page.
| Page | Slot | Assets | Moving elements |
|------|------|--------|-----------------|
Assets: the asset ids shown there. Moving elements: how many things move
there; each one is a layer in Assets, so the numbers match.

## Assets
One block per asset. Fields, in order:

### Asset <id>
- id: lower case with hyphens, unique in the document.
- page: the page id of the concept's page map.
- kind: image | layer | scene-3d | graphic.
- maker: generation-specialist | blender | graphic-designer.
- route: chosen-concept-picture (the one base) | edit (of the picture
  named next) | blender-exact-shape | graphic.
- edit of: the asset id this is an edit of; only for route edit.
- exact shape of: the real object that must keep its shape; only for
  Blender (a client's product packshot). Blender renders a model the
  client supplied or one that was scanned or generated: it never builds
  the object from shapes, and with no such model the route is edit.
- prompt: the prompt, as data. For an edit, only what changes, and what
  must stay as it is. No clay layout copied into the picture model.
- model: the model or tool as the host lists it, with its variant.
- size: pixels, or the ratio and the long edge.
- format: the delivered file type (WebP, PNG, SVG, GLB, MP4 loop).
- alt: the alternative text, one line; "Not applicable: decorative".
- words in the picture: each word, or "none". Spelling: checked.
- checks: at least two, each naming what is looked at and what passes.
- licence: the source and the licence line.

## Prompt review
One row per review of a prompt by `generation-specialist`, before a paid
call. Every asset has a row; the last row of an asset is `agree`.
| Asset | Verdict | Note | Date |
|-------|---------|------|------|

## Alternatives rejected
One block per asset or group of assets, named with the asset ids. Fields,
in order:
- Chosen: the route and the one fact that chose it.
- Rejected 1: the nearest route not taken; Why: a fact; Tried: yes
  (result) or no.
- Rejected 2: the same.
- Reopen when: what would change the choice.
Where only one route exists write "Not applicable:" and say so.

## Open items
| Item | Owner | Due |
|------|-------|-----|
Pictures awaited, consents, licences, decisions; owner is an agent id,
`client` or a named person with their role; due is YYYY-MM-DD or a dash.

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `web-developer` | places each asset on its page from this list | - |
| `graphic-designer` | makes the graphics from the chosen look | - |
| `seo-specialist` | reads the alt texts and file names | - |
| `creative-director` | reviews and approves the set | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
