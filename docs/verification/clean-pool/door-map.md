# Where a website step gets its knowledge (map, 24 December)

Written before any change. "Clean" = falls under the clean-pool rule of
`docs/briefs/w-clean-pool-door.md`, point 1.

## The one door

Every paid Claude or Gemini call passes `gatedCommand` / `gatedFetch`
(`tools/lib/usage.mjs:833`), which calls `doorOf` (`usage.mjs:382`) and so
`assemble` (`tools/lib/model-door.mjs`). The cut sits there, on the step
name, for `service: website`.

## What a call carries today, whatever the step

- Rule files: owner rules, ban pages, order steps (model-door.mjs:163).
- Rule modules: mistakes, ui-bans, review bar (model-door.mjs:269).
- Pool map: old segments to open (model-door.mjs:134).
- Pack list: the role's old packs (model-door.mjs:330).
- Action guides: `org/actions.json` pages (model-door.mjs:351).
- Passages: retrieved from the old pool (model-door.mjs:321).
- Step guides: files a caller names in `guides` (claude-ask.mjs:143).
- Sector bar: sector guides and site studies, whole (usage.mjs:859).
- Gap research: a provisional guide for a missing one (usage.mjs:402).

Roads past the call itself (text a caller pastes in, or tools):

- Build task: ban lists, guidelines (website-build-maker.mjs:275).
- Studies choice: old site studies, web-library, web-blocks
  (studies-choice.mjs, interaction-index.mjs).
- Concept writers: old study folder and pack pages
  (card-text-rules.mjs, make-text.mjs:64).
- Maker write: maker guides plus old website-guide pages
  (card-prompt-record.mjs:11, maker-write.mjs).
- Runner agents: `knowledge_search`, `read`, `grep` over old packs
  (packages/runner/src/prompt.ts:40).

## Steps

Tokens are not listed per step: today's size is whatever the roads above
add, and it is measured on the live proof, before and after.

Clean (name in code: seat: today):

- creative-direction: creative-director: door, runner tools.
- concept-cards: three writers: door, card rules, studies.
- website-concept, with its loop: creative-director: door, bar, studies.
- council: creative-director: door, bar.
- concept-distinct: marketing-strategist: door.
- concept-select, concept-card-pick: creative-director: door.
- card-preview, cards-preview, concept-preview: generation-specialist:
  door, guides.
- website-concept-pictures: generation-specialist: door, maker guides.
- website-interaction-*: director, reviewer: door, index of studies.
- website-studies-*: director, developer: index of old studies. Replaced
  by the case choice.
- website-design: creative-director: door, bar, studies.
- website-visuals and its picture judge: generation-specialist, judge:
  door.
- website-motion, website-film-script: film seats: door.
- website-build-*, shader author, page units: web-developer: door, bar,
  ban lists.
- website-build-system, -design-pass: web-developer: door.
- build-match, bar-compare, bar-judge, screen-choice: reviewers: door.

Left as they are:

- bar-fresh: the control seat carries no pack by design.
- concept-fresh, concept-bench: blind readers, no brief by design.

Not clean (other services until their turn): website-copy, Arabic, legal,
gloss, headlines, website-brief, assessment-website, intake.

## For the lead

- The maker manual pages under `docs/benchmarks/makers/` are kept as a
  tool manual; old website pages and old pack pages are cut. Say if not.
- Agent files: the sections sent to the model (role card, protocol, hard
  rules, never lists) carry no website design guidance, so nothing is cut
  from them. Old packs and `my-role/role.md` are refused by the runner's
  read and search tools on a clean step.
- Ready page blocks and proven modules stay as tools in the live-opening
  plan; the old studies and techniques index does not.

## State (24 December)

Shut in code: every call through the gateway on a clean step, the runner's
`read`, `glob`, `grep` and `knowledge_search`, pool retrieval, lines of
old pages pasted into a task or a system text (cut), the old studies
choice, the card writers' study quotes, and the live-opening index.

Open: the live proof, on the lead's word.
