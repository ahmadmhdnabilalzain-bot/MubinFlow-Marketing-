# W-WEB200, side service: points 1-200

Grades: present, partial, missing, n/a. Size: S under 1 hour, M under
half a day, L more. Evidence tags: LH = Lighthouse 13.9.1, mobile
profile, local static server (no host headers), run 21 Dec 2026 on the
six built pages `lab/cap/web-orders/<set>/order/build` (sets hero, fx,
ui, stage, media, ktx2; numbers in web200-service.md). GATE = the
SEO/GEO page gates run on the six builds (0 problems). QA = the site QA
gate (`tools/lib/site-qa.mjs`) run on the six. HOST = the client's host
sets it; we never host a client site (packages/site-deploy/README.md).

## 1 Performance (1-25)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| 1 | present | LH LCP 0.61 to 1.41 s on 6 of 6 | - |
| 2 | partial | lab TBT only; 5 of 6 over 200 ms (hero 4851) | M |
| 3 | present | LH CLS 0 on 6 of 6; img width and height | - |
| 4 | n/a | HOST serves; local server 0-4 ms says nothing | - |
| 5 | present | LH FCP 0.61 to 0.77 s on 6 of 6 | - |
| 6 | missing | PNG only (fx cards 75-90 KB); webp only for glb | M |
| 7 | missing | no srcset in the 6 pages | M |
| 8 | partial | media 2 of 2 lazy; fx 8 and stage 5 not | S |
| 9 | missing | no fetchpriority in the 6 pages | S |
| 10 | partial | inline CSS hand-formatted, not minified | S |
| 11 | present | web-bundle.mjs:104 minify; fx 53 KB raw | - |
| 12 | present | bundle per page, used blocks only: 53-728 KB | - |
| 13 | partial | one script a page; heavy blocks not lazy | M |
| 14 | present | all CSS inline; LH render-blocking pass | - |
| 15 | present | one script, defer (index.html head) | - |
| 16 | missing | no _headers shipped; LH cache 0 s on runtime | M |
| 17 | n/a | static files, nothing to cache on a server | - |
| 18 | missing | none shipped; runtime 701 KB raw, 150 br | M |
| 19 | n/a | 0 @font-face in 6 pages, system stack | - |
| 20 | n/a | no web font to subset | - |
| 21 | n/a | no web font; see B26 if a brand font comes | - |
| 22 | missing | no preload in the 6 pages | S |
| 23 | n/a | no other origin: CSP default-src none | - |
| 24 | present | LH DOM 58 (hero); 75-120 tags in the 6 | - |
| 25 | present | LH render-blocking 1; script defer | - |

## 2 Security and privacy (26-50)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| 26 | partial | https origin only (site-handover.mjs:35); HOST TLS | - |
| 27 | n/a | TLS version is the HOST's | - |
| 28 | missing | header only; none shipped | M |
| 29 | partial | meta CSP, script hash, default-src none (head) | M |
| 30 | missing | frame-ancestors is ignored in a meta CSP | M |
| 31 | missing | header only; none shipped | M |
| 32 | missing | no referrer meta in the 6 pages | S |
| 33 | missing | header only; none shipped | M |
| 34 | n/a | static page; no API of ours on it | - |
| 35 | missing | site-forms has no CSRF token (grep csrf: none) | M |
| 36 | n/a | site-forms keeps nothing (submit.ts:1-10) | - |
| 37 | partial | esc() on spec text (block.ts); visitor text sent on | M |
| 38 | n/a | no accounts on a client site | - |
| 39 | n/a | no accounts on a client site | - |
| 40 | missing | no rate limit in forms, shop, booking | M |
| 41 | n/a | HOST | - |
| 42 | n/a | HOST | - |
| 43 | present | integrity on the one script; gate web-assemble:217 | - |
| 44 | n/a | the pages set no cookie | - |
| 45 | n/a | no dependency ships; repo scanning: platform | - |
| 46 | n/a | HOST | - |
| 47 | n/a | HOST | - |
| 48 | partial | nothing to block now; consent tick (consent.ts) | M |
| 49 | missing | no privacy page made; consent line only | M |
| 50 | n/a | static; site-deploy backup.ts backs up the old site | - |

