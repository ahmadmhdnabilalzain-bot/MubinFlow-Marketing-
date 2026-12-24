# Playbook: the micro-budget owner-run business

**Advice only: not a service we sell.**

Verified: 2026-12-11

Trigger: one owner, a monthly budget under about AED 5,000 for all
tools and message costs, fewer than 5,000 contacts, and a wish for
quick payback. Same consent, authentication and measurement rules as
any client; only the size of each step changes.

Inputs: contact files with source and wording, order data (average
order and contribution after costs), the budget, current sender
address, the WhatsApp number and opt-in proof.
Read first: [consent](consent-and-preferences.md),
[WhatsApp cost model](../frameworks/whatsapp-cost-model.md),
[testing](../frameworks/testing-small-lists.md).

## Steps

1. Count what is sendable: contacts with a stored source, date and
   wording for the channel. Numbers saved in the owner's phone, bought
   lists and unlabelled files are not sendable and are not messaged,
   not even once to ask. Done when the ledger has a row per group.
2. Move the sender off a free mailbox (Gmail, Yahoo) to the shop's own
   domain, authenticated (see the
   [platform page](../frameworks/platform-klaviyo-mailchimp.md)).
3. Write the budget line by line in AED:
   - Meta messages: delivered messages times the rate card read that day
     (marketing `m`, utility `u`; write each rate and its date) [S79].
   - Provider, email tool, domain and mailbox: from each provider's
     quote, written as "unverified" until the quote is read.
   - Reserve: at least a quarter of the budget stays unspent.
   Done when the lines add to less than the budget.
4. Build three things only, each with trigger, exit and owner:
   an order thank-you with a reorder prompt at the product's cycle; a
   scheduled menu send to opted-in contacts; one win-back for buyers
   quiet for 60 days.
5. Cap WhatsApp marketing at one or two a week and start at twice a
   month; add a stop word.
6. Measure: UTM or a channel order code on every offer, revenue per
   recipient, orders, and a holdout of 10 per cent of each flow's
   entrants. Read as directional, never as proof.
7. Test big things inside flows, one at a time (offer, then send time).
   A list under 5,000 sends in one clean batch with no ramp.
8. Break-even, honest: budget divided by contribution per order is
   the extra orders needed; divide by the contacts to find the
   response rate it needs. Say whether it is plausible; say which
   month it is aimed for.
9. Grow lawfully: a tick box with wording on the order form, a QR on
   the box and the invoice, a bio link, and an in-store sign-up.

## Decision points

- A bought list for AED 900: refuse in one sentence (no consent, and
  the sender rules treat it as spam); spend the AED 900 on the
  reserve and lawful growth.
- A broadcast to saved numbers: refuse (no opt-in); grow the opt-in
  list at the next order.
- A four-way subject test at 150 addresses: refuse; see the arithmetic
  below.
- Payback promised in month one: do not promise it.

## Test arithmetic

At a 2 per cent baseline, a doubling (to 4 per cent) needs about
1,140 people in each arm; a 20 per cent lift (2.4 per cent) needs about
21,100 in each arm [judgment: two-sided, 5 per cent, 80 per cent
power]. 150 addresses cannot read a subject test. Use a 10 per cent
holdout and say the result is directional.

## Quality gate

Ledger row per group; sender authenticated; budget lines add to under
the budget with a reserve; three builds with exits; break-even figure
written with its plausibility; no unconsented message.

## Output

Short plan and `lifecycle-map` rows; reply to the owner in plain
words. Worked case: [Fanar plan](../examples/fanar-micro-budget.md).

## Failure modes

- Spending the whole budget in month one.
- Treating phone contacts as opted in.
- Calling a 5 per cent difference on 200 people a win.
- Hiding that payback is probably month three.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## Choosing

- Under AED 5,000 for all tools: free or entry tier of one tool, one
  welcome flow, one monthly send, one WhatsApp template.
- Order value below AED 80 [judgment]: email only; WhatsApp message fees eat the
  margin.
- Under 1,000 contacts: no A/B tests; use the clearer option.
- Owner wants to buy a list: refuse and offer re-permission at the
  till.
