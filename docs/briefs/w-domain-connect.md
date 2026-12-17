ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. Time limit: 4 hours.

Read LEDGER 4lm, 4lo, 4lc, 4kg, 4fq, 4kl first. The ledger is what
the owner wants; your job is to make the code do it. Agents decide
content; code enforces order and gates. Every rule you add has a
test that fails when the rule breaks: plant the fault, record the
failure, remove it, see it pass. File proofs and a live run (real
tool, realistic case, same day) in `lab/<branch-name>/`. Paid calls
only through `tools/lib/usage.mjs`, internal job, cap given below.
Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_.

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed (apps/web: add
`--exclude "tests/e2e/**"`), `node --test tools/*.test.mjs`,
`npm run -s check:a`, `npm run -s gen:check` (fix: `npm run gen`),
`node tools/check-lines.mjs`, validate-pack for any pack changed.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, tests and planted
faults, live run output path, cost, what is left.


# Unit: one link to connect the client's domain (LEDGER 4mb)

## Why
Read LEDGER 4mb, 4lo. The client should only press a link and
approve; the agent then sets DNS and hosting links itself.

## Do (new files only; do not edit apps/web, job-launch.ts, the intake
## chat, flow-map or council files: w-wire-delivery is wiring the
## hosting step and will call what you export)
1. Contract `packages/contract/src/marketing-host-grant.ts`:
   `MarketingHostGrant` {provider, method: domain-connect | oauth |
   scoped-token | delegate-invite | manual-steps, scope (records,
   hosting, certificate), grantedAt, expiresAt or open-ended,
   revokedAt, by: client}, and `MarketingDnsChange` log entries.
2. Package `packages/domain-connect` (exports `marketing*`):
   - discovery: given a domain, find its DNS provider (NS lookup) and
     whether it supports Domain Connect (`_domainconnect` TXT, then the
     provider's settings JSON), per the open Domain Connect spec (read
     it at domainconnect.org / its GitHub spec; cite in a sources
     note);
   - `marketingGrantLink(domain, template, params)`: the synchronous
     apply URL the client presses (our template id, the records for
     the site host), with a state value we check on return;
   - per provider fallbacks: Cloudflare (OAuth or a scoped, expiring
     API token the client creates from a pre-filled link), GoDaddy
     (Domain Connect), other: the provider's delegate-access invite,
     else step-by-step manual steps for that provider;
   - the template file for our records (`templates/`), as the spec
     requires, ready to submit to providers; DO NOT submit it to any
     provider (that is the owner's call; say so in your report);
   - after the grant: a DNS check that the records resolve as
     expected and the site answers over HTTPS; then the grant is
     marked revoked or left to expire.
3. `tools/domain-connect.mjs discover|link|check <domain>` using the
   package.
4. Tests with recorded fixtures for discovery (a Domain Connect
   provider, Cloudflare, a provider with neither), link building,
   state check, expiry. Planted faults: link without state; a grant
   used after expiry; a change outside the grant's scope accepted.

## Live run (read only, cap 0 USD)
Run `discover` on five real domains on different providers (e.g. a
GoDaddy-hosted, a Cloudflare-hosted and three UAE sites; no client
names in files, use the domains only), build the link for one, run
`check` on a live site. No DNS change anywhere. File the output in
`lab/w-domain-connect/`.
