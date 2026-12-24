# Playbook: map the lifecycle

**Advice only: not a service we sell.**

Trigger: a new client, a new offer or channel, a quarterly review, or a
request to "set up email". Do this before building any flow.

Inputs: `marketing-strategy`, `measurement-plan`, access to the store,
CRM and ad accounts, the last twelve months of customer or lead data.

## Steps

1. Choose the model. Read [lifecycle models](../frameworks/lifecycle-models.md)
   and pick e-commerce, lead-generation, B2B or a blend. Done when the
   header of the map names it and the reason in one line.
2. Count what exists. Pull contacts by source, consent status and last
   activity. Done when you can state the sendable list size (consented,
   not suppressed, active in 12 months) and the share that is unknown.
3. Define stages in the client's words with entry and exit rules.
   Done when every contact in the data lands in exactly one stage.
4. List triggers the client's systems can really emit: form post, order
   event, booking, payment, support closure. Done when each trigger has
   a named source system and a test event that fired.
5. Draft flows against stages. Start with the cheapest high-return set:
   welcome, abandoned basket or lead follow-up, post-purchase, win-back.
   Read [core flows](core-flows.md) and [lead nurture](lead-nurture-renewal.md).
   Done when each flow has trigger, exit, goal and owner.
6. Assign channels per flow using the consent you hold. Email is the
   default; WhatsApp where the contact opted in on WhatsApp; SMS only
   where the SMS rules in [uae](../uae.md) are met.
7. Add suppression logic: which flow wins when two apply. Rule of
   thumb: transactional first, then service recovery, then sales, then
   promotion. [judgment]
8. Size the effort and revenue case. Done when each flow has an
   expected monthly volume from last year's data, not from a benchmark.
9. Write the map on the [template](../templates/lifecycle-map.md) and
   run the [flow go-live](../checklists/flow-go-live.md) check on the
   design. Send to the performance lead.

## Worked: a bilingual Ramadan programme map (Sadaf Oud, fictional)

Sadaf Oud, a perfumer, 44,000 contacts: 24,000 chose Arabic, 14,000
English, 6,000 have no language stored; 9,800 have a WhatsApp opt-in.
Programme: Mon 8 Feb to Thu 4 Mar 2027. Courier cut-off: UAE
Wed 3 Mar. The sale code ends Thu 4
Mar. Eid al-Fitr is an estimate (Tue 9 or Wed 10 Mar) until
announced, so copy says "before Eid" and shows the dates.

Method: one row per flow; every row names trigger, delay, exit,
channel and the language rule; every flow exits on order or opt-out.

Rows: flow; trigger; delay; exit; channel; language rule.

- W Welcome: sign-up; 0 h, 2 d, 8 d; order or opt-out; email;
  stored choice.
- G Gift guide: Mon 8 Feb to the list; once; order or opt-out; email;
  stored choice.
- C1 Cut-off, UAE: Wed 24 Feb, Mon 1 and Wed 3 Mar; fixed dates; order or
  opt-out; email or WhatsApp marketing, one a send; stored choice.
- B Basket: basket event; 1 h, 24 h; order or opt-out; email; stored choice.
- O Order update: order paid, shipped; at the event; none; WhatsApp
  utility; stored choice.
- E Eid greeting: the announcement; day of; none; email; stored
  choice.

Method for dates: each cut-off flow sends 7 days, 2 days and on the
last day; "last chance" appears once, on the real last day of each
cut-off, never daily; the code and the countdown show real dates.
The code goes only in marketing messages, never in a utility one.

### Send times by channel and day (UAE time)

Method: sends follow Ramadan life, not one clock. Email after iftar;
WhatsApp and SMS promotion inside the 09:00 to 18:00 working rule and
before the iftar approach; none on Friday prayer time; service
messages at any hour of the open window. [judgment, test per client]

| Day | Email | WhatsApp marketing | SMS marketing |
|---|---|---|---|
| Mon to Thu | 20:30 | 15:30 | 15:30 |
| Fri | 20:30 (nothing 12:30 to 14:00) | 15:30 | 15:30 |
| Sat | 20:45 | 15:30 | none |
| Sun | none promotional | none | none |

Order updates and replies: any hour the window is open. Frequency:
at most two marketing messages a week per person across all channels.

### Contacts with no stored language

Method: language is a stored choice, never inferred from a name, a
country code or a guess.

1. Send in the language of the sign-up page or form they used. Of
   the 6,000: 3,900 signed up on the Arabic page, 2,100 on the
   English page (3,900 + 2,100 = 6,000).
2. Where there is none, use the language of their last reply.
3. Put a one-tap link ("العربية | English") in the footer and top
   line of the next message they already consented to; store the
   answer with its date.
4. Until answered, nothing promotional in the other language. Never
   message a contact only to ask when there is no consent for that
   channel.

### Arabic copy in the map

The agent writes the map and the briefs; Arabic subject lines and
messages come from `copy-deliverable`. Any Arabic the agent drafts
is never scheduled until the automated Arabic checks
(the check runs on your text; its steps are in
`skills/arabic-editor/playbooks/run-the-arabic-gate.md`)
pass and are
logged (see the matrix in [email design](../frameworks/email-design.md));
see
[subject lines](../frameworks/subject-lines.md).

## Decision points

- Fewer than 1,000 consented contacts: build welcome, post-purchase or
  lead follow-up only; skip win-back and segmentation until data grows.
  [judgment]
- No order or booking events reaching the CRM: fix tracking first; a
  flow keyed on guessed data sends wrong messages.
- Client wants a discount in every flow: discount only in basket,
  win-back and first-purchase steps; elsewhere lead with value. A blanket
  discount trains customers to wait for it. [judgment]
- Two flows can fire for one person: give one a higher priority and
  exit the other; never let both run.

## Quality gate

The map passes when every contact has one stage, every flow has an exit,
every trigger has a tested event, and the sendable list size is stated
with its date.

## Output

`lifecycle-map` using [the template](../templates/lifecycle-map.md).

## Failure modes

- Stage names copied from a textbook, not the client's sales process:
  the sales team ignores the stages. Detect by asking sales to place five
  real customers; any they cannot place means the stages are wrong.
- Flows designed for a list that is mostly unconsented: stop and run
  [consent](consent-and-preferences.md) first.
- Map never revisited: set a review date in the sign-off block.

## Effort

Two to three working days for a small client, one day to revise.

## Choosing

- Shop with orders: e-commerce model, flows by purchase event.
- Services with enquiries: lead-generation model, flows by response
  and booking.
- Mixed (clinic selling products): blend, and keep one cap across both.
- Under 1,000 contacts: map on one page, build welcome and one
  reminder only. Not a twelve-flow map.
- New programme in Ramadan: copy the worked Sadaf Oud map for timing,
  then recheck dates in [UAE](../uae.md).
