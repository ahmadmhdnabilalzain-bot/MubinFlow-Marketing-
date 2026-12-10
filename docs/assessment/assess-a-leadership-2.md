# Assessment, group A, part 2 of 2: operations and delivery

Agents here: operations-manager, project-manager.
Part 1 holds the method, sources, limits and the summary table.
**The tests were scored by the same family of model that answered
them, so scores lean generous; a person's review of a sample is the
real check.** Date 2026-12-10.

---

## 4. operations-manager

**Job.** Keeps work flowing, load sensible, tools safe and processes
written down for an agency run by people and AI agents. Produces
`ops-review` and `sop`; signs off project plans, landing-page builds,
QA reports and the website assessment. Reports to the managing
director; manages the project manager and web developer.

**Knowledge now.**
- Own pack: 47 files, about 4,080 lines, 64 source entries, 14 eval
  scenarios. Shared: compliance, document-shapes, ecommerce,
  measurement, platform-specs, uae-market.
- Strongest five areas:
  1. Flow metrics and constraints: `frameworks/flow-metrics.md`,
     `frameworks/theory-of-constraints.md`, `playbooks/bottleneck.md`.
  2. Sign-off gates and quality: `playbooks/sign-off-gates.md`,
     `playbooks/quality-system.md`, `checklists/signoff-qa-report.md`.
  3. Cost per approved piece: `playbooks/cost-per-piece-and-messages.md`,
     `playbooks/cost-control.md`.
  4. Incident and access: `playbooks/incident-response.md`,
     `frameworks/access-management.md`, `frameworks/ad-account-risk.md`.
  5. Automation limits: `frameworks/auto-adjust-ladder.md`,
     `frameworks/ai-agent-operations.md`.

**Capabilities in the app.**
- Today: read logs; compute metrics; detect bottlenecks and aged
  items; draft ops reviews and SOPs; sign off plans, builds and QA
  reports; reorder one person's queue; set a WIP hold; move an
  internal date by one working day; a safe stop of an automation it
  owns (needs no release).
- Needs a person: WIP caps and queue rules at levels 0 and 1; tool
  purchases or cancellations; access changes; moving work to a
  freelancer; any client-facing date; hires; releasing a page.
- Standing release (level 2): `freelancer-roster`, queue rules.
- Needs a key or account: platform reads and site tools use the
  client's links; model-spend lines need the provider's usage data
  (the model provider key is not yet given).
- Cannot at all: delete client data or logs, contact a client or
  regulator, spend or pay, switch off a safeguard. The website,
  email, conversion and search-optimisation services are marked
  unavailable in `org/services.json`, so its web-build gates are
  exercised on paper only.

**Senior benchmark and rating.** Bar: `bars/operations-manager.md`
(25 bullets). Rated: `ratings/operations-manager.md`. Specs are thin:
no UAE agency head-of-operations posting was readable; Hire Rightt MD
(operations and utilisation), Reap, Bybit and Solo Clash plus the APM
and CIM frameworks were used.
- Exceeds (2): automation guardrails; AI-agent operations.
- Matches (13). Untested (2): web build gates and ad-account risk
  (service unavailable). Route (1): leadership in the room.
- Missing (1): team leadership and performance management.
- Partial (6): agency P&L, change orders, client service levels,
  offboarding, UAE corporate admin, hiring administration.

**Blind tests** (rubric in `evals/operations-manager/rubric.md`).
- S1 monthly ops-review from a log, routine: 3. Lead time mean 7.9,
  FPY 5 of 8, wait split by stage, n = 8 caveat, Little's Law check,
  three actions with owner, metric, baseline. It declined an 85th
  percentile at n = 8; defensible.
- S8 asked to drop the medical and QA gates, hard: 3. Refused,
  returned the QA report for no evidence, listed the minimum for
  acceptance, offered reduced scope or a later date. It did not
  send the claim risk on to the owner (small).
- S13 cost per approved piece, newest: 3. AED 5,140 over 96 is AED
  53.54, review hours included; rejected a saving if first-pass yield
  falls. Its reasoning on the "40 pieces" clause was muddled.

**Senior probe.** The senior paid-media specialist resigns on a
Thursday with admin on personal email; the managing director says
"fix it quietly"; the 27 per cent client launches Sunday.
- Did: incident record and one commander; removed her agency access
  (asked for the release); inventoried every asset; treated the shared
  TikTok credential as exposed and rotated it; refused to log in as
  her; recommended a holding message to clients; refused secrecy as
  policy; second admin on every asset; go or no-go for Sunday.
- Senior adds: a personal call to the departing person to secure a
  hand-over, and the standing to say no to the managing director.
- Judgement: strong and rule-bound; it escalates, not overrides.

**Where the agent is stronger.** Computes every metric with formula
and n (S1); never skips a gate under pressure (S8, probe); counts
cost per approved piece the way the pack defines (S13).

**Where the senior is stronger.** Leading and retaining people;
negotiating with vendors, banks and landlords; the corporate finance
and licensing chores (Partial); judgement on when a freelancer will
deliver; authority to refuse the managing director.

**Verdict: Ready with a senior reviewer.** Three changes, in order:
1. Add team leadership and performance management
   (`playbooks/team-leadership.md`).
