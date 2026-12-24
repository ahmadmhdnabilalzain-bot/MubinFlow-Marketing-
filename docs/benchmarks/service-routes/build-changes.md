# What the build changes, exactly

Note (2026-12-24): dated study. There is no change order: extra work is a
new order, paid first. Only the two social package prices are shown to a
client. We never sell or host a site: the client gets a zip and set-up
guides, and adds DNS records; the host access and go-live flow is not
built as written.

Nothing is changed by this study. Paths below were checked to exist on
2026-12-11. `[unread]` marks a file whose inner workings this study did
not read in full; the build lead reads it before editing.

## 1. New artifact types (`org/artifacts.json`)

Existing fields: `id`, `name`, `stage`, `inProduct`, `producer`,
`consumers`, `reviewers`, `signOff`. Ten new rows, all `inProduct:
true`:

Each: stage; producer; consumers; reviewers; sign-off.

- `service-plan`: planning; project-manager; account-manager,
  operations-manager, costing-analyst, the route lead; reviewer
  operations-manager; sign-off account-manager.
- `service-update`: reporting; project-manager; account-manager; no
  reviewer; no sign-off.
- `logo-brief`: onboarding; logo-designer; creative-director,
  arabic-editor, graphic-designer; reviewers arabic-editor,
  gulf-reader; sign-off creative-director.
- `logo-routes`: production; logo-designer; creative-director,
  graphic-designer; reviewers arabic-editor, gulf-reader,
  quality-reviewer; sign-off creative-director.
- `profile-brief`: onboarding; business-kit-designer; copywriter,
  graphic-designer, arabic-editor; reviewer arabic-editor; sign-off
  creative-director.
- `profile-facts`: onboarding; business-kit-designer; copywriter,
  graphic-designer, quality-reviewer; reviewers quality-reviewer,
  arabic-editor; sign-off account-manager.
- `site-spec`: execution; web-developer; copywriter, graphic-designer,
  generation-specialist, seo-specialist, quality-reviewer; reviewers
  creative-director, seo-specialist; sign-off operations-manager.
- `site-build`: execution; web-developer; quality-reviewer,
  seo-specialist; reviewer seo-specialist; sign-off operations-manager.
- `site-qa-report`: execution; web-developer; operations-manager,
  account-manager; reviewers seo-specialist, quality-reviewer;
  sign-off operations-manager.
- `site-handover`: execution; web-developer; account-manager,
  operations-manager; no reviewer; sign-off operations-manager.

(Reviewer and signer choices are [judgment]; the signers for the
website match `landing-page-build` and `qa-report` today.)

Lifecycle rows (`org/lifecycle/`), fields as now (`needs`, `cadence`,
`clientApproval`, `release`, `releasedBy`, `startsOn`):

- `planning.json`: `service-plan`: needs `client-brief` signed off;
  cadence once; clientApproval always; release by person.
- `reporting.json`: `service-update`: needs `service-plan` signed
  off; cadence weekly and on milestone; clientApproval none; release
  true, `releasedBy: "show"`.
- `onboarding.json`: `logo-brief` (needs `client-brief`; approval
  always); `profile-brief` (needs `client-brief`; approval always);
  `profile-facts` (needs `profile-brief`; approval always).
- `production.json`: `logo-routes` (needs `logo-brief`, and
  `arabic-brand-sheet` when the mark carries Arabic; approval always;
  release by person).
- `execution.json`: `site-spec` (needs `client-brief`,
  `access-checklist`; approval always); `site-build` (needs
  `site-spec`, `copy-deliverable`, `design-deliverable`; approval
  always; release by person; `startsOn` submitted -> `site-qa-report`);
  `site-qa-report` (needs `site-build` draft, `site-spec`; approval
  none); `site-handover` (needs `site-qa-report`; approval none;
  releasedBy show).
- Changed: `copy-deliverable` needs `profile-facts` in the profile
  route (`needsWhen`, holds when the `profile` route is in scope).

Field sketches (the artifact templates the packs write):
- `service-plan`: route, client, languages, deliverables as counts by
  kind, rounds sold, milestones with dates, approvals map (who, what),
  price in AED and its sheet date, apart lines named (host, domain,
  licences, printing), exclusions, host type (website).
- `service-update`: route, week, stage, done, next, needed from the
  client, approvals waiting, change orders open.
- `logo-brief`, `logo-routes`, `profile-brief`, `profile-facts`,
  `site-spec`, `site-build`, `site-qa-report`, `site-handover`: as
  described in each route file.

## 2. Route data (`org/services.json`)

Add `routes`, and these services (so each artifact has one home):
`logo-identity` (`logo-brief`, `logo-routes`), `company-profile`
(`profile-brief`, `profile-facts`), `standalone` (`service-plan`,
`service-update`); add to `website`: `site-spec`, `site-build`,
`site-qa-report`, `site-handover`. Set `available` true for the
three routes' services only when their agents and packs exist.
Route row: `id`, `name`, `lead`, `services`, `skips`, `roles`
(`producers`, `signers`), `rounds`. `marketing` has no skips.
Roles overrides: `creative-brief` producer `web-developer` in
`website`; `design-deliverable` producer `logo-designer` in `logo` and
`business-kit-designer` in `profile`; `brand-guidelines` producer
`logo-designer` and signer `creative-director` in `logo`.

## 3. Agents and policy (`org/`)

- `org/org.json`: add `logo-designer` and `business-kit-designer`
  (group creative, reportsTo `creative-director`, `pipelineAgent`
  null, `placedBy` owner); add both to the creative director's
  `manages`. Stages in `org.json` carry no route logic and stay.
