# W-WEB200, side service: the 200 and B155 lists, graded

Audit only: read and measure; no product code changed, nothing
deployed, no paid call, no price anywhere. The rows are in
`web200-service-a.md` (points 1-200) and `web200-service-b.md`
(B1-B155), grouped by the lists' own sections. This side is the sites
the website service builds for clients (the build, bake and QA steps,
the runtime, the handover). The platform side (our app, servers, CI)
and the pool side are other files.

## What was measured, and how

- Pages: the six website orders of the newest website-order proof
  (`docs/verification/w-cap-web-orders.txt`, 21 Dec 2026), as built
  and kept in `lab/cap/web-orders/<set>/order/build`: hero, fx, ui,
  stage, media, ktx2. Not rebuilt: a rebuild calls the model (paid).
  A `--stub` rebuild was not used because it is a hand-made page.
- Lighthouse 13.9.1 (installed outside the repo, in the scratchpad),
  mobile profile, 4 simulated CPU slowdown, this machine's benchmark
  index 1525, Chromium from /opt/pw-browsers, the repo's own static
  server (`site-qa-serve.mjs`). One run a page (the repo's gate takes
  the median of three), so read the numbers as lab figures.
- The repo's own gates on the same folders: the SEO and GEO page gates
  with each page's own origin, and the site QA gate (Chromium, 390 and
  1440 px). The form check built a form block and ran the page gate.
- Header checks: the pages are static files and we never host a client
  site, so response headers belong to the client's host. The local
  server sends no compression and no cache headers; TTFB, compression
  and cache points are graded on what the service ships, not on it.
- This machine has no GPU: WebGL runs in software. Total blocking
  time is therefore inflated for the 3D pages; it is still the number
  the build's own gate would read on such a machine.

## Measured numbers (Lighthouse, lab, mobile)

| set | perf | a11y | best | seo | LCP s | FCP s | CLS | TBT ms |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hero | 0.70 | 1.00 | 0.92 | 1.00 | 0.63 | 0.63 | 0 | 4851 |
| fx | 0.99 | 1.00 | 0.92 | 1.00 | 0.77 | 0.77 | 0 | 114 |
| ui | 0.84 | 1.00 | 0.92 | 1.00 | 0.76 | 0.76 | 0 | 660 |
| stage | 0.70 | 1.00 | 0.92 | 1.00 | 1.41 | 0.61 | 0 | 166945 |
| media | 0.96 | 1.00 | 0.92 | 1.00 | 0.61 | 0.61 | 0 | 210 |
| ktx2 | 0.75 | 1.00 | 0.92 | 1.00 | 0.61 | 0.61 | 0 | 1320 |

- The build's budget (`site-vitals.mjs:13`): LCP 2500, CLS 0.1, TBT
  200, FCP 1800, and scores at least 0.9. LCP, FCP and CLS pass on all
  six. TBT fails on five (only fx passes; media is 10 ms over) and the
  performance score fails on hero, ui, stage and ktx2 on this machine.
- Weight: runtime 53 KB (fx) to 728 KB (ktx2) raw; hero 701 KB raw,
  182 KB gzip, 150 KB brotli. DOM 58 elements on hero; 75-120 tags on
  all six. Pages 10-16 KB. Images are PNG, 75-90 KB each.
- Best practices 0.92 on all six: favicon.ico answers 404, the absolute
  touch-icon address is blocked by the page's own `img-src 'self'`
  while served on another host, and the runtime has no source map.
- Page gates (SEO and GEO, page level): 0 problems on 6 of 6; the
  lab-vitals and live-only checks are reported as gaps, as designed.
