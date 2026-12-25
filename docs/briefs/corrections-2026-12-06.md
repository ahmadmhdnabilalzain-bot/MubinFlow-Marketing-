# Corrections to the briefs, 2026-12-06

An independent check of the 25 briefs against the owner's direction
found gaps. These corrections were sent to every running sub-session
and are folded into the standard and the briefs.

## For every pack

1. Acting alone (role packs). `SKILL.md` gains a section `## Acting alone`.
For every automated task your brief quotes from the owner ("auto-..."), say
what the agent does alone, what it prepares for a person to release, and what
it never does. The default, until a client is given a wider level: anything
public, paid, or sent to real people waits for a person's release; reading,
analysing, drafting and internal hand-offs need none.
2. Inputs. `org/artifacts.json` on the integration branch now lists
`consumers` and `reviewers` for every artifact. Each playbook's inputs name
the artifact ids your role consumes there.
3. A playbook whose result is not a catalogued artifact states its own output
format.
4. Fixture clients now carry margins and conversion rates. Use these and
invent nothing that contradicts them: Sahaab Skin Clinic: gross margin 60 per
cent on treatments; 72 per cent of booked consultations attend; 48 per cent
of those buy a treatment. Daleel Home Care: gross margin 42 per cent on
one-off jobs, 55 per cent on annual contracts; 46 per cent of leads become
booked jobs. Rimal Roastery: gross margin 58 per cent; 14 per cent of
cash-on-delivery orders are refused at the door; 34 per cent of customers
reorder within 90 days. Tharwa Advisory: gross margin 52 per cent; 22 per
cent of qualified leads become clients.
5. The minimum counts in `org/packs.json` are floors for coverage, not
targets. A file written to reach a count fails review. If a minimum is wrong
for your pack, write what a senior would and say so in your report.
6. Timebox: at 90 minutes push and send one progress line. If the pack is
incomplete, keep going until it is complete, up to 150 minutes in total.
7. If cloning a reference repository fails, skip it and say so in your report.
8. Line length is counted as JavaScript string length. Arabic lines wrap like
any other.
9. Shared packs: the number of questions required is the one in
`org/packs.json`.

## Per pack

### account-manager

Write the review checklists by family: onboarding; strategy; creative and
social; measurement and reporting.

### client-onboarding

You consume `proposal`. Job 8 becomes: send the contract and scope pack for
e-signature once the Account Manager releases it; the agent never drafts or
alters legal terms. Hand `client-brief` and `onboarding-pack` to the Project
Manager. "Acting alone" must cover the welcome email and the contract send.

### compliance

Item 1 does not apply (shared pack). Items 3 to 9 do.

### copywriter

Job 1 outputs the verbal identity section (voice guide and messaging
framework) of `brand-guidelines`, delivered as a `copy-deliverable` to the
Creative Director, who owns the guidelines. You consume `research-dossier`.

### creative-director

Add a job "Review the brand direction of a `marketing-strategy` before it
goes to the client". You consume `research-dossier`. The copywriter drafts
the verbal identity section (voice guide and messaging framework) of
`brand-guidelines`; you own and sign the guidelines.

### cro-specialist

You produce a new artifact, `lifecycle-report` (monthly email, CRM and
WhatsApp performance): add `templates/lifecycle-report.md` and a job for it.
You consume `optimisation-plan`.

### cro-specialist

You consume `optimisation-plan` and `qa-report`.

### graphic-designer

`tools.md` covers the Adobe applications by name (Photoshop, Illustrator,
InDesign, After Effects, Express, Firefly): what each is for, export
settings, what can be automated.

### managing-director

Add a job "Review the monthly client reports of high-value accounts" (input
`client-report`) and a job "Lead the senior team: goals, one-to-ones,
delegation, performance". Add a topic on presenting and pitching in person.
Your escalation job consumes `escalation`.

### marketing-analyst

You consume the new `lifecycle-report` (from the Conversion Specialist) and
`task-log` (from the Project Manager). "Acting alone": weekly and monthly
reports go to the Account Manager, never straight to a client.

### marketing-strategist

Add a topic "Consumer psychology and behavioural science: what replicates,
how to apply it, where it is oversold". `research-dossier` is read by the
Creative Director, the Performance Lead, the SEO and PPC specialists and the
copywriter: write its template for them.

### measurement

Item 1 does not apply (shared pack). Items 3 to 9 do.

### operations-manager

Add a job "Confirm resources for a new client: capacity, tool seats, access,
start date" and a job "Support hiring and onboarding of a team member, human
or AI agent". The inputs to the operations review are `task-log` (new: one
row per task state change, produced by the Project Manager) and
`status-report`.

### performance-lead

Add a job "Run SEO and paid search as one programme: shared query data, when
to bid on terms already ranked, shared landing pages, testing messages in ads
before using them in titles". You consume `research-dossier` and the new
`lifecycle-report` (monthly email, CRM and WhatsApp performance, produced by
the Conversion Specialist). `optimisation-plan` is acted on by the SEO, PPC, CRO
and
Conversion Specialists: write it for them.

### ppc-specialist

You consume `research-dossier`, `landing-page-build`, `qa-report` and
`optimisation-plan`.

### project-manager

You consume `client-brief` and `onboarding-pack`. Add a job "Maintain the
project dashboard: what it shows, where the data comes from, how often it
refreshes". You also produce a new artifact, `task-log` (one row per task
state change: task id, artifact id, owner, from-state, to-state, timestamp,
reason): add `templates/task-log.md`.

### seo-specialist

Add a topic "The HTML and CSS a specialist reads and writes". You consume
`research-dossier` and `optimisation-plan`. "Acting alone" must cover
"auto-monitor rankings and adjust strategy" and any edit to a live site.

### social-media-manager

Add a job "Produce a short-form video and a simple graphic yourself, from
script to finished file, with template, AI-generation and programmatic tools"
(the craft itself lives in `video-production`). "Acting alone" must cover
scheduling and publishing as well as engagement.

### uae-market

Item 1 does not apply (shared pack). Items 3 to 9 do.

### web-developer

Add a job "Run automated UX checks: accessibility scan, responsive
screenshots, form and flow tests, lab Core Web Vitals, broken-link crawl".
