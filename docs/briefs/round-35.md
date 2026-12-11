ROLE: WORKER

# Brief: round 35 (follow-ups from rounds 31 to 34)

Rounds 31 to 34 are merged. Each unit below closes something a worker
reported as not done, or a gap the case study found. Owner rules that
bind every unit: right first time and weak work forbidden
(`LEDGER.md` 4eb), no dead ends (4ea), the five set-up items are tick
boxes, not questions (4br), a glance at the social pages a business
itself links is allowed (4ec), public social figures come from
`public_read` (4bu, 4cf), no claim of compliance, certification or
regulator acceptance anywhere.

## Rules for every unit

- Touch only the files your unit names; in a shared file add lines,
  do not rewrite others' lines. Run `npm run gen` after a change that
  feeds generated files and commit the output. Lines at most 80
  characters, files about 300 lines, functions about 30. British
  spelling. Arabic marked for the attested-usage check (4cx). No
  client names; all examples fictional.
- Write the failing test first from the case named, then the fix.
- Checks: `node tools/check-lines.mjs`; `pnpm install
  --frozen-lockfile`; `node tools/validate-pack.mjs --all`;
  `npm run -s gen:check`; root `npm run typecheck`;
  `node --test tools/*.test.mjs`; `npm run -s typecheck` and
  `npx vitest run` in every package you change. Read and report.
