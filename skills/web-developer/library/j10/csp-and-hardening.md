# CSP and security hardening

Verified: 2026-12-14 (MDN, web.dev, OWASP pages read; script run here).
Re-read 2026-12-14 and settings checked line by line against the
pages: MDN CSP guide, web.dev strict CSP, Permissions-Policy, npm
audit, SRI [S20620][S20621][S20622][S20623][S20624].

Use when: a site needs a Content Security Policy (CSP), a header review,
third-party script control or a dependency audit. Not for: form abuse
(see [form spam](../../frameworks/form-spam-controls.md)); the short
header table is in [security basics](../../frameworks/security-basics.md).

Map: the policy from "Build a strict policy"; roll-out from "Enforce,
and report-only to debug"; scripts from other hosts from
"Third-party scripts"; other headers from "Other headers"; the choice
from "Choosing".

## Build a strict policy

- Rule: trust scripts by nonce or hash, not by host. A basic strict
  policy is `script-src 'nonce-{RANDOM}' 'strict-dynamic'; object-src
  'none'; base-uri 'none'`. The nonce is new on every response. [S8601]
- Why: a host allowlist trusts everything that host serves, which is
  how allowlists get bypassed. A nonce trusts one tag, and
  `'strict-dynamic'` lets that tag load the scripts it needs. [S8601][S8603]
- Starting point for a marketing site on a host that can set headers:
  nonce plus `strict-dynamic`, `object-src 'none'`, `base-uri 'none'`,
  `frame-ancestors 'none'`, `report-to`. [S8600][S8601]
- A hash policy fits a static page whose inline script never changes:
  `'sha256-...'` of that exact script. Any edit changes the hash. [S8601]
- Depart when: the host cannot make a nonce per response (pure static
  hosting): use hashes, or accept a looser policy and say so in the
  handover. Also depart when a tag manager must inject tags: see
  "Third-party scripts".
- Trap: a nonce reused across responses, or placed in a cached page,
  is public; cache and nonce cannot share one page. [judgment]
- Trap: `'unsafe-inline'` beside a nonce is ignored by modern browsers
  but is added for old ones; alone it defeats the policy. [S8600][S8601]
- Send it as a header, on every response, not only the main document.
  A meta tag is allowed for a static single-page app with no server
  control but "does not support all CSP features"; `frame-ancestors`
  and reporting are among those lost. [S8600][S20620]
- web.dev's basic strict policy is `script-src 'nonce-{RANDOM}'
  'strict-dynamic'; object-src 'none'; base-uri 'none';` and it adds
  that the basic form "needs some tweaks" for Safari and older
  browsers; read its fallback section before launch. [S20621]
- `frame-ancestors 'none'` unless the page must be embedded; a tag
  list there takes only schemes, hosts and `'self'`. [S20620]

## Enforce, and report-only to debug

A site we build ships an enforced policy from the first deploy: our own
scripts are hash-pinned, no third-party script is placed, and the same
policy is the page's meta policy and the `Content-Security-Policy` header
(`_headers` and `.htaccess`, with `frame-ancestors 'none'`). The site QA
gate fails a build with no enforced header policy. Report-only is a
debugging step, used only on an existing client site that already loads
third-party tags, or to find what a change broke:

1. Send `Content-Security-Policy-Report-Only` with the same value and a
   `report-to` endpoint. [S8600]
2. On a client's site the client reads the reports (4rz) [judgment]; group by
   blocked URL; most are extensions, which you ignore, and old tags,
   which you fix or remove.
3. Switch to enforcing. A report endpoint, where kept, is the client's own.
   [S8603]
- MDN's current advice: declare an endpoint with the
  `Reporting-Endpoints` header (`csp-endpoint="https://.../csp"`), name
  it in `report-to`, and keep the deprecated `report-uri` as well
  "until report-to is supported in all browsers". The two use
  different report formats. [S8600][S20620]
- Trap: enforcing on an existing site with tags nobody listed; the first
  sign of a break is a client message that the form is dead. On a site
  of ours the policy is tested before launch, so this does not arise.

## Third-party scripts

- A tag manager, pixel and chat widget all inject script. With
  `strict-dynamic` a nonce on the tag-manager loader lets it load its
  children; without it, every vendor host must be listed. [S8601]
- Subresource Integrity (SRI) for a file at a fixed URL on a CDN:
  `integrity="sha384-..." crossorigin="anonymous"`. The browser blocks
  a changed file, which is the defence against a hijacked CDN. [S8602]
- SRI does not fit tag-manager or pixel scripts, which change by
  design. [S8602]
- Keep a list: URL, purpose, owner, date added, hash or none. Remove
  what nobody can justify.

## Other headers

- `Permissions-Policy`: switch off features the site never uses
  (camera, microphone, geolocation), per directive. The set is
  [judgment]; the syntax is [S8604]. Form: `Permissions-Policy:
  camera=(), microphone=(), geolocation=(self)`; `()` switches the
  feature off everywhere, `self` allows the same origin only, `*`
  all origins. An optional `;report-to=<endpoint>` follows each
  allowlist. [S20622]
- Cookies, HSTS, `nosniff` and referrer values are in
  [security basics](../../frameworks/security-basics.md).

## Dependencies

- The registry audit (npm's) asks for known vulnerabilities in the
  lockfile; it needs a lockfile. By default it exits non-zero if any
  vulnerability is found. [S20623] In CI set `--audit-level` to the
  lowest level that should fail the build; the option changes the exit
  code, not the report. [S8619]
- Its signature check covers the registry signatures of what you
  installed. [S8619][S20623]
- Rule: fix by upgrade; override a transitive package only with a note
  of why and when to remove it. A finding in a dev-only tool that
  never ships is a lower priority than one in the shipped bundle.
  [judgment]

## Ran here

- `scripts/csp-check.mjs`, tried on a weak policy, printed `FAIL
  object-src not 'none'`, `FAIL base-uri missing`, three warnings and
  exit 1. Its test passes (4 cases).
- An SRI hash (base64 of the SHA-384 digest of the file) gave a `sha384-...`
  string of the form [S8602]
  expects; the page allows the prefixes sha256, sha384 and sha512.
  [S20624] Not tried: a live report endpoint; the registry audit (no project).

## Choosing

- Nonce plus `strict-dynamic`: a site on a host or edge function that
  can set a header per response. Misfit: a page served as one static
  cached file, since the nonce would repeat.
- Hash-based: a static landing page with a few fixed inline scripts.
  Misfit: pages whose inline script is built per visitor.
- Host allowlist: only as a stopgap with a named tag list and a plan to
  move; weakest, since a listed host is trusted whole. Misfit: any site
  that stores user content or has a login.
- No CSP: a brochure page on a builder that cannot set headers; state
  it in the handover and put the controls that remain (few scripts,
  SRI, updates).

## Quality gate

- `csp-check.mjs` passes on the enforced policy; warnings are explained.
- On our own site's retrofit with third-party tags, a report-only week is
  on record and triaged (a client runs theirs, 4rz); a build of ours has none,
  it is enforced.
- Every third-party script is in the list with an owner.
- Audit threshold set in CI; the last run is attached.
- The handover states what the host would not allow.
