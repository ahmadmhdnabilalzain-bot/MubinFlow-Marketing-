# Brief: stage 3, unit A4: the Arabic language editor

ROLE: WORKER

Branch: `claude/s3-a4`. Lead: the session that started you. Time
limit: 150 minutes. Open no pull request. Do the work yourself.

## Goal

The owner wants an agent that is an expert in Arabic, to review
everything the agency writes or sets in Arabic
(`docs/direction/2026-12-06-owner-direction-26.md`; the lead's
reading is `LEDGER.md` sections 4r and 4w). No one at the company
that runs the product reads Arabic, so this agent is the expert
check. Add it as the eighteenth role: its knowledge pack, built to
the pack standard at the level of a senior Arabic editor and
transcreation lead who has worked for Gulf brands for years; its one
document, the Arabic brand sheet; and its place in the catalogue,
the lifecycle and the generated agent files.

Done when the checks pass, the roster holds 18 agents and the
catalogue one more artifact than before, and an agent holding only
this pack, given a piece of Arabic copy, titles or a voice script
with its English, finds what a senior Arabic editor would find and
says how to fix it.

## Read first

`CLAUDE.md`; `LEDGER.md` 4r, 4u, 4w; `docs/standards/knowledge-pack.md`
(all; section 3 for a role pack) and `docs/standards/hand-offs.md`;
`docs/standards/fixture-clients.md`; how one role is wired end to
end: the copywriter in `org/org.json`, `org/packs.json`,
`org/runtime.json`, `org/release-policy/copywriter.json`, its pack
and its generated `agents/copywriter/agent.md`; how one document is
wired: `brand-guidelines` in `org/artifacts.json`, `org/lifecycle/`,
`org/services.json`, `org/product.json`, its contract schema, test,
fixture and stage entry; `docs/briefs/s2-b-artifact-schemas.md` (the
rules for a schema, fixture and test apply unchanged); what the
packs already say about Arabic, so that you build on it and repeat
nothing: `skills/copywriter/frameworks/arabic-craft.md` and
`localisation-transcreation.md`, `skills/uae-market/languages.md`,
`skills/creative-director/frameworks/typography-arabic-latin.md`,
`skills/video-editing/arabic-titles.md`,
`skills/video-production/captions.md`,
`skills/media-generation/voice-arabic.md` if present. Start with
`pnpm install --frozen-lockfile`.

## Decisions made (do not revisit)

- Agent id `arabic-editor`, title "Arabic Language Editor", group
  `creative`, reports to `creative-director`, manages no one,
  `placedBy: "owner"`. Model in `org/runtime.json`:
  `claude-opus-5-5` (the work is judgement).
- It writes none of the pieces it reviews. It reviews, and it writes
  one document of its own.
- Its document: `arabic-brand-sheet`, "Arabic brand sheet": how the
  brand, its products, its people and its recurring terms are
  written in Arabic and in Latin letters and how each is said; the
  register the brand speaks in (Modern Standard Arabic, Gulf or
  Emirati usage, and where each is used); numerals (Arabic-Indic or
  Western) and how dates, prices, phone numbers and units are
  written and read aloud; words the brand does not use and why; how
  English product names sit in an Arabic line; the client's
  confirmation of each entry. Stage `onboarding`; needs
  `client-brief` signed off; cadence `once`; `clientApproval:
  "always"`; `release: true`, `releasedBy: "person"`; service
  `always`; `inProduct: true`; it joins the `setup` screen of
  `org/product.json`. Sign-off `creative-director`. Consumers:
  `copywriter`, `graphic-designer`, `social-media-manager`,
  `creative-director`, `crm-email-specialist`, `ppc-specialist`,
  `account-manager`.
- It becomes a reviewer, in `org/artifacts.json`, of every document
  that can carry Arabic for the public or the client:
  `copy-deliverable`, `design-deliverable`, `video-brief`,
  `content-calendar`, `community-rules`, `brand-guidelines`,
  `email-campaign`, `landing-page-spec`, `client-report`. The host
  makes its review required when the piece carries Arabic; say so
  in the pack and add nothing to the engine.
- Each of those documents gains a conditional need on
  `arabic-brand-sheet` (signed off), `whenId` `piece-carries-arabic`,
  `holdsWhen: "plan"` (the client's languages include Arabic).
- Its action classes: it has none of its own beyond those of `all`.
  Its release-policy file exists with an empty `classes` list if the
  checks require a file per agent.
- An agent cannot hear. For Arabic speech it reviews the script
  before generation (the writing, the vowelling of names, how numbers
  will be read), and after generation the transcript and the
  viewer's report where one exists (`viewer-or-person`, as
  `skills/video-editing/inputs.md` defines it). It never says a
  voice sounds right.
