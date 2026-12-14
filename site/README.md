# MubinFlow - Marketing: public site

A static, two-language site (English at `/en/`, Arabic at `/ar/`). Its
own project: not part of the pnpm workspaces, imports nothing from
`apps/web`. Seven pages per language plus a language chooser at `/`.

## Stack, in a line

Plain Node build script, hand-written CSS, no framework and no client
script. Output is static files for a CDN host (Cloudflare). See
`docs/site-design/04-decisions.md`.

## Commands

    cd site
    npm ci            # the two self-hosted font packages
    npm run check     # static checks on dist/ (after build)
    npm run build     # writes dist/
    npm run preview   # serves dist/ on :4173 (PORT to change)

## Links to the product

Every Start button uses one URL, `SIGN_UP_URL` (default `/sign-up`),
and sign in uses `SIGN_IN_URL` (default `/sign-in`): placeholders for
the product's pages, outside this project. The preview server answers a
stub there. The family bar links to https://mubinflow.ae.

## Build settings

- `SITE_URL`: absolute origin for hreflang links (default: relative).
- `CONTACT_EMAIL`: shown on the contact page when set.
- `SIGN_UP_URL`, `SIGN_IN_URL`: where Start and Sign in lead.

Scripts in `scripts/` (need playwright-core, `PW_CORE` path, and a
running preview): `shots.mjs`, `hero-shots.mjs`, `measure.mjs`
(size and contrast of every text node), `axe.mjs` (`AXE` path).

Pages carry `noindex` until the owner decides otherwise.
