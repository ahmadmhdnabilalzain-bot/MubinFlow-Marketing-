# Web 200, pool side: points 1-75

Side: pool (LEDGER 4xn, brief w-web200). Read-only audit of the
website service's knowledge against the owner's two lists. Grades:
agrees, agrees in part (the pool teaches half), conflicts (C-number, quoted
in web200-pool.md), silent (nothing found; the search is shown). A citation
is file:line of the first line that carries the rule. Dated 2026-12-21.

## 1 Performance (1-25)

agrees 18, in part 3, conflicts 2, silent 2

- 1 agrees: Owner rule and pass line; our own bar is stricter (1 s
  unthrottled). LEDGER.md:972;
  skills/web-developer/frameworks/performance-budget.md:19
- 2 agrees: Same rule, 200 ms. LEDGER.md:972;
  skills/web-developer/frameworks/performance-budget.md:16
- 3 agrees: CLS 0.1 or less.
  skills/web-developer/frameworks/performance-budget.md:17
- 4 silent: Pool treats first byte as 40% of LCP but sets no 800 ms line.
  skills/web-developer/frameworks/performance-budget.md:95 (searched:
  TTFB.{0,40}800)
- 5 conflicts: C10: no FCP target; "loader can bend" delays first paint.
  skills/web-developer/frameworks/never-ship-may-bend.md:109;
  docs/standards/ui-bans-3.md:223
- 6 agrees: AVIF or WebP with JPEG fallback.
  skills/web-developer/frameworks/media-and-fonts.md:36;
  docs/standards/ui-bans-3.md:137
- 7 agrees: srcset and sizes taught.
  skills/web-developer/frameworks/html-css-foundations.md:53;
  skills/design-foundations/space/widths-and-dimensions.md:64
- 8 agrees: Lazy below the fold, never the hero.
  skills/web-developer/frameworks/html-css-foundations.md:58
- 9 agrees: Hero eager with fetchpriority high.
  skills/web-developer/frameworks/html-css-foundations.md:57;
  skills/web-developer/frameworks/performance-budget.md:108
- 10 agrees in part: Budget is for minified bytes; no explicit minify rule.
  skills/web-developer/frameworks/performance-budget.md:54
- 11 agrees in part: Budget is for minified bytes; no explicit minify rule.
  skills/web-developer/frameworks/performance-budget.md:44
- 12 silent: Libraries are measured tree-shaken; no rule to tree-shake.
  skills/web-developer/library/w1/3d-engine-choice.md:52 (searched:
  tree.?shak.{0,40}(must|always|rule))
- 13 agrees: Route-level splitting with dynamic import.
  skills/web-developer/library/f4/build-tools.md:86
- 14 agrees: Inline only the critical rules.
  skills/web-developer/frameworks/html-css-foundations.md:94;
  skills/web-developer/playbooks/core-web-vitals.md:142
- 15 agrees: Defer what the first screen does not need.
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:166
- 16 agrees: Long Cache-Control on hashed files; ETag in the edge note.
  skills/web-developer/frameworks/media-and-fonts.md:129;
  skills/seo-specialist/library/l6/edge-seo.md:18
- 17 agrees in part: Edge caching note; no origin cache rule for built sites.
  skills/web-developer/library/j10/edge-caching.md:1
- 18 agrees: Compression is a ban item. docs/standards/ui-bans-3.md:343
- 19 agrees: WOFF2 only. skills/web-developer/frameworks/media-and-fonts.md:95
- 20 agrees: Subset with unicode-range.
  skills/web-developer/frameworks/media-and-fonts.md:97
- 21 agrees: swap for body, optional for decoration.
  skills/design-foundations/type/variable-fonts-and-loading.md:49
- 22 agrees: Preload the hero and one or two fonts.
  skills/web-developer/frameworks/media-and-fonts.md:30;
  skills/web-developer/frameworks/performance-budget.md:109
- 23 agrees: Preconnect to a few origins.
  skills/cro-specialist/playbooks/b2b-software-demo-funnel.md:54
- 24 conflicts: C3: pool says no fixed node count; list says 1,500.
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:155
- 25 agrees: Render-blocking CSS and scripts are faults.
  skills/seo-specialist/frameworks/html-css-basics.md:44;
  skills/web-developer/frameworks/scroll-and-frame-budgets.md:165

## 2 Security and privacy (26-50)

agrees 15, in part 5, conflicts 0, silent 5

- 26 agrees: HSTS taught; staged roll-out.
  skills/web-developer/frameworks/security-basics.md:19
- 27 agrees in part: Only a webhook note: TLS 1.2 or higher; 1.3 not named.
  skills/web-developer/playbooks/integrations-more.md:62
- 28 agrees: HSTS yes, preload no on client sites.
  skills/web-developer/frameworks/security-basics.md:42
- 29 agrees in part: C8: CSP is taught strict, but a looser one is allowed.
  skills/web-developer/frameworks/security-basics.md:20;
  skills/web-developer/frameworks/security-basics.md:57
- 30 agrees: frame-ancestors none.
  skills/web-developer/frameworks/security-basics.md:44
- 31 agrees: nosniff. skills/web-developer/frameworks/security-basics.md:21
- 32 agrees: strict-origin-when-cross-origin.
  skills/web-developer/frameworks/security-basics.md:22
- 33 agrees: Restrict unused features.
  skills/web-developer/frameworks/security-basics.md:23
- 34 agrees: Exact origin, never * with credentials.
  skills/web-developer/library/f4/serverless-and-databases.md:46
