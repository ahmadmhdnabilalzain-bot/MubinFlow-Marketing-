# Web quality depth, brief to hand-in

Verified: 2026-12-14

**Trigger**: a site is nearly built and needs hardening, caching, a
screen-reader pass and a clean secrets handover before launch, or an
audit asks for them. Files for each step are in [index](index.md).

## Steps

1. Inventory: list the host, CDN, scripts from other hosts, forms,
   logins, keys and environments. Output: one table.
2. Secrets: apply [environments and secrets](secrets-and-config.md);
   list each key with owner, scope and rotation date.
3. Headers: build the policy and check it against the rules in
   [CSP and hardening](csp-and-hardening.md). A build of ours enforces
   it from the first deploy: site QA fails a report-only header.
4. Caching: write the route table in [edge caching](edge-caching.md);
   check the response headers of each route.
5. Assistive technology: print the tree and tab through each template
   (see [screen-reader tests](screen-reader-tests.md)); list the reader
   pass as not run.
6. Retrofit of a client's site with third-party tags only: hand the client
   the report-only steps; they run the week and enforce (4rz).
7. If an award entry is wanted, do the jury pass in
   [award jury model](award-jury-model.md).
8. Write the Engineering note and hand over.

## Quality gate

- `csp-check.mjs` passes and our build enforces the policy (a retrofit is
  the client's to enforce, 4rz).
- Cache table matches live headers; no cart or login page cached.
- Tree and keyboard record per template; faults fixed or listed.
- No secret in code, bundle, image or ticket; rotation dates set.
- The note below is filled.

## Engineering note

Host and CDN; policy value and what it does not cover; cache table;
readers not run; keys and owners; what the host would
not allow.

## Misfit

Do not run it for a one-page brochure on a builder that cannot set
headers: do steps 1, 2 and 5 only and say why the others are skipped.

## Choosing

- **Full run, or the short run**: the full eight steps for a shop, a
  booking site or any site with accounts or third-party scripts; the
  short run (inventory, secrets, tree and keyboard) for a brochure site on a
  builder that cannot set headers.
- **Report-only, only on a retrofit**: an existing site's unlisted tag
  shows up in a week of reports; our own builds enforce at once.
- **Award entry**: only after the jury pass; see
  [award jury model](award-jury-model.md).
- **Trap**: a cache table that does not match live headers; check the
  response headers on each route.
