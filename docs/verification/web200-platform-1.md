# W-WEB200 platform side: rows, part 1 of 3

Grades: present, partial, missing, n/a.
Summary and ranking: `web200-platform.md`.

## 1 Performance (1-25)

- **1** missing. Not measured. Staging gave 0 bytes in 25-40 s on /, /sign-in,
  /health and /sitemap.xml; a local `next start` answered 404 on every path, so
  no page was ever scored. Fix M: Lighthouse on a served build with the host
  config and on staging once awake.
- **2** missing. No INP or field data; no web-vitals code in apps/web/src (rg
  useReportWebVitals: 0 files). Fix M: report vitals to one route.
- **3** missing. Not measured. Fonts set adjustFontFallback:false
  (apps/web/src/lib/app-fonts.ts), so a swap can shift text. Fix S: measure; S:
  size-adjust fallback.
- **4** missing. Measured and failed: staging TTFB over 25 s (timeout, 0 bytes)
  on 6 of 7 requests; only /robots.txt answered (200 via Cloudflare). Fix S:
  find the cause (asleep or small plan); M: keep warm.
- **5** missing. Not measured (see 1). Fix M: with 1.
- **6** partial. Icons are PNG (apps/web/public/icons); next/image in 2 files,
  raw <img> in 6 files (rg). Fix S: next/image everywhere, WebP.
- **7** partial. srcset only where next/image is used (2 files). Fix S.
- **8** partial. Lazy loading only through next/image defaults (2 files); the 6
  raw <img> files were not checked for loading=lazy. Fix S.
- **9** missing. rg fetchPriority|priority in src: 0 files. Fix S: set on the
  one hero or logo image.
- **10** present. Built this run: apps/web/.next/static/chunks/33vedysd1wsvv.css
  is 63,808 B on one line, minified (head -c 200).
- **11** present. Built this run: 27 JS chunks, 1,205,015 B raw, 344,474 B gzip
  -9 in total (largest 397,004 B); production build, minified.
- **12** partial. Turbopack production build; no bundle report was read, and the
  build printed 36 'dynamic filesystem access' tracing warnings. Fix S: read a
  bundle report; M: fix the 36 warnings.
- **13** present. Build route list: 72 dynamic routes and 1 static, one chunk
  set each; 23 files use dynamic import() or next/dynamic (rg).
- **14** missing. One 63.8 KB stylesheet is linked; no inline critical CSS (rg
  optimizeCss: 0). Fix M.
- **15** partial. Next emits async scripts by default; not read in a served page
  because no page could be served. Fix S: check on a served page.
- **16** partial. next.config.ts:25 sets Cache-Control private, no-store on
  /:path*, which can cover /_next/static and icons; right for signed-in pages,
  wrong for hashed files. Not seen live. Fix S: scope no-store off /_next/static
  and public icons; verify.
- **17** missing. No server-side cache (rg unstable_cache|revalidate: 0); pages
  are per person, so the need is small. Fix M.
- **18** partial. Next compress is on by default (no compress:false in
  next.config.ts); Cloudflare fronts staging (server: cloudflare); Brotli not
  seen on an app response. Fix S: curl -H 'accept-encoding: br' on a page.
- **19** present. apps/web/src/lib/app-fonts.ts: Inter (one variable woff2) and
  IBM Plex Sans Arabic (3 woff2), self-hosted by next/font/local.
- **20** partial. Files are named latin and arabic, so subset by name; the
  subsetting command is not recorded. Fix S: record the command.
- **21** present. display:swap in app-fonts.ts for both families; built CSS
  holds font-display:swap (read this run).
- **22** partial. next/font preloads its fonts; rg preload|preconnect: 2 files;
  no hero asset preload. Fix S.
- **23** n/a. CSP allows no third-party origin (proxy.ts:33-38), so there is
  nothing to preconnect to.
- **24** missing. DOM size never measured. Fix S: count nodes on the 6 busiest
  screens.