- `org/release-policy/`: new `logo-designer.json` and
  `business-kit-designer.json` (classes: the re-export of a
  signed-off asset only, as `graphic-designer.json`; nothing public);
  `web-developer.json` gains the classes in `host-access-flow.md` s5;
  `never.json` gains `change-domain-registration-or-nameservers`;
  `operations-manager.json`: `change-access` wording says our systems.
- `org/product.json`: a screen gesture for host access on `setup`; the
  `recommendation` screen offers a route as well as a tier; documents
  per screen for the new artifacts (`intake`: `logo-brief`,
  `profile-brief`; `plan`: `service-plan`, `logo-routes`,
  `site-spec`, `profile-facts`).
- `org/runtime.json` and `org/packs.json`: entries for the two new
  agents (model, minimum counts, templates). `[unread]` in detail;
  the agent-build rounds own these, not this route work.
- `org/packs.json` `web-developer` and `costing-analyst` templates
  and minima change if new playbooks are added.

## 4. Tools (`tools/`)

Each with its test file:
- `tools/lib/services.mjs`: `SERVICE_IDS` gains the three services;
  validate `routes` (lead is an agent; skips are `always` artifacts;
  roles overrides name known agents; every kept artifact's needs
  resolve in the route). Test: `tools/services.test.mjs`.
- `tools/gen-policy.mjs` and `tools/lib/policy-doc.mjs`,
  `tools/lib/release.mjs` `[unread]`: needs resolve per route; policy
  rows show the route. Tests: `tools/gen-policy.test.mjs`,
  `tools/lifecycle.test.mjs`, `tools/release.test.mjs`.
- `tools/lib/gen-product.mjs`, `tools/lib/product.mjs`,
  `tools/gen-product-policy.mjs`: routes and the new screens; tests
  `tools/product.test.mjs`, `tools/product-policy.test.mjs`.
- `tools/check-org.mjs`, `tools/lib/org.mjs`: new agents, new classes;
  tests `tools/check-org.test.mjs`.
- `tools/gen-org.mjs`: regenerates `packages/contract/src/` from
  `org/` (`HANDOVER.md` line 111): run it; commit the output.

## 5. Generated files (never edit by hand)

`docs/standards/product-policy.md` and `product-policy-2.md` to `-7.md`
(by `node tools/gen-product-policy.mjs`); the generated contract files
in `packages/contract/src/` (by `npm run gen:org`).

## 6. Packs and docs (hand-written)

- `skills/costing-analyst/`: `frameworks/deliverable-to-service-map.md`
  (route mapping and cost keys), `frameworks/pass-through-lines.md`
  (add host plan and domain as apart lines), `frameworks/rate-card.md`
  (3D, hosting-preview lines once read), new playbook
  `playbooks/cost-a-standalone-service.md`, an example sheet per
  route, `SKILL.md` router.
- `skills/web-developer/SKILL.md`: replace "Never ... domain or account
  settings" with the bounded allowance; router lines for the host
  playbooks WD2 will add; `playbooks/domains-dns-hosting.md`.
- `skills/client-onboarding/`, `skills/account-manager/`,
  `skills/project-manager/`, `skills/operations-manager/`,
  `skills/managing-director/`: route intake, `service-plan`, quoting a
  route, sign-off of the route artifacts.
- New packs `skills/logo-designer/` and `skills/business-kit-designer/`
  (agent-build rounds; inputs: LG1, CK1).
- `docs/standards/hand-offs.md`: a short section on routes (what a
  route is, what "skips" means for needs, per-route reporting).
- `HANDOVER.md`, `LEDGER.md`, `docs/plan/phases.md`, `CLAUDE.md`
  (agent count) in the same commit as the state change.
- The secure form itself and the host adapters are product code, a new
  package beside `packages/connect-*` (for example `packages/
  site-deploy`), built on the Secrets port; WD2 names the adapters and
  libraries; only MIT, ISC, BSD or Apache-2.0 code may be a
  dependency (round 29 brief).

## 7. Order of build [judgment]

1. Route mechanism and checkers (`services.mjs`, tests, `routes` with
   `marketing` only; everything else unchanged and green).
2. Shared artifacts: `service-plan`, `service-update`.
3. Logo route (smallest: two new artifacts) as the proof path with the
   `logo-designer` agent; then profile; then website with the host
   flow last (largest, needs the form and the adapter package).
4. Costing pack changes with each route, so no route is sold unpriced.

## 8. Decisions the lead closes before the build (with a lean)

1. Option B (routes) over option A: yes (overview s3).
2. Logo designer and business-kit designer report to the creative
   director: yes.
3. Sold rounds: five concept routes + two refinements (logo), two
   rounds (profile, website): yes [judgment].
4. Hosting plan, domain and renewal paid by the client direct: yes.
   This decides whether the product spends money for a client.
   Owner's call if the lead wants us to ever pay them (spends money).
5. Access is removed at hand-over by default; ongoing care is a later
   service: yes.
6. DNS: the agent changes records only, only those in the approved
   go-live plan, never registrar or nameservers: yes.
7. Hosting previews on our side when the client's host cannot stage:
   cost line, shared by equal share: yes.
8. What the three services are called in the client's app (public
   wording under the brand): owner's call.

## 9. Not done in this study

Host-by-host steps (WD2), formats and tools (LG1), profile contents
(CK1), creative web skills (WD1) are separate studies. No price figure
was computed: the Costing Analyst needs the rate lines for 3D and
hosting previews first. The `[unread]` tool files were not read
beyond `tools/lib/services.mjs`.
