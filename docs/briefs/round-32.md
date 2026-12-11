ROLE: WORKER

# Brief: round 32 (build the standalone services)

Owner direction: `LEDGER.md` 4dv, 4dw, 4dx, 4dy, 4dz, 4ea, 4eb. Website
Design & Build, Logo & Brand Identity, and Company Profile & Business
Kit are each sold alone, paid in full in advance, with one free
revision of clear, workable feedback, no cancellations and no "cannot
deliver". Two new agents join (logo designer, business kit designer).
The client pays host, domain and provider fees directly and gives us
access; our agent sets everything up and the site works from the
first launch. No GSAP; open tools only.

Read first: `docs/benchmarks/service-routes/` (the design, with
`inquiry-and-payment.md`), `docs/benchmarks/logo-identity/`,
`docs/benchmarks/business-kit/`, `docs/benchmarks/web-creative/`,
`docs/benchmarks/web-hosting/`, `docs/benchmarks/web-integrations/`,
`docs/benchmarks/site-teardown/`.

## Rules for every unit

- Touch only the files your unit names. In shared files
  (`org/org.json`, `org/packs.json`, `org/services.json`,
  `org/artifacts.json`, `marketing-tools.ts`, contract `index.ts`,
  `toolhost.ts`, test lists of tools or agents, the protocol) add
  lines; do not move or rewrite existing ones. Run `npm run gen`
  after a change that feeds generated files; commit the output.
- Dependencies only under MIT, ISC, BSD or Apache-2.0, pinned, read
  from the package's own licence file. Ghostscript is used only as an
  unmodified separate program, as `print-run.ts` does now.
- The existing marketing route must stay exactly as it is and green.
- No dead ends (4ea): every failure path in your code ends in a
  retry, a second route, or an escalation to the operator; never in
  "undeliverable".
- Right first time (4eb): weak quality is forbidden and a wasted
  paid call is a loss. Any code of yours that can lead to a paid call
  runs every free check first (complete, confirmed inputs; rules;
  lint; sizes; rights) and refuses, naming what is missing, instead
  of spending on a guess. Writers check their own output (sizes,
  colours, fonts, links, text fit, Arabic shaping) before it is
  handed on, and tests prove each check.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. Arabic marked for the attested-usage check
  (4cx). No client names; all examples fictional. No claim of
  compliance, certification or regulator acceptance.
- Checks: `node tools/check-lines.mjs`; `pnpm install
  --frozen-lockfile` (or update the lock with `pnpm install` if you
  add a dependency, and commit it); `node tools/validate-pack.mjs
  --all`; `npm run -s gen:check`; root `npm run typecheck`;
  `node --test tools/*.test.mjs`; `npm run -s typecheck` and
  `npx vitest run` in every package you change. Read and report the
  results.
