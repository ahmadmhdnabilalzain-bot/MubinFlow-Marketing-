# Tools

Figures are read from the provider's own page; the agency's account
shows the price that applies.

- **Anthropic pricing page**: token prices by model, cache and batch
  multipliers [S1]. Limit: it lists prices, not what a run used; the
  run log holds usage.
- **fal pricing page**: dollars per second or image by model (Happy
  Wan, Muse Video 2.0, Nano Banana 3); the account's own estimate, when
  readable, is authoritative. Pitfall: a credit price and a dollar
  price differ; cost the dollar one.
- **ElevenLabs API pricing**: per 1,000 characters and per minute
  [S4]. **Gemini pricing page**: tokens, per second, per image [S5].
- **RunPod pricing**: per hour for each GPU, billed per second [S6].
- **ScrapeCreators pricing** [S8];
  **Cloudflare Workers pricing** [S9]; **Google Maps Platform price
  list** [S10].
- **Run log and provider bills**: read by the Operations Manager's
  cost control in the `operations-manager` pack;
  the monthly check reads actuals from them.
- **Rate-card row check**: `node skills/costing-analyst/scripts/
  check-rate-card-rows.mjs rows.json` checks every row for source,
  date read, SHA-256 and expiry, and that no price is empty without
  `[unverified]` and a reason. Run it before and after every card
  edit; a finding blocks the edit ([keep the card honest](
  playbooks/refresh-rate-card.md)). Test: `node --test` in `scripts/`.
- **What the agent may do with an API**: read prices and usage. It
  buys, tops up or subscribes to nothing.

Pitfalls: a cached page shows an old price; a first-month price is not
the rate; a free allowance is not a rate.

## Choosing
Read the vendor page first; use the account estimate when it can be
read (it governs). A page that renders only in a browser:
`node tools/render-text.mjs <url> --wait 4000`. Trap: a sale banner
or first-month price is not the rate. Decision: a page that shows no
price leaves the last reading.
