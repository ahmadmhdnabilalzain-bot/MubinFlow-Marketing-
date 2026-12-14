ROLE: WORKER

# U-meta-mastery: Meta campaigns run by an expert

Lead: `session_01CnH9wt6XhAcUhHV3HNiWX3`. Branch
`claude/u-meta-mastery` from `origin/claude/adoring-franklin-htqrwx`.
Push only there, within 30 minutes and after each item. Open no pull
request. Time limit 120 minutes; check `date -u`. Run
`pnpm install --frozen-lockfile` once. Do the work yourself; no
sub-sessions (in-session research subagents are fine).

Read first: `CLAUDE.md` (Worker, Everyone); `LEDGER.md` 4gj, 4gk,
4gl, 4gm, 4gq and 4gr in full; `skills/ppc-specialist/SKILL.md` to
its last line and every `meta*` file in its `playbooks/` and
`frameworks/`, plus `audiences.md`, `frequency-placements.md`,
`conversion-signals.md`, `structure.md`, `message-match.md`.
Skills: `superpowers:test-driven-development`;
`agency-mcp:meta-ads-manager` and `social-media-skills:` campaign
skills as reading only, if installed.

## Why

The owner (4gr): in the campaigns package the agency runs the
client's Meta campaigns, and that is expert work. A non-marketer
picks an age band, both genders and a radius; an agency that knows
Meta's settings gets far more from the same budget. The PPC
specialist must make every setting deliberately, for the UAE and for
the businesses served, and the performance lead checks the build
before launch. The pack already holds much of the theory; what it
lacks is one build method that walks every setting, in order, with
the decision rule for each.

## Decisions already made (do not re-open)

1. The client's own ad account, card and budget (4gr); the agency
   reaches it through the one-click Connect (4gm). Nothing asks the
   client to change settings themselves.
2. Clients are UAE small and medium businesses in the services
   served: restaurants and cafes, salons and spas, clinics, retail
   and e-commerce, fitness, education, home services, events. Never
   property (4gk). Destinations are the ones chosen at intake: the
   WhatsApp chat, the booking link, the website or the Instagram
   profile (4gj).
3. Sources: Meta's own current documentation (Business Help Centre,
   Meta for Developers, Meta Blueprint), each dated when read, cited
   the way the pack already cites. Use `node tools/web.mjs read
   <url>`. Where Meta's docs and practitioner sources differ, Meta's
   own rule governs and the difference is named. No invented
   benchmarks; a figure without a dated source is tagged or dropped.
4. UAE only (4fq), British spelling, no claim of compliance,
   certification or regulator acceptance; no guaranteed results.

## Done when

1. `skills/ppc-specialist/playbooks/meta-campaign-build.md`: the
   build method, setting by setting in Ads Manager order, each with
   the decision rule, the default for a small UAE budget, when to
   depart from it, and the trap a non-expert falls into:
   - goal to objective and performance goal (and when a boosted post
     is enough versus a full campaign);
   - campaign structure, Advantage+ campaign options, budget level
     (campaign or ad set), daily or lifetime, schedule, and the
     learning phase (events needed, what resets it);
   - conversion location and destination (WhatsApp, Instagram
     profile or direct, website, call, instant form) and the event
     each optimises for; dataset, pixel and Conversions API where a
     website exists; UTM parameters;
   - audience: Advantage+ audience with suggestions versus original
     audience controls; when detailed targeting still earns its
     place; custom and lookalike audiences from the client's own
     engagers and customers; exclusions;
   - location: the emirate or radius for a local business, the
     "people living in or recently in" choice, a tourist-facing
     business versus a residents' business, minimum audience size;
   - age, gender and language for a bilingual market, and why
     narrowing them usually costs more than it saves;
   - placements (Advantage+ versus manual), devices and platforms,
     and the asset per placement (9:16, 4:5, 1:1);
   - bid strategy and cost controls, frequency, attribution setting;
   - creative: number of variants, Advantage+ creative options to
     switch on or off for a brand, Arabic and English versions, the
     call to action, special ad category checks where the sector
     needs one;
   - naming, launch checks, the first 72 hours, when to change what,
     and when not to touch it.
   Router line in `SKILL.md` naming it first for any campaigns-
   package build.
2. Worked examples, one per business type in decision 2 (at least
   five), each an invented UAE client with a goal, a budget and a
   destination, showing every setting chosen and why, and the
   non-expert's version beside it with what it would cost the client.
3. `skills/ppc-specialist/scripts/check-meta-build.mjs` with its
   test: reads a build as JSON and flags conflicting or weak settings
   (for example: an objective that does not match the destination; a
   budget too small to leave the learning phase at the target cost;
   an audience narrowed below the size the budget needs; a radius
   that excludes the client's catchment; manual placements without
   matching assets; no exclusion of existing customers on an
   acquisition campaign; a special category sector without its
   category). Each flag names the setting, the reason and the fix.
   The playbook tells the agent to run it before the performance
   lead's review.
4. `skills/ppc-specialist/checklists/pre-launch.md` gains the
   script's run and the performance lead's review as steps; the
   performance lead's own checklist is out of scope (another unit).
5. `tools/landed-meta-mastery.test.mjs` (node:test): the playbook
   exists and the Router names it; each setting heading in item 1
   is present; each example exists and names its destination; the
   script flags each weak build in a set of fresh test cases and
   passes a sound one; every new file's sources carry a date.

## Out of scope

Every other pack (the e1r3 fix units and U-scheduling-bundles run
beside you), `agents/` (do not run `npm run gen`), `org/`,
`protocol/`, `packages/`, `LEDGER.md`, `HANDOVER.md`. Google, TikTok
and Snapchat builds (a later unit). If an item needs a file outside
scope, stop and report.

## Checks you run and report

- `node tools/check-lines.mjs`
- `node tools/validate-pack.mjs skills/ppc-specialist`
- `node --test skills/ppc-specialist/scripts/*.test.mjs`
- `node --test tools/landed-meta-mastery.test.mjs` (fails first,
  then passes)
- `node --test tools/*.test.mjs`

## Report

`send_message` to the lead: branch and tip; files per item; the
sources read with dates; the script's flags; the checks with output
tails; anything this brief got wrong.
