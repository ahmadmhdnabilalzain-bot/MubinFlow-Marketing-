# Engineering index (unit F4): front end, back end and platforms

Verified: 2026-12-13

Read this first for any build that needs code beyond a theme or a
builder. Start with the playbook, then open the file for the layer you
are touching. Each file ends with a "Choosing" part: which brief the
option fits, which it does not, and why. State why the chosen option
fits this brief and why the near ones do not.

Our builder installs only the packages on its list. A tool here that is
not on it is for the client's own repository and developer.

## The job, brief to hand-in

- [Engineering build, brief to hand-in](engineering-build-to-handoff.md):
  read first; it orders the steps and holds the quality gate and the
  engineering note.
- [Rimal order flow](rimal-order-webhook-email.md): worked example of a
  lost and doubled order email, fixed with a webhook receiver.
- [Safina booking app](safina-booking-app-engineering.md): worked example
  of a booking site with sign-in, a database, payments and offline
  check-in.

## Front end

- [Modern CSS](modern-css.md): layers, container queries, subgrid,
  `:has`, nesting, anchor positioning; read for a cascade fight or a
  component that must work in any column.
- [TypeScript for sites](typescript-for-sites.md): read to set up
  types, the strict flags, and data parsing at the network edge.
- [React and Next.js](react-and-nextjs.md): read for an app-like site,
  server against client components, caching, server functions.
- [Astro and Svelte](astro-and-svelte.md): read for content sites with
  islands, content collections, Svelte state and SvelteKit.
- [Build tools](build-tools.md): read for Vite, packages, the
  clean install, secrets in environment variables, bundle size.
- [Testing and CI](testing-and-ci.md): read for unit, end-to-end and
  visual tests and a GitHub Actions pipeline.

## Platforms and back end

- [Shopify Liquid and Hydrogen](shopify-liquid-hydrogen.md): read for
  theme code, sections and blocks, Theme Check, headless Shopify.
- [WordPress theme code](wordpress-theme-code.md): read for block
  themes, `theme.json`, custom blocks, escaping and nonces.
- [Headless CMS modelling](headless-cms-modelling.md): read to model
  content, Arabic and English fields, previews, access.
- [APIs and webhooks](api-and-webhooks.md): read for timeouts, retries,
  signatures, idempotency and lost or doubled events.
- [Serverless and databases](serverless-and-databases.md): read for
  functions, choosing a database, row-level security, indexes.
- [File upload](file-upload.md): read for formats, size limits, checks,
  private storage and scanning of visitor files.
- [Auth](auth.md): read for passwords, sessions, OAuth, passkeys and
  UAE PASS.
- [Email templates](email-templates.md): read for MJML, rendering in
  clients, SPF, DKIM, DMARC and bulk rules.
- [AI features](ai-features.md): read before adding a chat assistant,
  AI search or drafting to a client site.
- [PWAs and offline](pwa-and-offline.md): read for installable sites,
  service workers and offline pages.

## Tool in this unit

- `scripts/webhook-check.mjs` with its test: checks a captured
  webhook delivery against its signature, the raw body and the replay
  window. Read it, then write its check into the workspace as a test.

## Beside this unit

The creative web files (3D, motion, award sites, performance) are
written by other units; link to them by name, do not repeat them.
