# Route: company profile and business kit, sold alone

Note (2026-12-24): dated study. Pictures come only from Nano Banana 3,
Flux 3.1 or Muse Image 2 through fal. There is no change order: extra work
is a new order, paid first. Only the two social package prices are shown
to a client. Gemini no longer checks Arabic (4mn).

Read `overview.md` first. Facts read 2026-12-11 from the files named.
Content of a profile and kit is study CK1
(`docs/benchmarks/business-kit/`); this file is only the route.

## 1. People

- **Lead**: `business-kit-designer` (new agent, owner 4dv; working
  name [judgment]), reporting to the `creative-director`.
- **Signer**: `creative-director` for `design-deliverable` (as now);
  `copywriter` drafts, `creative-director` signs
  `copy-deliverable` (as now, `org/artifacts.json`).
- **Reviewers**: `arabic-editor`, `gulf-reader` (profiles are
  Arabic-heavy; 4cx check on every Arabic line, the sector terms, and
  every figure's Arabic form); `quality-reviewer` (print and editable
  file checks); `seo-specialist` only for the web version of a profile.
- **Helpers**: `copywriter` (profile text, both languages);
  `graphic-designer` (layouts, icons); `generation-specialist`
  (imagery when the client has none, with a disclosure record);
  `account-manager`; `project-manager`; `costing-analyst`.

## 2. Shortest set of artifacts

Always artifacts used: `client-brief`; `arabic-brand-sheet` (needs
relaxed); `copy-deliverable`; `design-deliverable` (layouts and print
exports; producer overridden from `graphic-designer`); `change-order`,
`task-log`, `review-decision`, `escalation`; `disclosure-record` when
generated imagery is shown; conditional: `brand-guidelines` (input:
the client's own, or from the logo route; if neither exists the plan
says "brand basics" are set in `profile-brief` and the client
approves them), `assessment-copy`, `-design`, `-arabic` (client has
existing material), `creative-brief`, `production-plan`,
`generation-plan` (generated imagery).

Skipped: all marketing work, `access-checklist` (no account),
`onboarding-pack`, `creative-direction` (the brief carries direction),
film passes (a profile film is a different job: not in this route).

New artifacts:
1. `service-plan`, `service-update` (shared).
2. `profile-brief`: sector (trade, contracting, professional services,
   hospitality, health), audience, languages, the chapter order chosen
   from CK1, tone, the **kit list** (items chosen from the catalogue
   with sizes, quantities, finishes, who prints), brand inputs
   supplied, what the client can provide (photos, project lists).
3. `profile-facts`: every fact the profile and kit will state: years
   in business, headcount, projects, clients, certifications and
   standards, trade licence number and activities, licensing
   authority, addresses, phone numbers, tax registration number if
   shown, awards. Each line: the value, the source document the client
   attaches, and an owner confirm. Items a licence or authority
   governs are flagged "to confirm" (CK1 s on governed items); no
   claim of compliance or certification is written by us beyond what
   the client's own document says, in the client's own words.
4. `design-deliverable` carries the editable sources (IDML, PPTX,
   DOCX, Google formats) and print-ready PDF/X, with the print spec
   per item (bleed, stock, finish).

## 3. Order of work

```
service-plan -> client-brief -> profile-brief -> profile-facts
 -> (brand-guidelines) -> arabic-brand-sheet -> copy-deliverable
 -> design-deliverable (profile first, then kit) -> approve
 -> files and editable sources delivered -> service-update
```
`profile-facts` needs `profile-brief`; `copy-deliverable` needs
`profile-facts` and `arabic-brand-sheet` signed off, so no figure is
written before the client has confirmed it. Layout starts on approved
copy. Kit items reuse the profile's approved colours, type and mark.

## 4. Client approvals and reporting

Approval (client): `service-plan`; `profile-brief`; `profile-facts`
(each line, with the document); `copy-deliverable` (the full text, and
the Arabic check switch applies); `design-deliverable` (profile, then
the kit as a set). Shown only: `service-update` at the plan, when facts
are due from the client, at copy, at layout, and at delivery.
The client chooses and signs off any stamp or seal as artwork only;
how it is made, registered or used is theirs (CK1; not legal advice).
Items that carry a trade licence number, an authority's wording or a
regulated-sector claim (health) are held until the client has
confirmed the wording from their own document.

## 5. Price

Costed: Claude runs (business kit designer for plan, layouts and
export checks; copywriter and arabic runs per page and per language;
creative director; quality reviewer; project and account manager);
Gemini reads of page images and the Arabic read; Higgsfield pictures
(x 1/0.9) only where the client has none; Firecrawl for sector
reference reading. Layout files are written in code or from templates;
no API call unless a model drafts them.
Apart at cost: printing and finishing; font licences; the
client's own licence fees; any translation certification the client
needs (not sold or implied by us).
Scope variables: profile pages and chapters, languages, sector,
number of kit items (each with sizes), imagery to generate, editable
formats asked, rounds (default two [judgment], one per set: profile,
kit).
