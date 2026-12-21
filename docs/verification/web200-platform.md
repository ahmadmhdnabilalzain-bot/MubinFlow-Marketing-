# W-WEB200 platform side: the owner's two checklists, graded

Side: platform (our own app and servers). Date: 21 December 2026.
Rows are in `web200-platform-1.md`, `-2.md` and `-3.md`: one row for
each of the 200 points and each of B1-B155, grouped by the ten
sections of the first list and the nine of the second. Nothing was
changed in product code, on Render, DNS or any account.

Grades. present: seen working or seen in code. partial: built or
configured but not verified live, or not complete. missing: not there.
n/a: does not apply, with the reason in the row. Fix sizes: S under an
hour, M under half a day, L more.

## How it was measured

- Code: rg and file reads in apps/web, packages/host-prod,
  host-pg, worker-service and .github (file and line in each row).
- Build, this run: `next build` in apps/web passed (72 dynamic routes,
  1 static, 36 tracing warnings). Assets read from `.next/static`: one
  CSS file 63,808 B minified, 27 JS chunks 1,205,015 B raw and
  344,474 B gzip in total, largest 397,004 B.
- Staging, read-only curl to mubinflow-marketing-staging.onrender.com:
  `/robots.txt` answered HTTP/2 200 through Cloudflare (alt-svc h3);
  `/`, `/sign-in`, `/health`, `/sitemap.xml`, `/manifest.webmanifest`
  and an unknown path gave 0 bytes after 25 to 40 s (timeout). The
  app's own headers (CSP, HSTS, frame, nosniff) were therefore
  not read live.
- Local `next start` on port 3411 answered 404 on every path, with
  none of the configured headers. The cause was not found within the
  two tries the lean rules allow, so no page was scored for LCP, INP,
  CLS or contrast. This is the main gap in this audit.
- Lighthouse was not run: no page could be served. The service side
  measures a built site; this side did not.

## Counts

All 355 points: present 117, partial 128, missing 67, n/a 43.

| List | present | partial | missing | n/a |
| --- | --- | --- | --- | --- |
| 1-200 | 69 | 57 | 45 | 29 |
| B1-B155 | 48 | 71 | 22 | 14 |

By section (present / partial / missing / n/a): 1 Performance
5/10/9/1. 2 Security 14/6/2/3. 3 SEO 7/5/1/12. 4 Accessibility
5/13/2/0. 5 Infrastructure 4/6/9/1. 6 Frontend 8/7/5/0. 7 Backend
13/4/3/0. 8 Analytics 0/0/10/5. 9 Forms and commerce 4/3/1/7.
10 DevOps 9/3/3/0. B1 4/12/4/0. B2 6/11/6/2. B3 3/15/2/0.
B4 4/15/1/0. B5 5/6/3/1. B6 3/3/0/9. B7 10/3/0/2. B8 8/5/2/0.
B9 5/1/4/0.

The n/a count is large because the app is private by design: every
page is behind a sign-in and noindex (SEO and sharing points), it has
no password (4ft), no analytics, no third-party scripts, and payments
are switched off in production (4qq), so points 179-185 do not apply
for Wednesday.

## What the pattern says

Strong: security headers and CSP with a nonce, cookies, rate limits,
signature-checked call-backs, append-only audit, migrations, indexes,
strict TypeScript, CI on every pull request, a secret scan, an
extensive test suite. Weak: nothing is measured (vitals, uptime, errors,
logs), accessibility is built in places but never tested, and the
operations side (backups, alerts, mail records, restore) has no
evidence in the repository.

## Partial and missing points ranked by risk to Wednesday 23 December

1. Staging does not answer (4, 103, 160): 6 of 7 requests timed out.
   If production behaves the same, launch is blind. S: find the cause
   (asleep or too small), then add an external 1-minute check on
   /health.
2. No error tracking, no correlation ids, no alerts (161, 163, 169,
   B149, B150): a failure on launch day will not be seen. M.
3. Mail records unverified (100): sign-in is an e-mail code, so a
   missing SPF, DKIM or DMARC record locks people out. S to check.
4. No backup and no restore drill (50, 113): L; at minimum confirm the
   managed database backup and write down the restore steps (S).
5. No spam guard on public sign-up and join (175, B96): rate limits
   only. S: honeypot field.
6. No second factor for the owner area (39): M.
7. Cache-Control no-store on every path, including hashed static
   files (16, B38): slower repeat loads; S, but verify live first.
8. Nothing measured for speed (1-5, B41, 170): M, and blocked by the
   local 404 and the staging timeouts.
9. Accessibility unverified (78, 79, 85, 95, B67): contrast, keyboard
   and screen-reader runs never done. M each; one pass first.
10. No dependency scan in CI (45): S, `pnpm audit` in check.yml.
11. No maintenance mode with 503 and Retry-After (60): S.
12. No app-wide error page (130, B8): only app/client/error.tsx. S.
13. List endpoints have no paging (147, B133): M.
14. No circuit breaker, timeouts only in some connectors (154, 155,
    B140): M.
15. Production not shown separate from staging; region and DNS not
    checked (104, 108, 98): S each, no change by us.

Lower: no lint or formatter hook (193, 194, B153), no infrastructure
as code (196), no Lighthouse CI (197), no print styles (134), 22 uses
of `any` (B1), relative imports (B9), 72 route builds with 36 tracing
warnings (12).

## Open item for the lead

Why local `next start` answers 404 on every path is not settled; it may
be the launch method (no host config) and not a defect. One short
re-run with the production config would turn rows 1-5, 15, 25 and the
header rows from unverified to measured.
