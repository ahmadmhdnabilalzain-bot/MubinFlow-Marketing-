# Security basics

Use when launching a site, handling form data, storing keys or
installing add-ons. For form abuse see [form spam](form-spam-controls.md);
for installing add-ons see [vet a plugin](../playbooks/vet-app-or-plugin.md).

Map: headers from "Headers to send"; cookies from "Cookies"; scripts
from "Third-party scripts"; forms from "Forms and data"; script code
from "Front-end code"; the review floor from "OWASP Top 10 as a
floor".

Verified: 2026-12-06. Header values re-read 2026-12-14 on MDN and
hstspreload.org [S20650][S20651][S20652][S20653][S20654].

## Headers to send

| Header | Starting value |
|--------|----------------|
| Strict-Transport-Security | `max-age=31536000; includeSubDomains` |
| Content-Security-Policy | strict, nonce-based; enforced on our sites |
| X-Frame-Options | `DENY` (with `frame-ancestors 'none'`) |
| X-Content-Type-Options | `nosniff` [S151] |
| Referrer-Policy | `strict-origin-when-cross-origin` [S152] |
| Permissions-Policy | restrict features you do not use [S153] |

If the table is unreadable, read it as "header: value". The last
three values are MDN's documented options; `Referrer-Policy` default is
the listed one: MDN says `strict-origin-when-cross-origin` is the
default when none is sent (read 2026-12-14), so setting it states the
intent. [S20652] Which features to restrict is [judgment].

- HSTS: one year is the value the preload list requires, along with
  `includeSubDomains`. Browsers ignore HSTS sent over plain HTTP, and
  `max-age=0` switches it off. Preload only when every subdomain
  serves HTTPS; removal from preload takes months. [S125]
- Roll HSTS out in stages, waiting the full max-age of each before
  the next: 5 minutes (`max-age=300`), 1 week (604800), 1 month
  (2592000), then the year. The preload site's own advice is that
  preloading is "not recommended" because Chrome and Safari already
  upgrade plain HTTP navigations and the gain is minimal; its form
  needs `max-age` of at least 31536000, `includeSubDomains` and
  `preload`, a valid certificate, and every subdomain on HTTPS,
  internal ones too. Default for a client site: HSTS yes, preload no.
  [S20650][S20651]
- CSP: send it as a header, not a meta tag, because `frame-ancestors`
  and reporting do not work in a meta tag. [S124]
- Prefer a strict CSP built on a per-response nonce, with
  `object-src 'none'` and `base-uri 'none'`, over host allowlists.
  Avoid `'unsafe-inline'` and `'unsafe-eval'`. [S123][S124]
- A build of ours is enforced from the first deploy, never report-only;
  `Content-Security-Policy-Report-Only` is a debugging step, and the
  roll-out path (read the reports for a week, then enforce) is for an
  existing client site that already loads third-party tags. [S123]
- Our own built sites send an enforced strict CSP, `X-Frame-Options:
  DENY` and `frame-ancestors 'none'` together (the old header covers
  browsers that ignore the new directive), unless the page must be
  embedded. [S123] A client site with a tag manager keeps the looser
  path in the last bullet of this list.
- TLS 1.2 is the minimum protocol; turn off older ones, and use TLS
  1.3 where the host offers it. [judgment]
- No directory listing: a folder URL with no index returns 403 or 404,
  never a file list. No server version header: remove the version from
  `Server` and drop `X-Powered-By`. [judgment]
- Test with the free MDN HTTP Observatory scanner; fix what it flags
  that your build can fix, and note what the host forbids. [S128]
- On marketing sites a tag manager, pixels and chat widgets all inject
  script. A nonce policy often breaks them. Decide with the client:
  a looser policy with a named allowlist is better than none.
  [judgment]

## Cookies

Set `Secure`, `HttpOnly` and `SameSite=Lax` on every cookie your own
server sets; `SameSite=None` requires `Secure`. `Strict` withholds the
cookie on every cross-site request; `Lax` also sends it on top-level
navigation from another site, so a login cookie on `Strict` can look
logged out after a click from an ad. [S20653] Tracking cookies set by
platforms are outside your control. [S126]

