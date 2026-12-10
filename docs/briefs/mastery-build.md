ROLE: WORKER

# Brief: the mastery build of a role pack

The owner wants every agent to master its job at the level of the
best agency in Dubai (`LEDGER.md` 4by). Three audits found what each
pack still needs. This brief holds the rules for every build unit;
your kickoff message names your pack and the file that lists its
units: `mastery-build-lead.md` or `mastery-build-creative.md`.

## Goal and done-when

Your pack holds every unit listed for it, each written to the
standard in `docs/standards/knowledge-pack.md` (a senior
practitioner's judgement, cited facts, worked examples, evals).
Done when:

- each listed file exists and is linked from the pack's `SKILL.md`
  router;
- `evals/<pack>/` gains at least three questions per unit, with
  answers that cite the new files;
- `docs/verification/<pack>.md` gains a dated section "Mastery
  build" that maps each unit to its files and lists what is still
  to measure;
- all checks below pass on your branch.

## Files

In scope: `skills/<pack>/`, `evals/<pack>/`,
`docs/verification/<pack>.md`, and any generated file that
`npm run gen` rewrites for your pack alone.

Out of scope: every other pack, `org/`, `LEDGER.md`, `HANDOVER.md`,
`docs/briefs/`, code under `packages/` and `apps/`. When another
pack should point to your new file, do not edit it: list the
pointer line (file and sentence) in your report. One later unit adds
every pointer at once.

Add new files where you can. Edit an existing file only to fix a
fact or to add a short cross-reference to a new file.

## Decisions already made (do not reopen)

1. Rules live in `compliance` and are cited, never restated: the
   advertiser and creator permit, AI-content labels, consumer and
   health claims. Where a rule changed recently and `compliance`
   does not yet say so, cite the primary page in your file and name
   the change in your report.
2. The effectiveness case (Effie and Dubai Lynx order) is one
   template, owned by `marketing-analyst`. Others link to it.
3. Creator work is split: the strategist owns the programme
   (tiers, budget, contract clauses); the creative director owns
   the creator brief; the copywriter owns scripts; the film editor
   owns the cut; the quality reviewer owns the check.
4. Out-of-home: the strategist owns planning (when, where, how
   measured, bought by a person); creative craft and specs go to a
   new pack `out-of-home`, built later. Do not start it.
5. Markets beyond the UAE go to a new pack `gcc-markets`, built
   later. Do not add Saudi or other Gulf facts to a role pack.
6. No paid generation, no paid call and no message to a real
   person. Where a method needs a test generation, write the test,
   its pass line and its record sheet, and mark the result "to
   measure in the first real job".
7. Worked examples use the fictional clients already in the
   standard; no real client, no real figures from a client.

## Sources and tools

Facts that can change (specs, prices, policies, laws, dates,
statistics) are read on the live web today and cited as the
standard says, primary first. Your memory is not a source. The
Firecrawl tools (search and scrape) are available in this session;
use them for pages a plain fetch cannot read. A source the audit
named as secondary is a lead to the primary page, not a citation.

## Checks (run all before each push)

1. `pnpm install --frozen-lockfile` once at the start (without it,
   four tool tests fail for want of `tsx`).
2. `node tools/validate-pack.mjs skills/<pack>`
3. `node tools/check-lines.mjs`
4. `node tools/check-org.mjs`
5. `npm test` and `npm run gen:check`. If `gen:check` names a stale
   generated file for your pack, run `npm run gen` and commit only
   that file.

## Time and pushing

About 150 minutes per unit. Push after each unit with a message
`mb(<pack>): <unit>`. At 90 minutes send the lead one progress
line. Stop at the total your units add up to, plus 30 minutes;
push what you have and report.

## Branch and report

Branch `claude/mb-<pack>`, created from the integration branch
`claude/gallant-ptolemy-ow2xx9`. Push only there; open no pull
request. When finished or blocked, send the report in section 10
of the standard to the lead session named in your kickoff, with the
`send_message` tool of the claude-code-remote server, and add:

- the pointer lines other packs need (file and sentence);
- every rule change you found that `compliance` lacks;
- what is left to measure.

Repeat the report as your final message.
