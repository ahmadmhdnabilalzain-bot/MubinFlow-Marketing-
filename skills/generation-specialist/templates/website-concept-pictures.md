# Template: website-concept-pictures

The first picture step of a website order (`LEDGER.md` 4kp, 4kq, 4ku): one
picture for each of the five landing concepts that the creative director
wrote and checked in `website-concept`, then the ranking and the choice.
Written after `website-concept` and `brand-guidelines` are signed off.
Maker: `generation-specialist`, who reviews every prompt before a paid
call. Reviewers: `quality-reviewer` (spelling, artefacts) and
`marketing-strategist` (fit to the business read). Signer and chooser:
`creative-director`. It stays inside the agency: the owner and the client
are not approvers, so the document has no client approval or release. A
picture shown to a client is a watermarked preview, never the clean
original (see the playbook). Where a field does not apply write "Not
applicable:" and why.

```
# Website concept pictures (`website-concept-pictures`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `generation-specialist`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `website-concept` v<n> (signed off, required),
  `brand-guidelines` v<n> (signed off, required)
- Reviews: `quality-reviewer`: agree | change | object, YYYY-MM-DD;
  `marketing-strategist`: agree | change | object, YYYY-MM-DD
- Sign-off: `creative-director`, YYYY-MM-DD

## Concepts
The five approved concepts of `website-concept`, copied as they are (eight
or more were written there). No two share an idea, a device or a
composition; a medium or a world may repeat.
| Id | Central idea | Device | Composition | World |
|----|--------------|--------|-------------|-------|

## Pictures
One block per approved concept, one picture each, made directly by the
picture model. Fields, in order:

### Picture <concept id>
- concept: the id from Concepts.
- route: picture-model | blender-exact-shape. Blender only where a real
  object must keep its exact shape (a client's product packshot); then
  "exact shape of:" names the object. Never a grey clay layout copied into
  the picture model.
- prompt: the concept written as a picture prompt, as data: subject,
  setting, light, framing, style, exclusions.
- model: the picture model as the host lists it, with its variant.
- file: the path of the clean original, kept in the job folder.
- preview file: the watermarked preview (`tools/watermark.mjs`) that is
  shown to a client; never the same file as the original.
- size: the ratio and the long edge.
- words in the picture: each word the picture shows, or "none". Words a
  visitor reads or clicks (headline, buttons, prices, legal lines) are
  live text in code, never in the picture.
- spelling: checked, when the picture shows any word.

## Prompt review
One row per review of a prompt by `generation-specialist`, before any paid
call. Every concept has a row; the last row of a concept is `agree`.
| Concept | Verdict | Note | Date |
|---------|---------|------|------|

## References
The owner's or the client's pictures the five are judged against.
| File | From |
|------|------|
From: owner, client or outside.

## Ranking
The creative director's rank of each concept against the references:
rank 1 to 5, each once, and the bar: `premium` or `not premium`. A `not
premium` concept never wins, whatever else it passes.
| Concept | Rank | Bar | Note |
|---------|------|-----|------|

## Choice
Winner: the concept id; it is rank 1 and `premium`.
Why: the reason, against the references.
Approved by: `creative-director`, YYYY-MM-DD.

## Shortlist
The pictures `creative-director` lets through to the client (a list of
concept ids, each `premium`). The director's Choice above is a
recommendation; the shortlist gates what the client sees (`LEDGER.md` 4lo).

## Client pick
The pick is binding: it chooses the design every later step builds. The
client sees the shortlisted pictures (previews, never originals) and
selects. Pick: the concept id, on the shortlist. Hero check: when the pick
is not the director's winner, the sector file's hero judgement of the pick
(file, passed, note). Order: all five ids, the pick first. Turned down: each
picture the client rejects with the reason; it feeds the lessons. Comments:
the client's words. By: name, client (on our own site: the owner, role
owner). Date: YYYY-MM-DD.

## Retired looks
A look the creative director rejected is retired, not polished (`LEDGER.md`
4ks): the words, the logic and the legal text carry over. One row per look,
or "Not applicable:" and why.
| Look | Why retired | Carried over |
|------|-------------|--------------|

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `creative-director` | ranks the five and chooses one | - |
| `graphic-designer` | reads the chosen look | - |
| `web-developer` | reads the chosen look | - |
| `copywriter` | reads the chosen idea | - |
| `account-manager` | shows the shortlist to the client, records the pick | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
