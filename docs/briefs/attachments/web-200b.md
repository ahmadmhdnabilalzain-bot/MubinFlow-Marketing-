# The owner's second 200-point checklist: build practice (LEDGER 4xn)

Short titles; ids B1 to B200.

## B1 Setup and architecture (B1-B20)
B1 strict TypeScript, no any. B2 modular folders (UI, logic, API,
types). B3 design tokens, no raw hex in components. B4 mobile-first
from 320px. B5 SSR or SSG for public pages. B6 semantic HTML5.
B7 single-responsibility files under ~250 lines. B8 error boundaries.
B9 absolute imports. B10 logic out of components. B11 one config for
constants, flags, nav links. B12 no circular dependencies. B13 clean
lowercase hyphenated routes. B14 progressive enhancement. B15 server
state apart from UI state. B16 optimistic updates. B17 shareable state
in URL params. B18 print stylesheet where pages are documents.
B19 full favicon and manifest set. B20 no dead code, unused imports or
console.log.

## B2 Web vitals and assets (B21-B45)
B21 width/height or aspect-ratio on media. B22 hero fetchpriority
high, eager. B23 lazy below the fold. B24 WebP/AVIF with srcset and
sizes. B25 SVG icons, no icon fonts. B26 self-hosted WOFF2 with
swap. B27 at most 2 families and 2-3 weights. B28 preload hero and
main font. B29 preconnect. B30 DOM under 1,500; virtualise long
lists. B31 defer third-party scripts. B32 dynamic imports for heavy
parts. B33 animate only transform and opacity. B34 debounce search
300 ms, throttle scroll with rAF. B35 clean up effects. B36 critical
CSS inline, unused CSS removed. B37 Brotli or gzip. B38 immutable
cache on hashed files. B39 parallel data fetching. B40 skeletons
sized to content. B41 INP: no long tasks over 50 ms. B42 CSS
containment. B43 no autoplay background video on mobile, or reduced
data respected. B44 tree-shaken utility imports. B45 service worker
offline fallback where it fits.

## B3 UI and layout (B46-B65)
B46 no horizontal overflow, fixed at the cause. B47 fluid type with
clamp, rem body, 16px minimum. B48 65-75ch line length. B49 grid for
2D, flex for 1D. B50 100dvh not 100vh. B51 44x44 targets, 8px apart.
B52 all interactive states. B53 all data states (loaded, empty with
action, skeleton, error with retry). B54 truncate or line-clamp.
B55 light and dark without a theme flash. B56 sticky nav under 15% of
mobile height. B57 close on outside click, Esc, route change.
B58 scroll lock without layout shift. B59 logical CSS properties for
RTL. B60 feedback within 100 ms. B61 no hover-only interactions.
B62 tabular numbers for figures. B63 subtle opacity-based dividers.
B64 4 or 8px spacing grid. B65 helpful 404 with search and links.

## B4 Accessibility (B66-B85)
B66 html lang and dir. B67 contrast 4.5:1 and 3:1. B68 never colour
alone. B69 alt text rules. B70 full keyboard use. B71 focus-visible.
B72 skip link first. B73 DOM order matches visual order. B74 real
labels, not placeholders. B75 aria-invalid and aria-describedby.
B76 aria-live for dynamic updates. B77 modal focus trap and return.
B78 button for actions, a with href for navigation. B79 descriptive
link text. B80 reduced motion. B81 200% zoom. B82 captions and
transcripts. B83 pause controls on moving content. B84 aria-expanded
and aria-controls. B85 aria-hidden on decorative icons.

## B5 Forms (B86-B100)
B86 HTML5 input types. B87 autocomplete. B88 one shared schema on
client and server. B89 errors on blur or submit. B90 double-submit
guard with loading state. B91 keep input on failure. B92 focus the
first invalid field. B93 trim whitespace. B94 OTP paste and
auto-advance. B95 show/hide password. B96 Turnstile or honeypot.
B97 warn on leaving unsaved long forms. B98 flexible phone and date
input, normalised server-side. B99 character counters. B100 resumable
multi-step forms.

## B6 SEO and sharing (B101-B115)
B101 unique title 50-60 and description 120-160. B102 one h1 and
strict order. B103 self canonical. B104 dynamic sitemap without
noindex, auth or redirect URLs. B105 robots.txt with sitemap, private
routes blocked. B106 noindex on staging, search, accounts.
B107 JSON-LD (Organization, WebSite, Article, Product, FAQPage,
BreadcrumbList). B108 full Open Graph and X cards. B109 og:image
1200x630 at an absolute HTTPS URL. B110 hreflang with x-default.
B111 true 200/301/404/410. B112 trailing-slash consistency. B113 real
a href links everywhere. B114 breadcrumbs on deep pages. B115 no
infinite scroll without page URLs.

## B7 Security (B116-B130)
B116 no secrets in code or git. B117 sanitise user HTML/Markdown.
B118 parameterised queries. B119 tokens in HttpOnly Secure SameSite
cookies, never localStorage. B120 CSRF on state-changing routes.
B121 CSP, HSTS, X-Frame-Options DENY, nosniff, Referrer-Policy.
B122 strict CORS. B123 rate limits on auth, reset, search, forms.
B124 ownership check on every endpoint (no IDOR). B125 Argon2id or
bcrypt, no secrets in logs. B126 upload checks (magic bytes, size,
rename, outside web root). B127 noopener noreferrer on target blank.
B128 SRI on CDN files. B129 generic login and reset errors.
B130 consent before analytics and pixels.

## B8 Backend (B131-B145)
B131 versioned API, one response envelope. B132 accurate statuses.
B133 paginated lists with a max size. B134 no N+1. B135 indexes.
B136 transactions for multi-table writes. B137 idempotency keys.
B138 webhook signatures. B139 background queues. B140 5-10 s
outbound timeouts. B141 connection pooling. B142 soft deletes for key
records. B143 /api/health checking database and cache. B144 no stack
traces to clients. B145 UTC ISO 8601 stored, local time shown.

## B9 Testing and observability (B146-B155)
B146 unit tests for logic and schemas. B147 integration tests for
key routes and auth. B148 E2E for main journeys. B149 error tracking
with source maps. B150 JSON logs with correlation ids and no PII.
B151 web-vitals field data. B152 funnel events through one analytics
wrapper. B153 ESLint, Stylelint, Prettier with pre-commit hooks.
B154 .env.example documented. B155 README with setup, architecture,
migrations, deploy.

(The owner's list numbers its sections to 200; it holds 155 points.)
