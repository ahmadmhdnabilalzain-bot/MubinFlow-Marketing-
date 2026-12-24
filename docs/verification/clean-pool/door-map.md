# Where a website step gets its knowledge (map, 24 December)

Written before any change. "Clean" = falls under the clean-pool rule of
`docs/briefs/w-clean-pool-door.md`, point 1.

## The one door

Every paid Claude or Gemini call passes `gatedCommand` / `gatedFetch`
(`tools/lib/usage.mjs:833`), which calls `doorOf` (`usage.mjs:382`) and so
`assemble` (`tools/lib/model-door.mjs`). The cut sits there, on the step
name, for `service: website`.

## What a call carries today, whatever the step

| Road | Where | What |
|------|-------|------|
| rule files | model-door.mjs:163, 261 | owner rules, ban pages, order steps |
| rule modules | model-door.mjs:269 | mistakes, ui-bans, review bar |
| pool map | model-door.mjs:134 | list of old segments to open |
| pack list | model-door.mjs:330 | the role's old packs |
| action guides | model-door.mjs:351 | `org/actions.json` guide pages |
| passages | model-door.mjs:321 | retrieved old-pool passages |
| step guides | claude-ask.mjs:143 | files the caller names in `guides` |
| sector bar | usage.mjs:859 | sector guides and site studies, whole |
| gap research | usage.mjs:402 | provisional guides for a missing one |

Roads past the call itself (text the caller pastes in, or tools):

| Road | Where | What |
|------|-------|------|
| build task | website-build-maker.mjs:138, 276 | ban lists, guidelines |
| studies choice | studies-choice.mjs, interaction-index.mjs | old site studies, web-library, web-blocks |
| concept writers | card-text-rules.mjs, make-text.mjs:64 | old study folder, old pack pages |
| maker write | maker-write.mjs, card-prompt-record.mjs:11 | maker guides plus old website-guide pages |
| runner agents | packages/runner/src/prompt.ts:40, runner.ts | `knowledge_search`, `read`, `grep` over old packs |

## Steps

Tokens: not listed per step. Today's size is whatever the roads above add;
it is measured on the live proof, before and after.

| Step (name in code) | Seat | Today | Clean |
|---------------------|------|-------|-------|
| creative-direction | creative-director | door, runner tools | yes |
| concept-cards | three writers | door, card rules, studies | yes |
| website-concept and its draft, review, repair | creative-director | door, bar, studies | yes |
| council | creative-director | door, bar | yes |
| concept-distinct | marketing-strategist | door | yes |
| concept-select, concept-card-pick | creative-director | door | yes |
| card-preview, cards-preview, concept-preview | generation-specialist | door, guides | yes |
| website-concept-pictures | generation-specialist | door, maker guides | yes |
| website-interaction-* | creative-director, quality-reviewer | door, index of old studies | yes |
| website-studies-* | creative and build seats | index of old studies | yes: the case choice takes its place |
| website-design | creative-director | door, bar, studies | yes |
| website-visuals, its picture judge | generation-specialist, judge | door | yes |
| website-motion, website-film-script | film seats | door | yes |
| website-build-*, shader author, page units | web-developer | door, bar, ban lists | yes |
| website-build-system, -design-pass | web-developer | door | yes |
| build-match, bar-compare, bar-judge, screen-choice | reviewers | door | yes |
| bar-fresh | plain control seat | no pack by design | left as is |
| concept-fresh, concept-bench | blind readers | no brief, by design | left as is |
| website-copy, Arabic, legal, gloss, headlines | writers | old pool | no |
| website-brief, assessment-website, intake | strategy, client chat | old pool | no |

## For the lead

- The maker guides say how to drive the picture model. They are kept as a
  tool manual; the old website pages beside them are cut. Say if not.
- Gates that ask for words quoted from old studies (`studyLines`, the
  sector bar's points) lean on the old pool. On clean steps the cases and
  the "taken" record replace them.
