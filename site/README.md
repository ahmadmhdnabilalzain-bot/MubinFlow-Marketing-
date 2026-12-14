# MubinFlow - Marketing: public site

A static, two-language site (English at `/en/`, Arabic at `/ar/`). Its
own project: not part of the pnpm workspaces, imports nothing from
`apps/web`. Stage now: hero only (home page), awaiting its cold review.

## Stack, in a line

Plain Node build script, hand-written CSS, no framework and no client
script. Output is static files for a CDN host (Cloudflare). See
`docs/site-design/04-decisions.md` once written.

## Commands

    cd site
    npm ci            # the two self-hosted font packages
    npm run build     # writes dist/
    npm run preview   # serves dist/ on :4173 (PORT to change)

## Links to the product

Buttons link to `/sign-up` and `/sign-in` on the same domain (the
product's pages, outside this project). The preview server answers a
stub there. The family bar links to https://mubinflow.ae.

## Build settings

- `SITE_URL`: absolute origin for hreflang links (default: relative).
- `CONTACT_EMAIL`: shown on the contact page when set.
- `WITH_FOOTER=1`: adds the footer (off in the hero-only stage).

Pages carry `noindex` until the owner decides otherwise.
