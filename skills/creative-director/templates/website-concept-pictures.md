# Template: website-concept-pictures

The first picture step of a website order (`LEDGER.md` 4kp, 4kq, 4ku): five
distinct concepts for the landing page, one picture each, ranked, and one
chosen. Written after `website-concept` and `brand-guidelines` are signed
off. It stays inside the agency: the creative director chooses, so the owner
and the client are not approvers here and the document has no client
approval or release. Reviewers: `generation-specialist` (every prompt, before
any paid call) and `quality-reviewer` (spelling and the premium bar's
evidence). Signer: `creative-director`. Each field line says what a senior
fills in; write "Not applicable:" and why where a field does not apply.

```
# Website concept pictures (`website-concept-pictures`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `creative-director`
- Status: draft | in review | changes requested | signed off | superseded
- Built from: `website-concept` v<n> (signed off, required),
  `brand-guidelines` v<n> (signed off, required)
- Reviews: `generation-specialist`: agree | change | object, YYYY-MM-DD;
  `quality-reviewer`: agree | change | object, YYYY-MM-DD
- Sign-off: `creative-director`, YYYY-MM-DD

## Concepts
Exactly five, for the landing page. Each is a different central idea in a
different device and a different world, not a variation of another: no two
rows share an idea, a device or a world.
| Id | Central idea | Device | World |
|----|--------------|--------|-------|

## Pictures
One block per concept, one picture each, made directly by the picture
model. Fields, in order:

### Picture <concept id>
- concept: the id from Concepts.
- route: picture-model | blender-exact-shape. Blender only where a real
  object must keep its exact shape (a client's product packshot); then
  "exact shape of:" names the object. Never a grey clay layout copied into
  the picture model.
- prompt: the concept written as a picture prompt, as data: subject,
  setting, light, framing, style, exclusions.
- model: the picture model as the host lists it, with its variant.
- file: the path of the picture.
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
| `generation-specialist` | plans the set from the chosen picture | - |
| `graphic-designer` | reads the chosen look | - |
| `web-developer` | reads the chosen look | - |
| `copywriter` | reads the chosen idea | - |
One row per consumer; `By` is a date or `-`; no condition inside a row.
```