- **25** partial. One linked stylesheet in the head blocks first paint; scripts
  async. Not verified on a served page. Fix S.

## 2 Security and privacy (26-50)

- **26** present. curl to staging negotiated TLS and answered HTTP/2 200 on
  /robots.txt; HSTS is set in next.config.ts:29.
- **27** partial. Terminated by Cloudflare and Render. TLS version could not be
  read: the agent proxy tunnels the connection (curl -v). Fix S: read it from a
  machine without the proxy.
- **28** partial. next.config.ts:29-30 max-age=63072000; includeSubDomains. Not
  seen on a live response (app routes timed out); no preload flag. Fix S: verify
  live; S: preload only if the owner agrees.
- **29** present. proxy.ts:25-44: fresh nonce, strict-dynamic, object-src none,
  base-uri self, form-action self. One hole: style-src-attr 'unsafe-inline'
  (proxy.ts:32). Not seen live. Fix S: document the hole.
- **30** present. frame-ancestors 'none' (proxy.ts:43) and X-Frame-Options DENY
  (next.config.ts:26).
- **31** present. next.config.ts:28 X-Content-Type-Options nosniff.
- **32** present. next.config.ts:27 Referrer-Policy same-origin.
- **33** present. next.config.ts:31 Permissions-Policy camera, microphone,
  geolocation off.
- **34** present. No CORS header is set anywhere (rg access-control: 0), so the
  browser keeps same-origin; cookie writes need JSON or x-requested-with
  (api-v1.ts:146-151).
- **35** present. api-v1.ts:146-151: a cookie-signed write must be JSON or carry
  x-requested-with, else 403 csrf; Next server actions check Origin by default.
- **36** present. host-pg runner-pg.ts:25 prepared statements; limit-store.ts
  uses $1..$4 placeholders.
- **37** present. React escapes output; rg dangerouslySetInnerHTML in src: 0;
  bodies parsed by zod (api-v1.ts:140).
- **38** n/a. Sign-in is an e-mail code through Supabase, no password
  (supabase.ts:1-3, LEDGER 4ft); nothing to hash.
- **39** partial. One factor only: an e-mail code for clients and the owner; no
  second factor for the owner area. Fix M: second factor for owner sign-in.
- **40** present. limit-store.ts counts tries in Postgres (host_kv); sign-in,
  sign-up, join and API writes limited; 429 with retry-after (api-v1.ts:77).
- **41** partial. Cloudflare sits in front of staging (server: cloudflare,
  cf-ray); no WAF rule in the repo. Fix S: confirm plan and rules in the
  dashboard (we change nothing).
- **42** partial. Same Cloudflare edge gives network-level protection; no
  application-level mitigation beyond rate limits. Fix S: as 41.
- **43** n/a. script-src is self plus nonce (proxy.ts:29); no third-party script
  exists to hash.
- **44** present. httpOnly, sameSite lax, secure in production:
  sign-in/actions.ts:36-38, sign-up/actions.ts:67-68, auth-actions.ts:8.
- **45** missing. No dependabot, audit or code-scanning step in .github (three
  workflows read). Fix S: add `pnpm audit` to check.yml.
- **46** present. The app serves no directory index; apps/web/public holds 2
  files and 3 icons.
- **47** present. poweredByHeader:false (next.config.ts:12); staging's one
  answer showed server: cloudflare only.
- **48** n/a. No analytics or pixel in the app (rg: 0), so nothing to gate on
  consent.
- **49** partial. Unsubscribe page exists (app/unsubscribe/[id]); privacy text
  in messages/en.json; no data-deletion request flow found. Fix M: owner decides
  the deletion promise first.
- **50** missing. No backup job or restore step in the repo; only a proof task
  in docs/standards/skill-matrix-app.md:466-472. Fix L: managed backup plus a
  restore drill.

## 3 Technical SEO (51-75)

