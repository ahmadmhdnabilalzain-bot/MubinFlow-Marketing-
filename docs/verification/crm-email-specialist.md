# Verification note: crm-email-specialist

Branch `claude/kb-crm-email-specialist`. Written 2026-12-06.

## What was built

A role pack with a router, 14 playbooks, 15 frameworks, 3 templates,
4 examples (Rimal Roastery, Tharwa Advisory, Sahaab Skin Clinic, Daleel
Home Care), 3 checklists, `uae.md`, `tools.md`, `sources.md` (36
sources), and evals (10 scenarios and a rubric) under
`evals/crm-email-specialist/`.

## Coverage map

- Lifecycle map: `playbooks/lifecycle-map.md`,
  `templates/lifecycle-map.md`.
- Core flows: `playbooks/core-flows.md`,
  `playbooks/lead-nurture-renewal.md`.
- Segmentation and personalisation:
  `playbooks/segmentation-personalisation.md`.
- Lead scoring, routing, speed to lead:
  `playbooks/lead-scoring-routing.md`.
- Campaign: `playbooks/email-campaign.md`,
  `templates/email-campaign.md`.
- WhatsApp, SMS: `playbooks/whatsapp-marketing.md`,
  `playbooks/sms-marketing.md`.
- Deliverability: `playbooks/deliverability.md`.
- CRM set-up and clean: `playbooks/crm-setup-clean.md`,
  `frameworks/crm-data-model.md`.
- Consent, preferences, privacy: `playbooks/consent-and-preferences.md`,
  `frameworks/privacy-duties.md`.
- Reporting: `playbooks/reporting-optimisation.md`,
  `frameworks/metrics-after-mpp.md`.
- Retention and loyalty: `playbooks/retention-loyalty.md`.
- Lifecycle models, timing, subject lines, design, frequency and
  sunset, opt-in, testing, lead sources, ad-platform feedback, sales
  agreement, B2B nurture, AI replies: the matching files in
  `frameworks/` (including `dynamic-content.md`).
- Monthly report and acting alone: `playbooks/lifecycle-report.md`,
  `templates/lifecycle-report.md`, section in `SKILL.md`.
- Tools and UAE angle: `tools.md`, `uae.md`.

## Checks

`node tools/validate-pack.mjs skills/crm-email-specialist` and
`node tools/check-lines.mjs` were run; results are in the worker report.

## Second pass

All 72 researched sources are listed in `sources.md`; facts are tagged
with them. No `[unverified]` tags remain. The Gmail FAQ, the TDRA policy text
and the WhatsApp
messaging limits and pricing pages were re-read directly and match the
pack. `sources.md` exceeds 300 lines by design.

## Alignment pass

The pack was aligned to the shared hand-off standard and the home
packs: Acting alone in four columns, template headers and closing
sections, UTM values and test figures from the measurement pack, the
compliance pack's reading of the Do Not Call register and the working
send window, dates from the calendar files, and contribution used for
unit economics.

## Final round

Templates hold their whole structure in one fenced block; the four
examples and a new lifecycle-report example carry the template headings
exactly. Unsubscribes and suppression are protective actions, alone at
every level. A timing section was added to the lifecycle map.

## What remains

- No primary text of the personal-data law or of the telemarketing
  resolution was readable; the pack states what the government portal
  and the regulator's policy say, and asks for counsel on the rest.
- WhatsApp UAE rate values sit in downloadable files; the playbook tells
  the agent to open the current rate card.
- Shared packs `compliance`, `uae-market` and `measurement` were not yet
  merged; links to them are deferred.

## Mastery build (2026-12-10)

Branch `claude/mb-crm-email-specialist`.

### Units and files

- WhatsApp cost model:
  `frameworks/whatsapp-cost-model.md` (charging by category, the
  1 October 2026 changes, UAE rate card in AED, entry-point windows,
  category policing, AI agents in the window, Marketing Messages API,
  SMS and RCS fallback, a worked month).
  Revised: `playbooks/whatsapp-marketing.md`, `uae.md`. Also revised in
  `skills/platform-specs/`: `organic/whatsapp.md`, `api-limits.md`,
  `sources.md`.
- CRM platforms in the Gulf: `frameworks/crm-platforms-gulf.md`
  (Bitrix24, Zoho, HubSpot, Salesforce: data model, portal lead
  import, WhatsApp, price, UAE region, selection rules, a worked
  example).
- Sources S74 to S89 added to `sources.md`; router updated.
- Evals: scenarios 13 to 18 and their rubric entries.

### Checks

validate-pack, check-lines, check-org, tests and gen:check are run
before each push; results are in the lead's report.

### Still to measure

- Free-window messages and the free monthly service tier: confirm on
  the first real invoice and in pricing analytics whether free-window
  messages use up the 1,000.
- Delivery rate of UAE marketing sends (planning figure 85 per cent).
- Max price test on a client large enough to send 40,000 messages.
- Whether e& and du enable RCS for business senders.
- Zoho CRM and Salesforce WhatsApp channel steps and prices; HubSpot,
  Zoho and Salesforce portal-lead connectors; Salesforce UAE
  availability by cloud.
- UAE eligibility for Marketing Messages API optimisation features.

## Round 56 pass

Checked by automated readers: the pack validator (all checks pass,
114 sources, none uncited) and the line-length check. The router in
`SKILL.md` was read against the files on disk and lists every one.
No file was removed: the deliverability playbook still holds steps the
newer stop-rules, volume-ramp and authentication-reports files do not
(one-click unsubscribe, separate streams, message size, BIMI), so it
stays and points to them. The skill matrix row E03 now names those
files and the connect-email functions that back them.
