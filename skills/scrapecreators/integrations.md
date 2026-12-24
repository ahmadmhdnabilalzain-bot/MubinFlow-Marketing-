# Integrations

Verified: 2026-12-14

The product reaches the vendor through its own API
(how-the-api-works.md). These are the other doors; know them so the
owner can choose one.

## MCP server

- Address `https://api.scrapecreators.com/mcp`; OAuth for Cursor,
  Claude and Claude Desktop (the key is entered in the browser at
  authorisation, not in a config file), or an API key header for
  clients that allow custom headers. [S28]
- Claude Code: `claude mcp add --transport http scrape-creators
  <address>` then `/mcp` and Authenticate. Team and Enterprise plans
  need an organisation owner to add it first. [S28]
- Use: not part of the product; only if the owner asks for it. It
  spends the same credits.

## CLI

- `npx @scrapecreators/cli`; 110+ endpoints; commands
  `scrapecreators <platform> <action> --param value`, `list`,
  `balance`, `auth login`, `config`, `agent add`. Output compact JSON
  to stdout, statuses to stderr; `--format` json, table, csv,
  markdown; `--clean` strips noisy fields; `--output` saves to a
  file; `--api-key` overrides the key per call. [S29]
- Agent sign-up: `auth signup --provider github --no-browser` with
  the user's permission; the user approves on GitHub and the key is
  saved. A key already in `SCRAPECREATORS_API_KEY` needs no browser.
  [S2] The owner does the sign-up; the agent does not create
  accounts or buy credits (SKILL.md, Acting alone).

## Agent skill

The vendor publishes an agent skill that teaches coding agents the
API across 27+ platforms. [S2] This pack is the product's own; do
not load both into one agent without reading the vendor's for
conflicts with the spending rules here [judgment].

## Machine payments

- Agents can buy credit packs over HTTP 402 with the Machine
  Payments Protocol: USDC on Tempo, or a Stripe card or Link token.
  Endpoints `GET /mpp/packs` and `POST /mpp/buy-credits?pack=`; packs
  are fixed (freelance USD 47 for 25,000; business USD 497 for
  500,000); credits go to the team behind the `x-api-key`. [S30]
- Rule: never. Purchases are the owner's decision (SKILL.md). Do not
  configure a wallet or a payer key for an agent.
- A separate third-party marketplace (FluxA AgentMarket) sells
  per-call access; it is not this API. [S2]

## Community and cloud

- An n8n community node and ready-made Apify actors exist. [S2]
  The product dropped Apify (`LEDGER.md` 4bu) and calls the vendor's
  own API; do not route through the vendor's Apify actors.

## Support and removal

- The vendor's support address is in its documentation; requests to
  remove one's own information from results go there with the profile
  URL. [S10]
- The vendor asks for the post URL, endpoint, region, cursor and the
  response when a post is missing, and never the key. [S8]

## Traps

- An MCP connection left authorised after a project: it spends the
  same credits; revoke the key or set a credit limit on it
  ([credits and costs](credits-and-costs.md)).
- A CLI run with the key in a shell history or a shared file: use the
  environment variable, never `--api-key` in a script that is stored.
- Loading the vendor's agent skill beside this pack: its spending
  advice may conflict with the owner's rules here.

## Choosing

- A one-off look the owner asks for in a chat: the MCP server, under
  a key with a small credit limit.
- A scheduled job in the product: the product's own API adapter, never
  the CLI or MCP; bounds and price checks live there.
- A quick table for the analyst: the CLI with `--format csv` and
  `--clean`, the key from the environment, a credit ceiling written
  first.
- Credits running out mid-job: stop and tell the managing director;
  machine payments stay off.
- Not suited: any door that lets an agent spend without a ceiling.
