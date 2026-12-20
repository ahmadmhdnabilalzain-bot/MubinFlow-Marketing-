# SaaS seats, annual prepay, quotas and limit costs

Verified: 2026-12-14

Subscriptions cost per seat, per usage, or both; quotas cap how
much can be done; a breach costs retries or a higher rate.

## Seat and plan cost per client

1. Monthly plan price / seats = cost per seat.
2. Annual prepay: price paid / 12 per month, but the cash is paid
   up front and cannot be refunded on exit [judgment]. A plan of USD 59
   a month is 708 a year against, say, 360 annual: a 49% difference
   if the page shows it.
3. Break-even for prepay: annual price / monthly price in months.
   Plus: 360 / 59 = 6.1 months. The agency must expect to run the
   service for longer than 6.1 months to prepay.
4. Per-seat plans: cost to the sheet = share of seats a client
   uses, never all seats.

## Usage plus overage

A plan with an included allowance and a price per extra unit costs:
plan price + max(0, used - included) x overage rate. ElevenLabs
Creator includes 275,000 v4 characters for USD 22; the pay-as-you-go
rate USD 0.08 per 1,000 equals the plan's own rate, so the plan
buys limits, not a lower rate [S10404]. A month of 400,000 characters:
22 + (125,000 / 1,000) x 0.08 = USD 32 if overage is at the PAYG
rate; confirm the overage rate on the page.

## Quotas, rate limits and what a breach costs

- Anthropic: rate limits by tier (Start, Build, Scale); beyond Scale
  contact sales [S10401]. A limit breach returns an error; the
  retry resends the prompt, so a failed call that was billed still
  adds the retry cost.
- ElevenLabs: calls above the concurrency limit cost USD 0.16 a
  minute, twice the base USD 0.08 [S10404].
- Gemini: grounding stops at the daily cap of 1,500 requests
  [S10403].

Price a breach as: extra cost = retries x per-call cost + the burst
premium + delay [judgment]. If delay is not costed, say so.

## Rule, start, depart, trap

- Rule: put plan cost on the sheet as used share; never the whole.
- Start: monthly plan until 3 months of use exist.
- Depart: annual when use is certain beyond the break-even.
- Trap: counting an included allowance as free; it is prepaid.

## Choosing

- Monthly plan: fits a new service. Annual: fits a stable service
  past break-even; the cash call is the owner's. PAYG: fits
  uneven use; does not fit a need for guaranteed concurrency.
- Near alternative: a higher tier "to avoid limits". Chosen only if
  the log shows breaches in two months or more.