- **51** present. robots.ts:4 disallow /; layout.tsx:14-17 and next.config.ts:24
  noindex; staging /robots.txt answered 200.
- **52** n/a. Nothing is indexed by design: every page needs a sign-in.
- **53** n/a. Same: no indexable page.
- **54** present. Build route list: /sign-in, /client/orders, /ads-preview:
  lowercase, hyphenated.
- **55** present. Same route list; only ids vary in case.
- **56** present. No trailingSlash in next.config.ts, so Next's default (no
  slash) holds.
- **57** partial. No redirects() in next.config.ts; job moves covered by
  tests/job-redirects.test.ts. Fix S.
- **58** partial. No chain test beyond job-redirects.test.ts. Fix S.
- **59** present. app/not-found.tsx:1-14 custom page; local server answered HTTP
  404 on an unknown path (curl).
- **60** missing. No maintenance mode or 503 with Retry-After; retry-after
  exists only for rate limits (api-v1.ts:77). Fix S: flag plus 503 page.
- **61** n/a. Private app, noindex; title template at layout.tsx:11 exists.
- **62** n/a. Private app, noindex; no meta descriptions needed.
- **63** partial. <h1> in 31 files (rg); one per page not audited. Fix S: axe
  run.
- **64** partial. Not audited. Fix S: axe run.
- **65** present. X-Robots-Tag, meta robots and robots.txt all deny.
- **66** n/a. No public lists.
- **67** n/a. Private app; en and ar by cookie, not by indexed URL.
- **68** n/a. Private app.
- **69** n/a. Private app.
- **70** n/a. Private app; no public pages.
- **71** partial. Click depth of the client's key pages not measured. Fix S.
- **72** n/a. Private app; no sharing.
- **73** n/a. Private app.
- **74** present. All 72 routes render on the server (route list, marked ƒ).
- **75** n/a. Private app, no crawlers wanted.

## 4 Accessibility (76-95)

- **76** partial. Not audited; 6 files use raw <img> (rg). Fix S: axe run, fix
  alts.
- **77** partial. Not audited. Fix S.
- **78** missing. No contrast test (rg contrast in src: 1 file, none in tests);
  no axe or Lighthouse in apps/web/tests. Fix M: contrast check on the tokens.
- **79** partial. min-h-11 targets in 42 files; no keyboard-only test exists.
  Fix M: one Playwright keyboard walk.
- **80** present. focus-visible styles in 10 files (rg).
- **81** partial. Skip-link wording in 2 files (rg); not tested on every layout.
  Fix S.
- **82** partial. <main> 8 files, <nav> 4, <header>/<footer> 4; not every layout
  checked. Fix S.
- **83** present. <label>/htmlFor in 19 files; 52 files hold forms.
- **84** partial. aria-expanded in 1 file only. Fix S.
- **85** partial. aria-describedby in 2 files, aria-invalid in 1 file, against
  52 files with forms. Fix M.
- **86** present. apps/web/src/app/layout.tsx:25 <html lang={locale}
  dir={dirOf(locale)}>.
- **87** partial. <video> or autoPlay in 2 files; captions and transcripts not
  checked. Fix S.
- **88** partial. autoPlay in 2 files; muted and controls not checked. Fix S.
- **89** present. prefers-reduced-motion or motion-reduce in 9 files (rg).
- **90** partial. Tailwind rem sizes; 200% zoom never tested. Fix S.
- **91** partial. Not audited. Fix S.
- **92** partial. role=dialog in 2 files; trap and Esc not tested. Fix S.
- **93** present. 44 px targets (min-h-11) in 42 files (rg).
- **94** partial. Not audited. Fix S.
- **95** missing. No screen-reader test record anywhere (rg). Fix M: one pass
  with a reader on the 5 main screens.

## 5 Infrastructure (96-115)

- **96** present. Staging answers through Cloudflare (server: cloudflare, cf-ray
  a6d6a7ab2f0a870b-ORD) - measured.
