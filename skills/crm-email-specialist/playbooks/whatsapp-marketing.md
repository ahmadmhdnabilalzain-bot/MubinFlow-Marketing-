# Playbook: WhatsApp marketing

Verified: 2026-12-06. WhatsApp rules, prices and limits change on fixed
quarterly dates; re-check the pages in [sources](../sources.md) before
every new client build and every quarter.

Trigger: a client wants broadcasts, click-to-WhatsApp follow-up,
reminders, order updates or a bot. In the UAE it is usually the first
channel consumers answer on [judgment].

Inputs: `optimisation-plan`, consent records, `lifecycle-map`, approved copy
(`copy-deliverable`), the WhatsApp provider account, business verification
status, `budget-allocation` (message spend and pacing).

## Steps

1. Capture opt-in per purpose. You may message only people who gave
   their number and opt-in permission; the business chooses the method
   and must follow the law; opt-outs must be honoured [S13]. Record
   wording, date, source and category (updates, offers) per contact.
   Done when a random 20 contacts show proof.
2. Choose the template category by content, not by hope. Marketing
   covers mixed or unclear content; utility must be non-promotional and
   user-specific or requested [S11]. A utility template that Meta judges
   promotional is recategorised after one day's notice, and misuse can
   bring a rate cap or a restriction of days [S11]. Done when each
   template has a one-line category reason.
3. Price it. Billing is per delivered message by category and recipient
   country code since July 2025; replies from the user are free [S10].
   AED is an available billing currency [S10]. UAE rate values sit in
   Meta's downloadable rate card, not on the page text: open the current
   card and write the figure and its date into the build sheet [S10].
   Done when the campaign cost is estimated from that card.
4. Respect the 24-hour service window: it opens on a user message and
   resets on each new one; inside it you may send free-form, media,
   interactive and Flow messages; outside it, approved templates only
   [S12]. Done when the flow design marks which steps run outside the
   window and which template each uses.
5. Plan the send inside limits. New business portfolios start at 250
   unique business-initiated recipients in a rolling 24 hours, shared
   across the portfolio's numbers; tiers rise to 2,000,
   10,000, 100,000 and unlimited with verification or quality and
   usage [S14]. A per-user marketing cap also exists and is not
   published; error 131049 means wait at least 24 hours [S15].
   Done when planned daily volume fits the tier, with the ramp written.
6. Keep quality. Quality is judged on blocks, reports and mutes over
   seven days [S14]; low-rated templates are paused for 3 hours, then
   6, then disabled [S46]. Keep marketing frequency to no more than
   one or two a week per contact [judgment] and give a clear stop word.
7. Use structure where it helps. Inside a session (the 24-hour window)
   an interactive message offers up to 3 reply buttons with titles up to
   20 characters, or a list of up to 10 rows [S43][S44]. Template
   buttons have their own limits (up to 10 buttons, label 25
   characters): read them in the platform-specs pack
   ([platform-specs](../../platform-specs/SKILL.md), WhatsApp file).
   Done when every button fits its limit and has a handled reply.
8. Hand over to a person. Automation is allowed in the window if a
   prompt escalation route to a human exists [S13]. Set the triggers:
   a question the bot cannot answer, the word "agent", a price
   negotiation, a complaint, a medical or tax question. Done when the
   hand-over is tested with a real message and a named person answers
   inside the stated minutes.
9. Apply the compliance pack's reading of the telemarketing rules to
   WhatsApp promotions: they cover messages on social apps, so screen
   against the Do Not Call register and schedule promotional sends
   between 09:00 and 18:00 Gulf time as the agency's working rule until
   a person confirms otherwise [judgment]; see its electronic marketing
   file ([compliance](../../compliance/SKILL.md)).
10. Pass the [pre-send checklist](../checklists/pre-send.md). A person
   releases every one-off broadcast, and any send above 500 recipients
   [judgment]; only a flow a person approved runs under a standing
   release.

## Decision points

- Click-to-WhatsApp ad leads: replies open a free entry window that can
  last up to seven days [S10]; use it for the offer and the booking,
  then move to utility templates for confirmations.
- Utility reminders (appointment, delivery): send as utility only if the
  message is requested or user-specific; add no promotion [S11].
- Contact asks to stop: honour at once and record it; do not ask them
  to confirm [S13].
- Marketing on Cloud API is scheduled to end for new accounts in 2027
  and move to the Marketing Messages API [S17]; choose a provider that
  supports it.

## Quality gate

Proof of opt-in, template category reason, cost line, window map, tier
fit, hand-over test, release gate named.

## Output

`email-campaign` build sheet for the WhatsApp channel
([template](../templates/email-campaign.md)); flow entries in the
`lifecycle-map`.

## Failure modes

- Broadcasting to a phone list from the sales team's contacts: no
  proof of opt-in; the messages are reported and the number loses quality.
- Promotional text in a utility template: recategorised or restricted.
- A bot that cannot reach a person: breaches the escalation rule [S13].
- Throughput assumptions: the default is 80 messages per second per
  number, far above what a small client sends [S45]; the limit that
  bites is the 24-hour recipient tier.

## Effort

Two days to set up and template; one day per campaign.

Guidance for marketers, not legal advice; confirm with the regulator or
counsel before acting.
