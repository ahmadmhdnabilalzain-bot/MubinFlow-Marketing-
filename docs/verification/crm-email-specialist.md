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
  `frameworks/`.
- Monthly report and acting alone: `playbooks/lifecycle-report.md`,
  `templates/lifecycle-report.md`, section in `SKILL.md`.
- Tools and UAE angle: `tools.md`, `uae.md`.

## Checks

`node tools/validate-pack.mjs skills/crm-email-specialist` and
`node tools/check-lines.mjs` were run; results are in the worker report.

## What remains

- Several facts are tagged `[unverified]`: the weekend and Friday hours,
  platform API details for Klaviyo, Mailchimp and Zoho, Gmail clipping,
  and WhatsApp interactive limits. They were read during research but
  the pack's source list is capped by the file length rule.
- No primary text of the personal-data law or of the telemarketing
  resolution was readable; the pack states what the government portal
  and the regulator's policy say, and asks for counsel on the rest.
- WhatsApp UAE rate values were not read; the playbook tells the agent
  to open the current rate card.
- The shared packs `compliance`, `uae-market` and `measurement` were
  not yet merged; links to them are deferred.
