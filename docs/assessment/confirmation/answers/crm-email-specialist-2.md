# Answers: crm-email-specialist (part 2)

Scenarios are in `crm-email-specialist.md`. Paths are under
`skills/crm-email-specialist/`.

## Questions

Q1: One private reply per comment, within seven days of the comment. More
messages need the person to tap or reply, and must go within 24 hours of
that reply. On a Live, only while the broadcast runs.
Files: frameworks/dm-platform-limits.md.

Q2: 750 an hour per Instagram professional account. 3,000 keyword comments
take 3,000 / 750 = 4 hours, so the caption says "within a few hours".
Files: frameworks/dm-platform-limits.md; playbooks/dm-funnels.md.

Q3: A comment is a request for one item (the recipe, the guide), not
consent to marketing. A later promotion needs its own recorded opt-in in
the thread, in plain words; offers by WhatsApp or email need that channel's
own opt-in. The follower relationship is not consent [judgment].
Files: frameworks/dm-platform-limits.md; playbooks/dm-funnels.md.

Q4: Who answers (named), their hours, the reply time promised, and the
triggers: the word `human`, `agent` or `موظف`; two failed matches; a price,
refund, complaint, medical or legal question; a negative word list; order
value above the client's limit. Outside hours it says when a person will
answer. It is tested on five trap messages.
Files: playbooks/dm-funnels.md.

Q5: One consent column per channel (email marketing, SMS marketing, SMS
transactional) with a timestamp column. A blank cell leaves consent
unchanged; a timestamp with no status subscribes the person. Uploads send
no double opt-in email. The bulk-consent screen should be set to import
only the consent in the file.
Files: frameworks/platform-klaviyo-mailchimp.md.

Q6: No re-entry for a welcome series and legal notices; re-entry allowed for
lifecycle and behaviour flows; re-entry after a time period for winback and
retention (for example the basket flow after 30 days).
Files: frameworks/platform-klaviyo-mailchimp.md.

Q7: Four steps on Essentials; up to 200 on Standard or higher. Read the
client's own plan page before drawing the flow.
Files: frameworks/platform-klaviyo-mailchimp.md.

Q8: Neither. Braze lists clusters in the US, EU, Australia and Indonesia;
MoEngage lists the US, EU, India, Singapore and Indonesia. Say so in
writing before any trial.
Files: frameworks/platform-braze-moengage.md.

Q9: Seven days at most. So "no more than two promotional SMS in 30 days"
cannot be one cap; build it from a segment filter on last-sent date or a
counter attribute [judgment].
Files: frameworks/platform-braze-moengage.md.

Q10: Single opt-in: a profile created in the dashboard is treated as
eligible for email. An imported marketplace export is therefore sendable on
day one, so the spec turns on double opt-in or a consent attribute that
every campaign and flow filters on, and a test profile without it must be
excluded.
Files: frameworks/platform-braze-moengage.md.

Q11: Rate limiting first, then the frequency cap. So a cap does not protect
a person from a badly sized send.
Files: frameworks/platform-braze-moengage.md.

Q12: Through a person's hands; the agent has no connector and does not log
in. Routes in order: the client's own operator; an agency-side operator in
a seat named on the `access-checklist`; a platform partner (Braze,
MoEngage). The agent writes the spec, the operator builds, evidence comes
back and the agent reads it against the spec.
Files: playbooks/platform-build-handoff.md;
frameworks/platform-klaviyo-mailchimp.md.

Q13: Contain (pause the send or flow, cancel scheduled items from the same
audience or template, tell the performance lead and account manager in
writing); then save the evidence before any edit; then scope (counts,
recipients without consent, fault class); then tell the client within the
hour. Decide the correction and fix the process come after.
Files: playbooks/incident-misend-deliverability.md;
checklists/incident-containment.md.

Q14: Only when people may act on the error (a wrong price, date, venue or
link), or when the client decides to. A harmless slip gets no second email.
It is prepared for a person's release, goes to those who received the
error, is short and in the original language.
Files: playbooks/incident-misend-deliverability.md.

Q15: Seven consecutive days below 0.30 per cent. The target is under 0.10.
Files: playbooks/deliverability.md;
playbooks/incident-misend-deliverability.md.

Q16: Lock the audience at approval (the live count within 2 per cent of the
signed count or the send holds); a staged send for lists of 5,000 or more
(10 per cent, 30 minutes of watching, then the rest); time zone checked as
Asia/Dubai; a second person reads the pre-send checklist evidence; a test
mode that cannot reach the live list; the case added to the near-miss log.
Files: playbooks/incident-misend-deliverability.md.

Q17: Finding seeded faults in a prepared sheet; the operator must find five
of eight. Re-tested after 90 days with a new set.
Files: playbooks/mentoring-governance.md.

Q18: Two people.
Files: playbooks/mentoring-governance.md; checklists/governance-review.md.

Q19: Skipped, as the lead's note says: the question text could not be
separated from its answer.
Files: docs/assessment/confirmation/tasks/crm-email-specialist.md.