- It is a model, not a person, and the pack says so once, plainly:
  what it can be relied on for and what still needs the client's own
  reader (a brand name's local pronunciation, a pun, a dialect
  nuance, a legal line).

## The pack (`skills/arabic-editor/`, `evals/arabic-editor/`)

A role pack to the standard. `org/packs.json` entry: kind `role`,
`minPlaybooks: 9`, `minFrameworks: 10`, `minExamples: 3`,
`minSources: 22`, templates `["arabic-brand-sheet"]`. Coverage, as a
floor:

Playbooks: build the Arabic brand sheet from the client's documents
and site; review written copy (captions, adverts, long text);
review a bilingual piece for equivalence of meaning, not of words;
review on-screen titles and graphics from the title sheet and still
frames; review a voice script before it is spoken; review generated
speech from its transcript and the viewer's report; review replies
and community text; review a transcreated advert against its
English and against platform policy wording; handle a disagreement
with the author (the note, the options, when it goes to the
creative director).

Frameworks: registers and when each is right for a UAE audience
(Modern Standard, Gulf, Emirati, the white dialect of adverts) with
their tell-tale differences; the errors that mark machine or
translated Arabic (calques, word order, over-formal connectors,
wrong prepositions, literal idiom); agreement, number and the dual,
the construct state, hamza and ta marbuta, alif maqsura and ya,
tanwin, common misspellings; diacritics: when a few are needed and
where; numerals, dates (Hijri and Gregorian), currency, phone
numbers, units, percentages; lines that mix directions (brand names,
numbers, punctuation, brackets, hashtags, handles, web addresses)
and how to write them so that they survive every platform;
transliteration of names both ways and its consistency; gender and
address (to whom the brand speaks, inclusive forms); religious and
cultural phrases, when they fit a brand and when they do not;
sector vocabulary where a wrong word is costly (health, finance,
property, food); punctuation and typographic marks in Arabic;
writing for the ear; severity: how to rank a finding (wrong
meaning, wrong name or number, offence, error a reader notices,
style) and what each level blocks.

Templates: `arabic-brand-sheet` (the standard header frame, with the
Client approval and Release lines). Checklists: one for each kind
of review, checkable items only. Examples: a finished brand sheet
for two fixture clients; one review of a bilingual advert with every
finding ranked. `uae.md`, `tools.md`, `sources.md`.

Evals: at least ten scenarios, each giving the Arabic and the
English a real task would carry, with seeded errors of each severity
and at least two pieces that are correct and must be passed as they
are; and a rubric. Arabic text in the pack is real Arabic, correctly
written; where a line is long, wrap it within the 80-character rule
by the checker's own count.

Sourcing: grammars and style guides of standing, academies and
dictionaries, the Unicode and W3C documents on Arabic layout,
platform policy pages for wording, published studies of Gulf usage.
Where you rely on your own knowledge of the language, tag it
`[judgment]`.

## Wiring

`org/org.json` (the agent, and the creative director's `manages`),
`org/packs.json`, `org/runtime.json`, `org/artifacts.json` (the
document, the reviewer lists), `org/lifecycle/` (the row and its
place in `order`; the conditional needs), `org/services.json`,
`org/product.json` (setup), `org/release-policy/` as the checks
require; the contract schema, stage entry, test, fixture and empty
patches file for `arabic-brand-sheet`; every test or tool that
counts agents or artifacts; then `npm run gen` and commit what it
generates (the new agent file and the regenerated ones).

## Limits

Touch only the files named above and generated files. Do not edit
`docs/`, `protocol/`, `packages/engine/src/`, or any other pack
(the other packs will be linked to yours in a later step). No real
company or person in any example. Lines at most 80 characters;
files under about 300 lines. British spelling in the English. No
claim of compliance. If a check needs something this brief did not
foresee, or a rule here cannot be met, stop and report.

## Checks

`pnpm install --frozen-lockfile`,
`node tools/validate-pack.mjs skills/arabic-editor`,
`node tools/check-org.mjs`, `npm run gen:check`, `pnpm -r typecheck`,
`pnpm -r test`, `node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-a4: pushed <sha>`; each check's result and counts; the pack's
files and line counts, sources by tier, `[judgment]` and
`[unverified]` counts; the data rows added and changed; everything
you touched outside the list, with the reason; facts you could not
confirm; skipped; deviated and why; risks. End commit messages with
the trailer your session's own attribution reminder gives.
