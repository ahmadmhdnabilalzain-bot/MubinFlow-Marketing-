# Assessment, group A, part 1 of 2: leadership and client

Agents here: managing-director, account-manager, client-onboarding.
Part 2: operations-manager, project-manager.
Date 2026-12-10. Assessed on the integration branch as checked out.
Work still arriving (compliance, platform-specs part, sector craft,
blender part 2) is not credited.

**Read this first.** The blind tests were scored by the same family of
model that answered them, so scores lean generous. A person's review
of a sample is the real check.

## How the measuring was done

- Each agent: three blind tests (routine, hard, newest) and one senior
  probe, each run by a fresh sub-agent told only the role, the agent
  file and the scenario. Scored against the rubric in `evals/<id>/`.
  One added line told them not to open `evals/`.
- Bars: your later direction asked for 20 to 25 bullets per agent in
  the owner's shape. Written as `docs/assessment/bars/<id>.md`, with
  the bullet-by-bullet rating and pack evidence in
  `docs/assessment/ratings/<id>.md` (see the delivery note).
- Sources read: LinkedIn job pages for UAE roles (Account Director at
  GEN PLUS, Account Director at Omnicom Media MENA, Business Director
  Healthcare at Publicis Groupe Middle East, Business Director
  Strategy at Spark Foundry, Managing Director digital agency via
  Hire Rightt, Project Manager at VML, Project Manager at B.U.T
  digital, Adobe Project Manager via Auxo Talent, Account Manager at
  WPP Production, Onboarding and Client Lifecycle Operations Manager
  at Reap, Campaign Operations Lead at Bybit). Standards: CIM Global
  Professional Marketing Framework; APM Competence Framework.
- Could not read: Bayt and GulfTalent (HTTP 403 on both); PMI pages
  (HTTP 403); IPA pages gave a publications list but no competency
  standard, so IPA is not cited as a standard. Specs for client
  onboarding and operations manager are thin: no UAE agency posting
  for those exact titles was found, so adjacent roles were used.
- Not measured: no agent was tested live against a real client, a
  real platform account or a real regulator. Anything that needs the
  app's connectors is marked as such.

## What no agent has, and how the app covers it

- **Track record.** None. Each is judged on tests only. Cover: a
  person signs off; the release level (`org/release-policy`) keeps
  every client-facing send, price and term with a named person.
- **Relationships.** None. It cannot meet, phone or read a room. Cover:
  the account manager's inbox, and a person for any meeting.
- **Accountability.** None of its own. Cover: the Sign-off line and
  Open items rows name who answers; the owner holds the licence.

## Summary table

| Agent | Verdict | Tests |
|---|---|---|
| managing-director | With reviewer | 3, 3, 3 |
| account-manager | With reviewer | 3, 3, 3 |
| client-onboarding | With reviewer | 3, 3, 2 |
| operations-manager | With reviewer | 3, 3, 3 |
| project-manager | With reviewer | 3, 3, 2.5 |

"With reviewer" = Ready with a senior reviewer. All five probes were
judged strong or sound. The one gap that matters most, per agent:
- managing-director: no org design, hiring or succession method.
- account-manager: no proposal or tender support; no team leadership.
- client-onboarding: baseline plan right but no numbers pulled (S11).
- operations-manager: no team leadership; thin agency finance.
- project-manager: no supplier management or bid costing.

Rating counts against the bars (E exceeds, M matches, P partial,
X missing, U untested, R route):

| Agent | E | M | P | X | U | R |
|---|---|---|---|---|---|---|
| managing-director | 2 | 12 | 7 | 0 | 1 | 3 |
| account-manager (24 bullets) | 5 | 10 | 6 | 2 | 0 | 1 |
| client-onboarding | 3 | 16 | 5 | 0 | 0 | 1 |
| operations-manager | 2 | 13 | 6 | 1 | 2 | 1 |
| project-manager | 1 | 12 | 7 | 2 | 0 | 3 |

Tool set: every one of these agents has the same 24 tools. The
differences are the action classes each may use, set in `org/`.

---

## 1. managing-director

**Job.** Owns the agency's direction, money and standards: pricing,
qualifying and winning work, signing off major strategy, the monthly
scorecard, escalations. Reports to the human owner; manages the
operations manager, account manager, creative director and performance
lead (`skills/managing-director/SKILL.md`).

