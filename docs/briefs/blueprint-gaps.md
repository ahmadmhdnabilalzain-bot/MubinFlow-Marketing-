# Brief: closing the gaps against the owner's blueprint (five units)

ROLE: WORKER

Your unit and branch are named in the message that started you (one
of the five below). Lead: the session that started you. Time limit:
100 minutes. Open no pull request. Do the work yourself.

## Goal

The owner gave a specification of a professional media creator and
asked whether the agents hold all of it
(`docs/direction/2026-12-06-owner-direction-27-blueprint.md`; the
lead's reading is `LEDGER.md` 4x). A check of the packs found about
two thirds held properly. Your unit closes the gaps in the packs you
are given, to the level of a senior practitioner with long experience
at leading agencies: knowledge an agent can act on, with the reason
for each rule, decision frameworks, and worked examples.

Done when the checks pass and, for every item of your unit, a reader
of your packs finds it taught with enough substance to act on.

## Rules for all five units

- Read `CLAUDE.md`, `docs/standards/knowledge-pack.md`,
  `docs/standards/hand-offs.md`, `docs/standards/fixture-clients.md`,
  the blueprint sections your unit names, and all of each pack you
  may edit before you write.
- The check that found these gaps searched by word. Before adding an
  item, look for it yourself; where the pack already teaches it,
  leave it and report file and line. Add only what is missing or
  thin.
- A fact has one home. Where another pack is the home, point to it
  by name and restate nothing. Sizes, lengths and safe zones:
  `platform-specs`. Law and platform policy: `compliance`. Editing,
  motion, generation and production craft: `video-editing`,
  `motion-design` (being written; name the pack, link nothing yet),
  `media-generation`, `video-production`.
- Build to the pack standard: sources of standing with dates, tags
  (`[judgment]`, `[unverified]`), British spelling, fixture clients
  only, no real company or person in an example, no prices that are
  not a provider's published figure with its date, no claim of
  compliance. Each new framework or playbook gets its router line,
  and at least two eval questions; each unit adds at least three
  scenarios with rubrics that separate a senior from a fluent
  junior.
- New files where the matter is new; edit an existing file only to
  add what belongs in it. `SKILL.md` stays within its length limit:
  tighten a line if a router line must be added.
- A field added to a document's schema in `packages/contract/src/`
  is OPTIONAL in the schema (tests first: accepted with and
  without), named in the template, and filled in the examples of the
  packs you may edit. Examples of the same document in other packs
  stay untouched: list them in your report. Then `npm run gen` and
  commit what it generates.
- Touch only the packs and files your unit names and generated
  files. If a rule here cannot be met, or two conflict, stop and
  report.

## G1: strategy (`claude/kb-gap-strategy`)

Packs: `marketing-strategist`, `marketing-analyst` (and their
evals). Blueprint 3.2 to 3.5 and 19.3.

1. Emotional and rational motivations: how to find which one drives
   a purchase and how the message changes.
2. Organic against paid distribution: what each is for, when a piece
   is made for one and adapted for the other, and when it is not.
3. Campaign sequencing and creative refresh: an order of pieces
   across a period, signs of fatigue (point to the performance
   packs), and a refresh cadence rule.
4. What the audience already knows and what needs explaining, as a
   step in audience definition; label evidence against assumption.
5. Content planning: hero, hub and help; the types of content
   (educational, promotional, entertaining, inspirational,
   documentary, testimonial, community) with the job of each and a
   balance rule; evergreen against time-sensitive, with what happens
   to each in the calendar; a recurring series.
6. Recruitment and employer content as a goal beside awareness to
   retention.
7. Where content is seen beyond social feeds: app store listings,
   websites and product pages, e-mail, digital signage,
   presentations, events and exhibition screens, stories and
   disappearing formats: what changes in the brief for each (point
   to `platform-specs` for sizes).
8. Creative testing variables (hook, message angle, proof point,
   presenter or voice, length and pacing, cover frame, caption and
   call to action, music or treatment, format or placement): one
   variable at a time, the record of a test (hypothesis, variant,
   audience, dates, result, limits), and no winner from a small
   sample.

## G2: creative and copy (`claude/kb-gap-creative`)

Packs: `creative-director`, `copywriter` (and their evals); schemas
`marketing-art-creative-brief.ts` and the copy deliverable's.
Blueprint 4, 5 and 6.2.

1. The creative brief gains: audience awareness level; supporting
   messages and proof points; the desired viewer action; platform,
   placement, ratio and a duration range; required people, products,
   locations and footage; claim sources and legal limits; the
   business owner and approver.
2. Concepts: several distinct routes from one brief, each with its
   central idea and why it fits; how to see a concept cliché (not
   only a cultural one) and what to do with it; adapting a concept
   to budget and to what assets exist; when a concept does not suit
   the brand.
3. References and moodboards: a procedure for analysing a reference
   (composition, light, colour, camera, rhythm, type, sound,
   performance) and the line between borrowing a principle and
   copying a work.
4. Research for a claim: primary sources before summaries; facts
   apart from opinion, prediction and marketing language; confirm
   dates, figures, names, capabilities and prices; contradictory or
   outdated sources; what goes to a person.
5. The claims log gains: the evidence (the passage, figure or
   demonstration), the date checked, confidence (confirmed,
   qualified, uncertain, unsupported) and the usage decision (use,
   qualify, remove, ask for approval); a rule for qualifiers.
6. Honest picture: dramatisation, illustration, simulation and
   documentary footage told apart and labelled; a generated image is
   never shown as evidence; an edit never changes what a person
   meant.
7. Writing for the screen: reading speed for on-screen words (point
   to the editing pack's numbers), spoken language that does not
   sound like a brochure, search-aware titles and descriptions.

## G3: design (`claude/kb-gap-design`)

Pack: `graphic-designer` (and its evals). Blueprint 7, 16.2, 18.1.

1. Shape language, iconography, illustration and visual metaphor;
   texture, light and material in a designed image.
2. Fonts: approved fonts and their substitutes when a tool lacks
   one; licences; pairing Arabic and Latin (point to the creative
   director's framework).
3. Product interface in design: approved screenshots, exact labels
   and figures, no private data, device frames.
4. Covers and thumbnails as design: the frame that earns the tap,
   text in the cover, faces and product, variants for a test.
5. Callouts, labels, product feature highlights and comparison
   graphics that do not mislead.
6. Presentation slides, event and exhibition screens and digital
   signage: distance, dwell time, sound off.
7. Transparent backgrounds and cut-outs: method, edge quality, when
   a real photograph is needed; image sharpening and resizing
   artefacts; TIFF beside the formats already taught; safe crops and
   responsive variants from one master.
8. How strongly the brand shows per platform and placement.

## G4: privacy and rights (`claude/kb-gap-compliance`)

Pack: `compliance` (and its evals). Blueprint 21 and 29. State the
law only from primary sources, dated, with the standard's wording
for what is not legal advice.

1. Private information in footage and screen recordings: what must
   be removed, how it is checked on frames, who confirms.
2. Confidential media and third-party services: what may be sent to
   a generation or analysis service, on what terms, and the
   operator's settings that must be on (training opt-out); approval
   before real customer data goes into any such tool.
3. Unreleased campaigns: who may see them and how long files are
   kept; data minimisation and retention for media.
4. People: releases for identifiable people; children; vulnerable
   adults; a voice or likeness never cloned without written consent
   (point to `video-production` for the forms).
5. A licence record's fields: scope, territory, duration, media,
   paid use, editing rights, attribution, expiry; AI-generated
   assets under the tool's terms.
6. Sponsored content, opinion, demonstration and factual reporting
   told apart, with the disclosure each needs on each platform.

## A5: onboarding in the product (`claude/s3-a5`)

Packs: `client-onboarding` (and its evals), three files of
`ppc-specialist`; schema `marketing-art-client-brief.ts`; one row of
`org/release-policy/never.json`. Read `LEDGER.md` 4a to 4x,
`org/product.json` (the screens `intake`, `setup`, `terms`, `link`)
and `docs/superpowers/specs/2026-12-06-stage-3-product-design.md`.

1. The product has no discovery call, no kick-off meeting, no
   e-signed contract and no deposit. The client attaches files and
   links at intake, accepts the terms on a screen, sets budgets,
   links accounts and confirms a brand sheet at set-up; questions go
   to the client through the account manager's inbox item. The
   pack's SKILL.md already says so; its playbooks' bodies, checklists
   and templates still describe the agency process. Rewrite them so
   that every step is one the product has: keep the questions of the
   discovery interview as what the intake must answer, with what the
   agent does when an answer is missing (ask once through the
   account manager, or record the assumption and continue where it
   is safe).
2. The never item "start work before signed scope, deposit and
   approver" becomes "start work before the client has accepted the
   terms and approved the plan"; keep its id, person and every other
   field. Regenerate.
3. The client brief gains (blueprint 3.1): the business model and
   what drives revenue; eligibility, limits and commercial terms of
   an offer; competitive position and the category's conventions;
   reputation, strategic priorities and claims the client forbids.
4. `skills/ppc-specialist/playbooks/launch-72h.md`,
   `checklists/pre-launch.md`, `frameworks/guardrails.md`: where a
   sentence says a person releases a step that the policy data
   (`org/release-policy/ppc-specialist.json`) now gives to a
   standing release or to the client's campaign screen, make the
   sentence say what the data says; change nothing else.

## Checks

`pnpm install --frozen-lockfile`,
`node tools/validate-pack.mjs skills/<each pack you edited>`,
`node tools/check-org.mjs`, `npm run gen`, `npm run gen:check`,
`pnpm -r typecheck`, `pnpm -r test`, `node tools/check-lines.mjs`,
`npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`<unit>: pushed <sha>`; each check's result; each item as added
(files), already present (file and line) or not done (why); schema
fields added; examples elsewhere left untouched; sources by tier;
facts you could not confirm; skipped; deviated and why; risks. End
commit messages with the trailer your session's own attribution
reminder gives.
