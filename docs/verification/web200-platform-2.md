# W-WEB200 platform side: rows, part 2 of 3

Grades: present, partial, missing, n/a.
Summary and ranking: `web200-platform.md`.

## 7 Backend and APIs (136-155)

- **136** present. api-v1.ts route table (id, method, auth, body) and
  docs/api/client-v1.json.
- **137** present. /api/v1/[...path] in the route list;
  docs/api/mobile-start.md.
- **138** present. host-pg 001_records.sql:22-32 (records_unique,
  records_actions, records_client); 003_audit.sql:12 audit_idem.
- **139** partial. Primary key (client, collection, key); no N+1 audit done. Fix
  M.
- **140** present. host-pg runner-pg.ts: a pg pool; transaction takes a
  connection (line 29).
- **141** missing. One Postgres; no replica. Fix L, low risk at launch.
- **142** present. packages/queue and worker-service (README: tick loop,
  leases); records_actions index.
- **143** present. api/pay/callback/route.ts reads the raw body and checks
  stripe-signature (pay-stripe/src/index.ts:162-176, HMAC, same signature
  compare); 400 when unsigned.
- **144** present. 001_records.sql:17-23 unique key per action;
  003_audit.sql:12.
- **145** present. api-v1.ts:140 body.safeParse before any work; 413 on a big
  body (api-v1.ts:68).
- **146** present. fail(400|401|403|413|429|503, code, text) in api-v1.ts:68-97.
- **147** missing. rg limit|cursor|offset in server/api-v1*.ts: no list paging.
  Fix M.
- **148** partial. Compression on by default; no field selection. Fix M.
- **149** present. host-prod secrets.ts: AES key from the environment
  (createCipheriv, line 8); deploy/example.env; tools/secret-scan.test.mjs.
- **150** present. host-pg/sql/001-005, host-prod/sql/102_*, migrate.ts.
- **151** partial. No soft delete (rg deleted_at|tombstone: 0); audit is
  append-only. No written delete policy. Fix M: owner rule first.
- **152** present. 003_audit.sql:1-4 append-only, the database refuses change or
  removal.
- **153** present. host-prod serve.ts:11 GET /health returns 200 JSON; not
  reachable on staging within 40 s.
- **154** partial. withTimeout in connect-x and connect-youtube http.ts; the
  other connectors not read. Fix M: one timeout wrapper for all.
- **155** missing. rg circuit in packages and apps: 0 files. Fix M.

## 8 Analytics and observability (156-170)

- **156** missing. No analytics in the app (rg analytics|plausible|posthog: 0).
  Fix M.
- **157** n/a. No tag manager in the app.
- **158** missing. No conversion event in the app itself. Fix M.
- **159** missing. No real-user monitoring. Fix M.
- **160** missing. No synthetic check in the repo. Fix S: external pinger.
- **161** missing. No error tracking or source-map upload (rg sentry: 0). Fix M.
- **162** missing. No APM. Fix L.
- **163** missing. No correlation id (rg correlation|request-id: 0 in app); logs
  are 18 console.* calls. Fix M.
- **164** missing. No link monitor for the app. Fix S.
- **165** n/a. Private app; nothing to verify in a search console.
- **166** n/a. No heatmaps.
- **167** n/a. Nothing is counted.
- **168** n/a. The app has no campaign traffic.
- **169** missing. No alert on 5xx or latency in the repo. Fix M.
- **170** missing. No field vitals. Fix M: with 2.

## 9 Forms, auth, commerce (171-185)

- **171** present. inputMode or type email/tel in 10 files (rg).
- **172** present. autoComplete in 11 files; one-time-code in 4.
- **173** partial. aria-invalid in 1 file; errors mostly shown after submit. Fix
  S.
- **174** present. pending or useFormStatus disables submit in 16 files.
- **175** missing. rg honeypot|turnstile|captcha: 0 files; sign-up and join are
  public. Fix S: honeypot field.
- **176** partial. E-mail code through Supabase, not OAuth or OIDC, by decision
  (supabase.ts:1-3).
- **177** n/a. No password, so no reset token.
- **178** partial. Session cookie is httpOnly with a lifetime
  (sign-in/actions.ts:36); rotation not found. Fix S.
- **179** n/a. Payments are off in production (server/flags.ts:1-4, LEDGER 4qq);
  Stripe code is kept.
- **180** n/a. No prices (4ro) and payments off.
- **181** present. host-prod mail-transport.ts and runner-mail.ts send through a
  provider.
- **182** n/a. No cart; no shop in the app.
- **183** n/a. Payments off.
- **184** n/a. No shop.
- **185** n/a. Payments off; the call-back route exists (api/pay/callback) and
  is signature-checked.

