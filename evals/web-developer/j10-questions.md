# Questions (J10, web quality depth): web-developer

Answer from the pack alone. Each shows the expected answer and file.
Level: basic, senior or expert. Selection questions are marked.
Files are under skills/web-developer/library/j10/.

### Q1
Level: basic. Why is a nonce policy better than a host allowlist?

Expected: A nonce trusts one tag; an allowlist trusts everything the
  host serves, which is how allowlists are bypassed.

File: csp-and-hardening.md


### Q2
Level: basic. Why must a CSP be sent as a header, not a meta tag?

Expected: `frame-ancestors` and reporting do not work in a meta tag.

File: csp-and-hardening.md


### Q3
Level: senior. What is the safe roll-out for a new CSP?

Expected: Send it as Report-Only with a `report-to` endpoint, read a
  week of reports, fix or remove old tags, then enforce and keep
  reporting.

File: csp-and-hardening.md


### Q4
Level: expert. A nonce policy is added to a page that a CDN caches for
  ten minutes. What goes wrong?

Expected: The nonce repeats for every visitor, so it is effectively
  public; a nonce and a cached page cannot share one response.

File: csp-and-hardening.md


### Q5
Level: expert. When does SRI fit and when not?

Expected: It fits a script or style at a fixed URL on a CDN; it does
  not fit tag-manager or pixel scripts, which change by design.

File: csp-and-hardening.md


### Q6
Level: basic. Which cache header suits a file with a hash in its name?

Expected: `public, max-age=31536000, immutable` (a year).

File: edge-caching.md


### Q7
Level: expert. Which responses does Cloudflare not cache by default?

Expected: `private`, `no-store`, `no-cache` or `max-age=0`, any
  `Set-Cookie`, and any method other than GET.

File: edge-caching.md


### Q8
Level: expert. Public pages never hit the cache though the rules look
  right. What do you check first?

Expected: A `Set-Cookie` on the response (a plugin setting a session
  cookie); find it with `curl -sI` and remove it from public pages.

File: edge-caching.md


### Q9
Level: expert. Why can `s-maxage` break a stale-while-revalidate plan?

Expected: It carries the semantics of `proxy-revalidate`, so a shared
  cache must not serve stale without revalidating.

File: edge-caching.md


### Q10
Level: senior. Which routes of a shop are bypassed at the edge?

Expected: Cart, checkout, account and admin routes; cache only
  anonymous ones.

File: edge-caching.md


### Q11
Level: basic. Which two readers does the pack test first, and why?

Expected: NVDA with Chrome on Windows (free) and VoiceOver with Safari
  on Mac and iPhone; they are the free, common pairs.

File: screen-reader-tests.md


### Q12
Level: expert. What does an automated scan miss that a reader pass
  finds?

Expected: Wrong order, lost focus after a dialog, confusing or
  repeated announcements; scans find missing names.

File: screen-reader-tests.md


### Q13
Level: expert. A record says "screen reader tested, passed". What is
  missing?

Expected: Reader, version, browser, step and result; a pass that does
  not name the combination is not a test.

File: screen-reader-tests.md


### Q14
Level: senior. How is an English phrase inside an Arabic page made to
  read correctly?

Expected: Give it its own `lang="en"` so the voice switches; the page
  `lang` is `ar`.

File: screen-reader-tests.md


### Q15
Level: basic. What is the litmus test for config correctly kept out
  of code?

Expected: The repository could be made public now without exposing a
  credential.

File: secrets-and-config.md


### Q16
Level: expert. Why are `ARG` and `ENV` wrong for a build token?

Expected: They stay in image layers and history; use a build secret
  mount read from /run/secrets during that step.

File: secrets-and-config.md


### Q17
Level: expert. A key was committed and then deleted in the next
  commit. What is the first step and why?

Expected: Revoke or rotate at the provider; deleting the commit does
  not un-leak it; then check logs from the leak date.

File: secrets-and-config.md


### Q18
Level: expert. What goes wrong with a secret in a variable with a
  public prefix such as `VITE_`?

Expected: Such variables are shipped to the browser by design, so the
  secret is published.

File: secrets-and-config.md


### Q19
Level: senior. What weights does one gallery state for its judging?

Expected: CSS Winner: panel 80 percent, public votes 20 percent, 75
  percent total for an edge to Site of the Day; read other
  galleries' weights live, not from memory.

File: award-jury-model.md


### Q20
Level: expert. A jury pass scores usability 3 and mobile 3. What next?

Expected: Fix before entering (skip the intro, a phone hero, lighter
  media), re-score; enter only with the total strong and nothing
  below 3.

File: award-jury-model.md


### Q21 (selection)
Level: expert. A shop with accounts and a basket needs a CSP and
  caching. Which approach and why not the near ones?

Expected: Nonce plus strict-dynamic; cache assets and public pages,
  bypass cart and account. Not a host allowlist (accounts and user
  content), not caching all HTML (baskets shared).

File: csp-and-hardening.md


### Q22 (selection)
Level: senior. A one-page site on a builder that cannot set
  headers. Which hardening route?

Expected: No CSP; state it in the handover; keep few scripts, add SRI
  where possible, update, run steps 1, 2 and 5. Not a meta-tag CSP.

File: web-quality-to-handoff.md


### Q23 (selection)
Level: senior. A menu page can be 10 minutes stale; a price page
  cannot. Which caching for each?

Expected: Menu: short edge age with stale-while-revalidate. Price page:
  no edge cache or a very short age with revalidation.

File: edge-caching.md


### Q24 (selection)
Level: senior. A hospital contract names JAWS. An information site has
  none. Which reader testing for each?

Expected: Contract: add JAWS (paid, needs the owner). Information site: NVDA
  and VoiceOver; JAWS is not justified.

File: screen-reader-tests.md


### Q25 (selection)
Level: senior. Ten services, four people, weekly rotation. Where do
  secrets live?

Expected: A vault with audit and rotation. Not the host settings alone,
  not a file in the repository with its key beside it.

File: secrets-and-config.md


### Q26 (selection)
Level: senior. A client wants a gallery entry and sales speed matters
  more. What do you advise?

Expected: Do the self-review only, enter nothing, or enter after speed
  and mobile pass; an effects-heavy intro can cost conversion.

File: award-jury-model.md


### Q27
Level: expert. What does `csp-check.mjs` fail on and what does it only
  warn about?

Expected: Fails: unsafe-eval, unsafe-inline without nonce or hash, wide
  sources, object-src not none, base-uri missing, no script source.
  Warns: allowlist only, no strict-dynamic, no frame-ancestors, no
  reporting.

File: csp-and-hardening.md


### Q28
Level: basic. How is an SRI hash made?

Expected: `openssl dgst -sha384 -binary file | openssl base64 -A`, then
  `sha384-` plus the result in `integrity`.

File: csp-and-hardening.md


### Q29
Level: senior. What does `npm audit --audit-level` change?

Expected: The exit-code threshold, not the report.

File: csp-and-hardening.md


### Q30
Level: expert. Why is no ARIA better than bad ARIA?

Expected: A wrong role or state misleads the reader more than a native
  element's plain behaviour; use native first (APG).

File: screen-reader-tests.md
