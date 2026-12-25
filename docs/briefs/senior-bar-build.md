ROLE: WORKER

# Brief: build an agent up to its senior bar

One unit per agent. Your unit's entry at the end names the agent, its
bar, its branch and anything special. Read `CLAUDE.md` ("Worker" and
"Everyone") and `docs/standards/knowledge-pack.md` first.

## Why

The owner set the minimum standard: for each role, a list of what a
senior with long experience owns, in the shape of the three files in
`docs/direction/2026-12-10-owner-direction-58.md` (LEDGER 4cc). Each
agent must meet every bullet of its bar. "Meet" means the agent's pack
holds the knowledge a senior uses to do that work, at senior depth, and
an eval tests it.

## Goal and done when

1. **Coverage first.** Write `docs/assessment/coverage/<agent>.md`:
   every bullet of the bar, in the bar's order, each with: the status
   before your work (Matches, Partial, Missing, Route), the pack files
   that hold it, and after your work the status, files and the eval
   items that test it. Read the pack yourself; do not trust file
   names.
2. **Close every Partial and Missing bullet** in the agent's own pack,
   at senior depth (next section). A bullet may stay open only for an
   outside blocker (a key, a connector, a person) and the coverage file
   names the blocker.
3. **Evals.** For each bullet you closed, at least one new scenario
   (with senior tells in a rubric) or one factual question, in new
   files `evals/<agent>/scenarios-bar.md`, `rubric-bar.md` and
   `questions-bar.md`, in the format of the pack's existing eval files.
4. **Checks pass** (below), and `npm run gen` has regenerated
   `agents/<agent>/agent.md`.

## Senior depth: what each closed bullet must contain

Write it where it fits: extend an existing file when the topic is
already there, otherwise a new file in `frameworks/` (how to decide),
`playbooks/` (how to do it, step by step) or `checklists/`. Each
closed bullet gives:

- what a senior does, decides and refuses in this work, and in what
  order;
- the method, step by step, with the thresholds and numbers a senior
  uses, each with a source (`S<n>` in `sources.md`) or tagged
  `[judgment]` when it is reasoned, `[unverified]` when you could not
  read the source;
- the UAE and Gulf specifics: platforms used here, Arabic and English,
  regulators and permits (point to the `compliance` pack by file name;
  never state that something is compliant);
- the tools a senior uses (the bar names some, such as Figma, Screaming
  Frog, Premiere Pro, ManyChat, Looker Studio): what each is for, what
  the senior gets out of it, and how this agent gets the same result:
  a tool the app gives it (read `agents/<agent>/agent.md` and
  `docs/standards/product-policy*.md`), the client's or a person's
  hands working from the agent's written spec, or "not available"
  stated plainly;
- the common failures and how to catch them;
- a short worked example on a fixture client
  (`docs/standards/fixture-clients.md`); invent no other client.

A bullet that needs a person in the room (being on camera, shooting,
hosting a live, a meeting) is met by a route: say who does it (a
creator, the client's own face, a generated presenter, a person on the
agency side) and give the agent what it needs to direct, brief and
judge that work. Say plainly that it cannot do the in-person part.

