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
