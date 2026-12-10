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
- **Firecrawl pricing** [S7]; **ScrapeCreators pricing** [S8];
  **Cloudflare Workers pricing** [S9]; **Google Maps Platform price
  list** [S10].
- **Run log and provider bills**: read by the Operations Manager's
  cost control in the `operations-manager` pack;
  the monthly check reads actuals from them.
- **What the agent may do with an API**: read prices and usage. It
  buys, tops up or subscribes to nothing.

Pitfalls: a cached page shows an old price; a first-month price is not
the rate; a free allowance is not a rate.
