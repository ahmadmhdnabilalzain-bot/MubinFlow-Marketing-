# Template: website-concept

The concept of a whole website: the idea, the page map, the look, the
tone and the 3D direction. The marketing strategist reads it for the
fit to the client's business; the creative director signs it off; the
client approves the idea, page map and tone before copy starts;
the picture look is the creative director's choice in
`website-concept-pictures`, not the client's. Length: three to five
pages. Each field line says what a senior fills in; write "Not known:"
and how it will be found where a fact is missing, or "Not applicable:"
and why.

```
# Website concept (`website-concept`)

- Client: client name
- Version: v<n>, YYYY-MM-DD
- Author: `creative-director`
- Status: draft | in review | changes requested | signed off | released |
  superseded
- Built from: `website-brief` v<n>, `brand-guidelines` v<n>,
  `creative-direction` v<n>
- Sign-off: `creative-director`, YYYY-MM-DD
- Client approval: name and role, YYYY-MM-DD, where the proof is
- Release: who, YYYY-MM-DD, level <n>, standing release name

## The idea
Big idea: the idea of the whole site in one line.
Why it fits: the business reason, citing the website brief.
Swap test: the result, in one sentence.

## Business
Sector: the client's sector, and its file in the pack.
Software: yes or no. For a software business at least three of the five
approved concepts show the real product.
Reaction wanted: the business read's "reaction wanted", in one line.

## Sources read
The concept writer reads, and cites, all three before writing:
`marketing-strategy`, `creative-direction` and `product-screen-inventory`.
| Source | Cited |
|--------|-------|

## Lessons shown
The ids of the approved lessons the task was shown at its start (up to
five; the host's learning loop, `LEDGER.md` 4dt, 4lb): this client's own
only, never another client's. The concept cites each one it was shown, or
writes "Not applicable:" and why none was shown. Every concept you reject
or return becomes a lesson candidate; it waits for the named role to
approve it, and the rejected concept stays in the record.

## Landing concepts
At least eight written, reviewed one by one, until five are approved
(`LEDGER.md` 4kz). Each concept: id; status (approved | rejected |
dropped by the client); the picture prompt it would be made from; a
central idea, a device, a composition and a world (no two approved share
an idea, a device or a composition; a medium or a world may repeat); the
sector file and whether it passed its checks (for software,
`sector-technology.md`'s seven); fit, signed by `creative-director`;
product-led or not and how the screen is placed (by an edit or in code,
never invented by the picture model, sample data labelled as example);
for a rejected concept, why. A rejected concept stays in the record. The
`generation-specialist` makes pictures only after five are approved.

## Concept comments
Every point of `creative-director` on a concept, and the answer: done, or
refused with a reason. An approved concept has no comment open.
| Concept | Point | Status | Answer |
|---------|-------|--------|--------|

## Page map
| Page | Purpose | Main sections | Languages | Visitor action |
|---|---|---|---|---|
One row per page; languages: en, ar or both; the action is the one thing
the visitor does there.

## Look and motion
Typography: families and use, Arabic and Latin.
Colour use: the palette in HEX, each with its use.
Imagery: the photographic and graphic direction.
Motion: limits only (timing ceiling, reduced-motion fallback); the
movement is chosen later in `website-motion`, after the pictures.

## Tone and Arabic
Tone: how the site speaks, in three words and a rule.
Arabic note: Modern Standard Arabic, no dialect; where Arabic leads.
Never: what the voice never does.

## Visual and 3D direction
Direction: the limits the pictures must meet (subjects, no-go
imagery); the look is chosen in `website-concept-pictures`.
3D: "Not applicable:" unless a real object must keep its exact shape.
Fallback: what shows where 3D cannot load, or "Not applicable:".
Weight limit: the page weight the visuals must stay within.

## Concept review
Who sees the five approved concepts (`LEDGER.md` 4ld).
Job: agency-only (our own site) or client.
- Our own site: the owner sees the five, each with its idea, the screens or
  world it uses and its prompt, and a one-page sheet of all five. The owner
  reviews everything on our own site: comments go back into the loop (the
  maker fixes, `creative-director` approves again, the set is shown again);
  a concept the owner drops is replaced through the loop and feeds the
  lessons. Generation needs the owner's recorded go: Sheet, Set (the five
  ids), Fingerprint (of the five as shown), By (name, owner), Date. A go on
  another set, or a concept changed after it, needs a new go.
- A client job: the client never sees or approves a concept. The creative
  director's approval of the five is final and generation follows it.
  Shown to the client: no. The client sees the pictures later and selects
  among them, in `website-concept-pictures`.

## Open items
| Item | Owner | Due |
|------|-------|-----|
| Risks, decisions open | agent id | YYYY-MM-DD or - |

## Hand-off
| To | What they do next | By |
|----|-------------------|----|
| `copywriter` | write each page to the concept | YYYY-MM-DD |
| `graphic-designer` | make the graphics | YYYY-MM-DD |
| `generation-specialist` | review the five concept prompts | YYYY-MM-DD |
| `web-developer` | plan the build to the page map | YYYY-MM-DD |
| `cro-specialist` | read the page map | YYYY-MM-DD |
```
