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

## Replacing parts with a script later

Each section is one mount point: `<section id="name" data-mount="name">`
(home: hero, steps, prices, team, rights, rules, trust, close; other
pages: head, steps, prices, about, routes, doc, trust). The markup
inside is the fallback and stays correct without script. A module
finds `[data-mount="hero"]` and takes it over.

To add a bundled script, put the bundle at `public/js/main.js` (and any
chunks beside it). The build copies `public/js/` to `/assets/js/` and
adds `<script type="module" src="/assets/js/main.js">` to every page.
`check.mjs` accepts only that one same-site form: no inline script.
The CSP in `public/_headers` and `serve.mjs` already allows
`script-src 'self'`; it forbids inline script and inline style.

## Build settings

- `SITE_URL`: absolute origin for canonical, sitemap, share tags and
  JSON-LD (the sitemap and robots.txt are written only when set).
- `CONTACT_EMAIL`: shown on the contact page when set.
- `SIGN_UP_URL`, `SIGN_IN_URL`: where Start and Sign in lead.
- `CONTACT_URL`: the contact form (default: the mubinflow.ae form).
- `INDEXABLE=1`: pages say `index,follow` (default `noindex,follow`).
- `PRODUCTION=1`: the build needs `SITE_URL`; `check.mjs` then fails on
  any noindex. Launch is `PRODUCTION=1 INDEXABLE=1 SITE_URL=... build`.

Scripts in `scripts/` (need playwright-core, `PW_CORE` path, and a
running preview): `shots.mjs`, `hero-shots.mjs`, `measure.mjs`
(size and contrast of every text node), `axe.mjs` (`AXE` path).

Pages carry `noindex` until the owner decides otherwise.
