# W-WEB200, side service: points B1-B155

Grades, sizes and evidence tags as in web200-service-a.md (LH, GATE,
QA, HOST; the six pages in `lab/cap/web-orders/<set>/order/build`).
FORM = a form block placed on a built page (run 21 Dec 2026).

## B1 Setup and architecture (B1-B20)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| B1 | partial | packages are TS; core.ts:48 casts window as any | S |
| B2 | present | packages/* split: site-forms block, guard, submit | - |
| B3 | partial | :root tokens in page; block props carry raw hex | S |
| B4 | partial | max-width queries; QA widths 390, 1440; no 320 | S |
| B5 | present | static HTML in 6 of 6; GATE served-html | - |
| B6 | present | header, nav, main, section, footer in 6 | - |
| B7 | partial | check-lines.mjs checks width, not file length | S |
| B8 | partial | see 130 | M |
| B9 | present | aliases @rt, @src, @pk (web-bundle.mjs:106) | - |
| B10 | present | guard.ts pure; block.ts markup only | - |
| B11 | partial | LIMITS (web-assemble:30), BUDGET (site-vitals:13) | S |
| B12 | missing | no cycle check in tools or CI | S |
| B13 | present | GATE slugs | - |
| B14 | present | hosts keep their words (core.ts:56); no-script run | - |
| B15 | n/a | static page; no client data fetching | - |
| B16 | n/a | no mutation UI on the static page | - |
| B17 | n/a | GATE crawl-traps bans parameter pages | - |
| B18 | n/a | marketing pages are not documents; see 134 | - |
| B19 | partial | touch icon only; no manifest, no rel=icon | S |
| B20 | partial | LH console errors on 6 (icon); runtime scan not run | S |

## B2 Web vitals and assets (B21-B45)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| B21 | present | width and height on 16 img in 4 pages | - |
| B22 | partial | no fetchpriority; imgs load eager by default | S |
| B23 | partial | media 2 of 2 lazy; fx and stage not | S |
| B24 | missing | PNG only; no srcset in 6 | M |
| B25 | present | icons.tsx draws SVG; no icon font in 6 | - |
| B26 | n/a | no web font in the 6 (system stack) | - |
| B27 | n/a | no web font in the 6 | - |
| B28 | missing | no preload in 6 | S |
| B29 | n/a | no other origin: CSP default-src none | - |
| B30 | present | 75-120 tags; LH DOM 58 on hero | - |
| B31 | present | no external script; assembledFaults refuses one | - |
| B32 | partial | heavy blocks load with the one runtime | M |
| B33 | present | page CSS animates opacity and transform (hero) | - |
| B34 | partial | scroll blocks use rAF; no debounce found | S |
| B35 | present | dispose in scroll.ts; cancelAnimationFrame | - |
| B36 | partial | all CSS inline; unused rules not removed | S |
| B37 | missing | none shipped; see 18 | M |
| B38 | missing | mf-runtime.js name is fixed, not hashed | M |
| B39 | n/a | no data fetching on the static page | - |
| B40 | n/a | no async data on the static page | - |
| B41 | partial | lab TBT: hero 4851, ui 660, ktx2 1320 ms | M |
| B42 | missing | no contain in 6 | S |
| B43 | partial | capabilities.ts:30 saveData falls to poster | S |
| B44 | present | esbuild tree shaking; fx 53 KB vs ktx2 728 KB | - |
| B45 | n/a | one-page marketing site; offline adds little | - |

## B3 UI and layout (B46-B65)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| B46 | present | site-check overflowResult (bar/checks.mjs:65) | - |
| B47 | partial | h1 uses clamp; body 1.0625rem; others fixed | S |
| B48 | partial | .answer max-width 62ch, short of 65-75 | S |
| B49 | present | grid for sections, flex for nav (hero CSS) | - |
| B50 | present | 100dvh in hero CSS | - |
| B51 | partial | 44-48 px CSS; 8 px gap kept; QA floor 24 | S |
| B52 | present | hover, active, focus-visible in hero CSS | - |
| B53 | n/a | static page; a form has its own notice line | - |
| B54 | n/a | fixed copy; no user lists | - |
| B55 | partial | color-scheme meta; 6 pages single theme | M |
| B56 | n/a | header not sticky in the 6 | - |
| B57 | n/a | no overlay in the 6 | - |
| B58 | n/a | no overlay in the 6 | - |
| B59 | present | inline-start, padding-inline in CSS; GATE lang-dir | - |
| B60 | present | 150 ms transitions, :active scale (hero) | - |
| B61 | present | hover only underlines links (hero CSS) | - |
| B62 | present | tabular-nums on body (hero CSS) | - |
| B63 | present | .5px rgba hairlines (hero CSS) | - |
| B64 | present | 8, 16, 24, 40, 96 px steps (hero CSS) | - |
| B65 | partial | 404.html: link home only; no search or links | S |

## B4 Accessibility (B66-B85)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| B66 | present | html lang and dir in 6; GATE lang-dir | - |
| B67 | partial | LH text contrast pass; 3:1 for controls unmeasured | S |
| B68 | partial | no check for colour alone | M |
| B69 | present | GATE image-alt; alt on every img seen | - |
| B70 | partial | see 79 (hero: CTAs under canvas) | S |
| B71 | present | :focus-visible in hero CSS | - |
| B72 | present | skip link first in body (hero) | - |
| B73 | present | QA order check; no order fault in 6 | - |
| B74 | present | label for= id (block.ts:42) | - |
| B75 | missing | no aria-invalid or describedby in site-forms | S |
| B76 | present | role=status aria-live=polite (block.ts:62) | - |
| B77 | partial | see 92 | S |
| B78 | present | CTAs are a with href; submit is button | - |
| B79 | present | GATE anchors; LH link-text 1 | - |
| B80 | present | CSS media and core.ts:48; QA reduced state | - |
| B81 | missing | see 90 | M |
| B82 | partial | see 87 | M |
| B83 | missing | moving WebGL blocks have no pause control | M |
| B84 | n/a | no disclosure widget in the 6 | - |
| B85 | present | canvas aria-hidden (core.ts:39) | - |

## B5 Forms (B86-B100)

Applies when a concept asks for a form. FORM: a form block on a built
page is refused ("2 scripts; only ours", web-assemble.mjs:197), and
its inline script would be blocked by the page CSP; without it
openedAt is empty and the server schema (submission.ts:20) refuses.

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| B86 | present | type=email, tel (block.ts:36-53) | - |
| B87 | present | autocomplete name, email (block.ts:40) | - |
| B88 | missing | client script is ids only; server holds the rules | M |
| B89 | missing | no validation code before send | M |
| B90 | partial | submissionId stops a double; no loading state | S |
| B91 | partial | block.ts has no reset; answer shown by page script | S |
| B92 | missing | no focus move in FORM_SCRIPT | S |
| B93 | missing | no trim in FORM_SCRIPT; server side unread | S |
| B94 | n/a | no one-time code on a client site | - |
| B95 | n/a | no password field | - |
| B96 | present | trap field, 3 s minimum (guard.ts) | - |
| B97 | n/a | short enquiry form | - |
| B98 | partial | shop: +971 mobile regex (checkout.ts:13); forms none | S |
| B99 | missing | maxlength 2000 only; no counter | S |
| B100 | n/a | one-step form | - |

## B6 SEO and sharing (B101-B115)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| B101 | present | titles 52-60, descriptions 151-154; GATE | - |
| B102 | present | one h1; orders 1222, 12232 | - |
| B103 | present | GATE canonical-self on 6 | - |
| B104 | partial | static sitemap; GATE sitemap-clean passes on 6 | S |
| B105 | partial | robots has sitemap; no private routes to block | - |
| B106 | partial | GATE preview-noindex; 404 noindex | S |
| B107 | partial | 4 types on 6; no FAQPage or Article seen | S |
| B108 | present | og and twitter tags in 6; GATE social-tags | - |
| B109 | partial | og:image absolute https; fx hero 75 KB, 1200 wide | S |
| B110 | partial | see 67 | S |
| B111 | partial | 404 file; 301 and 410 not shipped | M |
| B112 | partial | see 56 | S |
| B113 | present | real a href links; GATE broken-links | - |
| B114 | partial | see 69 | S |
| B115 | n/a | no infinite scroll | - |

## B7 Security (B116-B130)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| B116 | present | no secret in the 6 pages; keys: platform side | - |
| B117 | partial | esc() on spec text; Markdown made by blog render | S |
| B118 | n/a | nothing stored; see 36 | - |
| B119 | n/a | no token on the page | - |
| B120 | missing | see 35 | M |
| B121 | partial | meta CSP only; others need HOST headers | M |
| B122 | n/a | no API of ours on a client site | - |
| B123 | missing | see 40 | M |
| B124 | n/a | no per-user data on a client site | - |
| B125 | n/a | no password; logs kept by the client | - |
| B126 | n/a | no upload on a client site | - |
| B127 | n/a | 0 target=_blank in the 6; no gate | S |
| B128 | present | see 43 | - |
| B129 | n/a | no login | - |
| B130 | partial | consent tick (consent.ts); no scripts to gate yet | M |

## B8 Backend (B131-B145)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| B131 | missing | see 137 | S |
| B132 | partial | see 146 | S |
| B133 | n/a | no list endpoint | - |
| B134 | n/a | no database | - |
| B135 | n/a | no database | - |
| B136 | n/a | no database | - |
| B137 | present | see 144 | - |
| B138 | missing | see 143 | M |
| B139 | n/a | doors hand off at once | - |
| B140 | partial | see 154 (5-10 s not asserted) | S |
| B141 | n/a | no database | - |
| B142 | n/a | nothing stored | - |
| B143 | n/a | no server of ours on a client site | - |
| B144 | partial | submit.ts names reasons, not the words; unread | S |
| B145 | partial | booking fixes UTC+4; forms stamp epoch ms | S |

## B9 Testing and observability (B146-B155)

| id | grade | evidence | smallest fix |
| --- | --- | --- | --- |
| B146 | present | tests/ in site-forms, site-shop, site-booking | - |
| B147 | present | tools/website-flow.test.mjs, site-qa.test.mjs | - |
| B148 | present | QA and judge drive Chromium on each build | - |
| B149 | missing | see 161 | M |
| B150 | n/a | no server of ours on a client site | - |
| B151 | missing | see 170 | L |
| B152 | missing | no analytics wrapper in a page | L |
| B153 | n/a | repo tooling: platform side | - |
| B154 | n/a | platform side | - |
| B155 | present | README in each site package | - |
