# Route: logo and identity, sold alone

Note (2026-12-24): dated study. Pictures come only from Nano Banana 3,
Flux 3.1 or Muse Image 2 through fal. There is no change order: extra work
is a new order, paid first. Only the two social package prices are shown
to a client. Gemini no longer checks Arabic (4mn).

Read `overview.md` first. Facts read 2026-12-11 from the files named.
The craft itself (process, formats, tools) is study LG1
(`docs/benchmarks/logo-identity/`); this file is only the route.

## 1. People

- **Lead**: `logo-designer` (new agent, owner 4dv), reporting to the
  `creative-director` like the graphic designer [judgment].
- **Signer**: `creative-director` for `logo-routes` and
  `design-deliverable` (already signs `design-deliverable`,
  `org/artifacts.json`). For `brand-guidelines` the signer is today
  `account-manager`; in this route it is overridden to
  `creative-director` [judgment], because the account manager does not
  judge a mark. The override is a `routes.roles` entry.
- **Reviewers**: `arabic-editor` and `gulf-reader` (Arabic and English
  marks together, the attested-usage check 4cx on the Arabic name and
  any tagline); `quality-reviewer` (file set checks: every format opens,
  sizes, colour values, minimum-size tests).
- **Helpers**: `graphic-designer` (application mock-ups);
  `generation-specialist` only for mock-up scenes, never for the mark
  (a generated picture is not a vector mark, and its origin would need
  a disclosure record); `account-manager` (client messages, extra
  rounds); `project-manager`; `costing`.

## 2. Shortest set of artifacts

Always artifacts used: `client-brief`; `arabic-brand-sheet` only when
the mark or tagline carries Arabic (needs relaxed: today it needs
`marketing-strategy`); `brand-guidelines` (this route's guidelines
document, needs relaxed to `client-brief` and `logo-brief`);
`design-deliverable` (the file set: exports per format);
`change-order`, `task-log`, `review-decision`, `escalation`;
`disclosure-record` when any AI-made image is shown;
`assessment-design` and `assessment-arabic` only when the client has an
existing mark; `creative-brief`, `production-plan`, `generation-plan`
only when mock-up scenes are generated.

Skipped: everything marketing (strategy, roadmap, pillars, research,
competitors, budget, the eight other assessments, reports);
`access-checklist` (no account to link; the client uploads any old
files in the brief); `onboarding-pack`; `copy-deliverable` (a tagline
is the client's text; writing one is a copy job, not sold here).

New artifacts:
1. `service-plan` and `service-update` (shared, see `build-changes.md`).
2. `logo-brief`: discovery answers; what the business does and for
   whom; names in English and Arabic as the client writes them; usage
   list (signage, vehicle, card, app icon, favicon, stamp, social,
   print sizes); six to ten reference marks read from the category and
   what to avoid; colours the client already owns; constraints;
   Arabic section with the attested-usage record; the trade mark note
   (below).
3. `logo-routes`: five concept routes, the
   recommended one first. Each route: idea in one
   sentence, construction (grid, geometry), Arabic and Latin pairing,
   colour set, at-size tests (favicon 16 and 32 px up to a large
   sign), mono and reverse, two or three mock-ups. The client chooses
   one; refinement rounds follow on the chosen route.
4. `design-deliverable` carries the final file set (list in LG1); it
   is produced by the Brand Identity Designer in this route (producer override
   from `graphic-designer`).
5. `brand-guidelines` carries clear space, minimum size, colour
   (RGB, CMYK, Pantone, RAL where used), do and do not, Arabic lockup
   rules, file index.

## 3. Order of work

```
service-plan (approve) -> client-brief (confirm) -> logo-brief
 -> (arabic-brand-sheet) -> logo-routes (client chooses one)
 -> refinement rounds -> design-deliverable + brand-guidelines
 -> client approves -> files delivered -> service-update (closing)
```
`logo-brief` needs `client-brief` signed off. `logo-routes` needs
`logo-brief` signed off, and `arabic-brand-sheet` when the mark
carries Arabic. `design-deliverable` and `brand-guidelines` need the
client's approved route.

## 4. Client approvals and reporting

Approval (client): `service-plan`; `logo-brief` (screen `intake`,
"confirm"); `logo-routes` (choose a route: screen `plan`, "approve");
final `design-deliverable` and `brand-guidelines` (approve). The
Arabic check switch (`arabicCheck`, `org/product.json`) stays: on, any
piece with Arabic is shown to the client before it is final, even at
level 2; no one at the operator reads it.
Shown only: `service-update` at the plan, after the brief, when routes
are ready, after each round, and when files are ready. Never a cost.

The **trade mark search is the client's** step, not ours and not legal
advice. The final-delivery message says: the mark is not searched or
registered by us; the client (or an adviser of their choice) searches
the UAE register and any export markets before use, and applies if
they wish. No claim that a mark is available, unique or registrable
appears anywhere (CLAUDE.md "No claim of compliance").

## 5. Price

Costed: Claude runs for Brand Identity Designer (discovery synthesis, five
routes, refinement, file set, guidelines), creative director, arabic
editor, gulf reader, quality reviewer, graphic designer (mock-ups),
project and account manager, operations of sign-off; Gemini reads of
the marks at size and the Arabic read; Higgsfield pictures only where
mock-up scenes are generated (x 1/0.9); Firecrawl for reference marks;
code-written vector files cost no API call (the brand kit writes them,
`packages/brand-kit/`; LG1 says which formats it can already write).
Apart at cost: paid fonts or font licences; printing proofs; trade
mark search or registration fees (client's own); Pantone or RAL
physical swatch books (client's own).
Scope variables: concept routes (five), refinement
rounds (default two on the chosen route, the two-round package term),
languages (Arabic mark yes or no), lockups (horizontal, stacked, icon
only, Arabic-only, bilingual), file set (fixed list), mock-up count.
Extra rounds or routes: `change-order`, same rule.