## 10 DevOps and quality (186-200)

- **186** present. One branch per unit, pull request to main (CLAUDE.md, Lead
  7).
- **187** present. check.yml:2-4 runs on pull_request and on main.
- **188** present. 2,873 test files (find *.test.*); vitest and node:test.
- **189** present. apps/web/tests/*.test.ts drive routes (client-api, access,
  owner-scope); host-pg has an in-memory pglite runner.
- **190** present. apps/web/tests/e2e: launch-walk, journeys, owner, client;
  Chromium installed in check.yml.
- **191** partial. tools/check-visual-evidence.mjs checks that evidence exists;
  no pixel diff (rg toHaveScreenshot: 0). Fix M.
- **192** present. tsconfig.base.json: strict, noUncheckedIndexedAccess,
  exactOptionalPropertyTypes; typecheck runs in check.yml.
- **193** partial. Own checkers (check-lines, check-ui-bans, names); no ESLint
  or Stylelint. Fix M.
- **194** missing. No husky or lint-staged; no .prettierrc. Fix S.
- **195** present. packages/host-prod/deploy/Dockerfile and compose.yaml.
- **196** missing. No render.yaml or Terraform in the repo. Fix M.
- **197** missing. No Lighthouse CI in .github. Fix M.
- **198** present. tools/secret-scan.test.mjs fails on key patterns in any
  tracked file; runs in npm test.
- **199** present. README.md, host-prod and worker-service READMEs,
  docs/api/client-v1.json.
- **200** partial. check:size, skips and lines exist; no scheduled debt pass.
  Fix S.

## B1 Setup and architecture (B1-B20)

- **B1** partial. strict is on (tsconfig.base.json); 22 uses of `any` in
  apps/web, host-prod, host-pg and worker-service src (rg). Fix M.
- **B2** present. apps/web/src: app, components, server, lib, client, owner,
  i18n, messages, styles.
- **B3** partial. Tokens exist (styles/); 3 files hold a raw #hex (rg). Fix S.
- **B4** partial. Not tested at 320 px. Fix M.
- **B5** present. All 72 routes render on the server (build route list).
- **B6** partial. <main> 8 files, <nav> 4, <h1> 31; not audited as a set. Fix S.
- **B7** partial. Files over 300 lines: apps/web 1, host-prod 2, worker-service
  1, host-pg 0 (find); the lean cap is ~300. Fix S.
- **B8** partial. Only app/client/error.tsx. Fix S.
- **B9** missing. Relative imports such as ../../../../server/flags in
  app/api/pay/callback/route.ts:1. Fix M: codemod.
- **B10** present. Logic sits in server/ and lib/, not in components.
- **B11** partial. server/flags.ts and lib/pwa.ts; nav links not in one config.
  Fix S.
- **B12** missing. No cycle check (no madge in tools or CI). Fix S.
- **B13** present. Route list: lowercase and hyphenated.
- **B14** partial. Forms use server actions; never run without JS. Fix M.
- **B15** partial. Server state is read on the server; no client cache library
  to confuse it.
- **B16** missing. rg useOptimistic|optimistic: 0 files. Fix M.
- **B17** partial. useSearchParams in 3 files. Fix S.
- **B18** missing. No print styles (see 134). Fix S.
- **B19** partial. As 129: manifest yes, favicon set partial. Fix S.
- **B20** partial. 18 console.* calls in server code; dead code not scanned. Fix
  S: knip once.

## B2 Web vitals and assets (B21-B45)

- **B21** partial. See 120. Fix S.
- **B22** missing. See 9. Fix S.
- **B23** partial. See 8. Fix S.
- **B24** partial. See 6 and 7. Fix S.
- **B25** present. lucide-react SVG icons (not-found.tsx:3); no icon font.
- **B26** present. See 19 and 21.
- **B27** present. Two families: Inter (1 variable file) and Plex Arabic (3
  weights).
- **B28** partial. next/font preloads; no explicit hero preload. Fix S.
- **B29** n/a. No third-party origins (see 23).
- **B30** missing. DOM never measured; no list virtualisation found. Fix S.
- **B31** n/a. No third-party scripts.
- **B32** present. 23 files use import() or next/dynamic.
- **B33** partial. Not audited for width and height animations. Fix S.
- **B34** missing. See 125. Fix S.
- **B35** partial. See 126. Fix S.
- **B36** missing. See 14; unused CSS not measured. Fix M.
- **B37** partial. See 18. Fix S.
- **B38** partial. See 16: no-store header on /:path*. Fix S.
- **B39** partial. Not audited. Fix M.
- **B40** present. app/client/loading.tsx and components/states/.
- **B41** missing. No long-task measure. Fix M.
- **B42** missing. See 132. Fix S.
- **B43** partial. <video>/autoPlay in 2 files; data-saver not checked. Fix S.
- **B44** partial. Named icon imports; no bundle report read. Fix S.
- **B45** present. public/sw.js caches an offline page and static files;
  public/offline.html.

## B3 UI and layout (B46-B65)

- **B46** partial. No overflow test at 320 px. Fix M.
- **B47** missing. rg clamp( in src: 0 files. Fix S.
- **B48** partial. Not audited. Fix S.
- **B49** partial. Tailwind grid and flex in use; not audited.
- **B50** present. dvh units in 4 files (rg).
- **B51** partial. min-h-11 in 42 files; 8 px gap not checked. Fix S.
- **B52** partial. focus-visible in 10 files; hover and disabled not audited.
  Fix S.
- **B53** present. components/states (empty, error) plus client/error.tsx and
  loading.tsx.
- **B54** partial. truncate or line-clamp in 3 files. Fix S.
- **B55** partial. prefers-color-scheme in 3 files and light/dark themeColor
  (layout.tsx:19-22); flash not tested. Fix S.
- **B56** partial. Not measured. Fix S.
- **B57** partial. Not audited. Fix S.
- **B58** missing. Scroll lock not found as a helper. Fix S.
- **B59** present. Logical classes (ms-, me-, ps-, pe-, text-start) in 91 files;
  dir set at layout.tsx:25.
- **B60** partial. Pending states in 16 files. Fix S.
- **B61** partial. Not audited. Fix S.
- **B62** partial. tabular-nums in 4 files; tables in 4. Fix S.
- **B63** partial. Not audited.
- **B64** partial. Tailwind spacing scale.
- **B65** partial. not-found.tsx has a home link only, no search. Fix S.

## B4 Accessibility (B66-B85)

- **B66** present. layout.tsx:25 lang and dir.
- **B67** missing. See 78. Fix M.
- **B68** partial. Not audited. Fix S.
- **B69** partial. See 76. Fix S.
- **B70** partial. See 79. Fix M.
- **B71** present. See 80.
- **B72** partial. See 81. Fix S.
- **B73** partial. Not audited. Fix S.
- **B74** partial. 19 files use labels; placeholder-only inputs not scanned. Fix
  S.
- **B75** partial. See 85. Fix M.
- **B76** present. role=alert, status or aria-live in 38 files.
- **B77** partial. See 92. Fix S.
- **B78** partial. Not audited. Fix S.
- **B79** partial. Not audited. Fix S.
- **B80** present. See 89.
- **B81** partial. See 90. Fix S.
- **B82** partial. See 87. Fix S.
- **B83** partial. Not audited. Fix S.
- **B84** partial. See 84. Fix S.
- **B85** partial. Not audited. Fix S.

## B5 Forms (B86-B100)

- **B86** present. See 171.
- **B87** present. See 172.
- **B88** partial. zod schemas in the contract package guard the API; the form
  side does not import the same schema. Fix M.
- **B89** partial. Errors mostly on submit. Fix S.
- **B90** present. See 174.
- **B91** partial. Server actions return state; not tested per form. Fix S.
- **B92** missing. No focus-first-invalid code found. Fix S.
- **B93** present. .trim() in 40 files.
- **B94** present. one-time-code autocomplete in 4 files; paste split not
  checked. Fix S.
- **B95** n/a. No password.
- **B96** missing. See 175. Fix S.
- **B97** missing. rg beforeunload: 0 files. Fix S.
- **B98** partial. Not audited. Fix S.
- **B99** partial. maxLength in 19 files; no counters found. Fix S.
- **B100** partial. brief and setup routes exist; resume not tested. Fix M.

## B6 SEO and sharing (B101-B115)

- **B101** n/a. Private app, noindex.
- **B102** partial. See 63 and 64. Fix S.
- **B103** n/a. Private app.
- **B104** n/a. No sitemap by design (nothing indexed).
- **B105** present. robots.ts disallow /; no sitemap line by design.
- **B106** present. noindex on every page (layout.tsx:14-17).
- **B107** n/a. Private app.
- **B108** n/a. Private app.
- **B109** n/a. Private app.
- **B110** n/a. Private app.
- **B111** partial. 404 measured; 301 not tested broadly. Fix S.
- **B112** present. See 56.
- **B113** partial. Not audited. Fix S.
- **B114** n/a. Private app.
- **B115** n/a. No public lists.
