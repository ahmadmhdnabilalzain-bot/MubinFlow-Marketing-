# Brief: stage 3, unit A2: the competitor watch

ROLE: WORKER

Branch: `claude/s3-a2`. Lead: the session that started you. Time
limit: 120 minutes. Open no pull request. Do the work yourself.

## Goal

The marketing strategist studies competitors once, when a client is
taken on (`skills/marketing-strategist/playbooks/competitor-analysis.md`,
the Competitors section of the research dossier). An agency keeps
watching. This unit adds the watch: a short document made every
month, the `competitor-watch`, and everything a new document needs
to exist in this repository: the craft in the pack, the template and
a finished example, its rows in the catalogue and the lifecycle, its
schema and fixture, and the checks green.

Done when the checks pass, the catalogue holds 54 artifacts, and an
agent holding only the strategist's pack could produce a monthly
watch that a senior strategist would sign.

## Read first

`CLAUDE.md`; `docs/direction/2026-12-06-owner-direction-18.md` and
`LEDGER.md` section 4q; `docs/standards/knowledge-pack.md` (all) and
`docs/standards/hand-offs.md` (section 3, the header frame);
`skills/marketing-strategist/` (SKILL.md, the competitor-analysis
and review-refresh playbooks, `templates/research-dossier.md`, one
example, `tools.md`, `sources.md`); how one existing document is
wired, end to end: `roadmap-90d` in `org/artifacts.json`,
`org/lifecycle/strategy.json`, `org/services.json`, `org/packs.json`,
`packages/contract/src/marketing-art-roadmap-90d.ts`, its test,
fixture and patches file, `marketing-stage-strategy.ts`;
`docs/briefs/s2-b-artifact-schemas.md` (the rules for a schema, a
fixture and a test: they apply to you unchanged);
`tools/check-org.mjs`. Start with `pnpm install --frozen-lockfile`.

## Decisions made (do not revisit)

- Id `competitor-watch`; name "Monthly competitor watch"; stage
  `strategy`; producer `marketing-strategist`; reviewers
  `marketing-analyst`; sign-off `account-manager`; consumers
  `social-media-manager`, `creative-director`, `ppc-specialist`,
  `performance-lead`, `copywriter`.
- Lifecycle row: needs `research-dossier` signed off; cadence
  `monthly`; `clientApproval: "none"`; `release: false`; it gates
  nothing (add no need on it to any other row); service `always`;
  `inProduct: true`.
- It uses only what is public: each platform's own advert library or
  transparency page, rivals' public pages, price lists and sites,
  public reviews, search results, search-interest tools. It signs in
  to no rival's account, contacts no one, buys nothing, and copies
  no rival's words or pictures: what is seen is described and its
  idea restated. A page that forbids automated reading is read by a
  person or left out, and the document says which.
- It is short: a senior reader takes it in within five minutes. The
  dossier stays the place for the full study; the watch reports
  what changed and what to do about it.

## What to write

### In the strategist's pack

1. `playbooks/competitor-watch.md`, to the standard's playbook form
   (trigger, inputs, numbered steps each with a "done when",
   decision points, quality gate, failure modes, effort):
   - the set watched: taken from the dossier; how a rival is added
     or dropped, and how a new entrant is noticed;
   - what they published: per platform, themes, formats, frequency,
     and the response that is publicly visible, with what that can
     and cannot tell;
   - what they advertised: per advert library, what is running, what
     is new this month, offers, formats, how long each has run,
     where it leads; what each library shows and does not show in
     the UAE, sourced and dated;
   - offers and prices: what changed;
   - reputation: review count and rating movement, the themes of new
     reviews;
   - search: share of search and its direction; who appears for the
     head terms;
   - implications: three to five, each one a decision for a named
     agent this month (match, differ, avoid, test), each tied to the
     evidence; and what would be over-reading;
   - method and limits: sources with dates, what could not be seen.
2. `templates/competitor-watch.md` with the standard header frame
   (Period line; no Client approval or Release line), the sections
   above, Open items and Hand-off with a row for each consumer.
3. One finished example under `examples/`, for the fixture client
   the pack's other examples use, with invented rivals (no real
   company's name), every field filled or marked "Not known:" with
   how it will be found.
4. The router in `SKILL.md`, the template list in `org/packs.json`,
   new sources in `sources.md`, and in `evals/marketing-strategist/`
   at least two questions and one scenario (a month in which the
   evidence invites over-reading; the right answer says so).
5. Link the existing competitor-analysis playbook to the new one in
   one line; restate nothing.

### In the consumers' packs

Add `competitor-watch` to the Inputs line of the one playbook in
each consumer's pack where the month's work is planned (the content
calendar for the social media manager; campaign or creative
direction for the creative director; the paid media plan for the PPC
specialist; allocation for the performance lead; the copy playbook
that reads the dossier for the copywriter). One line each; nothing
else in those packs.

### Catalogue, lifecycle, schema

`org/artifacts.json`, `org/lifecycle/strategy.json` (the row, and
its place in `order` after `research-dossier`), `org/services.json`;
`packages/contract/src/marketing-art-competitor-watch.ts`, its entry
in `marketing-stage-strategy.ts`, test, fixture transcribed from
your example, an empty patches file; every test or tool that counts
53 artifacts; then `npm run gen` and commit what it generates.

## Limits

Touch only the files named above, the generated files, and tests
that count artifacts. Do not edit `docs/`, `protocol/`,
`packages/engine/src/`, `org/release-policy/`. No real company or
person in any example. Lines at most 80 characters; files under
about 300 lines. British spelling. No claim of compliance. If a
check needs something this brief did not foresee, or a rule here
cannot be met, stop and report.

## Checks

`pnpm install --frozen-lockfile`,
`node tools/validate-pack.mjs skills/marketing-strategist` and the
same for each consumer pack you touched, `node tools/check-org.mjs`,
`npm run gen:check`, `pnpm -r typecheck`, `pnpm -r test`,
`node tools/check-lines.mjs`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-a2: pushed <sha>`; each check's result and counts; the files
added and changed; what each advert library was verified to show,
with the page; facts you could not confirm; every file you touched
outside the list, with the reason; skipped; deviated and why; risks.
End commit messages with the trailer your session's own attribution
reminder gives.