## 3 Technical SEO (51-75)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| 51 | present | robots.txt in 6 builds; site-layer-files.mjs:6 | - |
| 52 | partial | static sitemap.xml; none submitted | S |
| 53 | present | GATE canonical-self 0 problems on 6 | - |
| 54 | present | GATE slugs | - |
| 55 | partial | GATE slugs says readable; case not asserted | S |
| 56 | partial | handover addressOf gives /a/; no gate | S |
| 57 | partial | GATE redirects-301 is live-only; no file shipped | M |
| 58 | missing | no chain or loop check | M |
| 59 | partial | 404.html noindex; status check live-only | S |
| 60 | missing | no 503 page or Retry-After | M |
| 61 | present | titles 52-60 chars in 6; GATE meta-lengths | - |
| 62 | present | descriptions 151-154 in 6; GATE meta-lengths | - |
| 63 | present | one h1 in 6 of 6 | - |
| 64 | present | heading orders 1222, 12232: no skip | - |
| 65 | partial | GATE preview-noindex; 404 noindex; not seen live | S |
| 66 | n/a | one-page sites; GATE pagination | - |
| 67 | partial | GATEs hreflang-pairs, locale-paths; 6 are EN only | S |
| 68 | present | JSON-LD Organization, Brand, WebSite, WebPage | - |
| 69 | partial | GATE breadcrumbs; no nested page built | S |
| 70 | present | GATE orphans 0 problems | - |
| 71 | present | GATE click-depth 0 problems | - |
| 72 | present | og:type, url, title, image in 6; GATE social-tags | - |
| 73 | present | twitter:card, title, image in 6 | - |
| 74 | present | static HTML; GATE served-html | - |
| 75 | n/a | needs live server logs: HOST | - |

## 4 Accessibility (76-95)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| 76 | present | alt on every img seen; LH a11y 1.0 on 6 | - |
| 77 | partial | canvas aria-hidden (core.ts:39); no decorative img | S |
| 78 | present | LH contrast audit passes (a11y 1.0 on 6) | - |
| 79 | partial | QA Tab sweep; hero 4 faults, CTAs under canvas | S |
| 80 | present | :focus-visible in hero CSS; QA checks focus | - |
| 81 | present | a.skip to #main (hero body) | - |
| 82 | present | header, nav, main, footer, labelled sections | - |
| 83 | partial | label for= in block.ts:42; no form in the 6 | S |
| 84 | present | LH ARIA audits pass on 6 | - |
| 85 | missing | no aria-invalid or describedby in site-forms | S |
| 86 | present | html lang and dir in 6; GATE lang-dir | - |
| 87 | partial | packages/captions exists; no track in the 6 | M |
| 88 | present | alpha clip muted (alpha/index.ts:72) | - |
| 89 | present | CSS media and core.ts:48; QA reduced state | - |
| 90 | missing | no 200 percent text check anywhere | M |
| 91 | present | GATE anchors; LH link-text 1 | - |
| 92 | partial | judge a11y checks traps; no modal in the 6 | S |
| 93 | partial | CSS 44-48 px; QA floor is 24 (media: 4 faults) | S |
| 94 | present | QA checks order; no order fault in 6 | - |
| 95 | missing | automated only; no screen reader pass | M |

## 5 Infrastructure (96-115)

All HOST unless noted: the client buys the host (site-deploy README).

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| 96 | n/a | HOST | - |
| 97 | n/a | HOST | - |
| 98 | n/a | registrar of the client | - |
| 99 | partial | godaddy-dns.ts:12 MIN_TTL 600; no pre-move step | S |
| 100 | partial | dns.ts:27 reads mail records; does not set them | M |
| 101 | n/a | HOST | - |
| 102 | n/a | HOST | - |
| 103 | partial | golive.ts smoke test and watch; not 1 minute | M |
| 104 | present | staging.ts protected staging (README step 6) | - |
| 105 | partial | release.ts, adapters rollback; not run by me | S |
| 106 | n/a | HOST | - |
| 107 | n/a | HOST | - |
| 108 | n/a | HOST | - |
| 109 | n/a | static files are the product | - |
| 110 | n/a | HOST | - |
| 111 | n/a | HOST | - |
| 112 | n/a | HOST | - |
| 113 | partial | backup.ts restore rehearsal (README step 5) | S |
| 114 | n/a | HOST | - |
| 115 | n/a | HOST | - |

## 6 Frontend (116-135)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| 116 | present | doctype on 6 of 6 | - |
| 117 | present | meta charset utf-8 on 6 of 6 | - |
| 118 | present | viewport meta on 6 of 6 | - |
| 119 | partial | max-width queries only; 0 min-width (hero) | S |
| 120 | present | width and height on 16 img in 4 pages | - |
| 121 | present | :root variables (hero) | - |
| 122 | present | data-mf-block mounts; ui-library 51 parts | - |
| 123 | partial | esbuild iife; strict not asserted | S |
| 124 | present | hosts keep their words (core.ts:56); no-script run | - |
| 125 | partial | not found in runtime; rAF in blocks | S |
| 126 | present | dispose, cancelAnimationFrame (shader-bg.ts:105) | - |
| 127 | missing | no worker in the 6 | M |
| 128 | missing | no manifest in the 6 | S |
| 129 | partial | apple-touch-icon only; no rel=icon; /favicon 404 | S |
| 130 | partial | per-block mount; QA console check; no boundary | M |
| 131 | partial | not measured; LH shows no reflow flag | S |
| 132 | missing | no contain in the 6 pages | S |
| 133 | missing | Chromium only (site-qa.mjs); no WebKit | M |
| 134 | missing | no @media print in the 6 | S |
| 135 | partial | LH console: favicon 404, touch icon blocked by CSP | S |

