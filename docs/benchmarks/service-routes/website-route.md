# Route: website, sold alone

Note (2026-12-24): dated study. Pictures come only from Nano Banana 3,
Flux 3.1 or Muse Image 2 through fal. There is no change order: extra work
is a new order, paid first. Only the two social package prices are shown
to a client. Gemini no longer checks Arabic (4mn). We never sell or host a
site: the client gets a zip and set-up guides, and adds DNS records; the
host access and go-live flow is not built as written.

Read `overview.md` first. Facts read 2026-12-11 from the files named.

## 1. People

- **Lead**: `web-developer` (owner 4dv; reports to the operations
  manager).
- **Signer**: `operations-manager`; already signs `landing-page-build`
  and `qa-report` (`org/artifacts.json`).
- **Reviewer**: `quality-reviewer`: accessibility, speed, files and
  generated media [judgment]. Also `seo-specialist`, `arabic-editor`,
  `gulf-reader`, as on `landing-page-build` and `copy-deliverable`.
- **Direction**: `creative-director` signs the design direction in
  `site-spec` and `design-deliverable`.

Helpers, by what they make:
- `copywriter`: page copy in Arabic and English (`copy-deliverable`).
- `graphic-designer`: page designs, design system, exports
  (`design-deliverable`).
- `generation-specialist`: pictures, textures, 3D, loops, from the web
  developer's media request.
- `film-editor`, `colourist`, `sound-designer`, `compositor`: only when
  the site carries a loop or sound (`video-deliverable`, the passes).
- `project-manager`: `service-plan`, `service-update`.
- `account-manager`: client messages, `change-order`.
- `costing-analyst`: the sheet behind the price.
- `arabic-editor` and `gulf-reader`: the attested-usage check (4cx) on
  every Arabic line shown, no waiting for a native reader.

The lead does the work "on his own": one agent drives; the others
produce only what the lead requests, through `creative-brief`
(producer overridden to `web-developer` in this route, see
`build-changes.md`). Everyone is part of the team (4dv).

## 2. Shortest set of artifacts that still meets the senior bar

Always artifacts used: `client-brief`, `access-checklist` (host rows,
see `host-access-flow.md`), `arabic-brand-sheet`, `task-log`,
`change-order`, `creative-brief` (media requests), `review-decision`,
`disclosure-record` (when AI media shown), `copy-deliverable`,
`design-deliverable`, `escalation`; conditional: `assessment-website`
(a site exists), `production-plan`, `generation-plan`, film passes and
`video-deliverable` (loops). All others skipped; table in
`overview.md` s4.

Skipped, and why it is safe: `onboarding-pack` (the access flow and
the plan do its job); `measurement-plan` (the spec carries the
tracking basics; a full plan is a marketing job); `brand-guidelines`
(the client's brand is an input; if there is none, sell the logo
route first and say so in the plan); `creative-direction`
(`site-spec` holds the design direction); `project-plan` and
`status-report` (`service-plan`, `service-update`).

New artifacts (fields in `build-changes.md` s2):
1. `service-plan`: scope, counts, rounds, dates, price, approvals map.
2. `site-spec`: sitemap, pages and templates, languages, design
   direction, creative-web ambition per page (none, motion, 3D scene),
   media list, performance budget, tracking basics, host plan, SEO
   basics, content owner.
3. `site-build`: the staged site: link, build notes, QA hand-in,
   fallbacks, what will change live.
4. `site-qa-report`: pre-launch QA (`skills/web-developer/playbooks/
   pre-launch-qa.md`): accessibility, speed on a mid-range phone,
   Arabic and English passes, forms, links, no-WebGL fallback,
   reduced motion, SEO and schema, mail records unbroken.
5. `site-handover`: go-live record (DNS and mail records before and
   after, approval reference, restore point), notes (`playbooks/
   handover-notes.md`: no secrets, name where they are kept), revoke
   advice per host type, maintenance terms if sold.
6. `service-update`: shown to the client; see s4.

Why not reuse `landing-page-build` and `qa-report`: they are
per-campaign pages needing `landing-page-spec` and `measurement-plan`
(`org/lifecycle/execution.json`). A site is a different thing. They
stay for the marketing route.

## 3. Order of work (needs)

```
service-plan (approve) -> client-brief (confirm) -> access-checklist
 -> site-spec (approve) -> creative-brief (media) -> copy/design/media
 -> site-build (staging) -> site-qa-report -> release (client owner)
 -> go-live -> site-handover -> service-update (closing)
```
`site-spec` needs `client-brief` and `access-checklist` signed off
(the host type fixes what can be built: `skills/web-developer/
frameworks/build-choice.md`). `site-build` needs `site-spec`,
`copy-deliverable`, `design-deliverable` signed off, and any media
asked for. `site-qa-report` starts when `site-build` is submitted, as
`qa-report` does now. `site-handover` needs the go-live to have
happened.

## 4. Client approval points and reporting

Approval (client, `clientApproval: always`): `service-plan` (scope,
price), `site-spec`, `site-build` (this is the go-live release: person
client at every level, `publish-page-or-site-change`,
`org/release-policy/web-developer.json`). Shown only (no approval):
`site-qa-report` summary, `service-update`, `site-handover`.
The client also performs two acts of their own: grants host access
(form) and, at the end, removes it.

What the client sees, and when:
- On buying: plan with counts ("8 pages in 2 languages, 2 interactive
  3D scenes, 12 pictures, 2 revision rounds"), never cost, model or
  multiplier (4bh).
- Weekly while work runs, and at each milestone: `service-update`
  (stage, done, next, what we need from you, approvals waiting),
  released by being shown (`releasedBy: "show"`).
- Staging review: link, screenshots on phone and desktop in both
  languages, QA in plain words, what changes live, how we roll back.
- After go-live: confirmation, 60-minute watch result, hand-over
  notes, the reminder to remove access.

## 5. Price

Costed (lines on the sheet): Claude runs: web developer (spec, build
per page template, QA fixes, hand-over; the heaviest), copywriter x2
languages, arabic-editor, gulf-reader, creative-director, graphic
designer, quality-reviewer, seo-specialist, project-manager,
account-manager, operations-manager sign-off; Gemini vision reads of
screenshots and the Arabic read; Higgsfield pictures (x 1/0.9) for
heroes, textures, sprites; film seconds for loops; 3D generation
[unverified rate]; RunPod for baking or rendering 3D to textures;
ElevenLabs for sound; Firecrawl for reference reading; our preview
hosting share.
Apart at cost: the client's host plan and domain, paid fonts or
licences, premium plugins or themes (client buys direct).
Scope variables the plan must state: pages, templates, languages,
scenes, generated pictures, loop seconds, sounds, forms and
integrations, host type, rounds.
Rounds sold: two on staging (`[judgment]`, matching the two-round
package term in `retries-and-rejects.md`); more by `change-order`.
Not sold in this route: care and maintenance after launch (a later
service; a maintenance mandate, `maintenance-mandate`, exists as a
standing release for low-risk fixes).

## 6. Approvals the product policy requires of the client owner

From `org/release-policy/web-developer.json` today: publish a page or
site change; tracking tags and pixels; consent text, forms, redirects,
schema; Tier 2 changes; restarting a stopped page or form. All at
every level, person `client`. New classes needed (DNS, host writes,
removal of stored access): `host-access-flow.md` s5.