- 35 agrees: SameSite plus a token. skills/web-developer/library/f4/auth.md:68
- 36 silent: RLS is taught; no rule on parameterised queries.
  skills/web-developer/library/f4/serverless-and-databases.md:1 (searched:
  parameteri[sz]ed|prepared statement)
- 37 agrees: textContent, else DOMPurify.
  skills/web-developer/frameworks/security-basics.md:103
- 38 agrees: Argon2id, bcrypt, PBKDF2; no fast hashes.
  skills/web-developer/library/f4/auth.md:29
- 39 agrees in part: Two-factor on every admin; silent on users.
  skills/web-developer/frameworks/security-basics.md:142
- 40 agrees: Rate limit on forms and logins.
  skills/web-developer/frameworks/form-spam-controls.md:20;
  skills/web-developer/frameworks/security-basics.md:145
- 41 silent: WAF appears only as a recovery step.
  skills/seo-specialist/playbooks/penalty-security-recovery.md:91 (searched:
  \bWAF\b.{0,30}(set|enable|add))
- 42 silent: No DDoS guidance. (searched: DDoS)
- 43 agrees: SRI for fixed-URL CDN files.
  skills/web-developer/library/j10/csp-and-hardening.md:70
- 44 agrees: Secure, HttpOnly, SameSite=Lax.
  skills/web-developer/frameworks/security-basics.md:62
- 45 agrees in part: Dependency audit named; no schedule or tool.
  skills/web-developer/library/j10/index.md:19
- 46 silent: No rule on directory listing. (searched: directory
  listing|autoindex)
- 47 silent: No rule on version headers. (searched: X-Powered-By|server
  (version|banner))
- 48 agrees: Banner design; build to the stricter UAE-adjacent standard.
  skills/web-developer/frameworks/consent-and-trust-design.md:25;
  skills/web-developer/frameworks/consent-and-trust-design.md:15
- 49 agrees: Privacy page; erasure follows withdrawn consent (PDPL Art 15).
  skills/web-developer/frameworks/consent-and-trust-design.md:4;
  skills/compliance/data-protection.md:125
- 50 agrees in part: Restore point is taught; not off-site or encrypted.
  skills/web-developer/frameworks/staging-and-rollback.md:13

## 3 Technical SEO (51-75)

agrees 23, in part 2, conflicts 0, silent 0

- 51 agrees: robots gates in the site build.
  skills/web-blocks/placeable.md:37; skills/web-blocks/placeable.md:39
- 52 agrees: sitemap-clean gate; check in pre-launch QA.
  skills/web-blocks/placeable.md:51;
  skills/web-developer/playbooks/pre-launch-qa.md:100
- 53 agrees: One self canonical per page. skills/web-blocks/placeable.md:45
- 54 agrees: Readable slugs. skills/web-blocks/placeable.md:22
- 55 agrees: Pick one case.
  skills/seo-specialist/frameworks/duplicates-facets.md:41
- 56 agrees: One trailing-slash policy.
  skills/web-developer/frameworks/structured-data-redirects.md:68
- 57 agrees: 301 for moved addresses. skills/web-blocks/placeable.md:100
- 58 agrees: Collapse chains.
  skills/web-developer/frameworks/structured-data-redirects.md:89
- 59 agrees: Real 404 gate; helpful 404 page.
  skills/web-blocks/placeable.md:56;
  skills/web-developer/frameworks/structured-data-redirects.md:93
- 60 agrees: 503 with Retry-After.
  skills/web-developer/playbooks/monitor-and-maintain.md:84
- 61 agrees: 55 to 60 characters (stricter than 60).
  docs/standards/seo-geo-bans.md:311; skills/web-blocks/placeable.md:92
- 62 agrees: 150 to 155 characters (stricter than 160).
  docs/standards/seo-geo-bans.md:311
- 63 agrees: One h1.
  skills/design-foundations/experience/senior-page-review.md:28
- 64 agrees: No skipped levels.
  skills/design-foundations/experience/senior-page-review.md:28
- 65 agrees in part: Preview and staging noindex; admin and search not named.
  skills/web-blocks/placeable.md:48;
  skills/web-developer/playbooks/landing-page-build.md:51
- 66 agrees: Self-canonical pages with crawlable links.
  skills/seo-specialist/playbooks/store-seo.md:18;
  skills/seo-specialist/library/l6/category-page-craft.md:7
- 67 agrees: Pairs both ways with x-default.
  skills/web-blocks/placeable.md:80;
  skills/web-developer/playbooks/bilingual-rtl-pages.md:61
- 68 agrees: Valid JSON-LD gate. skills/web-blocks/placeable.md:64
- 69 agrees in part: BreadcrumbList gate; visual crumbs not stated.
  skills/web-blocks/placeable.md:72
- 70 agrees: Orphan gate. skills/web-blocks/placeable.md:90
- 71 agrees: Gate allows 2 clicks; stricter than 3 (P6).
  skills/web-blocks/placeable.md:50; docs/standards/skill-matrix-web.md:676
- 72 agrees: og tags gate. skills/web-blocks/placeable.md:75
- 73 agrees: twitter:card in the same gate. skills/web-blocks/placeable.md:76
- 74 agrees: Content in the served HTML. skills/web-blocks/placeable.md:40;
  docs/standards/seo-geo-bans.md:30
- 75 agrees: Log analysis playbook.
  skills/seo-specialist/playbooks/log-file-analysis.md:1
