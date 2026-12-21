# Web 200, pool side: points 136-200

Side: pool (LEDGER 4xn, brief w-web200). Read-only audit of the
website service's knowledge against the owner's two lists. Grades:
agrees, agrees in part (the pool teaches half), conflicts (C-number, quoted
in web200-pool.md), silent (nothing found; the search is shown). A citation
is file:line of the first line that carries the rule. Dated 2026-12-21.

## 7 Backend and APIs (136-155)

agrees 7, in part 1, conflicts 0, silent 12

- 136 silent: No API design rule for built sites. (searched: API
  design|REST(ful)? (api|conven))
- 137 silent: No API versioning. (searched: API version)
- 138 agrees: Indexes and queries section.
  skills/web-developer/library/f4/serverless-and-databases.md:14
- 139 agrees: N+1 trap and fix.
  skills/web-developer/library/f4/serverless-and-databases.md:127
- 140 silent: Not covered. (searched: connection pool|pgbouncer)
- 141 silent: Not covered. (searched: read replica)
- 142 silent: Not covered. (searched: job queue|background job)
- 143 agrees: Signature checks and replay in the webhook note.
  skills/web-developer/library/f4/api-and-webhooks.md:15
- 144 agrees: Idempotency section; one key per attempt.
  skills/web-developer/library/f4/api-and-webhooks.md:16;
  skills/ecommerce/checkout.md:56
- 145 agrees: Server validates; browser only helps.
  skills/web-developer/frameworks/security-basics.md:80;
  skills/web-developer/frameworks/form-spam-controls.md:10
- 146 agrees in part: Safe 400 on bad input; no status table.
  skills/web-developer/library/f4/typescript-for-sites.md:55
- 147 silent: Not covered. (searched: api.{0,30}paginat)
- 148 silent: Not covered. (searched: selective fields|sparse fieldsets)
- 149 agrees: Secrets in host environment.
  skills/web-developer/frameworks/delivery-pipeline-policy.md:23
- 150 silent: Not covered. (searched: schema migration|migrations? (in|are in)
  git)
- 151 silent: Not covered. (searched: soft.?delete)
- 152 silent: Not covered. (searched: audit (log|trail) of)
- 153 silent: Not covered. (searched: /health\b|health endpoint)
- 154 agrees: Every outbound call has a timeout, 5 to 10 s.
  skills/web-developer/library/f4/api-and-webhooks.md:21
- 155 silent: Not covered. (searched: circuit.?break)

## 8 Analytics and observability (156-170)

agrees 6, in part 6, conflicts 0, silent 3

- 156 agrees in part: Consent mode cookieless pings; no named privacy-first
  tool. skills/cro-specialist/frameworks/analytics-for-cro.md:77
- 157 agrees: Tag manager scripts load after hydration.
  skills/web-developer/frameworks/headless-and-spa.md:108
- 158 agrees: Events set in a measurement plan.
  skills/web-developer/playbooks/tracking-implementation.md:1;
  skills/cro-specialist/frameworks/analytics-for-cro.md:1
- 159 agrees: Field data over lab.
  skills/web-developer/frameworks/performance-budget.md:31
- 160 silent: No synthetic monitoring rule. (searched: synthetic
  (monitor|check|test))
- 161 silent: Not covered. (searched: source ?maps?)
- 162 silent: Not covered. (searched: \bAPM\b)
- 163 agrees in part: Log request id and status; PII masked; no correlation
  across tiers. skills/web-developer/library/f4/api-and-webhooks.md:38
- 164 agrees: Broken-link crawl and gate.
  skills/web-developer/playbooks/monitor-and-maintain.md:47;
  skills/web-blocks/placeable.md:94
- 165 agrees in part: Search Console is monitored; Bing is not named.
  skills/web-developer/playbooks/monitor-and-maintain.md:33
- 166 agrees in part: Session replay and heatmaps under the UAE data law.
  skills/cro-specialist/frameworks/session-replay-and-privacy.md:1
- 167 agrees: Bot traffic in the data check.
  skills/cro-specialist/frameworks/analytics-for-cro.md:51
- 168 agrees in part: UTM kept as hidden form fields.
  skills/web-developer/playbooks/forms-crm-whatsapp.md:26