## 7 Backend and APIs (136-155)

Client sites are static; only forms, shop, booking and blog have code.

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| 136 | partial | site-forms answer.ts one shape; shop its own | M |
| 137 | missing | /api/forms/ has no version (site-form-bind:7) | S |
| 138 | n/a | nothing stored by site-forms | - |
| 139 | n/a | nothing stored | - |
| 140 | n/a | nothing stored | - |
| 141 | n/a | nothing stored | - |
| 142 | n/a | doors hand off at once (submit.ts) | - |
| 143 | missing | no signature check in site-shop (grep webhook) | M |
| 144 | present | idempotencyKey (hand-over.ts:27; submit.ts) | - |
| 145 | present | checkout.ts:13 UAE mobile; guard.ts server side | - |
| 146 | partial | refuse() and holds (answer.ts); status map unseen | S |
| 147 | n/a | no list endpoint | - |
| 148 | n/a | no list endpoint | - |
| 149 | n/a | no secret in a page; keys: platform side | - |
| 150 | n/a | no database; platform side | - |
| 151 | n/a | nothing stored | - |
| 152 | n/a | platform side | - |
| 153 | n/a | no server of ours on a client site | - |
| 154 | partial | withTimeout (site-deploy http.ts:53); doors unseen | S |
| 155 | missing | no breaker in site-forms doors | M |

## 8 Analytics and observability (156-170)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| 156 | missing | no analytics shipped; CSP blocks any | L |
| 157 | n/a | no tag manager is used | - |
| 158 | missing | no event hooks in the 6 | M |
| 159 | missing | none | L |
| 160 | partial | golive.ts smoke test and watch | M |
| 161 | missing | no source map (LH valid-source-maps 0) | M |
| 162 | n/a | no server of ours on a client site | - |
| 163 | n/a | no server of ours on a client site | - |
| 164 | partial | GATE broken-links at build; no later watch | M |
| 165 | partial | GATE bing-verify (site level); no console step | S |
| 166 | n/a | no heatmap is used | - |
| 167 | n/a | no analytics | - |
| 168 | missing | no UTM carry | M |
| 169 | partial | live-check.ts after go-live only | M |
| 170 | missing | LH is lab data; no field source | L |

## 9 Forms, auth, commerce (171-185)

Forms apply when a concept asks for one (none of the 6 had one).
Points 179-185 apply only to a client with a shop.

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| 171 | present | type=email, tel in block.ts:36-53 | - |
| 172 | present | autocomplete name, email (block.ts:40) | - |
| 173 | missing | no inline validation code | M |
| 174 | partial | submissionId makes a resend safe; no disabled state | S |
| 175 | present | trap, 3 s minimum, link ratio (guard.ts:1-14) | - |
| 176 | n/a | no sign-in on a client site | - |
| 177 | n/a | no sign-in | - |
| 178 | n/a | no sign-in | - |
| 179 | partial | hosted door, no card data (payment.ts:3-5); stand-in | M |
| 180 | partial | catalog read from client row; total in checkout.ts | S |
| 181 | partial | connect-email doors; no order mail seen | M |
| 182 | missing | no cart persistence in site-shop | S |
| 183 | partial | DoorStatus failed (payment.ts:21); form not shown | M |
| 184 | partial | delivery fee per emirate; no tax or carrier API | M |
| 185 | missing | no webhook confirm in site-shop | M |

## 10 DevOps and quality (186-200)

For the service these are the repo's (platform side) except the gates
the service runs on every built site.

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| 186 | n/a | repo practice: platform side | - |
| 187 | n/a | platform side (.github/workflows) | - |
| 188 | present | tests/ in site-forms, shop, booking, deploy | - |
| 189 | present | tools/*.test.mjs run the flow on stand-ins | - |
| 190 | present | QA and site-judge drive Chromium on each build | - |
| 191 | partial | judge keeps frames; no diff against a baseline | M |
| 192 | present | packages are TypeScript; tools are .mjs | - |
| 193 | n/a | platform side | - |
| 194 | n/a | platform side | - |
| 195 | n/a | platform side | - |
| 196 | n/a | platform side | - |
| 197 | partial | budget in code; image has no Chromium, Lighthouse | M |
| 198 | n/a | platform side | - |
| 199 | present | README in each site package | - |
| 200 | n/a | platform side | - |