- Time limit 180 minutes. Branch `claude/r32-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  built, the checks and results, and what is not done.

## RO1. Service routes, proved on the logo route

Build option B of `service-routes/overview.md`: a `routes` list in
`org/services.json` (lead, services, skips, role overrides, rounds),
the checkers and generators in `tools/` taught it, and a hard need on
a skipped artifact dropped for that route only. Add the shared new
artifacts `service-plan` and `service-update`, and the logo route's
`logo-brief` and `logo-routes` (contract shape files, catalogue
entries, templates, examples and fixtures as the contract tests
require; fields from `build-changes.md` s1). The logo route sells one
revision round (4ea). Prove it with a test that walks a logo-only
client from inquiry brief to signed acceptance without any marketing
strategy artifact. Leave the website and profile routes as entries
with `available: false` for now.

## LA1. The logo designer agent and pack

New agent `logo-designer` under the creative director: `org/org.json`
entry, release-policy file, `org/packs.json` entry, and a full pack
`skills/logo-designer/` to the pack standard
(`docs/standards/`), built from `docs/benchmarks/logo-identity/`:
process (search first, two concept routes, Arabic and Latin drawn
together, size test sheet, one revision, signed acceptance), file
matrix, guidelines for a logo-only sale, trade mark hand-over note
(the client's own step; not legal advice), and evals under
`evals/logo-designer/`. Point at `packages/brand-kit` for the files.

## BK1. The business kit designer agent and pack

New agent `business-kit-designer` under the creative director, the
same set of org entries, and a full pack `skills/business-kit-
designer/` from `docs/benchmarks/business-kit/`: company profile by
sector (trade, contracting, professional services, hospitality,
health), client data sheet with a status per field, every kit item as
a playbook, bilingual editions, confirm-items gate (no licence
number, TRN, certificate or claim until the client confirms), print
hand-off, and evals under `evals/business-kit-designer/`.

## LF1. Logo file writers

In `packages/brand-kit`: EPS (from our own vector), JPG and WebP at
set sizes, an SVG favicon with `site.webmanifest`, Android adaptive
icon layers, iOS icon sizes, social avatar sets, PDF/X-4 beside the
existing PDF/X-3, and one file matrix generated from a table
(`logo-identity/04-deliverables.md`). Tests open each file and check
size, colour space and transparency. A native `.ai` is not written;
the hand-over note says SVG and PDF masters open in Illustrator.

## BK2. Business kit writers

New package `packages/business-kit`: from the client data sheet and
brand-kit tokens, write the company profile (multi-page PDF and
DOCX), business card and letterhead (print PDF with bleed), deck
(PPTX), email signature (HTML), vCard 4.0, and a QR code with a
scan-back test. Arabic and English editions. Libraries from
`business-kit/print-and-formats.md` (docx, PptxGenJS, pdf-lib,
fontkit and a vetted MIT QR encoder).

## WR4. Web runtime for client sites

New package `packages/site-runtime`: the open motion stack of 4dx
(Motion, Lenis, Three.js; React Three Fiber only where a section
needs it), and the first sections: design tokens from two or three
client colours (full set, AA-checked, extending brand-kit), smooth
scroll that is off for reduced motion and touch, scroll reveals, a
text splitter by word or line that never splits Arabic letters, page
transitions through the View Transition API, a shader background
(gradient and noise) with a CSS fallback, a 3D hero that shows a
poster first, loads a GLB near view, pauses off-screen and caps the
pixel ratio, and a fallback ladder (scene, video, poster) when WebGL
is missing. A demo page in English and Arabic, and Playwright tests
for reduced motion, no WebGL, right-to-left and a phone budget.

## HA1. Host access and site deploy

New package `packages/site-deploy` and the host access flow of
`service-routes/host-access-flow.md` with 4dy: a secure request
(purpose `site-host`, through the existing Secrets port; the agent
never reads the value), a read-only probe, a backup with a restore
rehearsal, protected staging with noindex, deploy adapters for SFTP,
cPanel, WordPress, Vercel, Netlify and Cloudflare, DNS changes
through provider APIs where they exist (Cloudflare first), every
record copied before a change, mail records compared before and
after, each change released by the client owner, rollback, the
hand-over with revoke advice and a next-day check that access is
gone. Ownership, contacts, transfer and the authorisation code are
never touched. For a registrar with no API, write the exact steps
for the client and report it; do not automate a log-in. New action
classes in `org/release-policy/` as the design names them.

## SO1. Service orders paid in advance

From `service-routes/inquiry-and-payment.md`: inquiry into the client
brief, estimate by the costing analyst (cost times five, 4ch; one
revision round included, 4ea), full payment through the existing
Stripe path before any paid work, terms shown and accepted before
payment (no cancellation, one revision, change orders for more), a
change order as a second charge by the same path, and the
account manager's check that revision feedback is specific and
within the brief. Provider fees are never added. The billing files
and engine rules the addendum names, plus a costing-analyst playbook
"estimate from an inquiry".

## SH1. Shopify and Telr connectors

New packages `packages/connect-shopify` (Storefront API: products,
collections, search, cart, checkout redirect, Markets context for AED,
Arabic and VAT-inclusive display; keys through the secure form,
purpose `site-integration`) and `packages/pay-telr` (hosted payment
page, signed call-back check, test and live modes). Follow the
pattern of the existing `connect-*` and `pay-stripe` packages, with
recorded-response tests; no live call in tests.

## QF1. First-shot gate on every paid call

Make 4eb true in code across every service. First map every path
that can spend money (media-gen adapters, the make tools in
`packages/marketing`, the eval and pilot runners) and list them in
your report. Then put one gate in front of all of them, building on
what exists (`prepare.ts`, `rules-check.ts`, `prompt-lint.ts`,
`lock-gate.ts`, `ceilings.ts`, `route-guard.ts`, `takes-log.ts`,
`takes-rate.ts`, engine `preflight.ts`): no paid call unless the
spec is complete and confirmed, every free check passed and the
route is the best one (4db). A refusal names what is missing and
costs nothing. A paid output that is not used is logged as waste
with its cause; a second paid attempt at the same item is refused
unless it names a cause and the fix, and that cause is proposed as a
lesson through the lesson tools (4dt). Add a read part that shows
the operator the first-shot rate and the waste by agent, service and
cause. Before delivery, work below the quality reviewer's pass mark
cannot be sent to a client: it goes back with the reviewer's points.
Update the quality-reviewer and project-manager packs (add lines)
and the protocol (a short "Right first time" section). Tests: each
refusal, the waste log, the second-attempt rule, the lesson link,
the delivery block, and that no adapter can be reached around the
gate. Files: new `packages/media-gen/src/first-shot*.ts` and
`packages/marketing/src/*first-shot*.ts`, their tests, the call
sites that must pass through the gate, the two packs, the protocol.
