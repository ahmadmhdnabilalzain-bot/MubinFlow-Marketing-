ROLE: WORKER

# PQ1: can AI-generated footage match a global brand's production?

## Why

The owner (LEDGER 4cm): the test for big clients is production
quality. "lets say we generated the footage with AI, we should be
able to easily match their quality." Not the people in the films:
the picture and sound a global sportswear or coffee brand ships in
its Gulf social and online films today.

## Goal and done when

Write `docs/assessment/production/quality.md` (split if over 300
lines) that answers, for each production quality below, three things:
what a global brand's film in that category delivers (from your own
knowledge, no real brand named); what our chain delivers today, with
the file, model or tool that does it; and a verdict Match, Close or
Gap, with what closes a gap.

The chain is what the agents and packs route to:
`skills/higgsfield/`, `skills/generation-specialist/`,
`skills/media-generation/`, `skills/video-production/`,
`skills/video-editing/`, `skills/colour-grading/`, `skills/compositing/`,
`skills/sound-design/`, `skills/elevenlabs/`, `skills/motion-design/`,
`skills/blender/` and the agents that use them.

Qualities, at least:

1. Resolution, frame rate, bit depth, delivery formats per platform.
2. Shot length per generation, and holding one look across a film.
3. Product fidelity: the exact shoe, cup, logo, label, colour.
4. People: one face and body held across shots; hands; motion of
   sport and of pouring and steam.
5. Camera: moves, lenses, depth of field, slow motion.
6. Light and texture: skin, fabric, liquid, sweat, crema, steam.
7. On-screen text and Arabic type (generated or added in finishing).
8. Upscaling, clean-up, compositing, grade, sound design, music, VO.
9. Edit rhythm and finishing to the brand's look.
10. Speed and cost per finished 15 s, 30 s and 6 s film.
11. Known failure modes of the models we route to, and the checks
    that catch them before a client sees them.

Then:
- A "Where we beat the category" list and a "Where we do not yet"
  list, plainly.
- A test plan for one paid production test the owner can approve:
  one 15 s film and one 6 s cut for a fictional sportswear brand and
  the same for a fictional coffee brand, through the whole chain.
  Name each step, model and tool, the number of generations with
  retries, and the credit cost from `skills/higgsfield/
  pricing-and-estimates.md` and the ElevenLabs pack, as a range in
  AED. State how a blind judge would compare the result with the
  category benchmark.

## Rules

No generation, no call that spends credits, no web fetches that
spend credits, no contact with anyone. Read the packs; where a pack
is silent or dated, say so. No real brand, athlete or person named.
No claim of compliance, certification or regulator acceptance. Do
not edit packs, evals or code: list gaps in your report. Lines at
most 80 characters; files under about 300 lines.

## Checks, branch, time, report

`node tools/check-lines.mjs` passes. Branch `claude/production-quality`;
push only there; no pull request. 60 minutes. Report to
session `session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message: the
verdict counts, the two lists and the test plan's cost range.
