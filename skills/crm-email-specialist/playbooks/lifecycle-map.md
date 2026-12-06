# Playbook: map the lifecycle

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
   where the SMS rules in [SMS](sms-marketing.md) are met.
7. Add suppression logic: which flow wins when two apply. Rule of
   thumb: transactional first, then service recovery, then sales, then
   promotion. [judgment]
8. Size the effort and revenue case. Done when each flow has an
   expected monthly volume from last year's data, not from a benchmark.
9. Write the map on the [template](../templates/lifecycle-map.md) and
   run the [flow go-live](../checklists/flow-go-live.md) check on the
   design. Send to the performance lead.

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
