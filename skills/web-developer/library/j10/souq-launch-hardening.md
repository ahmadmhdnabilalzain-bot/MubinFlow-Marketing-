# Example: Souq Baraka, shop launch hardening (fictional)

Verified: 2026-12-14. Souq Baraka is an invented Dubai home-goods shop
on a headless storefront behind Cloudflare. No real client.

## Brief

Launch in three weeks. Pixel, chat widget and payment page. The
developer asks for a CSP, fast pages and an accessibility pass.

## What was done

1. Inventory: 4 scripts from other hosts; a session cookie set on every
   page by a plugin.
2. Secrets: the payment key was in a front-end variable. It moved to
   the server and was rotated; `.env.example` added.
3. CSP: nonce plus `strict-dynamic` from the storefront server; the
   chat widget loaded through the tag manager. Report-only for 7 days;
   two old tags were removed. `csp-check.mjs` passed, one warning
   (reporting kept on) explained.
4. Caching: assets a year and `immutable`; public category pages 5
   minutes at the edge; `/cart`, `/checkout`, `/account` bypassed. The
   session cookie was removed from the public pages so they cached.
5. Screen reader: NVDA with Chrome and VoiceOver on iPhone found an
   unnamed basket icon button and a dialog that left focus behind;
   both fixed. JAWS not run (needs the managing-director agent).

## Why the near options were not used

- Host allowlist CSP: the shop has accounts; one trusted host that
  serves user content would defeat it.
- Caching all HTML: baskets would be shared between people.
- Automated scan only: it would not have found the lost focus.

## Result and gap

Passes the gate. Gap listed: JAWS untested; the audience's device mix
was not known.

## Choosing

- **Nonce with strict-dynamic, or a host allowlist**: nonce for a shop
  with accounts and a tag manager; allowlist only for a static site with
  one or two script hosts.
- **Cache public pages, or none**: cache category and content pages at
  the edge; bypass cart, checkout and account; remove the session
  cookie from public pages so they can cache.
- **Scan only, or add a screen reader**: add one; a scanner misses lost
  focus and unnamed buttons.
- **Does not fit**: a brochure site on a builder that cannot set
  headers; run the inventory, secrets and screen-reader steps only.