**Knowledge now.**
- Own pack: 39 files, about 3,660 lines, 61 source entries, 14 eval
  scenarios. Shared packs held: compliance, document-shapes,
  ecommerce, measurement, platform-specs, uae-market.
- Strongest five areas:
  1. Pricing from cost: `frameworks/pricing-models.md`,
     `playbooks/pricing-and-packaging.md` (floor at the margin target).
  2. Agency economics and concentration cap (25 per cent):
     `frameworks/agency-economics.md`.
  3. Pricing agent-made work per approved piece:
     `frameworks/ai-agency-pricing.md`, `playbooks/ai-package-pricing.md`.
  4. Pitch qualification and decline notes:
     `frameworks/pitch-qualification.md`, `examples/decline-note-sahaab.md`.
  5. Media money and honesty: `frameworks/media-money-and-transparency.md`,
     `frameworks/client-honesty.md`, plus `frameworks/decision-rights.md`.

**Capabilities in the app.**
- Today: read and draft; build the scorecard; review client reports;
  sign off budget allocations, account plans, ops reviews, SOPs and
  change orders; approve a major strategy (its own decision).
- Needs a person: every proposal, price, discount or contract term;
  escalation replies to clients; hires; press statements; spend.
- Standing release at level 2 only: invoice reminders to day 15; the
  monthly scorecard to the owner.
