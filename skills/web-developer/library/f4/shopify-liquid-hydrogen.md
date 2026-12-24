# Shopify themes in code: Liquid, sections, Hydrogen

Verified: 2026-12-13 (Shopify developer documentation read). The 25
sections and 50 blocks limit was read again on 2026-12-14 (S16102).

Use when: a Shopify store needs a custom section, a theme change in code, a
speed fix in Liquid, an app-free feature, or a decision between the theme and a
headless front end. Not for: store set-up, payments and markets (see
[Shopify set-up](../../playbooks/shopify-store-setup.md),
[UAE commerce](../../frameworks/gulf-commerce.md)).

Map: Liquid from "Liquid"; sections and blocks from "Sections and
blocks"; checks from "Theme Check"; headless from "Hydrogen and the
Storefront API"; the choice from "Choosing".

## Liquid

- Rule: Liquid is Shopify's template language: objects hold store data
  (`product`, `collection`, `cart`), tags control flow, filters change
  output. The Shopify reference extends the open-source Liquid with
  store-specific tags, filters and objects. [S5428]
- Starting point: keep logic out of templates. Compute once with
  `assign` at the top of a snippet, render with `{% render 'card',
  product: product %}`. Use `render`, not the old `include`, because
  `render` isolates variables. [judgment]
- Speed: Liquid runs on the server on every uncached request, so a
  loop inside a loop over large collections costs time. Paginate
  (`{% paginate collection.products by 24 %}`), avoid nested
  `for` over all products, and never fetch all products to find one.
  [judgment]
- Trap: images. Use `image_url` with a width and the `image_tag` filter with
  `sizes` and `loading`; a hero image keeps `fetchpriority="high"` and no
  lazy-loading (see [media and fonts](../../frameworks/media-and-fonts.md)).
- Trap: Arabic and English. Put every visible string in the locale
  files and read it with `{{ 'key' | t }}`; never hard-code text in a
  section. Use `request.locale.iso_code` and `dir` on `<html>`.
- Trap: money. Format with `money` filters; the shop's currency and the
  customer's market currency differ (AED against other markets).

## Sections and blocks

- Rule: a section is a Liquid file with a `{% schema %}` JSON that
  declares settings, blocks and presets. JSON templates and section
  groups can render up to 25 sections, and each section up to 50
  blocks. [S5429]
- Schema rules: `max_blocks` caps blocks per section; `presets` make a
  section addable in the editor; settings have types and defaults.
  [S5430]
- Theme blocks (files in `/blocks`) are reusable and may nest; a theme
  can hold at most 300 theme blocks, counting every file in the
  folder. [S5431]
- Starting point: one section per merchant-controlled region (hero,
  feature row, FAQ), blocks for repeating items, settings for colour
  scheme and spacing choices, not free-form values. [judgment]
- Trap: a section with 30 settings. The merchant gets lost; offer 6
  to 10 and a colour scheme. [judgment]
- Trap: `max_blocks` forgotten, then a merchant adds 40 slides to a
  carousel that loads 40 images. Cap it.
- Trap: JavaScript that assumes the section is on the page at load.
  Sections re-render in the editor; listen for the theme editor's
  section load events and make scripts re-initialisable.
- Trap: app blocks. Apps add code that can slow the page; see
  [vet an app](../../playbooks/vet-app-or-plugin.md).

## Theme Check

- Rule: run Theme Check (the Shopify CLI linter for themes) on every
  change; it flags Liquid errors, performance and accessibility
  issues. [S5434]
- Starting point: `shopify theme check` in CI, fail on errors, review
  warnings in the pull request. Use `shopify theme dev` against a
  development store, never the live theme.
- Trap: editing the live theme directly. Duplicate it, work on the copy,
  preview, then publish; keep the old theme as the rollback (see
  [staging and rollback](../../frameworks/staging-and-rollback.md)). A theme
  goes live on agent sign-off or a code gate, after the client approves its
  own steps.

## Hydrogen and the Storefront API

- Rule: Hydrogen is Shopify's headless toolkit: commerce primitives
  (Storefront API client, cart, variant selection, filtering,
  analytics, routes) added to a framework you already use, which owns
  routing and rendering. Shopify's page says to start from a working
  storefront on React Router or Next.js, and names Nuxt, Astro and
  SvelteKit as frameworks it works with. [S5432][S17701]
- Version: Hydrogen is versioned like the API (YYYY.M.patch). Read
  2026-12-14: npm `latest` is 2026.10.4 (published 2026-12-01), and
  the 2026-04 line is at 2026.4.9. The 2026-10 docs split from
  "Legacy Hydrogen" (2026-04 and earlier), which Shopify says to
  migrate from; the package exposes `/react` and `/vue` bindings and
  needs Node 22.12+ or 24. Pin the exact version and read the
  migration page before moving a 2026-04 store. [S17701][S17702]
- Trap: older notes and tutorials describe the Remix-based Hydrogen;
  check a tutorial's version before copying code. [S17701]
- The Storefront API serves the buyer-facing data; buyer traffic is not
  rate-limited there, and it applies its own stated limits. The Admin
  API is limited by calculated query cost against a bucket, so batch
  and cache admin reads. [S5433]
- Starting point: stay on the theme unless a requirement forces
  headless: a custom experience the theme cannot express, a 3D
  configurator, a very high traffic launch, or one front end across
  several back ends.
- Trap: headless drops what a theme gives free: checkout customisation
  hooks, app blocks, the theme editor, the SEO defaults and the
  merchant's ability to change layout. Price the rebuild of each.
- Trap: caching. A headless storefront decides its own cache rules
  per query (see [React and Next.js](react-and-nextjs.md)); stale
  stock or price is a refund problem.

## Choosing

- Theme with sections: fits most UAE retail, F&B and service shops;
  the merchant edits layout; fast to ship. Misfit: a site that must be
  one design across a store, a configurator and an app.
- Theme plus a custom section or block: fits a unique landing block,
  a size guide, a bilingual banner. Misfit: logic that needs a
  database (use an app or a function).
- Hydrogen or another headless front end: fits a brand with a
  development team, a rich 3D or editorial front end, very high
  traffic. Misfit: a merchant who edits the site daily and has no
  developer on call.
- App instead of code: fits a commodity need (reviews, back-in-stock);
  vet weight and data use first.

## Quality gate

Done when Theme Check passes with no errors; every string is in a locale file in
both languages; sections cap their blocks; the work was done on a duplicate
theme and previewed at [every width of the
list](../../playbooks/eight-widths.md) (320, 390, 768, 1024, 1440, 1920 px and a
phone held sideways); and the rollback theme is named in the hand-over.