- Time limit 150 minutes. Branch `claude/r35-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  changed, the checks and results, and what is not done.

## AS2. Social assessment: read first, "not assessed" last

AS1 made "not assessed, no access" the path for social pages. That is
wrong. The order is: (1) public figures through `public_read` (4bu)
when a key is set; (2) one glance at each profile the business itself
links (4ec: one page load, as a person clicks it, no further links, no
collection of posts or figures, no log-in; a sign-in wall is recorded,
not worked around); (3) only what neither gives is `notAssessed`,
with the reason and who can give it. Add a source value `glance` to
the assessment's evidence so a row can say what was seen at a glance
(bio, verified mark, follower count shown on the page, last post
date, languages used) and mark it as one look, not insights. GL1
builds the glance itself; you only use its name. Files:
`packages/contract/src/marketing-assessment.ts` and its tests,
`packages/marketing/src/marketing/services/toolhost-coverage.ts` and
its tests, the `assess-new-client` playbook and `assessment-social`
template AS1 changed (find them with `git log -p` on AS1's commit).

## GL1. The glance

Add a `glance` mode to `web_capture`: given a profile address that the
client's own site links (checked: the address must appear as a link
on a page of the client's site read in this task), load that one page
once in the real browser, dismiss a cookie or sign-in prompt only by
its close button, take one screenshot and the visible text, and stop.
Robots rules are not read for this one load (4ec); every other read
still obeys them. Never fill a form, never log in, never follow a
link, never scroll for more posts. A sign-in wall returns
`signInWall: true` and what was visible. One load per profile per
task; 1 request a second per host. Files: `packages/web-capture/`,
the `web_capture` input in `packages/contract/src/` (the file that
holds it), its toolhost handler in `packages/marketing/`, their
tests. Do not edit `toolhost-docs.ts` (SZ1 splits it).

## LO1. Onboarding order and assessments in scope

The case study found the onboarding order contradicts the artifact
dependencies (a step asks for a document that is made later), and
that assessments are made for services the client has not bought.
Make the order follow the dependencies in `org/artifacts.json` (a
test that fails when a step needs an artifact made after it), and
make the assessment set follow the services in scope on the signed
brief or order (an assessment for an unsold service is not made; the
win-plan may still name it as an upsell, marked as such). Files:
the orchestrator step files in `packages/marketing/src/marketing/
services/` (`orchestrator-steps.ts` and its neighbours, not
`assumed-facts.ts`), their tests, the `client-onboarding` playbooks
other than `assess-new-client`, and lines added to its SKILL.md.

## AF1. Agent files: the role first

Built agent files are about 3,800 lines with the role at the end, and
each repeats the whole protocol. Change `tools/build-agents.mjs` so a
file starts with the role (who, reports to, what it makes, what it
must never do), then its pack router, then one short protocol
digest with a link to `protocol/operating-protocol.md`, not a copy.
Keep every tool line and the no-shell rule. Test: the role is in the
first 40 lines; no file over 600 lines; every tool still listed.
Files: `tools/build-agents.mjs`, `tools/build-agents.test.mjs`, the
generated `agents/*/agent.md`, and the runner test only if a count
changes.

## CF3. A plain "guarantee"

CF2 compares promises with the client's own terms but does not catch a
plain "guarantee", "guaranteed" or "ضمان" next to a refund policy that
limits it. Make each hold with the reason, and keep "1-year
manufacturer warranty" (a stated, limited warranty) passing when the
terms say the same. Files: `packages/engine/src/marketing/
preflight-terms.ts` and its test, a line in
`skills/compliance/promises-and-own-terms.md`.

## RO2. Routes: what RO1 left

The logo route is still `available: false`, though the logo pack now
exists: flip it and make the route check prove it (the lead removed
the old "pack not written" case from `tools/routes.test.mjs`; restore
that case with a stand-in lead that has no pack). Add the product
screens for the service routes, the release classes for logo files
(use `re-export-signed-off-logo` already in
`org/release-policy/logo-designer.json`), the pay step SO1 needs in
the product definition (an order is paid before work starts, LEDGER
4ea and SO1's `service-rules.ts`), and a costing line for each route
in the costing pack. Files: `tools/lib/routes.mjs`,
`tools/lib/check-routes.mjs`, `tools/lib/product.mjs`,
`tools/lib/gen-product.mjs`, their tests, `org/release-policy/`,
`skills/costing-analyst/`, generated output.

## HW1. Host wiring

Wire into the production host what the packages now offer: SO1's
`orderMove` with `serviceTerms` passed through; Telr from
`packages/pay-telr` as the payment vendor; the site-host and
site-integration capabilities from `packages/site-deploy` and
`packages/site-runtime`; PS1's `marketingAssumptionReopens` called
when a client's answer replaces an assumed fact; and the shared
first-shot gate (QF1, `vendors.firstShot`) given the host's `rules`,
`locks` and `best` route table, so locks and best route are checked
on every paid call. Every live call stays
behind its key and the existing approval; with no key the host says
what is missing (no dead end). Files: `apps/web/` host files
(`host-prod/` and neighbours) and their tests only.

## WP2. Web developer pack: the teardown notes

WP1 started before the site teardown (`docs/benchmarks/
site-teardown/ts1.md`) was merged. Read it and add what the web
developer pack lacks: the techniques only (never a copy of any site),
each with its open tool (4dx: no GSAP) and a test of done. Files:
`skills/web-developer/` only.

## SZ1. Two files over size

`packages/marketing/src/marketing/services/toolhost-docs.ts` and
`docs/link/mubinflow.md` are well over 300 lines. Split each by
subject into files under 300 lines with no change of content or
behaviour; fix every import and link. Files: those two, the new
files, and imports of `toolhost-docs.ts`.

## PR1. The protocol after consult, lessons and meetings

Read `protocol/operating-protocol.md` whole. Consult (9b), meetings
(9c), lessons and the assumed path were added by separate units. Make
the numbering, cross-references and run-bound rules agree, remove
repeats, and keep every rule. A test in `tools/` checks that every
"section N" reference points at a heading that exists. Files: the
protocol, the new test.

## OF1. Official routes before any scraper

When the client has connected its Instagram business account, read
rivals' public figures through the platform's own business discovery
route (followers, post count, recent posts with like and comment
counts) and Meta's Ad Library for rivals' running ads; YouTube public
statistics through the YouTube Data API. `public_read`
(ScrapeCreators, 4bu) is used only where no official route gives the
figure (for example TikTok), and a row always names its source.
Check each route's current terms and limits in the vendor's own
documentation first and cite them in `sources.md`. Never log in as a
person, never use a scraper that works around a block. Files: the
`platform_read` and `public_read` handlers in `packages/marketing/`,
the connector packages they call (`packages/connect-*`), their
tests, and lines added to `skills/social-media-manager/` and
`skills/marketing-analyst/`.

## QF3. First shot: what QF1 left

Store the waste log: bind `FirstShotLedger` to the Store so it
survives a restart (a test that writes, restarts and reads). Show
`marketingFirstShotReport` to the operator: a page under the
operator area of `apps/web` (not `host-prod/`, HW1 owns it) with the
first-shot rate and waste by agent, service and cause, and the 90%
aim, 80% alarm and 20-asset minimum. Teach the generation specialist
to write each asset's `confirmed` setting (brief, colours, words,
sizes, rights, prompt, size) before any paid call, with an example
in its pack. Files: the first-shot files in `packages/marketing/`,
an operator page and its test in `apps/web/` outside `host-prod/`,
`skills/generation-specialist/`.

## BC1. A business card library by category (LEDGER 4ed)

Build, in `skills/business-kit-designer/`, a library of business card
design patterns grouped by business category, using the gallery at
`https://www.designrush.com/best-designs/print/business-cards` and its
category pages as inspiration. Read it with the real browser (plain
fetches are refused): paths its robots file allows only (its query
filters such as `?industry=` are disallowed, so use path pages and
links shown on them), one request a second, no log-in, no forms, no
downloads kept. If a category is reachable only through a disallowed
filter, cover it from other open galleries or printers' guides and
say so in `sources.md` (no dead end).

For each category (at least the ones the gallery offers, plus the
UAE sectors the pack already covers: contracting, health,
hospitality, professional services, trade): 5 to 8 patterns, each a
short entry in our own words: layout, type pairing, colour, finish
and stock (foil, emboss, spot UV, edge colour, weight), what it says
about the business, when not to use it, how it works with Arabic on
the back or the same face (RTL, attested Arabic only, 4cx), and the
print file needs (bleed, safe area, CMYK or spot, minimum type
size). Link each pattern to the page where it was seen, with the
date read. Never describe a single design so closely that it could
be rebuilt as a copy; never name a design as ours. One file per
category group under `frameworks/card-library-*.md` (under 300
lines each), one index `frameworks/card-library.md` routed from
SKILL.md, and a playbook step in the card brief that picks two
patterns from the client's category before any drawing. Files:
`skills/business-kit-designer/` only, and `evals/business-kit-
designer/` if a scenario is added.

## BR1. A brochure and company profile library (LEDGER 4ee)

As BC1, for brochures and company profiles (bi-fold, tri-fold,
booklet, A4 profile, digital PDF profile), grouped by business
category and by fold. Source named by the owner: the Envato Elements
brochure gallery. It sits behind a bot challenge: try one ordinary
load of `https://elements.envato.com/graphic-templates/brochure` in
the real browser; if a challenge page shows, stop, do not solve or
wait it out, record that in `sources.md`, and build from open
sources instead (printers' guides, open galleries, Envato's own
public articles where readable). Main sources (LEDGER 4ef):
`https://www.behance.net/search/projects/company%20profile%20design`,
`https://www.magnific.com/vectors/company-profile-design`,
BrandPacks' list of InDesign company profile templates
(`brandpacks.com/best-company-profile-templates-for-indesign/`)
and Dribbble, whose robots file disallows `/search/`: do not read
`https://dribbble.com/search/company-profile`; use only its allowed
pages (a tag page such as `/tags/company_profile` and single shots
linked from it), after checking its robots file yourself. Re-check
each robots file before reading; a page that answers with a bot
challenge is recorded, not worked around. Aim for 40 or more
patterns across at least 8 business categories.
Each pattern: grid and fold, cover
approach, page order for a company profile (the pack's
`profile-core-order.md` stays the rule), type, colour, imagery,
paper and finish, Arabic edition (RTL page order, mirrored folds,
attested Arabic only, 4cx), print needs (bleed, creep, panel widths
for tri-fold). Files: `frameworks/brochure-library*.md` in
`skills/business-kit-designer/` (BC1 owns `card-library*`; add lines
only to SKILL.md and `sources.md`).

## CF3 also (second case study)

Two more cases for CF3, in the same files plus `preflight-claims.ts`
and `preflight-words*.ts` and their tests: "the first one we made",
"our first basket" and "be the first to know" (an origin story or an
invitation, not a superlative) pass, while "the first and only" and
"first ever" still hold; and a line that reports the client's own
badge as evidence ("the site shows a Money Back Guarantee badge")
passes when it is marked as a quote of the client's material, not a
promise we make.

## AV1. Assumed values where a plan needs a number

The second case study could not write the strategy's forecast, the
budget allocation or a pillar target without inventing figures:
those fields take no "not known" or "assumed" value. Let the forecast
in `marketing-strategy`, every amount in `budget-allocation` and
`MarketingLooseMeasure` carry `assumed` (with its basis, as PS1's
assumed path) or "not known" (with who gives it), and make the
engine hold release while an assumed money figure is unconfirmed.
Also: a document whose `builtFrom` names `brand-guidelines` is held
until that document exists (a check, not a trust); `audience:
babies-children` is accepted at the top level of the claims input
with a clear error elsewhere; a `content-calendar` may span two
calendar months (a 4-week campaign) up to 6 weeks. Files: the
contract files of those artifacts and of the claims input, their
fixtures and tests, the engine hold in `packages/engine/`, generated
shapes. Not `preflight-*` (CF3).

## TP1. Our own print templates (LEDGER 4eh)

We build templates instead of buying them. In `packages/business-kit/`
add a writer for IDML (InDesign's open XML package format: write it
from the published specification, no copied files) and five of our
own templates built from code: two business cards (one per BC1
pattern family), one tri-fold, one A4 company profile of 8 pages, one
letterhead. Each in English and Arabic (RTL page order and mirrored
folds), with bleed, safe area, CMYK swatches and paragraph styles
named, fonts by name only (licensed fonts are never bundled). Test:
each opens as a valid zip with the required parts, styles and pages
listed in the specification; an exported PDF from the existing PDF
writer matches page count and sizes. Files: `packages/business-kit/`
(new `idml/` folder and tests), and lines added to
`skills/business-kit-designer/tools.md`.

## CA1. Cost audit: what we pay for and what we can build (4eh)

List every paid service the code calls or the packs recommend (find
them in `packages/*/src`, `apps/web` host files, `skills/*/tools.md`
and `LEDGER.md`): what it is used for, how it is charged, a rough
monthly cost at 10 clients (marked as an estimate with its basis),
and a verdict: keep (a model we cannot build: image, video, voice,
music generation), replace with our own build (name the open method
or open-licence library: MIT, ISC, BSD or Apache-2.0 only), or
replace with an official free route. For each "replace", write a
one-paragraph unit a worker could take, with the quality test it
must pass to be as good as the paid one (4eb: never a weaker
result to save money). Write it to `docs/plan/cost-audit.md` (under
300 lines). No code change, no sign-up, no paid call.

## LT1. Thirty clients at once (load test, free)

Prove how the system behaves with 30 clients working at the same
time, with no paid call: a stand-in model in place of the real one
(answers in a fixed time drawn from a realistic spread, 20 to 90
seconds a task, and a fixed small output that passes its schema).
Drive 30 fictional clients through onboarding to the content
calendar through `packages/worker-service` and `packages/queue` as
production would. Measure: tasks a minute, time from intake to
calendar per client, the slowest step, waits on locks or the store,
and where per-vendor rate limits (Anthropic, Higgsfield,
ElevenLabs, Google) would bind at 30 clients (from each vendor's
published limits, cited). Fix nothing outside the test; report each
bottleneck with its cause and a proposed fix. Files: a new
`packages/worker-service/tests/load-30.test.ts` (skipped unless
`LOAD_TEST=1`), helpers beside it, and `docs/plan/load-30.md` with
the results (under 300 lines).

## RF1. Engine fallout of the service routes (urgent)

RO1 (service routes) left 16 engine tests failing, in
`packages/engine/tests/marketing/chain.test.ts` and
`walkthrough.test.ts`: `design-deliverable` is no longer made in the
chain from a released calendar (RO1 added `needsWhen` entries on
`logo-routes` with `holdsWhen: ["logo-identity"]`, an array, in
`org/lifecycle/production.json`), and the walk refuses
`service-update` (and likely `service-plan`, `logo-brief`,
`logo-routes`, `meeting-notes`) with `no-showing-class`. Make the
engine read the new condition shape (a condition that holds only
for a sold route must not hold a marketing client), give each new
artifact its showing class in `org/release-policy/` as the existing
ones are, and make all engine tests pass without weakening any
test. Files: `packages/engine/src/marketing/` (the lifecycle and
release readers), `org/lifecycle/*.json`, `org/release-policy/*.json`
(except `logo-designer.json`, which RO2 also edits: add lines only),
generated output, engine tests. Time limit 90 minutes.

Every other unit: until RF1 is merged, those 16 engine tests fail on
the base; ignore only those, by name, in your report.

## FX1. App fixes that need no design

The app shows internals to users. Fix, with a test for each: a test
that fails when any message key used in `apps/web/src` is missing in
either language (the figures page shows `posts.title`, `posts.lead`,
`posts.none`); question group labels shown raw ("access", "money")
get their words in both languages; plan line names ("picture post on
instagram") come from the message files in both languages; the page
title follows the interface language; checkout shows the client's
business name, never its id, and no agent ids or developer notes
("client-approve", "Scripted payments..."); the dirham shows as the
attested symbol or "AED" with no stray full stop (mark for 4cx);
the muted text colour reaches 4.5:1 on paper; the phone bottom bar
does not show on desktop. Do not restyle anything else: the
redesign goes through the agency's own workflow with the owner as
client (LEDGER 4ei, 4ej). Files: `apps/web/src/` components, pages
and `messages/`, `apps/web/tests/` (not `host-prod`, not the operator
first-shot page QF3 adds).

## WS1. The minimum standard for websites (LEDGER 4el)

The owner set six galleries as the minimum standard:
`https://www.awwwards.com/websites/3d/`, `https://peachweb.io`,
`https://dribbble.com/tags/3d-website`,
`https://webflow.com/made-in-webflow/3d%20animation`,
`https://www.landing.love/categories/3d-website/`,
`https://refs.gallery/category/3d`. Read each robots file first
(named AI crawler rules included: if Claude's crawlers are shut out,
do not read the site); read allowed pages in the real browser, one
request a second; a security block or challenge is recorded, not
worked around. From the sites you can read, take 20 or more
award-level websites and write what makes each reach that level, in
technique only: the 3D or motion idea, how it is built with open
tools (4dx: no GSAP; Three.js, React Three Fiber, Motion, Lenis,
CSS scroll-driven animations, View Transitions), loading and
performance tricks, type and layout, interaction details, sound, the
mobile version, and what an Arabic version would need. Never a copy
of a site, never a site's code or assets.

Then turn it into the bar: `skills/quality-reviewer/` gets a website
standard (a scored sheet: concept, craft, motion, 3D, type, detail,
performance, accessibility, Arabic, mobile), with the pass line set
at the level of the gallery work and a line that work below it is
returned; `skills/web-developer/` gets the techniques (new files,
router lines; WP2's files stay). Files: those two packs only, and
`evals/web-developer/` if a scenario is added.
