# Playbook: WhatsApp marketing

**Advice only: not a service we sell.**

**Not offered for now (LEDGER 4ho).** The agency sells no WhatsApp
marketing; Meta's fees are the client's own. Kept for reference only; do
not plan or quote a WhatsApp send until the owner says otherwise.

Verified: 2026-12-10; limits, pacing, pausing, throughput,
interactive limits and the API sunset re-read 2026-12-14 [S17900] to
[S17903], [S17928] to [S17932], over the earlier [S43], [S44],
[S45]. Prices are not read here: see the cost model. WhatsApp rules,
prices and limits change on fixed quarterly dates; re-check the pages
in [sources](../sources.md) before every new client build and every
quarter.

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
3. Price it with the [cost model](../frameworks/whatsapp-cost-model.md).
   Billing is per delivered message by category and recipient country
   code; messages from the user are free; AED is a billing currency
   [S10]. Since 1 October 2026 service messages (after 1,000 a month
   per number) and utility messages inside the window are charged
   again [S10][S74]; the developer pricing page of 14 Dec 2026 confirms
   the service charge after 1,000 a month [S16900]. Read the rate card
   that day and write the AED rate and its date on the build sheet (on
   14 Dec 2026: marketing 0.2115, utility 0.0576 [S16901]). Done when
   the campaign cost is estimated from the card.
4. Respect the 24-hour service window: it opens on a user message and
   resets on each new one; inside it you may send free-form, media,
   interactive and Flow messages; outside it, approved templates only
   [S12]. Done when the flow design marks which steps run outside the
   window and which template each uses.
5. Plan the send inside limits. New business portfolios start at 250
   unique business-initiated recipients in a rolling 24 hours, shared
   across the portfolio's numbers; 2,000 comes from verification or
   2,000 delivered messages in 30 days, then each tier rises by
   itself within 6 hours when quality is high and half the limit was
   used in the last 7 days [S17900]. A per-user marketing cap also
   exists and is not published; error 131049 means wait at least 24
   hours and never loop the retry [S17902]. Done when planned daily
   volume fits the tier, with the ramp written.
6. Keep quality. A new or unrated template is paced: held until
   feedback arrives, and dropped with error 132015 if feedback is bad
   [S17901]. A red template is paused 3 hours, then 6, then disabled;
   edit it and it returns to review [S17928]. Keep marketing frequency
   to no more than one or two a week per contact [judgment] and give
   a clear stop word. Send a new template to a small group first.
7. Use structure where it helps. Inside a session (the 24-hour window)
   an interactive message offers up to 3 reply buttons with titles up to
   20 characters, or a list with up to 10 sections and 10 rows in all
   [S17931]. Template
   buttons have their own limits (up to 10 buttons, label 25
   characters): read them in the platform-specs pack
   ([platform-specs](../../platform-specs/SKILL.md), WhatsApp file).
   Done when every button fits its limit and has a handled reply.
8. Hand over to the client's team. Automation is allowed in the window
   if a prompt escalation route to a human exists [S13]. Set the triggers:
   a question the bot cannot answer, the word "agent", a price
   negotiation, a complaint, a medical or tax question. Done when the
   hand-over is tested with a real message and a named person answers
   inside the stated minutes.
9. Apply the compliance pack's reading of the telemarketing rules to
   WhatsApp promotions: they cover messages on social apps, so screen
   against the Do Not Call register and schedule promotional sends
   between 09:00 and 18:00 UAE time as the agency's working rule; a
   wider window applies only once the client confirms it in writing
   [judgment]; see its electronic marketing
   file ([compliance](../../compliance/SKILL.md)).
10. Pass the [pre-send checklist](../checklists/pre-send.md). The client
   releases (release level, LEDGER 4a) every one-off broadcast, and any
   send above 500 recipients [judgment]; only a flow the client
   approved runs under a standing release.

## Decision points

- Click-to-WhatsApp ad leads: your first reply inside the window opens
  a free entry window of up to seven days, in which marketing, utility
  and service messages are free; Meta Business Agent messages stay
  charged [S10]. Use it for the offer and the booking, and send the
  confirmations inside it.
- Utility reminders (appointment, delivery): send as utility only if the
  message is requested or user-specific; add no promotion [S11].
- Contact asks to stop: honour at once and record it; do not ask them
  to confirm [S13].
- Marketing on Cloud API ends on 13 October 2027; accounts created from
  13 April 2027 cannot send marketing on it [S17930]. Choose a provider
  that already sends marketing through the Marketing Messages API.
- A template's category is policed after approval: run the weekly
  `correct_category` audit in the cost model and treat a mismatch as a
  price change [S76].

## Utility or marketing: cut-off reminders

The category follows the content, not the cost [S11][S76].
- Utility: a reminder to a person who has placed or started an order
  that names that order and the date it needs paying or completing, with
  no offer, no code and no other product.
- Marketing: a reminder sent to a list ("delivery cut-off is Friday")
  with no order of the person's own, any reminder that carries a
  discount code, and cart or abandoned-checkout nudges [S76].
- Worked sums with the rate read that day, 14,500 opted in: one
  marketing reminder is 14,500 x `m`; three are 43,500 x `m`. A
  utility reminder to all 14,500 would be 14,500 x `u`, but it counts
  as utility only when the person has an order and the text names it;
  no claim of legal compliance. The others get marketing.
  Mixed content is marketing. Never put a code inside a utility
  template to make it cheaper: it is recategorised after one day's
  notice or at once after a warning [S76].
- One or two marketing messages a person a week; send at 15:30 in
  Ramadan, inside the 09:00 to 18:00 working rule.
- Separate Arabic and English templates, not a translated paragraph;
  language from the stored choice, with a one-tap choice for contacts
  with none (see [UAE](../uae.md)).

## Choosing

- Under 2,000 opted-in contacts, one offer: a single marketing
  template to the whole list, tested on 20 staff numbers first. Not a
  split: the tier and quality both punish a clumsy first send.
- A launch to a large list: batches inside the tier over several
  days, the clicked tier first ([volume ramp](../frameworks/volume-ramp.md)).
  Not one day at the cap.
- Replies from an ad click: answer free-form inside the window. Not a
  template: none is needed while the 24-hour window is open [S17932].
- A bot for answers: a flow with a person behind it, tested. Not
  a bot with no hand-over [S13].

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
- Promotional text in a utility template: recategorised after one
  day's notice, or at once after a warning [S76].
- No payment method on the account: service messages stop after the
  free 1,000 a month [S10].
- A bot that cannot reach a person: breaches the escalation rule [S13].
- Throughput assumptions: the default is 80 messages per second per
  number (20 if the number is also on the Business app), far above
  what a small client sends [S17929]; the limit that bites is the
  24-hour recipient tier.
- Launching an untested template at full list: pacing holds it, then a
  bad signal drops every held message [S17901].

## Effort

Two days to set up and template; one day per campaign.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.