- 169 agrees in part: Alert on a burst of failures; monitor playbook.
  skills/web-developer/frameworks/security-basics.md:131
- 170 agrees: Re-measure in field data.
  skills/web-developer/frameworks/performance-budget.md:136

## 9 Forms, auth, commerce (171-185)

agrees 8, in part 7, conflicts 0, silent 0

- 171 agrees: email, tel, inputmode.
  skills/cro-specialist/frameworks/form-design-evidence.md:31
- 172 agrees: autocomplete tokens.
  skills/cro-specialist/frameworks/form-design-evidence.md:31
- 173 agrees: Validate on leaving the field.
  skills/cro-specialist/frameworks/form-design-evidence.md:28;
  docs/standards/app-design.md:71
- 174 agrees: Disable pay while the call runs. skills/ecommerce/checkout.md:55
- 175 agrees: Honeypot first, Turnstile server check.
  skills/web-developer/frameworks/form-spam-controls.md:53;
  skills/cro-specialist/frameworks/form-design-evidence.md:61
- 176 agrees in part: Passkeys and auth notes; OAuth not stepped through.
  skills/web-developer/frameworks/prerender-and-passkeys.md:39;
  skills/web-developer/library/f4/auth.md:1
- 177 agrees: Reset link short-lived and single-use.
  skills/web-developer/library/f4/auth.md:47
- 178 agrees in part: Cookie sessions and CSRF covered; rotation not named.
  skills/web-developer/library/f4/auth.md:68
- 179 agrees in part: Payment notes; PCI wording is a duty note, not a claim.
  skills/web-developer/frameworks/build-choice.md:124;
  skills/ecommerce/checkout.md:1
- 180 agrees: Handler recomputes the total on the server.
  skills/web-developer/library/w3/playbook-showroom-configurator-site.md:5
- 181 agrees in part: Order email through a transactional provider.
  skills/web-developer/library/f4/rimal-order-webhook-email.md:19;
  skills/web-developer/library/f4/email-templates.md:1
- 182 agrees in part: Cart persists across visits (CRO note).
  skills/cro-specialist/library/j8/cart-recovery-on-site.md:31
- 183 agrees in part: Declined payment needs a reason and a way on.
  LEDGER.md:1357
- 184 agrees in part: Shipping API and rates mentioned; no tax rule.
  skills/web-developer/library/f4/api-and-webhooks.md:6;
  skills/web-developer/frameworks/gulf-commerce.md:56
- 185 agrees: Webhook is the truth, not the browser return.
  skills/ecommerce/checkout.md:49

## 10 DevOps and quality (186-200)

agrees 4, in part 6, conflicts 0, silent 5

- 186 silent: No branching rule for site builds. (searched: git
  (flow|branch)|branching)
- 187 agrees in part: CI for sites in the testing note.
  skills/web-developer/library/f4/testing-and-ci.md:4
- 188 agrees in part: Test pyramid for a site.
  skills/web-developer/library/f4/testing-and-ci.md:13
- 189 agrees in part: Same note.
  skills/web-developer/library/f4/testing-and-ci.md:13
- 190 agrees: Playwright end to end.
  skills/web-developer/library/f4/testing-and-ci.md:14
- 191 agrees: Visual regression section.
  skills/web-developer/library/f4/testing-and-ci.md:14
- 192 agrees: Turn on strict; unknown for outside data.
  skills/web-developer/library/f4/typescript-for-sites.md:17
- 193 agrees in part: Theme Check for Shopify; no general lint rule.
  skills/web-developer/library/f4/shopify-liquid-hydrogen.md:13
- 194 silent: Not covered. (searched: pre-commit|husky)
- 195 silent: Not covered for sites. (searched: Dockerfile|docker compose)
- 196 silent: Not covered. (searched: infrastructure as code|terraform)
- 197 agrees in part: Lighthouse CI named as a tool; no blocking gate rule.
  skills/web-developer/library/rich/field-measurement.md:154
- 198 agrees: Secret scanning and CI tripwire.
  skills/web-developer/library/j10/secrets-and-config.md:112
- 199 agrees in part: Hand-over notes; no README or API doc rule.
  skills/web-developer/playbooks/handover-notes.md:1
- 200 silent: Not covered. (searched: tech(nical)? debt)
