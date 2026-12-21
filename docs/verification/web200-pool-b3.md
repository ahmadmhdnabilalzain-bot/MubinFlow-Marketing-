# Web 200b, pool side: B101-B155

Side: pool (LEDGER 4xn, brief w-web200). Read-only audit of the
website service's knowledge against the owner's two lists. Grades:
agrees, agrees in part (the pool teaches half), conflicts (C-number, quoted
in web200-pool.md), silent (nothing found; the search is shown). A citation
is file:line of the first line that carries the rule. Dated 2026-12-21.

## B6 SEO and sharing (B101-B115)

agrees 13, in part 2, conflicts 0, silent 0

- B101 agrees: 55-60 and 150-155 sit inside the list ranges.
  docs/standards/seo-geo-bans.md:311
- B102 agrees: One h1, no skipped levels.
  skills/design-foundations/experience/senior-page-review.md:28
- B103 agrees: Self canonical. skills/web-blocks/placeable.md:45
- B104 agrees: Sitemap lists only 200 indexable pages.
  skills/web-blocks/placeable.md:51
- B105 agrees: Bots allowed; CSS and JS open.
  skills/web-blocks/placeable.md:37
- B106 agrees in part: Previews noindex; search and accounts not named.
  skills/web-blocks/placeable.md:48
- B107 agrees: JSON-LD gates incl. FAQ, Article, breadcrumbs.
  skills/web-blocks/placeable.md:65; skills/web-blocks/placeable.md:69
- B108 agrees: og and twitter tags. skills/web-blocks/placeable.md:75
- B109 agrees: 1200 x 630; must answer 200.
  skills/web-developer/frameworks/structured-data-redirects.md:58
- B110 agrees: Pairs with x-default. skills/web-blocks/placeable.md:80
- B111 agrees: 200, 301, 404 and 410 covered.
  skills/web-blocks/placeable.md:56;
  skills/seo-specialist/frameworks/pruning-consolidation.md:33
- B112 agrees: One trailing-slash policy.
  skills/web-developer/frameworks/structured-data-redirects.md:68
- B113 agrees in part: No hash routes; real anchors implied.
  skills/web-blocks/placeable.md:49
- B114 agrees: BreadcrumbList on nested pages.
  skills/web-blocks/placeable.md:72
- B115 agrees: No infinite scroll where footer matters; pages have URLs.
  docs/standards/ui-bans-3.md:266

## B7 Security (B116-B130)

agrees 10, in part 1, conflicts 1, silent 3

- B116 agrees: Secrets in the host; scanning in CI.
  skills/web-developer/frameworks/delivery-pipeline-policy.md:23;
  skills/web-developer/library/j10/secrets-and-config.md:112
- B117 agrees: DOMPurify.
  skills/web-developer/frameworks/security-basics.md:103
- B118 silent: RLS taught; parameterised queries not stated. (searched:
  parameteri[sz]ed|prepared statement)
- B119 agrees: Not in localStorage; Secure HttpOnly SameSite.
  skills/web-developer/frameworks/security-basics.md:115;
  skills/web-developer/frameworks/security-basics.md:62
- B120 agrees: SameSite plus a token.
  skills/web-developer/library/f4/auth.md:68
- B121 conflicts: C8: pool prefers frame-ancestors to X-Frame-Options and
  allows a looser CSP. skills/web-developer/frameworks/security-basics.md:44;
  skills/web-developer/frameworks/security-basics.md:57
- B122 agrees: Exact origin.
  skills/web-developer/library/f4/serverless-and-databases.md:46
- B123 agrees: Rate limit on forms and logins.
  skills/web-developer/frameworks/form-spam-controls.md:20
- B124 agrees in part: Row-level security; IDOR not named.
  skills/web-developer/library/f4/serverless-and-databases.md:1
- B125 agrees: Argon2id; do not log secrets.
  skills/web-developer/library/f4/auth.md:29;
  skills/web-developer/frameworks/security-basics.md:116
- B126 agrees: Signature check, size limit, outside web root.
  skills/web-developer/library/f4/file-upload.md:47;
  skills/web-developer/library/f4/file-upload.md:64
- B127 silent: Not covered. (searched: noopener|noreferrer)
- B128 agrees: SRI for fixed-URL CDN files.
  skills/web-developer/library/j10/csp-and-hardening.md:70
- B129 silent: Not covered. (searched: account enumeration|same message for)
- B130 agrees: Reject test: no analytics cookie after refusal.
  skills/web-developer/frameworks/consent-and-trust-design.md:44

## B8 Backend (B131-B145)

agrees 6, in part 2, conflicts 0, silent 7

- B131 silent: Not covered. (searched: response envelope)
- B132 agrees in part: Safe 400 on bad input.
  skills/web-developer/library/f4/typescript-for-sites.md:55
- B133 silent: Not covered. (searched: max(imum)? page size)
- B134 agrees: N+1 trap and fix.
  skills/web-developer/library/f4/serverless-and-databases.md:127
- B135 agrees: Indexes and queries section.
  skills/web-developer/library/f4/serverless-and-databases.md:14
- B136 silent: Not covered. (searched: database transaction)
- B137 agrees: Idempotency.
  skills/web-developer/library/f4/api-and-webhooks.md:16
- B138 agrees: Signatures.
  skills/web-developer/library/f4/api-and-webhooks.md:15
- B139 silent: Not covered. (searched: job queue|background (job|queue))
- B140 agrees: Timeout 5 to 10 s.
  skills/web-developer/library/f4/api-and-webhooks.md:23
- B141 silent: Not covered. (searched: connection pool|pgbouncer)
- B142 silent: Not covered. (searched: soft.?delete)
- B143 silent: Not covered. (searched: /api/health|health endpoint)
- B144 agrees: Never a stack trace.
  skills/web-developer/library/f4/typescript-for-sites.md:55
- B145 agrees in part: UAE time named; UTC storage not stated.
  skills/web-developer/uae.md:15

## B9 Testing and observability (B146-B155)

agrees 3, in part 6, conflicts 0, silent 1

- B146 agrees in part: Test pyramid for sites.
  skills/web-developer/library/f4/testing-and-ci.md:13
- B147 agrees in part: Same note; auth routes not named.
  skills/web-developer/library/f4/testing-and-ci.md:13
- B148 agrees: Playwright journeys.
  skills/web-developer/library/f4/testing-and-ci.md:14
- B149 silent: Not covered. (searched: source
  ?maps?.{0,40}(error|track)|sentry)
- B150 agrees in part: Log request id and status; payload masked.
  skills/web-developer/library/f4/api-and-webhooks.md:38
- B151 agrees: Field data.
  skills/web-developer/frameworks/performance-budget.md:31
- B152 agrees in part: Events set in a measurement plan; one wrapper not
  stated. skills/web-developer/playbooks/tracking-implementation.md:1
- B153 agrees in part: Theme Check for Shopify; pre-commit not stated.
  skills/web-developer/library/f4/shopify-liquid-hydrogen.md:13
- B154 agrees: Commit .env.example.
  skills/web-developer/library/f4/build-tools.md:46
- B155 agrees in part: README named in a build note.
  skills/web-developer/library/f4/build-tools.md:60
