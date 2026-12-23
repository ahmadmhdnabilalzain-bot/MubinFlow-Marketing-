# Review kits: what the creative director (Opus) is sent

Verified: 2026-12-16

`tools/media-review.mjs --kit <name>` sends the files listed under a
kit as the model's system text, in this order. Paths are relative to
`skills/`. A line that starts `- ` under a `##` heading is one file;
everything else is for readers. The client's business read goes in
with `--business <file>` and is always sent first after `SKILL.md`.
The tool prints each kit's size when it runs; sizes below are
characters divided by four, a ceiling of about 120k tokens each
(LEDGER 4kc: $4 per million input tokens).

Only what serves the kind of review is in a kit. Add a file only after
reading it and asking what the model would judge worse without it.

## route

Concepts, territories and prompts, before anything is made. About
25k tokens.

- creative-director/SKILL.md
- industry-playbooks/know-the-business.md
- taste/score-sheet.md
- taste/great-visual.md
- taste/benchmark.md
- taste/gulf-cliches.md
- taste/award-principles.md
- creative-director/frameworks/critique-method.md
- creative-director/frameworks/idea-evaluation.md
- creative-director/frameworks/concept-routes.md
- creative-director/frameworks/ownable-idea-and-hero-story.md
- creative-director/frameworks/distinctive-assets.md
- creative-director/frameworks/reference-analysis.md
- creative-director/frameworks/honest-picture.md
- creative-director/frameworks/ai-asset-direction.md
- creative-director/frameworks/sector-technology.md

## picture

Stills and smart pictures: finished or near-final. About 26k tokens.

- creative-director/SKILL.md
- industry-playbooks/know-the-business.md
- taste/score-sheet.md
- taste/great-visual.md
- taste/slop-picture-film.md
- taste/ai-tells.md
- taste/benchmark.md
- taste/gulf-cliches.md
- taste/slop-design-sound.md
- creative-director/frameworks/critique-method.md
- creative-director/frameworks/honest-picture.md
- creative-director/frameworks/ai-asset-direction.md
- creative-director/frameworks/imagery-motion.md
- creative-director/frameworks/colour-accessibility.md
- creative-director/frameworks/typography-arabic-latin.md
- creative-director/frameworks/sector-technology.md

## render

A Blender or CG render, before it goes to the picture model. About
25k tokens.

- creative-director/SKILL.md
- industry-playbooks/know-the-business.md
- taste/great-visual.md
- taste/slop-picture-film.md
- taste/gulf-cliches.md
- creative-director/frameworks/critique-method.md
- creative-director/frameworks/cg-render-critique.md
- creative-director/frameworks/honest-picture.md
- creative-director/frameworks/ai-asset-direction.md
- creative-director/frameworks/imagery-motion.md
- creative-director/frameworks/colour-accessibility.md
- creative-director/frameworks/typography-arabic-latin.md
- creative-director/frameworks/web-hero-direction.md
- creative-director/frameworks/sector-technology.md
- blender/judging-a-finish.md

## film

Cuts, clips and motion, with their sound as heard. About 26k tokens.

- creative-director/SKILL.md
- industry-playbooks/know-the-business.md
- taste/score-sheet.md
- taste/great-visual.md
- taste/great-hook-script-story.md
- taste/slop-picture-film.md
- taste/slop-design-sound.md
- taste/benchmark.md
- taste/gulf-cliches.md
- creative-director/frameworks/critique-method.md
- creative-director/frameworks/hero-film-craft.md
- creative-director/frameworks/platform-native-creative.md
- creative-director/frameworks/short-form-loudness.md
- creative-director/frameworks/honest-picture.md
- creative-director/frameworks/ai-asset-direction.md
- creative-director/frameworks/imagery-motion.md

## sound

Voice, music and effects, judged by listening. About 16k tokens.

- creative-director/SKILL.md
- industry-playbooks/know-the-business.md
- taste/score-sheet.md
- taste/great-visual.md
- taste/slop-design-sound.md
- taste/gulf-cliches.md
- creative-director/frameworks/critique-method.md
- creative-director/frameworks/short-form-loudness.md
- creative-director/frameworks/honest-picture.md
- creative-director/frameworks/ai-asset-direction.md

## web

A page or hero as built: judged on screenshots at phone and desktop
width, in both directions. About 23k tokens.

- creative-director/SKILL.md
- industry-playbooks/know-the-business.md
- taste/score-sheet.md
- taste/great-visual.md
- taste/slop-design-sound.md
- taste/slop-picture-film.md
- taste/gulf-cliches.md
- creative-director/frameworks/critique-method.md
- creative-director/frameworks/web-hero-direction.md
- creative-director/frameworks/sector-technology.md
- creative-director/frameworks/imagery-motion.md
- creative-director/frameworks/colour-accessibility.md
- creative-director/frameworks/typography-arabic-latin.md
- creative-director/frameworks/accessibility-evaluation.md
- design-foundations/experience/senior-page-review.md
- design-foundations/space/rtl-mirroring.md
- design-foundations/phone/desktop-to-phone.md

## Notes

- `sector-technology.md` is in kits for software and AI clients; for
  another sector, swap in that sector's file with `--frameworks`.
- Add the client's business read every time (`--business`): without
  it the kit has no field 5 (how leaders present) or field 7 (what
  would look wrong).
- Do not tell the model the owner's verdict on a piece; ask for its
  own judgement and compare after.
