# Module inventory

Written 3 December 2026 from the repository, for the public website.
The website's module list (`src/lib/modules.ts`) and this file must
stay in step; `tests/unit/modules.test.ts` checks that every evidence
path below exists.

## Sources

- `docs/catalogue/mubinflow-baseline.md` (30 Nov 2026): 106 web modules
  in nine groups, each with a status, read from `apps/web/src/*/module.ts`.
  This branch now holds 137 `module.ts` files.
- `docs/specs/module-wiring-map.md` and `docs/ops/new-client-fork.md`:
  the six commercial groups (hr, payroll, finance, sales, inventory,
  procurement).
- `HANDOVER.md`: engine, WPS, contract and API state, and the limits.
- `packages/api/src` (server areas) and `apps/mobile`.

## How the 106 became 23

The website groups the repository's modules by what a customer would
call a module. A row below names the main folders behind it, not every
one. Shell, navigation, home and setup plumbing are not listed as
modules.

## States

- Built: screens exist and a matching server area exists in
  `packages/api/src`. Judged by folder match, as the baseline did; the
  server was not run for this inventory.
- Demo only: screens, state and tests against the demo data, with no
  server area of its own.
- Partly: a named part is an interface with a demo channel only.
- Planned: in the documents, not in the tree.

None of this is in production. There are no customers.

Owner's ruling, 3 December 2026: these states are an internal record
and are NOT shown on the website. The page presents every module the
same way (icon, name, what it does). Later ruling the same day: the
page carries no product status wording at all. The states live in
`src/lib/modules.ts` (`state`).
All 23 modules have code in the tree; none is planned only.

## Modules

- 1. group: people; module: People and records; what it does: One record per
  employee: profile, employment and pay terms, history, and the company they
  belonged to on any date. Emirati records and Emiratisation headcount sit
  beside it.; state: Built; evidence: `apps/web/src/people`,
  `apps/web/src/peopleterms`, `apps/web/src/emirati`, `packages/api/src/people`
- 2. group: people; module: Documents and letters; what it does: Employee
  documents with expiry dates, a company library, and letters from templates
  with mail merge and signing.; state: Built; evidence: `apps/web/src/docs`,
  `apps/web/src/docgaps`, `apps/web/src/mailmerge`,
  `packages/api/src/documents`, `packages/api/src/letters`
- 3. group: people; module: Leave and attendance; what it does: Leave balances,
  requests and decisions. Clock-in from web, phone or kiosk. Shifts, rotations,
  part-day leave and time off earned from extra days worked.; state: Built; live
  device readers not yet connected; evidence: `apps/web/src/timeoff`,
  `apps/web/src/clock`, `apps/web/src/shifts`, `apps/web/src/wfhagent`,
  `packages/api/src/leave`, `packages/api/src/time`
- 4. group: people; module: Hiring; what it does: Requisitions, a pipeline
  board, interviews with scorecards, offers, job postings and a public careers
  page.; state: Built; evidence: `apps/web/src/recruiting`,
  `apps/web/src/postings`, `packages/api/src/hiring`,
  `packages/api/src/onboarding`
- 5. group: people; module: Leaving and end of service; what it does:
  Resignation requests with a decision chain, clearance tasks, exit letters and
  the final settlement.; state: Built; evidence: `apps/web/src/resign`,
  `apps/web/src/exitdocs`, `packages/api/src/exits`,
  `packages/engine/src/settlement.ts`
- 6. group: people; module: Performance and learning; what it does: Objectives
  and key results with check-ins, 360 feedback, anonymous engagement surveys,
  and a course catalogue with certificates.; state: Objectives built; the rest
  runs in the demo only; evidence: `apps/web/src/okr`, `apps/web/src/review360`,
  `apps/web/src/engage`, `apps/web/src/learning`, `packages/api/src/goals`
- 7. group: pay; module: Payroll; what it does: A pay run in four steps with a
  sign-off chain. Part months, overtime, loans, bonuses, one-off payments,
  corrections and extra runs.; state: Built; evidence: `apps/web/src/payrun`,
  `apps/web/src/pay`, `apps/web/src/otherpay`, `packages/api/src/payroll`,
  `packages/engine/src/payroll`
- 8. group: pay; module: WPS salary file; what it does: Writes the WPS salary
  information file (SIF) from the pay run and checks any SIF before it is
  uploaded to the bank.; state: Salary file built; direct bank payment planned;
  evidence: `packages/wps`, `apps/web/src/bankchan`
