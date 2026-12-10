# Verification: community-manager

## What was built

A role pack for the Community Manager: `skills/community-manager/` and
`evals/community-manager/`.

- 12 playbooks, 10 frameworks, 4 checklists.
- 2 templates (`engagement-log`, `community-rules`), 4 finished examples
  (a rules document for Rimal Roastery and for Daleel Home Care, a log
  for Sahaab Skin Clinic and for Rimal Roastery) and one set of worked
  replies for Tharwa Advisory.
- `uae.md`, `tools.md`, `sources.md` (17 sources, read 2026-12-06).
- Evals: 12 scenarios, a rubric, 20 questions.

## Coverage map

- Replies by intent: `frameworks/intent-classes.md`,
  `playbooks/triage-the-shift.md`, `answer-questions.md`,
  `handle-complaints.md`, `handle-praise-and-mentions.md`.
- Voice by brand: `frameworks/voice-by-brand.md`.
- Arabic, English and mixed writing:
  `frameworks/arabic-english-mixed.md`.
- When to pass a matter up and how fast:
  `frameworks/escalation-speed.md`, `playbooks/pass-a-matter-up.md`.
- Hiding, deleting and reporting: `frameworks/moderation-ladder.md`,
  `playbooks/moderate-spam-and-abuse.md`.
- Messages that become leads: `playbooks/turn-messages-into-leads.md`.
- Matters of law, referred and never judged:
  `frameworks/matters-of-law.md`.
- Comments that become ideas: `playbooks/turn-comments-into-ideas.md`.
- How answering is measured: `frameworks/measuring-answers.md`,
  `playbooks/log-and-measure.md`.
- Reviews and a comment crisis: `playbooks/reply-to-reviews.md`,
  `playbooks/run-a-comment-crisis.md`.
- The two documents: `templates/`, `examples/`.

## Checks

See the report to the lead for the run of `validate-pack` and
`check-lines`; the pack is not yet listed in `org/packs.json`.

## What remains

- Facebook Pages, TikTok, Snapchat and Instagram help pages did not load
  as text; their limits are not stated in the pack.
- Third-party inbox tools were not read.
- The templates assume the data of part R: the producer of
  `engagement-log` and `community-rules` is `community-manager`.

## Mastery build (2026-12-10)

Unit: WhatsApp economics, policy and message count.

- `frameworks/whatsapp-economics-and-policy.md`: service price, rules, AI
  policy of 15 January 2026, Meta's business agent, billing lapse.
- `frameworks/whatsapp-message-count-design.md`: six moves and a worked
  month in AED for a fictional client.
- Linked from `SKILL.md` and `frameworks/platform-reply-rules.md`.
- Evals: questions Q21 to Q26, scenarios 18 and 19 with rubric.

Still to measure or read: Meta's own pages were not reachable, so every
figure is tagged `[unverified]`. Pages to read and tags to clear:
- developers.facebook.com/documentation/business-messaging/whatsapp/pricing
  and its rate card (the UAE rates, the 1,000 allowance, utility in the
  window, Click-to-WhatsApp window terms)
- developers.facebook.com/documentation/business-messaging/whatsapp/
  getting-opt-in
- whatsappbusiness.com/policy and the Business Solution Terms (AI
  providers section, 15 January 2026)
- Meta's business agent pricing page
- Meta's billing page: the effect of no payment method
The test flow (two languages, at most two business messages to book) is
to measure in the first real job.
