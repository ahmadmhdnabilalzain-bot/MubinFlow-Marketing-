# Example: Zahra Beauty, a test under a consent banner (fictional)

Verified: 2026-12-14. Zahra Beauty is a fictional online beauty
shop in the UAE with 3,000 visitors a day, a consent banner, 70 per
cent of visitors accepting, a 3 per cent purchase rate and a wish
to test a free-delivery message.

## The plan

- Branches: granted visitors are assigned and measured; denied
  visitors see the control with no test storage and no counting;
  those who deny after assignment are excluded from that moment.
  The client's adviser confirmed the branches in writing, with the
  note that this is practice and not a compliance claim.
- Primary metric: purchases per assigned visitor, read from the
  shop's server orders, not from the tag. The tag's modelled
  conversions are not used.
- Run time: the script `../../scripts/consent-reach.mjs` gives
  24,190 consenting visitors per arm for a 15 per cent lift on a 3
  per cent rate, 2,100 consenting visitors a day, 24 days, so 4
  whole weeks.
- Sample-ratio check by consent state before reading.
- Guardrail: refund rate and delivery cost per order; the banner
  itself is not touched.

## The read

At 4 weeks the readout says "among consenting visitors". The
shop's server records show total orders for all visitors rose in
step, within the noise, so the winner is applied to the whole site
with a follow-up before-after.

## Choosing, written down

- Chosen: assign on consent, count orders from the server. Why not
  tag-only measurement: it reads 70 per cent of buyers and modelled
  data. Why not server assignment with no consent state: the adviser
  had not approved it. Why not a longer test for more power: the
  sample is enough at 4 weeks.