- 9. group: pay; module: Expenses and benefits; what it does: Expense claims
  with receipts, limits per role, and approval chains by amount. Air ticket
  entitlements and claims.; state: Expenses built; air tickets run in the demo
  only; evidence: `apps/web/src/exppolicy`, `apps/web/src/airticket`,
  `packages/api/src/expenses`, `packages/api/src/receipts`
- 10. group: finance; module: Books and ledger; what it does: Chart of accounts,
  journals, financial statements and month-end for a small company, across more
  than one legal entity.; state: Ledger built; the rest runs in the demo only;
  evidence: `apps/web/src/ledger`, `apps/web/src/books`, `apps/web/src/budgets`,
  `apps/web/src/assets`, `apps/web/src/entities`, `packages/api/src/ledger`
- 11. group: finance; module: Payables and banking; what it does: Supplier
  bills, credit notes and a payment file. Bank reconciliation against statement
  lines.; state: Payables built; reconciliation in the demo; bank feeds partly;
  evidence: `apps/web/src/payables`, `apps/web/src/recon`,
  `apps/web/src/bankfeed`, `packages/api/src/payables`
- 12. group: finance; module: Tax; what it does: Prepares the VAT 201 figures
  and a corporate tax worksheet from the books, and checks invoices for
  e-invoicing readiness.; state: Runs in the demo only; e-invoicing partly
  built; evidence: `apps/web/src/taxreturns`, `apps/web/src/einvoice`,
  `packages/engine/src/tax`, `packages/engine/src/vat`
- 13. group: commercial; module: Sales and CRM; what it does: Leads, companies,
  contacts, opportunities and a pipeline. Quotations, sales invoices and
  receivables.; state: CRM built; invoicing runs in the demo only; evidence:
  `apps/web/src/crm`, `apps/web/src/sales`, `packages/api/src/crm`
- 14. group: commercial; module: Inventory; what it does: Items, stock levels,
  valuation and every movement in or out.; state: Runs in the demo only;
  evidence: `apps/web/src/stock`
- 15. group: commercial; module: Procurement; what it does: Purchase
  requisitions, supplier quotes, purchase orders and goods receipts.; state:
  Runs in the demo only; evidence: `apps/web/src/purchase`,
  `packages/engine/src/purchase`
- 16. group: commercial; module: Projects and services; what it does: Project
  and timesheet billing at client rates. Site crews with their papers.
  Temp-worker schedules, timesheets and invoices.; state: Runs in the demo only;
  evidence: `apps/web/src/billing`, `apps/web/src/labour`,
  `apps/web/src/tempstaff`
- 17. group: platform; module: Requests, tasks and messages; what it does:
  Request templates that say who signs what, tasks and notes, direct messages,
  company news and an intranet.; state: Built; intranet runs in the demo only;
  evidence: `apps/web/src/asks`, `apps/web/src/tasks`, `apps/web/src/messages`,
  `apps/web/src/intranet`, `packages/api/src/tasks`,
  `packages/api/src/approvals`
- 18. group: platform; module: Reports; what it does: A report library and a
  report builder, reports sent to named people on a schedule, and what-if views
  of pay and workforce cost.; state: Runs in the demo only; evidence:
  `apps/web/src/reports`, `apps/web/src/intel`, `apps/web/src/schedule`
- 19. group: platform; module: Access, audit and privacy; what it does: Roles
  per seat, a second-step code before sensitive actions, and an audit trail of
  who did what.; state: Built; evidence: `apps/web/src/audit`,
  `apps/web/src/second-step`, `apps/web/src/setup`, `packages/api/src/audit`,
  `packages/api/src/crypto`
- 20. group: platform; module: Integrations and import; what it does: Two-way
  Google and Outlook calendar sync, single sign-on, webhooks, API keys and an
  open API.; state: Built; outside providers not yet connected; evidence:
  `apps/web/src/calsync`, `apps/web/src/connectors`, `apps/web/src/dataimport`,
  `packages/api/src/sso`, `packages/api/src/webhooks`,
  `packages/api/src/apikeys`
- 21. group: platform; module: Assets, fleet and PRO; what it does: Company cars
  with traffic fines and reminders, IT requests and equipment, and PRO cases
  with government letters.; state: Runs in the demo only; evidence:
  `apps/web/src/fleet`, `apps/web/src/it`, `apps/web/src/pro`,
  `packages/api/src/pro`