## Third-party scripts

- Every script is code you do not control. Keep a list: URL, purpose,
  owner, date added. Remove scripts no one can justify.
- For a script served from a fixed URL (library on a CDN), add an
  `integrity` hash and `crossorigin="anonymous"`; the browser then
  blocks a changed file. Not usable for tag-manager or pixel scripts,
  which change by design. [S127]

## Forms and data

1. Validate on the server; browser checks are for helping people.
2. Protect state-changing requests from cross-site forgery with the
   framework's own protection first; SameSite is only an extra layer;
   never change state on a GET request. [S132]
3. Store as little personal data as the job needs. A lead form needs
   name, phone, one qualifier; do not log full submissions into
   a web server log or an unprotected spreadsheet. [judgment]
4. Send submissions over HTTPS to the form receiver. It mails them,
   so ask for no medical or sensitive detail. Sahaab-type clinic forms ask for
   concerns, so keep free text out of email notifications.
   [judgment]
5. Never put a secret in front-end code, a theme file in a public
   repo, or a tag-manager variable. Secrets live in the host's
   environment settings or the password manager the agency uses.

## Front-end code

Treat as untrusted: form input, API output, URL parameters, browser
storage, hidden fields, cached responses and every third-party
script's data. [S45701]

- Never set `innerHTML` (or `dangerouslySetInnerHTML`) from untrusted
  text. Insert text with `textContent`; if user HTML is truly needed,
  pass it through a vetted sanitiser such as DOMPurify first.
  `textContent` does not protect attributes, event handlers or URLs.
  [S45701]
- Trusted Types makes the browser refuse a raw string at an HTML,
  script or script-URL sink, so unsafe writes fail loudly; add it
  through CSP once the code runs clean. [S45704]
- `postMessage`: name a specific target origin, never `*`, when the
  message holds private data. In a `message` listener, check
  `event.origin` against an exact list and the shape of the data
  before acting. [S45703]
- Every external link that opens in a new tab or window carries
  `rel="noopener noreferrer"`. [judgment]
- Authorisation and business rules live on the server; client checks
  are display only.
- Do not keep tokens or personal data in `localStorage` (see
  [auth](../library/f4/auth.md)); do not log secrets to the console.
- Upload and download handling: see
  [file upload](../library/f4/file-upload.md).

## OWASP Top 10 as a floor

Re-read the current list before a review; at 2026-12-16 it is the 2025
edition (A01 Broken Access Control to A10 Mishandling of Exceptional
Conditions). [S45702] It is a floor, not an audit: a clean pass does
not make a site secure. Where each item is handled: access
control in [databases](../library/f4/serverless-and-databases.md)
(row-level security); misconfiguration in "Headers to send" above;
supply chain in "Third-party scripts" and the build's lockfile;
injection in "Front-end code"; authentication in
[auth](../library/f4/auth.md); logging and alerting: record failed
logins and webhook signature failures; on a client's site the alert goes
to their own people, as we keep no watch after delivery. [judgment]

Deeper penetration or scanner work is outside the web developer:
record the residual risk as UNVERIFIED in the QA report and hand it
to the operations-manager.

## WordPress and shop hygiene

- Remove unused plugins and themes (deactivated code still runs
  exploits). Keep one admin account per person, strong unique password,
  two-factor on every admin. [judgment]
- Disable file editing from the dashboard and block XML-RPC if unused;
  see [WordPress](../playbooks/wordpress-build-maintain.md).
- Limit logins by rate; change the default `wp-admin` exposure only
  if the host supports a safe method.

## When the standard move is wrong

- Enforcing CSP on day one on a site with six marketing scripts breaks
  conversion tracking silently. On such a retrofit, report-only first;
  on a build of ours, enforced from the start.
- Preloading HSTS on a client domain whose staging subdomain has no
  certificate locks you out of it.

Guidance for marketers, not legal advice; check the primary source and note the
date read before acting.
