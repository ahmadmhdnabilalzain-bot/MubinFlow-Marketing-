# Service routes: standalone services in our model (unit SV3)

Note (2026-12-24): dated study. Pictures come only from Nano Banana 3,
Flux 3.1 or Muse Image 2 through fal. There is no change order: extra work
is a new order, paid first. Only the two social package prices are shown
to a client. Gemini no longer checks Arabic (4mn). We never sell or host a
site: the client gets a zip and set-up guides, and adds DNS records; the
host access and go-live flow is not built as written.

Study for round 29 (`docs/briefs/round-29.md`, owner direction
`LEDGER.md` 4dv). No code or pack is changed. Every repository fact
below was read on 2026-12-11 from the file named beside it. Anything
marked `[judgment]` is this study's design, for the lead to accept or
change. No outside page was read: this unit is about our own model.

Files in this folder:
- `overview.md` (this): what exists, what is missing, the route
  mechanism, the always-artifact table, price and rounds.
- `website-route.md`, `logo-route.md`, `profile-kit-route.md`: one
  route each.
- `host-access-flow.md`: the website host access flow and approvals.
- `inquiry-and-payment.md`: inquiry, estimate, pay first, change
  orders, billing files, integration keys (LEDGER 4dw addition).
- `build-changes.md`: exactly which files the build changes, new
  artifact fields, new action classes, order of work, open decisions.

## 1. What we have

- **Services** (`org/services.json`): 11 services. `always` holds 49
  artifacts and is in scope for every client. `website` holds
  `landing-page-build` and `qa-report` and is `available: false`.
  Each artifact lives in exactly one service. The service ids are a
  fixed list in `tools/lib/services.mjs` (`SERVICE_IDS`).
- **Hard needs** (`org/lifecycle/*.json`): a row's `needs` must be
  met. `needsWhen` is optional and holds `agent`, `plan`, `client` or
  a list of services (`tools/lib/services.mjs`, `holdsProblems`). The
  always chain is tightly linked: `marketing-strategy` needs
  `measurement-plan`, which needs `agency-recommendation`;
  `brand-guidelines` needs `marketing-strategy` and `research-dossier`;
  `creative-brief` needs both of those too; `change-order` needs
  `roadmap-90d`; `project-plan` needs six always artifacts.
- **Agents** (`org/org.json`): 28 agents. The web developer
  reports to the operations manager; the graphic designer to the
  creative director. There is no logo designer and no company profile
  agent.
- **Release** (`org/release-policy/*.json`, `docs/standards/
  hand-offs.md` s1, s2): sign-off is an agent's gate; client approval
  is the client's yes; a release is made by a person, and a person is
  the client's owner or the operator. Shown-to-client items are not a
  release.
- **Screens** (`org/product.json`): intake, recommendation, setup,
  terms, strategy, plan, batch, campaign, queue, grant, change,
  library, flagged, link, top-up, switch. `recommendation` is "choose
  what to buy: a tier, or none". `setup` is "link accounts and
  confirm access".
- **Price** (`LEDGER.md` 4ch, 4bh; `skills/costing-analyst/SKILL.md`):
  cost sheet total x 5, rounded up to AED 10, no minimum; generation
  lines x 1/0.9 (4de); revision rounds only as their own line;
  ad spend, permits, third-party licences and printing apart at cost;
  the client sees counts of pieces, never a cost, model or multiplier.
- **Secrets**: a Secrets port exists in the packages. A value is
  sealed under a purpose and opened for one call (`packages/
  connect-email/README.md` "Opened from Secrets for one call";
  `packages/connect-meta/README.md` sealed under purpose
  `platform-app`); keys travel only in an `Authorization` header and
  are cut from logged answers (`packages/host-pg/README.md`).
- **Web developer rules**: `skills/web-developer/SKILL.md` "Never:
  change prices, claims, legal text, payment, domain or account
  settings". `frameworks/staging-and-rollback.md` sets the pipeline:
  staging, restore point under an hour old and restored once, release
  by a person, smoke test, 60-minute watch.

## 2. What is missing (the gaps this study closes)

1. No way to sell one service alone. `always` is unconditional, so a
   logo client would owe a marketing strategy, a research dossier and
   an agency recommendation before a logo could start.
2. No lead, helpers, reviewer or signer for logo or profile work.
3. No artifacts for logo concepts, profile facts or a site spec; no
   route-level plan and update that do not need the marketing chain.
4. No host access flow: no screen, no sealed purpose for a client's
   web host, no class for DNS or host writes, and the web developer's
   "Never" line forbids domain settings.
5. `change-access` (operations manager, person operator) is about our
   systems [judgment]; a client granting access to their host is the
   client's own act and needs its own class.

## 3. The route mechanism (recommended: option B)

A **route** is what a client buys: `marketing` (today's product, all
49 always artifacts), `website`, `logo`, `profile` (company profile and
business kit). The names are working names [judgment].

**Option B (recommended): route data beside services.** Add a `routes`
list to `org/services.json`. Each route names: `lead` (agent),
`services` in scope, `skips` (always artifacts not used), `roles`
(per-artifact producer or signer overrides) and `rounds`. A hard
`need` on an artifact the route skips is dropped for that route. So
`brand-guidelines` in the logo route needs nothing but `client-brief`,
and the existing templates, sign-offs, product screens and policy rows
are reused. New artifact types stay few (10, see `build-changes.md`).
Cost: the checkers (`tools/lib/services.mjs`, `tools/gen-policy.mjs`,
`tools/lib/product.mjs`, the policy generators) learn routes, and
every row must still resolve for the `marketing` route unchanged.