- 22. group: platform; module: Phone app; what it does: Today, leave, payslips,
  papers and expiries, approvals, tasks and messages on the phone.; state:
  Partly built; store release later; evidence: `apps/mobile`
- 23. group: platform; module: Assistant; what it does: Answers questions from
  the company's own records and rules, and reads receipts.; state: Partly built;
  runs on a demo model; evidence: `apps/web/src/assist`, `packages/ai`,
  `packages/mcp`

Count: 23 modules. By state, taking the weakest part of each:

- Built throughout (8): people and records, documents and letters,
  hiring, leaving and end of service, payroll, access and audit, plus
  leave and attendance and integrations with outside devices and
  providers not yet connected.
- Built in part, the rest demo only (7): performance and learning,
  salary file and payment, expenses and benefits, books and ledger,
  payables and banking, sales and CRM, requests and messages.
- Demo only (6): tax, inventory, procurement, projects and services,
  reports, assets, fleet and PRO.
- Partly built (2): phone app, assistant.

## Planned, not in the tree

From the baseline's section 7: shipping, logistics, manufacturing and
service modules; iOS and Android store release; direct bank payment;
live attendance device readers; live connectors; e-invoice exchange
through an accredited provider. The owner excluded insurance brokerage
and US-style benefits enrolment.

## Where the repository contradicts the brief

- The brief called the product "HR and payroll" with the web UI
  "paused". The repository holds finance, sales, inventory, procurement,
  projects and platform modules as well, and a web app with 137 module
  folders that runs as a demo on sample data. The "paused" line in
  `HANDOVER.md` is older text; its own first section and
  `docs/HANDOVER-2026-12-02.md` say the new design is live as a demo.
- The baseline calls itself an internal working document and says its
  statuses "should be re-checked before any sales use". The website
  repeats those statuses in plain words; they have not been re-checked
  by running each module.

## Real screens (3 December 2026)

The owner allows real screens for modules that are built. They are
captured by `scripts/capture-product.mjs` from the repository's own web
demo (`apps/web`, production build, HR seat, the demo's fictional
company "Zarqan Demo Bank"), in English and Arabic, at 1280 by 800 and
twice the pixel density. Nothing is drawn or retouched; images are
resized and encoded only. `tests/unit/modules.test.ts` fails if a screen
is added for a module whose state does not start with "Built" or
"<part> built".

- (first screen). screen: yes; demo route: `#/home`
- People and records. screen: yes; demo route: `#/people`
- Documents and letters. screen: yes; demo route: `#/people/papers/expiring`
- Leave and attendance. screen: yes; demo route: `#/time-off`
- Hiring. screen: yes; demo route: `#/people/recruiting`
- Leaving and end of service. screen: no; why not: Built, but the demo's leaver
  list holds one row; the engine's settlement lines say more.
- Performance and learning. screen: yes; demo route: `#/okr`; why not:
  Objectives only, the built part.
- Payroll. screen: yes; demo route: `#/pay-run/review`; why not: Shown with the
  worked payslip.
- WPS salary file. screen: no; why not: Built, but the real SIF lines say more
  than the file page.
- Expenses and benefits. screen: no; why not: Expenses are built, but the demo
  opens on an empty policy ("No limits are set").
- Books and ledger. screen: yes; demo route: `#/ledger`; why not: Journals only,
  the built part.
- Payables and banking. screen: no; why not: Payables are built, but the bills
  page opens on an empty state.
- Tax. screen: no; why not: Runs in the demo only.
- Sales and CRM. screen: yes; demo route: `#/crm/opportunities`; why not: The
  pipeline, the built part.
- Inventory. screen: no; why not: Runs in the demo only.
- Procurement. screen: no; why not: Runs in the demo only.
- Projects and services. screen: no; why not: Runs in the demo only.
- Requests, tasks and messages. screen: yes; demo route: `#/home/tasks`
- Reports. screen: no; why not: Runs in the demo only.
- Access, audit and privacy. screen: yes; demo route: `#/reports/audit`
- Integrations and import. screen: no; why not: Built, but every connector page
  says outside providers are demo adapters.
- Assets, fleet and PRO. screen: no; why not: Runs in the demo only.
- Phone app. screen: no; why not: Partly built.
- Assistant. screen: no; why not: Partly built.
