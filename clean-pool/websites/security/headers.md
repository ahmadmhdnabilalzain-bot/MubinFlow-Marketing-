# The security headers and the content policy

One value each. The builder writes these into `_headers` and `.htaccess`
(`tools/lib/site-headers.mjs`); do not invent a second value.

| Header | Value and what it stops |
|---|---|
| `Strict-Transport-Security` | `max-age=63072000`: going back to http |
| `X-Content-Type-Options` | `nosniff`: a file run as another kind |
| `Referrer-Policy` | `strict-origin-when-cross-origin`: address leaks |
| `Permissions-Policy` | below: camera, microphone, location |
| `X-Frame-Options` | `DENY`: our page framed by another |
| `Content-Security-Policy` | the page's + `frame-ancestors 'none'`: injection |

`Permissions-Policy`, one line when sent:
```
camera=(), microphone=(), geolocation=(), payment=(), usb=(), serial=(),
accelerometer=(self), gyroscope=(self), fullscreen=(self)
```
Open a feature only for the page that uses it, as `(self)`. Do not add
`interest-cohort`: Chromium 2026 logs "Unrecognized feature" on each load.

Add `; includeSubDomains` only when the client has said that every subdomain
is on https: it covers all of them, and a browser remembers it for two years
(MDN). The builder adds it when the order says so
(`site.subdomainsHttps: true`). Do not add `preload`: leaving that list is
slow.

## The content policy
Write it from what the page really loads, starting from nothing:
```
default-src 'none'; script-src 'self'; style-src 'self';
img-src 'self' data:; font-src 'self'; connect-src 'self';
form-action 'self'; base-uri 'none'; frame-ancestors 'none'
```
- Scripts live in files. An inline script needs its own `'sha256-...'`
  source; never `'unsafe-inline'` or `'unsafe-eval'` for script.
- A form that posts elsewhere: add that one origin to `form-action` and
  `connect-src`. Never `*`, never bare `https:`.
- Put the policy, without `frame-ancestors`, in a
  `<meta http-equiv="Content-Security-Policy">` on the page too, so it holds
  on a host that cannot send headers. `frame-ancestors` does nothing in a
  meta tag (MDN) and the browser logs it: it goes in the header only.
- One place sends each header. A Node app behind Apache or nginx that both
  set them sends every header twice.
- Check one value: `node skills/web-developer/scripts/csp-check.mjs "..."`.

## Seen running
The sample form page under this policy: a clean load printed nothing in the
console; an inline script and a script from another origin that a test added
were both refused.
