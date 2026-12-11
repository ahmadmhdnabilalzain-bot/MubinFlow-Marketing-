# How a real agency runs a retainer, week by week (AO1, part 1)

Verified: 2026-12-11. Unit AO1 of round 20. Part 2 is
[operating-model-b.md](operating-model-b.md): the map to our design,
the ranked gaps and the check of meetings (MT1) and consult (CN1).

## What this is, and how far to trust it

A study of how a mid-size full-service agency runs one retainer
client. Eighteen pages were read in full or in large part, each with
its date (table below). Two limits, stated first:

- Most pages are practitioner or software-vendor writing. The trade
  bodies gave little process detail: the IPA page (S1) is about the
  account-management career, and the 4A's relationship guidance
  itself could not be read (only its blog index loaded). The ANA/4A's
  survey page (S2) gave cadence and ownership, not meeting detail.
  Where only a vendor says it, the text says "vendor".
- Four pages were blocked or empty when fetched (a proofing vendor's
  help centre, a careers profile of the traffic manager, a project
  institute's article, an agency trade magazine). They are not used.
  A traffic-manager job-description search excerpt (no page read)
  supports only the job-number and weekly-status points; it is marked
  "excerpt" and not counted.

Tags: `[judgment]` is my reading, not a source's claim.

## Sources

- **S1**: IPA news item on the Hall & Partners report on the future of account
  management, 3 Aug 2020, updated 6 Mar 2025 (trade body).
- **S2**: ANA with 4A's, "The Business Case for Relationship Management", 2020
  (trade bodies).
- **S3**: Ed Burgoyne, "Agency basics: basic workflow within the agency"
  (MakrProcess), 20 Mar 2005 (practitioner).
- **S4**: Boston University Creative Services, recurring account team
  meetings, undated (page shows 2025) (in-house agency).
- **S5**: Filestage help centre, "The ideal creative workflow for agencies",
  undated (vendor).
- **S6**: Teamwork, "Project scoping for agencies" (Ben Brigden), updated 17
  Nov 2026 (vendor).
- **S7**: Harvest, "What is a good utilisation rate for agencies", undated
  (vendor).
- **S8**: Adobe Workfront Proof documentation, automated workflow, updated 25
  Sep 2026 (tool docs).
- **S9**: Sprintlaw, "Change request clauses for UK agency contracts", 14 Oct
  2026 (legal guide).
- **S10**: Wikipedia, "Production blocking" (cites Diehl and Stroebe 1987 and
  1991, Mullen 1991, Nijstad 2003), edited 7 Dec 2026 (reference).
- **S11**: Productive, "Employee utilisation" (Lucija Bakic), 26 Aug 2024
  (vendor).
- **S12**: Google, Site Reliability Engineering book, ch. 15 "Postmortem
  culture", 2017 (primary).
- **S13**: HubSpot agency blog, client meetings (Marc Herschberger), 3 Aug
  2022 (practitioner).
- **S14**: Enterprise DNA, scope creep in retainers (Sam McKay), 21 Aug 2026
  (vendor).
- **S15**: ActiveCampaign, quarterly business review (Travis Merle), 25 Jun
  2020, modified Nov 2024 (vendor).
- **S16**: ClickUp, managing clients as an agency grows (Manasi Nair), 8 Apr
  2026 (vendor).
- **S17**: Dalim, how creative agencies manage client review cycles, 3 Jun
  2026 (vendor).
- **S18**: Teamwork, "How to retain agency clients" (Ben Brigden), updated 17
  Nov 2026 (vendor).

Note on S18: the last quarter of the page was read through a summary,
so the Monday burn-review item is lower confidence. Same for the
tail of S8. Note on S10: it is the psychology of brainstorming, not
agencies; it is the reason for the blind first round, nothing more.

## The retainer, from the first day

**Opening a job (S3).** When the creative brief is approved by all
parties, a start-up meeting takes place. The account group then
asks production for an estimate; it is routed and approved inside
the agency, then the client approves it. A job that is not under a
fee arrangement does not start without an approved estimate or media
schedule, and the account group fills in a start-work job plan form.
Traffic gives each campaign its own job number; everyone books time
and cost to it and suppliers quote it on invoices (excerpt only).
Scope is written with, per line, the deliverable, its boundary, an
acceptance test and a change trigger (S6, vendor). A retainer is
usually a fixed monthly fee for a defined list: the vendor example
is a monthly retainer for paid media, one report pack, two concepts a
quarter and eight static assets a month (S14, vendor).

**Client kick-off (S13, vendor).** Introduce both teams and each
side's main contact, set expectations, agree the first 30 days. A
"new project" meeting comes before the contract is drafted so scope
is understood first. At kick-off the agency also fixes the number of
revision rounds, the one primary client approver and what counts as
a substantive change (S17, vendor): "most agencies include two to
three rounds" in a standard scope (S17, vendor claim).

## The week

- **Daily, morning.**
  - Who meets: Project manager; account, creative, production give input the
    night before (S3)
  - About what: "What is hot today": the day's priorities
  - Document: A one-page hot list from the project manager
  - Who decides: Project manager sets order; creative director breaks ties
    [judgment]
- **Weekly, agency status (WIP).**
  - Who meets: Account executives, traffic or project management, production;
    creative on call or present (S3). In an in-house agency, leads, account
    executives and project managers, run by the editor, high level only,
    detail taken offline (S4)
  - About what: Each client's status report: what is due, late, blocked, at
    risk
  - Document: Each account executive's weekly client status report, then a
    master schedule the project manager updates and circulates (S3). A "hot
    sheet" PDF sent by Friday (S4)
  - Who decides: Project manager on schedule; account lead on client matters
- **Weekly, account team.**
  - Who meets: Account management supervisors with the account executives,
    fortnightly in S4
  - About what: Priorities, resourcing, the next two weeks
  - Document: The hot sheet
  - Who decides: Supervisor
- **Weekly, one to one.**
  - Who meets: Each person with their supervisor (S4)
  - About what: Load, blockers, development
  - Document: None
  - Who decides: Supervisor
- **Weekly, client.**
  - Who meets: Account lead with the client contact: a 15-minute sync or a
    written update (S16, vendor); a midweek written update asking for one
    decision (S18, vendor)
  - About what: Progress, one decision, one risk
  - Document: Client status update
  - Who decides: The named client decision-maker
- **As needed.**
  - Who meets: Creative director with the team, before the client sees work
  - About what: Internal creative review against the brief; production
    confirms cost fits the budget before ideas are shown (S3)
  - Document: The brief, the work, the estimate
  - Who decides: Creative director passes or returns; account executive owns
    client approval (S3)

Facts under the table: the account executive is responsible for all
client copy and art approvals and internal review is required before
work goes to the client (S3). Review runs in sequential gates: internal
review first, then client review, and the client cannot see internal
comments (S5, vendor; S8). A stage can name a primary decision-maker
or need only one decision; commenting is separate from approving
(S8, S17). Approval is recorded with a time and a named user, "no
verbal or email-only approvals" (S17, vendor).

## The month

- **Monthly, internal "promise review", 15 minutes.**
  - Who meets: Account lead and delivery lead (S18, vendor)
  - About what: What was sold, what the client now measures, what changed
    without a paper trail
  - Document: Decision log, open risks
  - Who decides: Account lead
- **Monthly, burn review.**
  - Who meets: Delivery lead with the account lead; a 20-minute Monday review
    of hours planned against used on a retainer (S18, summary only; vendor)
  - About what: Is the retainer on budget; is work leaking out of scope
  - Document: Time entries against the retainer cap
  - Who decides: Account lead; a change request if over (S9)
- **Monthly, client review.**
  - Who meets: A 45 to 60 minute call (S16, vendor) or a monthly report review
    of results against goals, then deliverables (S13, vendor)
  - About what: Results, next month, spend
  - Document: A one-page monthly value summary (S18, vendor)
  - Who decides: Client decision-maker
- **Monthly, agency management.**
  - Who meets: Directors, finance, operations
  - About what: Utilisation, margin per client, hiring, cash
  - Document: Resource and time reports
  - Who decides: Managing director

Utilisation is billable hours over available hours (S7, S11). Figures
vary by source and role and the sources disagree: production staff
70 to 90 per cent and account management 60 to 80 per cent (S11,
citing Promethean Research); whole-agency average 65 per cent (S11,
citing a BenchPress report); marketing agencies 70 to 80 and
creative agencies 60 to 70 (S7, which also says most agencies run
at 55 to 60 and that over 85 signals burnout risk). Only about 21 per
cent of agencies track forecast against actual utilisation (S11,
citing a landscape report). Treat all as starting points.

## Scope, amends and the change order

- Rounds, deliverable counts and exclusions are written into the
  scope (S6, S14, S17). The key question is what turns a request
  into a paid change (S14, vendor).
- Change process, in order: identify the change; confirm it is out of
  scope; issue an estimate of fees, timing and assumptions; get
  written approval from an authorised client representative; schedule
  the work; fold it into the scope document (S9). Approval names
  roles, one client-side decision-maker is best, and the contract says
  what counts as written (S9).
- Acceptance is tied to a named person and a window, with a default
  that silence past the window counts as accepted (S6, vendor).
- Usage is tracked by logging deliverables, revision counts and hours
  against the retainer cap (S14, vendor). A change order may be
  drafted by software but the account lead reviews and sends it (S14).

## The quarter and the year

- **Quarterly business review.** Three parts: celebrate what was
  achieved against the objectives set earlier, say what to improve,
  advise on what is next; short, data-led, held on a steady cadence
  (S15, vendor). Attendees are the account lead and the client's
  decision-makers; the document is the review deck; the client
  decides the next quarter's priorities and budget.
- **Relationship review.** Most clients and agencies evaluate at
  least yearly and many agencies quarterly; 66 per cent of marketers
  and 34 per cent of agencies in the ANA survey had a formal
  programme; the agency owner is usually the account director or
  manager for that client; almost half of clients put a clause in the
  contract (S2). Account planning and renewal are planned 60 to 90
  days ahead [excerpt of a vendor guide, not read].
- **Annual strategy meeting.** All the client's main decision-makers
  review the year's reports and set a 12-month strategy (S13, vendor).
- **Pitch and win planning** sits outside a retainer's week and is
  not covered here.

## Ideas sessions, and why round 1 is blind

Agency ideas sessions (briefing, individual thinking, sharing,
selection) are the oldest meeting kind, but none of the agency pages
read described one in detail. The evidence comes from psychology.
Groups that brainstorm aloud produce fewer ideas than the same people
working alone and pooled; the main cause shown by Diehl and Stroebe
(1987) is production blocking: only one person speaks at a time, so
the rest wait and forget or drop ideas (S10, which cites later
reviews agreeing that such "nominal groups" beat interacting groups).
So practice that works is: think alone first, then share. [judgment:
our agents do not wait their turn, so the main blocking cause does
not apply; the remaining reasons for a blind round are anchoring on
the first speaker and agreeing with it, which the sources do not
test for agents.]

## Post-mortems and retrospectives

- Triggers are fixed before the event, not chosen after: for example
  user-visible downtime above a threshold, data loss, an on-call
  intervention, a slow resolution, a monitoring failure; any
  stakeholder may also ask for one (S12, an engineering source, used
  here for the pattern).
- A draft is written from a template, reviewed by senior people for
  completeness and depth of cause, and stored in a shared place:
  "an unreviewed postmortem might as well never have existed" (S12).
- In agencies the review compares estimate and actual hours by role,
  budget, timeline and root causes (search excerpts of practitioner
  guides; not read, so no weight), and the estimates are recalibrated
  from the actuals [judgment, consistent with S11's point that few
  agencies track forecast against actual].

Part 2 maps all of this to our design.