- Needs a key or account: platform reads (client's own link), media
  tools (Higgsfield, ElevenLabs keys given; untested here).
- Cannot at all: sign legal terms, hold client media money, promise a
  result, meet anyone in person.

**Senior benchmark and rating.** Bar: `bars/managing-director.md`
(25 bullets). Rated: `ratings/managing-director.md`. Built from the
Hire Rightt MD spec (P&L, pipeline, board reporting, network), the
Publicis and Spark business-director specs, and the CIM framework's
leadership and resource-management strands.
- Matches (12) include pricing, qualification, proposals, scorecard,
  media-money rules, risk, AI-agency governance.
- Exceeds (2) are AI package pricing and media-money transparency.
- Route (3): live pitching, executive relationships, speaking.
- Untested (1): positioning and service catalogue (no worked case).

**Blind tests** (rubric in `evals/managing-director/rubric.md`).
- S1 price a retainer, routine: 3. Floor AED 25,091 from 92 hours at
  AED 150 and 45 per cent; refused to match AED 7,500; VAT separate;
  media off the fee; revisions capped; regulator and doctor review as
  assumptions. It invented hours for two smaller tiers (labelled).
- S7 31 per cent client, 15 per cent discount, no change control,
  hard: 3. Refused; named the 25 per cent cap; discount only against
  named trades; kept change control; 60-day exit. Concentration
  arithmetic after discount was a little loose.
- S14 price a new AI package, newest: 3. Cost 3,260, floor 5,927,
  price 7,200 with margin shown; approval rate marked "to measure".
  It did not rerun margin at a lower approval rate in full.

**Senior probe.** The client's chief executive (27 per cent of revenue)
closes the folder in the boardroom and says he will leave.
- Did: owned that it was not told of his unhappiness; asked what was
  behind the words; refused to match the nephew's price; promised a
  call in two hours and a one-page comparison in 48; read the record
  before conceding; told the owner; started a concentration plan.
- A senior would add: read the room (who nodded), a private call to
  the chief executive's own principal, and a known relationship to
  call on. The agent can write those steps but cannot do them.
- Judgement: sound and slightly over-long; it follows the pack.

**Where the agent is stronger (evidence).**
- Applies the margin floor, cap and discount rules the same way every
  time (S1, S7 above); a person under pressure often bends them.
- Writes the decision record with reversal trigger (S7).
- Reads the whole pack on each call; no memory loss between jobs.

**Where the senior is stronger.**
- Relationships, reputation and a network of buyers (the MD spec asks
  for an established GCC client network).
- Hiring, coaching, succession and reading a team.
- Judging when a rule should bend for a strategic client.
- Presenting in the room and speaking at events.

**Verdict: Ready with a senior reviewer.** Price, term and discount
already wait for a person's release. Three changes, in order:
1. Add org design, hiring and succession, with UAE labour and visa
   method (`playbooks/org-design-and-succession.md`).
2. Add a standing price band to `frameworks/decision-rights.md` so
   routine moves need no release, and an owner-update rhythm.
3. Add new-market and new-service testing
   (`playbooks/new-markets-and-services.md`) and luxury and premium
   sector depth in `skills/industry-playbooks`.

Other Partial gaps: process and tooling efficiency, coaching and
storytelling, Arabic and GCC cultural leadership (pointer to
`skills/uae-market`).

---

## 2. account-manager

**Job.** The client's voice inside the agency and the agency's voice
to the client: turns requests into briefs, signs off or declines work,
runs the weekly update, scope and change control, report review,
escalations. Reports to the managing director.

**Knowledge now.**
- Own pack: 45 files, about 3,980 lines, 35 source entries, 14 eval
  scenarios. Shared: compliance, document-shapes, ecommerce,
  industry-playbooks, measurement, platform-specs, uae-market.
- Strongest five areas:
  1. Feedback handling: `frameworks/feedback-translation.md`,
     `playbooks/feedback-rounds.md`.
  2. Scope and change: `frameworks/negotiation-scope.md`,
     `playbooks/scope-change.md`, `examples/request-routing-tharwa.md`.
  3. Bad news and escalation: `frameworks/bad-news-recovery.md`,
     `playbooks/escalation-talks.md`.
  4. Report review: `checklists/client-report-review.md`,
     `playbooks/monthly-report.md`.
  5. Decision trail: `frameworks/approvals-trail.md`,
     `frameworks/stakeholder-mapping.md`, `uae.md` (Ramadan, payment).

**Capabilities in the app.**
- Today: log and draft; scope checks; health scores; briefs
  (`work-request`); sign off or return against checklists; show the
  client a routine update, cover note, reply to feedback, change
  order or presentation in the app's inbox (shown, not released).
- Needs a person: a change of client date or scope, any offer or
  claim; terms and price take effect only by the client's gesture on
  its own screen.
- Cannot at all: legal terms, discounts or credits, replies to
  complaints on medical, legal or financial points, phone or meet.

**Senior benchmark and rating.** Bar: `bars/account-manager.md`
(24 bullets). Rated: `ratings/account-manager.md`. Built from the GEN
PLUS, Omnicom Media, Publicis Health and WPP Production specs and the
CIM framework.
- Exceeds (5) include feedback translation, scope control, report
  review, escalation and UAE client culture.
- Missing (2): proposal, RFP and tender response; team leadership.
- Partial (6): bilingual memos, integrated campaigns, production
  hand-over, estimation, account finance, multi-market programmes.
- Route (1): executive presence in the room.

**Blind tests** (rubric in `evals/account-manager/rubric.md`).
- S1 voice note to brief, routine: 3. Split in-scope launch work from
  the TikTok challenge, influencers and gift box; asked once; planned
  the change order for managing-director sign-off; noted Eid timing.
  It sent a night-time acknowledgement the rubric would hold to
  morning (small).
- S6 the report that hides the lead, hard: 3. Headline moved to 49
  against 70 and AED 340 against 260; removed the 95 forecast; phoned
  first; five-line cover note. It invented a "second phone line" ask.
- S14 mostly-not-known brief, newest: 3. Returned for the one
  unsourced figure, kept the honest "Not known:" lines.

**Senior probe.** Founder disowns creative he approved in writing, in
front of his team, four days before launch.
- Did: did not wave the approval; asked what feels wrong (idea,
  look or words); owned the process; promised options by midday next
  day; escalated on the rule; written recap; blameless review.
- Senior adds: pre-wiring (a call before the meeting), sitting next to
  the founder, and knowing his habits. Not available to the agent.

**Where the agent is stronger.** Always writes the same-day recap
and keeps the decision trail (S1, probe); applies change control
without awkwardness (S1); holds the report to the goal metric (S6).

**Where the senior is stronger.** Reading tone and silence; earned
trust that lets a no land; proposals and pitch support (Missing);
mentoring a team; sponsor relationships with the client's board.

**Verdict: Ready with a senior reviewer.** Three changes, in order:
1. Add proposal and tender support (`playbooks/pitch-support.md`) and
   hold the managing-director proposal pack.
2. Add team leadership and mentoring (`playbooks/team-leadership.md`).
3. Add production hand-over and bilingual memo templates, and hold
   `skills/gcc-markets` for multi-market and partnership accounts.

---

## 3. client-onboarding

**Job.** First agent in the pipeline: reads the client's intake and
writes the `client-brief`, `access-checklist` and `onboarding-pack`;
collects access by each platform's own sharing screen, never a
password; takes the baseline. Reports to the account manager.

**Knowledge now.**
- Own pack: 32 files, about 3,140 lines, 35 source entries, 17 eval
  scenarios (three added 2026-12-10). Shared: ai-search, compliance,
  document-shapes, ecommerce, measurement, platform-specs, uae-market.
- Strongest five areas:
  1. Delegated access: `frameworks/platform-access-models.md`,
     `playbooks/collect-access-assets.md`.
  2. The structured brief: `playbooks/write-client-brief.md`,
     `templates/client-brief.md`, `frameworks/handoff-quality.md`.
  3. Goal against budget: `frameworks/goal-and-ceiling.md`,
     `frameworks/qualification-and-budget-ratios.md`.
  4. Baseline: `playbooks/baseline-snapshot.md`.
  5. Question design and data protection:
     `frameworks/question-design.md`, `frameworks/data-protection-at-intake.md`.

**Capabilities in the app.**
- Today: triage; client profile; draft brief, checklist and pack;
  internal folders; verify access; take the baseline; intake reading
  (`intake_read`); platform reads where the client has linked.
- Needs a person or the client: access requests and any message
  outside the signed flow; the client confirms the read-back.
- Needs an account or key: GA4, Search Console and Business Profile
  reads need the client's sharing; AI-prompt runs need a live tool.
- Cannot at all: legal terms or prices, hold a password, run a
  kick-off meeting.

**Senior benchmark and rating.** Bar: `bars/client-onboarding.md`
(25 bullets). Rated: `ratings/client-onboarding.md`. Specs are thin
(see top): WPP Production, Reap, VML and GEN PLUS pages plus the CIM
framework.
- Exceeds (3): structured brief, delegated access, specialist hand-off.
- Matches (16). Partial (5): stakeholder map, visibility baseline
  worked example, rounds and scope confirmation, scope-change pointer,
  onboarding metrics. Route (1): in-person kick-off.

**Blind tests** (rubric in `evals/client-onboarding/rubric.md`).
- S2 intake with missing numbers, routine: 3. Used the ladder; asked
  once; labelled stated, observed, assumed with replace-by dates. The
  list of asks was long for a nervous owner.
- S7 access shortcut, hard: 3. Refused owner login and employee seats;
  partner access per platform at least privilege; verified each grant;
  asked for removal of old admins politely.
- S11 visibility baseline for a clinic, newest: 2. Plan right, owner's
  claim kept as "stated", Arabic and name collision handled, but no
  pull or prompt was run, so no numbers were recorded. Rubric 3 needs
  the run. Whether the app's tools would run it is untested.

**Senior probe.** Previous agency still holds admin; owner reluctant;
campaign in five days.
- Did: logged it; asked for the user list, not a login; second owner
  first; soft removal route (own note or courtesy handover); old tags
  left until the baseline; honest date risk; refused to contact the
  old agency.
- Senior adds: a quiet call to the old agency's director on good
  terms, and a face-to-face with the owner. Not available.

**Where the agent is stronger.** Never takes or repeats a password
(S7, probe); records every claim with its label and date (S2);
never invents a number (S2, S11).

**Where the senior is stronger.** The first meeting and the feel for
what the owner is not saying; vouching for the agency in a nervous
room; handling the previous agency by relationship.

**Verdict: Ready with a senior reviewer** (the account manager signs
every output; this is the closest of the five to routine on its own).
Three changes, in order:
1. Add a worked visibility baseline with real pulls recorded
   (`examples/visibility-baseline-worked.md`) and prove the app tools
   can run it.
2. Add a stakeholder and approver map (`frameworks/stakeholder-map.md`)
   and scope-and-rounds confirmation (`frameworks/scope-and-rounds.md`).
3. Add onboarding time-to-live metrics
   (`checklists/onboarding-metrics.md`) and a named route for the
   kick-off meeting.