**Option A (fallback): a self-contained family per route.** New
artifact types for every step; no change to existing needs.
About 25 new types, the creative brief, copy and design chains copied
three times. Checkers change less, but the model carries duplicates
that drift. Not recommended.

Rule for both: a client who later buys marketing moves to the
`marketing` route; the skipped always artifacts then fall due once,
fed by what the first service made (`brand-guidelines`, copy, site).

## 4. Always artifacts per route

W website, L logo, P profile. K kept. S skipped. C conditional (kept
only when the stated condition holds). "Needs relaxed" = its hard
needs on skipped artifacts are dropped for that route. All 49 listed.

```
artifact              W   L   P   why
client-brief          K   K   K   intake; baseline part n/a
access-checklist      K   S   S   W holds host rows; L, P hold no accounts
onboarding-pack       S   S   S   W: access flow + service-plan instead
arabic-brand-sheet    K   C   K   L: mark or tagline in Arabic; needs relaxed
assessment-social     S   S   S   marketing work
assessment-copy       S   S   C   P: client has existing profile text
assessment-design     S   C   C   L, P: client has an existing mark/pieces
assessment-arabic     S   C   C   existing Arabic mark or text
assessment-search     S   S   S   SEO is its own service (W: in site-qa)
assessment-paid       S   S   S   marketing work
assessment-conversion S   S   S   marketing work
assessment-lifecycle  S   S   S   marketing work
assessment-website    C   S   S   W: only when a site exists
agency-recommendation S   S   S   the client chose the route to buy
win-plan              S   S   S   needs all nine assessments
research-dossier      S   S   S   light scan sits inside the new brief
competitor-watch      S   S   S   marketing work
marketing-strategy    S   S   S   needs the whole chain
roadmap-90d           S   S   S   marketing work
content-pillars       S   S   S   marketing work
measurement-plan      S   S   S   W: tracking basics inside site-spec
budget-allocation     S   S   S   no media spend
project-plan          S   S   S   replaced by service-plan
status-report         S   S   S   replaced by service-update
task-log              K   K   K   internal, never shown
work-request          S   S   S   extras go through change-order
change-order          K   K   K   needs relaxed; sells extra rounds
brand-guidelines      S   K   C   L: the guidelines; P: input, see route
creative-direction    S   S   S   site-spec / logo-routes / profile-brief
creative-brief        K   C   C   W: media requests; L, P: when pictures
review-decision       K   K   K   cheap sign-off note
disclosure-record     C   C   C   any AI-made picture or sound shown
copy-deliverable      K   S   K   L: tagline is the client's
design-deliverable    K   K   K   W designs; L file set; P layouts, print
production-plan       C   C   C   only where a generation chain runs
generation-plan       C   C   C   only where a generation chain runs
rough-cut             C   S   S   W: only for video loops
grade-pass            C   S   S   as rough-cut
sound-pass            C   S   S   as rough-cut
composite-pass        C   S   S   as rough-cut
video-deliverable     C   S   S   as rough-cut
optimisation-plan     S   S   S   needs performance data
learning-log          S   S   S   needs performance data
performance-dashboard S   S   S   needs performance data
performance-report    S   S   S   needs performance data
client-report         S   S   S   monthly marketing report
client-update         S   S   S   replaced by service-update
escalation            K   K   K   always possible
sop                   S   S   S   agency's own
```

Kept in all three: `client-brief`, `task-log`, `change-order`,
`review-decision`, `escalation`, `design-deliverable`. The senior bar
is met by the new route artifacts (what each route does that the
always chain would have done) and the sign-offs in each route file.
The skips are safe because each skipped artifact exists to feed
marketing work; its one thing a standalone service needs (a brief,
a plan, an update) comes from a new route artifact.

## 5. Price: cost x 5, what is costed, rounds sold

- **Rule** (4ch, 4bh): the Costing Analyst builds a sheet for the
  exact scope of the `service-plan`; price = total x 5 rounded up to
  AED 10, no minimum, no margin of its own. The client sees counts by
  kind of piece, never a model, provider, cost or multiplier.
- **Every sheet lists**: Claude tokens for each agent run named in the
  route file (the agents' own model use is cost, 4bh); Gemini reads;
  Higgsfield pictures and film seconds at x 1/0.9; ElevenLabs sound;
  RunPod time for 3D renders and bakes; Firecrawl reading; the route's
  share of shared infrastructure (relays, our preview hosting) by the
  equal-share rule in `skills/costing-analyst/frameworks/
  shared-and-fixed-costs.md`.
- **Apart, at cost, never multiplied** (`frameworks/
  pass-through-lines.md`): the client's hosting plan, domain
  registration and renewal (the client buys these direct, never
  through us [judgment]); paid fonts, themes or plugin
  licences; printing. The costing pack's four apart lines hold; hosting
  and domain are new members of that list: a build change.
- **Rounds** (`retries-and-rejects.md`: "the default of two rounds in a
  proposal is a package term; ... its own line"): each route sells a
  stated number of rounds (route files give them). A round line is
  rounds x the runs and generations one round repeats, priced like the
  original. A round beyond the sold number is a `change-order`, costed
  and x 5 the same way, shown to the client before any work.
- **Rates with no read yet** (`rate-card.md` "Lines with no rate
  read"): Higgsfield 3D generation, any GPU bake not yet priced, and
  hosting previews. They enter as `[unverified]` at the highest figure
  seen until the costing analyst reads them.
- **Cost drivers per route** (the scope variables the plan must
  state): see each route file, section "Costed".
