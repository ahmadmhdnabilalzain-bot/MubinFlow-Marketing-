# Tools

Figures are read from the provider's own page; the agency's account
shows the price that applies.

- **Anthropic pricing page**: token prices by model, cache and batch
  multipliers [S1]. Limit: it lists prices, not what a run used; the
  run log holds usage.
- **Higgsfield API catalogue**: dollars per second or image by model
  [S2]; the estimate endpoint (`POST /estimate/<endpoint>`) returns the
  account's own dollar figure and is authoritative [S11]. Pitfall:
  the credit door and the dollar door differ ([Higgsfield](
  ../higgsfield/SKILL.md)). Pricing page in Markdown
  [S3].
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
Read the vendor page first; use the estimate endpoint when the account
key can read it (it governs). A page that renders only in a browser:
`node tools/render-text.mjs <url> --wait 4000`. Trap: a sale banner
or first-month price is not the rate. Decision: a page that shows no
price (Higgsfield docs, read 2026-12-14) leaves the last reading.
