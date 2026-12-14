# Being usable by AI agents

Verified: 2026-12-14. Agent products and protocols are young; state
status plainly and avoid promising adoption.

## How agents read a site

- Agents see a page three ways: screenshots, raw HTML, and the
  accessibility tree; shifting layouts, hover-only menus and unlabeled
  controls break them [S17006].
- Google lists browser-agent readiness as a task for sites with spare
  time; protocols such as UCP are emerging [S12201].

## Site checklist

1. Real `<button>`, `<a>` and `<label>` elements with accessible names.
2. Stable layouts; no pop-ups that steal focus; no CAPTCHA on the main
   path for verified agents where risk allows [judgment].
3. Forms that work with keyboard only; clear error text.
4. Prices, stock, booking slots and policies in text.
5. Firewall rules that allow verified agents: ChatGPT's cloud browser (Web Bot
   Auth signed), Google-Agent [S17009][S17010]. OpenAI says Akamai, Cloudflare,
   HUMAN and Vercel verify ChatGPT request signatures automatically, and an
   allowlist for verified cloud-browser visits does not change how the site
   treats other bots [S17009].
6. Done when a scripted agent completes the booking or purchase on a
   test account, and logs show no challenge on the path.

## Protocols and their status

- **MCP (Model Context Protocol)**: open protocol connecting AI apps to
  data sources and tools. The current specification revision is dated
  2026-07-28 [S17011]. A client builds an MCP server only when it has an
  API worth exposing [judgment].
- **UCP (Google)**: agentic checkout on AI Mode and Gemini; Native
  checkout works through APIs, MCP or A2A; access is by an early-access
  interest form and only listings carrying the
  `native_commerce(checkout_eligibility)` attribute show the Buy
  button; the merchant stays merchant of record; payment is the
  customer's Google Wallet card; the checkout terms page lists the
  US, Canada, Australia and the UK, and the UAE is not named. Check
  the day's Google documentation before promising it
  [S8903][S17012][judgment].
- **OpenAI commerce**: browser use follows the existing site flow; a plugin
  exposes structured actions; ChatGPT Wallet and Sign in with ChatGPT support
  account and payment steps where available [S17013]. ChatGPT's cloud browser
  needs no plugin; OpenAI says it requires human review before any consequential
  action and gives site owners no control over which actions users may take
  [S17009].
- **A2A and Agent Payments Protocol**: Google names both as protocols
  UCP is compatible with [S8903]; their own specifications were not
  opened for this pack, so no further claim is made.
- Other agent protocols: none found on 2026-12-14 beyond the above;
  search was limited to the sources in this pack.

## Testing a page as an agent sees it

Google names three views an agent uses: a screenshot, the DOM and the
accessibility tree [S17006]. Run all three on the booking or checkout
path: (1) a screenshot at phone width in a throttled run, (2) the
rendered DOM with scripts on and off, (3) the accessibility tree from
the browser's developer tools or Playwright's `ariaSnapshot`. Fail if
a control has no name in the tree, if a price exists only as an
image, or if a modal hides the form. Fix before any protocol work.

## Choosing

- Brief: lead-generation site (clinic, law, B2B). Forms with labels,
  real buttons, no CAPTCHA wall on the form. Why not MCP or UCP:
  nothing to transact.
- Brief: UAE shop on a hosted platform. Feeds, product text, stable
  checkout; watch UCP eligibility because UAE is not listed [S17012].
  Why not building an agent API: the platform owns checkout.
- Brief: custom booking system with an API. Do the checklist, then
  consider a read-only MCP server (hours, availability); no writes
  until authentication and confirmation are designed.
- Brief: "be ready for agents" with no specific task. Do the
  accessibility fixes: they serve screen readers, agents and
  conversion, and no protocol is lost.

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
