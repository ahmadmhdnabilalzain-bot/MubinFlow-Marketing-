# Sources: clean-pool/websites/security/ (24 December 2026)

## Opened and read (the point each backs)
| Source | Used in |
|---|---|
| MDN `Strict-Transport-Security` | headers.md |
| MDN CSP guide; `frame-ancestors` | headers.md |
| MDN `Set-Cookie` (`__Host-`, SameSite) | sign-in.md, cookies.md |
| MDN Subresource Integrity (CORS need) | third-party.md |
| OWASP cheat sheet: File Upload | uploads.md |
| OWASP: Authentication (length, one answer) | sign-in.md |
| OWASP: Third Party JavaScript (tag manager) | third-party.md |
| OWASP: Error Handling; Secrets Management | errors.md, keys.md |
| developers.cloudflare.com Pages `_headers` | hosts.md |
| developers.cloudflare.com Turnstile server check | forms.md |
| docs.netlify.com headers; vercel.json reference | hosts.md |
| nginx.org headers module; httpd mod_headers | hosts.md |
| learn.microsoft.com IIS `customHeaders` | hosts.md |
| docs.stripe.com webhooks and signature | payments.md |
| RFC 7208, 6376, 9989, 8659 | domain-mail.md |
| u.ae data protection laws page | personal-data.md |

## Runs made here
- Form checks, upload check, payment notice check: `node --test`, 11 pass,
  run again on the code as copied out of the pages: 11 pass.
- Sample page and server, Chromium 1440 and 390: errors marked, sent state,
  404; injected inline and outside script refused; no sideways scroll.
  Screenshots looked at.
- Clean load: Chromium rejected `interest-cohort`; removed from the header
  builder, then a silent console.
- nginx 1.24.0: six headers on 200 and 404; `/.env` 404; a location with its
  own `add_header` answered none; `limit_req` gave 204 x4 then 429, and
  never refused while the location used `return`.
- Apache 2.4.58 with the builder's `.htaccess`: page 200 and missing 404
  with six headers; `/.env` 403; client's 404 page shown.
- Pinned script: right file ran, changed file refused. Tracker: not asked
  for before the press, asked after.
- http to https: Apache rewrite and nginx `return` answered 301.
- Consent sample: reject, accept twice, withdraw, as the page says.
- `scrypt` sign-in hashing: right phrase true, wrong false.
- `tar` + `sha256sum` restore: same folder.
- DNS over HTTPS reads of `example.com` TXT, `_dmarc`, MX, CAA.
- `pnpm audit --prod`: runs and reports (results not filed here).

## The maker's word only, not tried
Netlify, Cloudflare Pages, Vercel and IIS header files; Turnstile; Stripe
itself; the `__Host-` cookie over https; mail records; scanning and
re-encoding uploads; database backups.

## The fresh-reader trial
A Sonnet sub-agent given only this folder and an invented Sharjah caterer
built an enquiry page with a PDF upload, server, privacy and 404 pages and
Apache headers, and ran them (Apache 2.4.58, Chromium 1440 and 390). The
delivery check passed; its posts answered as the pages say; no outside
request before consent. It also found the pages' gaps and two crashing
inputs; these were mended and re-tested above. Its files stayed in the
session's scratch folder. The trial was not run a second time.

## Later runs, 25 December 2026
- Apache 2.4.58 with the builder's new `.htaccess` (`mod_alias` on):
  `/` 200 with six headers; `/.env`, `/.git/config`, `/.htaccess` 404;
  `/_headers`, `/_redirects` 403; `/.well-known/security.txt` and
  `/mf-marker.txt` 200.
- The hosts page's Apache lines, copied from the page: the same answers.
- The forms recipe, copied from the page: 11 tests, a doubtful time now
  kept and marked.
- `pnpm audit --prod` after the `hono` patch: the `hono` advisory is gone.