- Site QA gate: 0 faults on ui, stage, fx and ktx2; hero 4 faults (two
  call-to-action links lie under the canvas, at both widths); media 4
  faults (two links 20 px tall, under the gate's 24 px floor).
- A form block placed on a built page is refused by the page gate
  ("2 scripts; only ours", `web-assemble.mjs:197`); its inline script
  would also be blocked by the page's script-hash policy.

## Counts

| grade | points 1-200 | B1-B155 | total of 355 |
| --- | --- | --- | --- |
| present | 53 | 50 | 103 |
| partial | 49 | 44 | 93 |
| missing | 36 | 21 | 57 |
| n/a | 62 | 40 | 102 |

n/a is host (the client's host sets it), repo practice (platform side)
or not applicable to a static page; each row says which.

## The gaps, ranked by risk to a launch on Wednesday 23 December

| # | gap | rows | fix |
| --- | --- | --- | --- |
| 1 | The production image holds no Chromium or Lighthouse | 197, 133 | M |
| 2 | A form block cannot ship on a built page | B86-B100 | S |
| 3 | 3D pages fail the build's own TBT budget | 2, B41 | M |
| 4 | No headers or cache file shipped for the host | 16, 18, 28-33 | M |
| 5 | Hero: calls to action under the canvas (QA fault) | 79, B70 | S |
| 6 | Images: PNG, no srcset, no priority, lazy uneven | 6-9, B22-24 | M |
| 7 | No favicon or manifest; console errors on every page | 128, 129 | S |
| 8 | Touch-target floor is 24 px in QA, owner says 44 | 93, B51 | S |
| 9 | No 200 percent text check, no screen reader pass | 90, 95, B81 | M |
| 10 | No privacy page made for the client | 49 | M |
| 11 | No pause control on moving WebGL content | B83 | M |
| 12 | Forms: no CSRF token, rate limit or inline errors | 35, 40, 173 | M |
| 13 | No redirect, chain or maintenance (503) support | 57, 58, 60 | M |
| 14 | No analytics, conversion events or consent plan | 156, 158, 48 | L |
| 15 | Shop: no webhook confirmation or signature check | 143, 185 | M |

1. `packages/host-prod/deploy/Dockerfile` installs python and the
   reranker only. The website-build step needs Lighthouse and Chromium
   (`build-machine.mjs`, `build-seo-gate.mjs:39-60`), and the site QA
   gate needs Chromium. On that image a build is refused for missing
   tools, or the vitals gate is switched off (`SEO_GEO_VITALS=off`, as
   every proof so far did). Either the image gets both tools or the
   launch runs the build on a machine that has them. Lead's call; the
   platform file covers the image.
2. `packages/site-forms/src/block.ts:20-28` ends the block with an
   inline script that fills `submissionId` and `openedAt`; the server
   schema requires `openedAt` (`submission.ts:20`). Proven on the fx
   build: with the block added the page gate says "2 scripts; only
   ours". Any client with a contact form is affected. Smallest fix:
   move those few lines into the runtime and drop the inline script.
3. Five of six pages exceed the build's TBT budget here. Lighthouse in
   software GL overstates it, but a build machine without a GPU will
   refuse them the same way. Decide: a build machine with a GPU, a
   TBT ignore for 3D blocks (`LIGHTHOUSE_IGNORE`, said plainly), or a
   cheaper boot for heavy blocks (start on idle, poster first).
4. Points 28-33, 16 and 18 are one change: the site layer writes
   `_headers` (Netlify, Cloudflare Pages) or `.htaccess` (cPanel) with
   HSTS, nosniff, Referrer-Policy, Permissions-Policy, cache lifetime
   and a hashed runtime name. `frame-ancestors` cannot be set in the
   meta policy the pages use today.
5. to 15. As listed; sizes are in the table and in the rows.

## Things that are better than the checklist asked

- No third-party origin: policy `default-src 'none'`, one script with a
  matching hash and `integrity`; the page gate refuses any other.
- The pages hold their words before any script, and a no-script and a
  reduced-motion state are measured.
- Accessibility and SEO scores are 1.00 on all six; 0 SEO and GEO page
  problems; LCP under 1.5 s and CLS 0 everywhere.

## Notes for the lead

- The owner's list numbers B-points to B200 but holds 155 (the list's
  own note); all 155 are graded.
- Points that depend on the client's host (96-115, most of 26-50) are
  graded n/a or partial on what we ship, not on a host we do not run.
- Nothing here claims compliance or certification of any kind.
