# Playbook: building in a CMS or no-code platform

Verified: 2026-12-14 (Webflow and Framer pages re-read).

**Trigger**: the client's site runs on, or will run on, Webflow,
WordPress, Framer or Shopify, and design must reach the
platform intact and stay editable.
**Inputs**: signed design (tokens, components), `landing-page-spec`,
`access-checklist`, plan name and renewal date.
**Output**: a build note: platform, plan, token map, page and
component map, editor roles, limits, restore point; attached to the
`landing-page-build`.

Tracking, limits and API facts per builder are in
[site builders](site-builders.md), [Shopify](shopify-store-setup.md),
[WordPress](wordpress-build-maintain.md); choose the platform with
[build choice](../frameworks/build-choice.md).

## Steps

1. **Read the plan, not the brochure.** Record the plan, page and CMS
   item limits, bandwidth, form limits and code placement. Done when
   each limit is a number or "unknown, check".
2. **Map tokens to the platform** (table below). Done when no raw value
   is typed into a page.
3. **Build components once, reuse everywhere:** symbols, blocks,
   sections, patterns. Done when a second page is assembled with no
   new styling.
4. **Model the content.** Collections or post types for anything that
   repeats (services, doctors, branches, products); fields named for
   editors. Done when a staff member can add an item with no layout
   knowledge.
5. **Build mobile first, then any second chosen language** as a real
   locale, not a translated copy. Done when both pass the same `qa-report`.
6. **Set editor roles.** Staff edit content only; a later design or code
   change is a new order (4rz). Done when a test editor cannot reach theme
   or code.
7. **Stage, test, restore point, then prepare for release.** See
   [staging and rollback](../frameworks/staging-and-rollback.md).

## Token and component map

- **Webflow:** variables for colour, size and spacing; classes and
  components for reuse; CMS collections for repeating content. Plan
  table read 2026-12-14: Starter 2 static pages, 1 GB, 50 form
  submissions, 50 CMS items and 20 collections, webflow.io only;
  Basic 300 static pages, 10 GB, unlimited submissions, custom
  domain, no CMS; the CMS plan 20,000 items and 40 collections.
  Which paid plan carries custom code is [unverified] (ticks lost
  in the text read). Details and API limits in
  [site builders](site-builders.md). [S202][S18901]
- **WordPress:** a block theme keeps design settings in `theme.json`
  (colour palette, font sizes, spacing, layout widths) and lets users
  customise styles in the Site Editor; templates are block markup.
  Build on a block theme or a child theme, not a heavy page builder,
  unless staff already use one. [S200][S201]
- **Framer:** styles, components and CMS collections, localisation, and
  its own hosting; a design tool that publishes. Custom code goes in
  Project Settings, Custom Code, per script, with a page choice and
  a run-once or every-visit choice (help page updated 19 November
  2026, read 2026-12-14). Placement slots and plan limits stay
  [unverified]. [S203][S18904]
- **Shopify:** an Online Store 2.0 theme: JSON templates wrap sections;
  sections hold blocks; the section's `{% schema %}` defines what the
  merchant can edit; `config/settings_schema.json` holds theme-wide
  settings such as colours and type. Put tokens in theme settings so
  merchants cannot break them. [S199]

## Decide: build, configure or leave it

- Reuse an existing section when it fits and staff must edit often;
  never sell a ready-made template as the site (4tj). [judgment]
- Build custom sections or theme code when the design system needs
  controls the template lacks, and the code is linted and walked by the
  accessibility check.
- Leave a platform's checkout or hosted forms alone; style only what
  the platform exposes.
- Move platform only when a requirement fails inside the plan and no
  campaign is running; plan redirects first. See
  [schema and redirects](../frameworks/structured-data-redirects.md).

## How this agent gets the result

- The agent has no Webflow, WordPress, Framer or Shopify
  editor. Builds are made by the client's staff, an agency
  developer, or the web-developer's staging environment where one
  exists, working from the agent's written spec: token map, section
  list, field names, copy, states and QA list.
- It can inspect the live result (`site_look`, `site_survey`,
  `site_speed`) and read platform APIs where a linked platform is
  granted read access.
- Publishing or any live change waits for the client's release (release level,
  LEDGER 4a).

## Choosing

- Webflow: fits a designer-led site where staff edit collections;
  check the plan table first (Starter has no custom domain).
- WordPress block theme: fits a client with editors, many content
  types and a need to own hosting; costs updates and security work.
- Framer: fits a short design-led site; misfit for logic you control.
- Shopify: fits any shop that sells; leave checkout alone.
- Choose by the first limit the brief hits: pages, CMS items, code
  placement, bandwidth, API rate. [judgment]

## Failure modes

- Design drift: staff paste colours into the editor. Catch: lock
  global styles and tell the client how to check them.
- Over-wide CMS model: 40 fields no editor understands. Catch: an
  editor completes a new item in under 10 minutes unassisted.
- Page-builder bloat: the runtime script exceeds the budget. Catch:
  [performance budget](../frameworks/performance-budget.md).
- Arabic as machine translation of a template. Catch: `arabic-editor`
  review and RTL pass.
- Plan limit hit after launch: items, pages, bandwidth. Catch: step 1.

## Worked example: Sahaab Skin Clinic

The WordPress site is English only. Plan: a block theme with a
`theme.json` palette from the audited tokens, six patterns (hero,
doctor card row, treatment grid, FAQ, form block, footer), a Doctors
post type with five fields, each chosen language as its own folder,
editors limited to content, a backup before the switch, hand-over
notes for Faisal. The booking page is built first as a landing
page; see the [clinic build](../examples/clinic-landing-page-build.md).
