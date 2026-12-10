# Coverage: crm-email-specialist against its senior bar

Bar: `docs/assessment/bars/crm-email-specialist.md`. Rating used as the
start: `docs/assessment/rating-crm-email-specialist.md` (its "Exceeds"
is counted here as Matches). Pack read on 2026-12-10 and new work done
the same day. Eval ids: S1 to S18 are in `evals/crm-email-specialist/
scenarios.md`; S19 to S26 and Q1 to Q19 are in `scenarios-bar.md` and
`questions-bar.md` (rubric in `rubric-bar.md`).

Pack paths are under `skills/crm-email-specialist/`.

## Lifecycle strategy and journeys

1. Lifecycle maps and journeys. Before: Matches. Files:
   playbooks/lifecycle-map.md, frameworks/lifecycle-models.md.
   After: Matches (unchanged). Evals: S1, S11.
2. Segmentation and eligibility rules. Before: Matches. Files:
   playbooks/segmentation-personalisation.md. After: Matches
   (unchanged). Evals: S1.
3. Retention, loyalty and lifetime value. Before: Matches. Files:
   playbooks/retention-loyalty.md. After: Matches. Evals: S6.
4. B2B nurture and lead scoring. Before: Matches. Files:
   playbooks/lead-scoring-routing.md, frameworks/sales-marketing-sla.md,
   frameworks/b2b-long-cycle-nurture.md. After: Matches. Evals: S2, S12.
5. Traffic governance. Before: Matches. Files:
   frameworks/frequency-sunset.md. After: Matches; Braze and MoEngage
   cap behaviour added in frameworks/platform-braze-moengage.md.
   Evals: S5, S22.

## Channels, content and deliverability

6. Email build and design. Before: Matches (gap: no Arabic build
   example, thin seed-test criteria). Files: frameworks/email-design.md,
   playbooks/email-campaign.md. After: Matches; seed-test pass lines and
   an Arabic build example added to frameworks/email-design.md; the
   hand-off playbook adds the seed and read-back steps
   (playbooks/platform-build-handoff.md). Evals: Q19, S26.
7. WhatsApp programme design. Before: Matches. Files:
   playbooks/whatsapp-marketing.md, frameworks/whatsapp-cost-model.md.
   After: Matches. Evals: S3, S13, S14, S15, S18.
8. SMS and sender rules. Before: Matches (gap: Do Not Call register
   access unsettled, outside this unit). Files: playbooks/sms-marketing.md.
   After: Matches. Evals: S8.
9. Deliverability and sender reputation. Before: Matches (gap:
   Postmaster reading shallow). Files: playbooks/deliverability.md.
   After: Matches; incident signals, three-source confirmation, Postmaster
   and SNDS use, and Gmail mitigation rules added in
   playbooks/incident-misend-deliverability.md. Evals: S4, S24, Q15.
10. Social commerce and DM funnels. Before: Missing. Files: none.
    After: Matches. Files: playbooks/dm-funnels.md,
    frameworks/dm-platform-limits.md (windows, private replies, call
    limits, disclosure, UAE layer, tools). Evals: S19, S20, Q1 to Q4.
    Stays outside this agent: building the funnel in a DM tool (a person
    does it from the spec) and the content and moderation sides (named
    packs: social media manager, community manager).
11. AI chat and reply automation. Before: Matches. Files:
    frameworks/chatbots-ai-replies.md. After: Matches; Instagram
    disclosure and escalation rules added in
    frameworks/dm-platform-limits.md. Evals: S10, S15, S20.

## Data, CRM platforms and consent

12. CRM platform depth. Before: Partial (Braze, MoEngage absent;
    Klaviyo, Mailchimp thin). Files: tools.md,
    frameworks/crm-platforms-gulf.md. After: Matches. Files added:
    frameworks/platform-klaviyo-mailchimp.md,
    frameworks/platform-braze-moengage.md,
    playbooks/platform-build-handoff.md; tools.md extended. Evals: S21,
    S22, S26, Q5 to Q12. HubSpot and Zoho detail unchanged (existing).
    Open: no connector exists; every build reaches a platform through a
    person (stated plainly in the hand-off playbook). Klaviyo and Mailchimp
    data-region statements not read [unverified].
13. CRM data model and hygiene. Before: Matches. Files:
    frameworks/crm-data-model.md, playbooks/crm-setup-clean.md. After:
    Matches; platform import procedures and consent mapping added.
    Evals: S16, S21.
14. Consent, preferences and privacy. Before: Matches. Files:
    playbooks/consent-and-preferences.md, frameworks/privacy-duties.md.
    After: Matches; DM and platform consent capture added. Evals: S1, S3,
    S7, S11, S19, S21.
15. Ad platform feedback loops. Before: Matches (gap: Google upload
    mechanics light, not in this unit). Files:
    frameworks/conversions-to-ad-platforms.md. After: Matches. Evals: S9.
16. Integrations and tracking. Before: Matches (gap: webhook and
    store-event testing thin). Files: frameworks/lead-source-taxonomy.md,
    playbooks/crm-setup-clean.md. After: Matches; the four-hour event
    sync rule, DM UTMs and read-back counts added. Evals: S9, S21.

## Measurement, testing and leadership

17. Revenue-tied measurement. Before: Matches. Files:
    frameworks/metrics-after-mpp.md. After: Matches; Klaviyo attribution
    windows added. Evals: S5.
18. Experimentation on small lists. Before: Matches. Files:
    frameworks/testing-small-lists.md. After: Matches (unchanged; no eval,
    not closed in this unit).
19. Stakeholder and sales alignment. Before: Matches (gap: client
    explanation and product alignment). Files:
    frameworks/sales-marketing-sla.md. After: Matches; the client note
    shape added in the incident playbook. Evals: S2, S23, S24.
20. Incident handling. Before: Partial. Files: SKILL.md (Escalate),
    playbooks/deliverability.md. After: Matches. Files:
    playbooks/incident-misend-deliverability.md,
    checklists/incident-containment.md; SKILL.md principle 9. Evals: S23,
    S24, Q13 to Q16.
21. UAE calendar and cost awareness. Before: Matches (gap: White Friday
    timing and permit not in send playbooks, not in this unit). Files:
    uae.md, frameworks/whatsapp-cost-model.md. After: Matches. Evals: S8,
    S13.
22. Mentorship and governance. Before: Partial. Files:
    playbooks/crm-setup-clean.md (step 8), checklists/signoff-review.md.
    After: Matches. Files: playbooks/mentoring-governance.md,
    checklists/governance-review.md. Evals: S25, Q17, Q18. Stays outside
    the agent: delivering live sessions and sitting beside a trainee (a
    person does; the agent writes and marks the material); hiring
    decisions (the managing director).

## Counts

- Before: Matches 18, Partial 3, Missing 1, Route 0.
- After: Matches 22, Partial 0, Missing 0, Route 0.

## Open items and their blockers

- No connector to any CRM or DM tool: every build is a person's work
  from the agent's spec.
- DM-tool limits and prices (ManyChat and similar): help pages blocked
  automated reading, so tool-specific figures are [unverified].
- Klaviyo, Mailchimp and Braze data-region statements, Braze
  subscription groups, the Spamhaus removal page and Meta's Instagram
  messaging price page were not read.
- Items marked as gaps on Matches rows (Do Not Call register access,
  Google upload mechanics, White Friday permit placement, webhook
  testing) were outside this unit's scope.
