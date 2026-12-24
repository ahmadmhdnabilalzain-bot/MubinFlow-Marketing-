# Playbook: upgrade and free-to-paid flow

**Advice only: not a service we sell.**

Verified: 2026-12-10

Trigger: a product with a free tier, trial, sample or entry plan, or
a client who wants existing customers to move up a plan or bundle.
Not for renewal reminders (see
[lead nurture](lead-nurture-renewal.md)) or basket flows (see
[core flows](core-flows.md)).

Inputs: `lifecycle-map`, product usage events, plan and price list in
AED (VAT included where charged), cancellation and refund terms,
consent state, approved copy.

## Steps

1. Define the upgrade moment from usage signals, not from a date.
   Pick two or three events that show the free plan is working and
   hitting its edge: a limit reached, a key feature used three times
   in 14 days, a second person invited. Done when each event exists
   in the data and a week of history shows how many contacts fire it.
   [judgment]
2. Score the moment: one number combining context (what they just
   did) and engagement (how often). Send only above the threshold.
   Done when the share of the free base that qualifies each week is
   known and sales or support can handle it.
3. Write the message from the contact's own use: what they did, what
   the next plan adds for that job, the price in AED (VAT included), the
   renewal rule, how to cancel. Gentle loss framing is allowed only
   when true ("your three saved reports stay on the free plan until
   31 January"); never a pretend deadline. Peer proof must be a
   figure the client can show ("412 clinics use this plan"), not an
   invented one. Done when the compliance owner has approved the
   price and terms wording.
4. Cap pressure: at most two upgrade prompts in 30 days; after a
   dismissal or a click on "not now", wait 60 days unless usage
   changes. [judgment] Done when the cap is a flow rule, not a habit.
5. Keep service and marketing apart: a limit warning that stops work
   is a service message; the offer to upgrade is marketing and needs
   marketing consent on that channel. WhatsApp offers need opt-in for
   the marketing category (see
   [WhatsApp marketing](whatsapp-marketing.md)). Done when each
   message is tagged service or marketing.
6. Make cancelling as easy as joining: one page, no call needed, a
   confirmation in the same channel, an email receipt. Done when a
   tester cancels in under two minutes without help. UAE consumer
   rules are in the compliance pack's consumer-protection file; ask
   the compliance owner about renewal notice wording.
7. Measure against a holdout: hold back 10 per cent of qualifying
   contacts [judgment]. Done when the report shows upgrade rate, the
   holdout's own upgrade rate, 30-day cancel rate, refund requests and
   spam complaints (keep the Gmail rate under 0.3 per cent [S1]).

## Decision points

- Open support ticket or complaint: hold all upgrade messages.
- B2B or high-value plans: a person calls; email only confirms.
- Upgrade rate rises but 30-day cancels rise more: the offer sells
  the wrong people; tighten the signal or the wording.
- Client asks for a countdown, forced trial auto-renewal or a hidden
  cancel link: refuse and explain
  ([refused practices](../frameworks/refused-practices.md)); the
  CRO specialist's pack holds the page-side rule.

## Quality gate

Signal events tested, cap built, holdout live, cancel path tested,
price and terms approved, service and marketing tagged.

## Output

Flow block in the `lifecycle-map`; build sheet per message.

## Failure modes

- Prompting people on day 1, before the product has done anything.
- Upgrade email sent to an account with an unpaid invoice dispute.
- Measuring only upgrades and never the cancels that follow.

## Effort

Three days to build, then a monthly read.

Guidance for marketers, not legal advice. On a matter of law the system
leaves the claim out until the client's lawyer answers in writing.

## Choosing

- Free tier with usage events: trigger on a usage milestone, not a
  calendar date.
- Trial: day 1, mid, and last-two-days messages with the real end
  date.
- Existing paid customers to a bigger plan: one message, one benefit,
  proof from their own use.
- Unclear usage data: do not run; fix tracking first.
- Price shown in AED, VAT included where charged; cancellation visible.