- **97** present. curl: HTTP/2 200 and alt-svc h3=":443" on staging /robots.txt
  - measured.
- **98** missing. No evidence in the repo; not queried. Fix S: owner's DNS
  panel, no change by us.
- **99** missing. No migration runbook sets a TTL. Fix S.
- **100** missing. mail-transport.ts sends mail; no SPF, DKIM or DMARC record is
  recorded and the sending domain is not in the repo. Fix S: check the records
  on the sending domain.
- **101** missing. One instance per service (Dockerfile CMD, no balancer in the
  repo). Fix L, low risk at launch.
- **102** missing. No auto-scale setting in the repo. Fix M, low risk.
- **103** partial. GET /health exists (host-prod serve.ts:11); no 1-minute
  monitor in the repo. Fix S: external pinger.
- **104** partial. A separate staging service exists
  (mubinflow-marketing-staging.onrender.com); production not yet separated in
  evidence. Fix S: confirm at the production cut.
- **105** missing. One Dockerfile (host-prod/deploy/Dockerfile), no rollout
  setting in the repo; the image build runs about 10 min (Dockerfile comment).
  Fix S: confirm host setting.
- **106** present. Render and Cloudflare proxy in front of the Node server.
- **107** partial. Not measured (curl -6). Fix S.
- **108** missing. Region not in the repo; audience is the UAE. Fix S: confirm
  region on the host.
- **109** present. host-pg blobs-object.ts and sigv4.ts: S3-compatible object
  store for files.
- **110** partial. Provider-managed; not in the repo. Fix S: confirm.
- **111** partial. Database access is by DATABASE_URL (example.env); port
  restrictions not visible. Fix S: confirm on the host.
- **112** missing. No CPU or memory monitoring in the repo. Fix M.
- **113** missing. No restore drill run; only a proof task is written
  (skill-matrix-app.md:466-472). Fix L.
- **114** n/a. No edge logic needed in the app.
- **115** partial. Cloudflare edge answered (cf-ray); authoritative DNS not
  checked. Fix S.

## 6 Frontend (116-135)

- **116** present. Next renders the document type; layout.tsx:25 <html>.
- **117** present. content-type: text/html; charset=utf-8 on the local response
  (curl).
- **118** present. layout.tsx:19-20 viewport width device-width, initialScale 1.
- **119** partial. Tailwind utilities; nothing tested at 320 px. Fix M: phone
  screenshots at 320.
- **120** partial. Not audited on the 6 raw <img> files. Fix S.
- **121** present. CSS variables (--font-inter) in the built CSS (read this
  run); tokens in styles/.
- **122** present. 138 .tsx files; components/ui, states, client, owner.
- **123** present. "type":"module" in package.json; TypeScript strict.
- **124** partial. Server-rendered pages and server actions; never run with JS
  off. Fix M: one no-JS run of sign-in.
- **125** missing. rg debounce|throttle in src: 0 files. Fix S.
- **126** partial. Clean-up calls in 4 files against 7 files with useEffect. Fix
  S.
- **127** present. public/sw.js: offline shell and static files, push;
  components/pwa-register.tsx.
- **128** present. app/manifest.ts and lib/pwa.ts.
- **129** partial. public/icons holds 192, 512 and maskable 512 only; no
  favicon.ico or apple-touch icon, and proxy.ts:69 excludes favicon.ico. Fix S.
- **130** partial. Only app/client/error.tsx; no app/error.tsx or
  global-error.tsx in source (the build made a default). Fix S.
- **131** partial. Not audited. Fix M: trace.
- **132** missing. rg contain:|content-visibility in src: 0. Fix S.
- **133** missing. Chromium only (check.yml: playwright install chromium). Fix
  M.
- **134** missing. rg print: and @media print: 0 files; invoices and documents
  exist. Fix S.
- **135** missing. Never run; 18 console.* calls in server code (rg). Fix S.
