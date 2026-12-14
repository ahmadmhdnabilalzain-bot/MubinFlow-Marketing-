# Being usable by AI agents

Verified: 2026-12-06. Agent products and protocols are young; state
status plainly and avoid promising adoption.

## How agents read a site

- Agents see a page three ways: screenshots, raw HTML, and the
  accessibility tree; shifting layouts, hover-only menus and unlabeled
  controls break them [S35].
- Google lists browser-agent readiness as a task for sites with spare
  time; protocols such as UCP are emerging [S3].

## Site checklist

1. Real `<button>`, `<a>` and `<label>` elements with accessible names.
2. Stable layouts; no pop-ups that steal focus; no CAPTCHA on the main
   path for verified agents where risk allows [judgment].
3. Forms that work with keyboard only; clear error text.
4. Prices, stock, booking slots and policies in text.
5. Firewall rules that allow verified agents: ChatGPT's cloud browser
   (Web Bot Auth signed), Google-Agent [S6][S10].
6. Done when a scripted agent completes the booking or purchase on a
   test account, and logs show no challenge on the path.

## Protocols and their status

- **MCP (Model Context Protocol)**: open protocol connecting AI apps to
  data sources and tools. The current specification revision is dated
  2026-07-28 [S32]. A client builds an MCP server only when it has an
  API worth exposing [judgment].
- **UCP (Google)**: agentic checkout on AI Mode and Gemini; Native
  checkout works through APIs, MCP or A2A; eligibility is limited to
  select merchants and markets. UAE availability was not shown in the
  sources: check the day's Google documentation before promising it
  [S33][S34][judgment].
- **OpenAI commerce**: browser use follows the existing site flow;
  a plugin exposes structured actions; ChatGPT Wallet and Sign in with
  ChatGPT support account and payment steps where available [S8].
- **A2A and Agent Payments Protocol**: Google names both as protocols
  UCP is compatible with [S33]; their own specifications were not
  opened for this pack, so no further claim is made.
- Other agent protocols: none found on 2026-12-06 beyond the above;
  search was limited to the sources in this pack.

## Decision rule

- Brochure or lead-gen site: fix the checklist; skip protocols.
- Shop or booking system with an API: do the checklist, then feeds;
  watch UCP and OpenAI programmes for UAE eligibility.
- Never expose an API without authentication, rate limits and
  confirmation steps before money moves [judgment].

## Failure modes

- Bot protection that blocks verified agents on the checkout path.
- Booking widgets rendered in a canvas or iframe with no labels.
- Treating an agent's order as a normal order without fraud checks.