A bullet whose craft another role owns in this agency (for example
editing a film is the film-editor's) is met when this agent can brief
it, judge it and knows where it lives: write that brief-and-judge
knowledge here and name the owning pack by file name. Do not edit the
other pack.

## Rules

- Pack rules (`tools/validate-pack.mjs`): every `.md` is linked
  directly from `SKILL.md` (a sub-router does not count); one folder
  level; kebab-case names; no name starting with `agent`,
  `environment`, `deployment` or `memory_store`; files at most 300
  lines; `SKILL.md` at most 250 lines (raised on 2026-12-10; merge
  the integration branch if your base still says 150); every `S<n>` in
  `sources.md` cited. Links to another pack go only to a shared pack's
  `../<pack>/SKILL.md`; such a link also routes that shared pack to the
  agent (`npm run gen` adds it to `agents/<agent>/agent.md`), so add
  one where the agent needs a shared pack it does not hold yet. Name a
  role pack in plain text; the validator rejects links to role packs.
- Every line at most 80 characters. British spelling. No client names,
  figures or secrets. No claim of compliance, certification or
  regulator acceptance.
- Reading official and public web pages with curl through Bash is part
  of this task and approved by the owner (the network was opened on
  2026-12-10). WebFetch may fail; use `curl -sL`. Prefer the platform's
  own documentation, the regulator's site and the standard's own text.
  Note what you could not read.
- Files in scope: `skills/<agent>/`, `evals/<agent>/`,
  `docs/assessment/coverage/<agent>.md`, and `agents/<agent>/agent.md`
  as regenerated. Out of scope: every other pack, `org/`, `packages/`,
  `tools/`. If a gap belongs in a shared pack (for example `ai-search`
  or `video-production`), write what the role needs in its own pack and
  list the shared-pack gap in your report.

## Checks

`node tools/validate-pack.mjs skills/<agent>`, then
`node tools/validate-pack.mjs --all`, `node tools/check-lines.mjs`,
`node tools/check-org.mjs`, `node --test tools/*.test.mjs`,
`npm run gen` and `npm run gen:check`. Run `CI=true pnpm install
--frozen-lockfile` first if `gen` needs it.

## Time, branch, report

120 minutes. Push only to your unit's branch; no pull request. Commit
as you go. Report to the lead session
`session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message, and repeat it as
your final message: branch and head commit; checks with results;
bullets before and after (counts of Matches, Partial, Missing, Route);
files added and changed; eval items added; what stays open and why;
shared-pack gaps; sources you could not read.

## Units

### BB1 social-media-manager

- Bar: the "Senior Social Media Content Creator" file in owner
  direction 58, every bullet. Branch `claude/bar-social-media-manager`.
- Owning packs for craft bullets: film editing and retention editing
  (`film-editor`), carousel and static design (`graphic-designer`),
  sound and music (`film-editor`), generated media
  (`generation-specialist`), DM funnels on WhatsApp (`cro-specialist
  `), comments and listening (`social-media-manager`,
  `social-listening`). Social-media-manager still owns the strategy,
  the brief and the judgement for each, and owns outright: platform-
  native storytelling, full-funnel content, social SEO, trend use,
  repurposing flywheels, hooks in the brief, live streaming and event
  coverage plans, UGC and creator programmes, paid-social creative
  alignment with the performance team, social commerce, localisation,
  creator and permit rules, retention analytics and content systems.

### BB2 seo-specialist

- Bar: the "Senior SEO Expert" file in owner direction 58, every
  bullet. Branch `claude/bar-seo-specialist`.
- The `ai-search` shared pack holds answer-engine detail; this agent
  must still own the GEO and AEO strategy and method. App store
  optimisation lives in `app-marketing`; this agent owns the alignment.

### BB3 web-developer

- Bar: the "Senior Website Designer" file in owner direction 58, every
  bullet. Branch `claude/bar-web-developer`.
- The web-developer is the agency's website role, so it owns the whole
  bar: UX and UI architecture (sitemaps, flows, wireframes,
  prototypes), design systems, responsive design, accessibility,
  motion and micro-interactions, CMS and no-code builds (Webflow,
  WordPress, Framer, Shopify, plus Salla and Zid), user research and
  usability testing, CRO, scoping and estimation. Brand assets and
  iconography are produced by `graphic-designer`; this agent briefs and
  judges them.

## Units from the assessors' bars

For these units the bar is `docs/assessment/bars/<agent>.md`, every
bullet. The assessor's rating and "Gaps to close" are a starting point,
not the answer: `docs/assessment/rating-<agent>.md` where it exists,
otherwise the group file (`assess-<letter>-*.md`). Do your own coverage.
Branch for each: `claude/bar-<agent>`.

### BB4 graphic-designer

- The web-developer owns site architecture, CMS and no-code builds and
  user research on sites; the cro-specialist owns test analysis. The
  graphic-designer owns the design-level work: flows and wireframes for
  what it designs, responsive layout systems (breakpoints, fluid grids,
  touch targets), design systems, usability checks of its own designs,
  CRO-aware layout, consent and disclosure design, art direction and
  review of junior work, scoping and estimating design work. Name the
  owning packs in plain text where the full method lives elsewhere.

### BB5 copywriter

- Add the rule that Arabic address for a woman-facing service is
  feminine and stated, with an eval. Seasonal copy (Ramadan, Eid,
  National Day) is written here as a copywriter's playbook; the
  creative-director's Ramadan files are named in plain text. Social
  search for captions and on-screen text is owned here at the word
  level. Mentoring and editing other writers is a playbook here.

### BB6 social-media-manager

- Add the "by" hour in Gulf time to every call and a re-read date for
  every watch row (template and checklist), owned formats and creator
  collaborations (setting trends), social search, luxury and
  hospitality fit codes, retention analytics for rides, and a 72-hour
  multi-site brief. Route `ai-search` and `industry-playbooks` by link
  if the agent needs them.

### BB7 marketing-analyst

- Add top-down opportunity sizing, SQL and BigQuery methods (the agent
  writes the query and a person or a connector runs it; say so), email
  and CRM list-health reading, a review-and-coaching checklist, and a
  persuasion scenario. Route `ai-search` and `uae-media-buying` by link.
  A GA4 or Search Console reader is a code gap: list it, do not build.

### BB8 quality-reviewer

- Add a brand-guideline conformance step, the missing accessibility
  rows (alt text, colour-only meaning, reduced motion, reading order),
  a hook-and-journey step in the film audit, regulator approval and
  licence-number rows, a check that phone numbers, URLs and QR codes on
  a piece resolve, and a final-listen checklist for a person.

### BB9 arabic-editor

- Add Arabic keyword, hashtag and handle review, Gulf dialect examples
  by placement, a cross-client term base template, and a playbook for
  coaching authors on recurring faults. The lead has settled the S1
  disagreement: the generic imperative is normal in Gulf captions as
  well as on buttons, so the scenario's sheet excerpt and the pack's
  Rimal sheet example are wrong to limit it to buttons. Change both to
  allow it in captions and buttons, say where it is not used (formal
  or government register, a woman-only audience), and keep the
  rubric's rule that flagging the correct imperative is a false
  alarm.

### BB10 creative-director

- Add coaching makers and setting the standard, freelancer, studio and
  talent management (with the managing-director named in plain text
  for hiring), and a craft-standards framework (D&AD, Cannes Lions,
  Effie: what each judges and how a piece is held to it). No claim of
  any award.