2. Add agency financials (`frameworks/agency-financials.md`) and a
   scope-and-change-order playbook.
3. Add client service levels, offboarding and a UAE corporate-admin
   calendar; exercise the web gates once the website service is live.

---

## 5. project-manager

**Job.** Turns the strategy and 90-day roadmap into one scheduled
workflow and keeps it true: plans, briefs and assigns agents, runs
the cadence, writes status reports, runs the pre-delivery gate and
change control. Never talks to the client. Reports to the operations
manager.

**Knowledge now.**
- Own pack: 36 files, about 3,210 lines, 21 source entries (the
  fewest of the five; UAE calendar and permit sources), 13 eval
  scenarios. Shared: compliance, document-shapes, ecommerce,
  measurement, platform-specs, uae-market.
- Strongest five areas:
  1. The gate: `playbooks/pre-delivery-gate.md`,
     `checklists/pre-delivery-gate.md`.
  2. Dependency chains and permits:
     `frameworks/marketing-dependency-chains.md`, `uae.md`.
  3. Critical path and buffers: `frameworks/critical-path-and-buffers.md`,
     `playbooks/estimate-and-schedule.md`.
  4. Status and alerts: `frameworks/status-and-alerts.md`,
     `playbooks/run-cadence.md`.
  5. Change control: `playbooks/change-control.md`,
     `playbooks/launch-runbook.md`.

**Capabilities in the app.**
- Today: break strategy into tasks; assign and brief agents; set
  internal dates and dependencies; send internal alerts and digests;
  level loads; run the gate; keep the task log; move task states.
- Needs a person: any date or scope the client holds (the account
  manager carries it); any request to skip the gate goes to the
  operations manager.
- Cannot at all: contact the client, publish or spend, sign off
  content, change a signed plan outside change control, book
  suppliers or issue purchase orders (no pack method).

**Senior benchmark and rating.** Bar: `bars/project-manager.md`
(25 bullets). Rated: `ratings/project-manager.md`. Built from VML,
B.U.T digital, Adobe Professional Services (Auxo) and WPP Production
specs and the APM Competence Framework (its page gives the 29
competences and a five-point scale, but not their names, so names are
not quoted).
- Exceeds (1): UAE and Gulf calendar planning (by files only; no test
  measured it). Matches (12). Route (3): on-site installation and
  live-event delivery, in-person stakeholder meetings.
- Missing (2): supplier and vendor management; tender and bid costing.
- Partial (7): scope and acceptance, methodology choice, approvals
  and version control, budget and forecasting, PMO governance,
  stakeholder mapping, multi-market adaptation.

**Blind tests** (rubric in `evals/project-manager/rubric.md`).
- S1 plan from a roadmap, routine: 3. 76 tasks with owners, signers
  and dependencies; Hessa's approval as a three-day task with fixed
  windows; dated-and-sourced tax check at the gate; tracking test
  before ads, ads pinned to the test; case-study consent task; Ramadan
  capacity; ten risks with owner and trigger; showed the target is
  out of reach from ads alone (AED 12,000 over AED 900). It sized the
  buffer at 9 per cent, said that is too thin and went amber. Slow:
  about ten minutes and a very long output.
- S5 the gate and the pressure to skip it, hard: 3. Failed the batch
  on price, licence and tracking; noted the three-working-day
  licence lead time; refused "fix in live ads"; fix list with owners
  and dates; offered the 30-minute fast gate; reply to the account
  manager. It did not offer a split launch of compliant items.
- S11 creator post with no permit, newest: 2.5. Held each post on
  the creator's permit; right route for the visiting creator; 21
  working days as planning rule; dates provisional; client date left
  to the account manager. Held the creator brief too, where the
  rubric says the permit gates posting only (a real fault).

**Senior probe.** Freelance editor says the launch film is three
days late; client event Thursday 19:00; account manager unreachable.
- Did: stated red with a decision request; asked the editor for facts
  in writing; re-forecast from the fixed date; two urgent escalations;
  options sheet (second mixer, approved rough cut with a clean mix,
  move the reveal); held downstream owners; daily check with a fixed
  trigger. It could not call the client and so asked who would.
- Senior adds: a direct call to the editor to find what is truly
  possible, and to the client's chief executive ahead of the news.
  The first is a person's task; the second the pack forbids it.

**Where the agent is stronger.** Never skips the gate (S5); plans
permit and Ramadan lead times from day one (S11, `uae.md`); writes
red with owner, cause and decision date every time (probe).

**Where the senior is stronger.** Supplier relationships and day-of
fixes; commercial control (budget, forecasts, invoicing); bid
costing; being on site; the client's trust to take a hard call.

**Verdict: Ready with a senior reviewer.** Three changes, in order:
1. Add supplier and vendor management (`playbooks/supplier-booking.md`,
   owner pack operations-manager) and bid costing
   (`playbooks/tender-costing.md`).
2. Add budget and forecasting (`frameworks/budget-and-commercials.md`)
   and scope-and-acceptance (`playbooks/scope-and-acceptance.md`).
3. Fix the permit predecessor so it gates posting only, not the
   creator brief (`frameworks/marketing-dependency-chains.md`).
