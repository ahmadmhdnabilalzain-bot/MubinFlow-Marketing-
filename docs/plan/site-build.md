# website-build: the whole site (W-SITE-BUILD design)

## The one rule
The builder places words; it never writes them. The seat returns a
design (JSON and CSS), never HTML. Code renders every page from the
design and the signed words. So the copy cannot be rewritten, and the
Arabic site is the same design filled with the Arabic copy.

## Reused as it is
- Blocks and assembler: `data-mf-block`, `web-assemble.mjs` (90 blocks,
  no-script fallback, hashed runtime, CSP).
- Technical layer: canonical, meta, JSON-LD, sitemap, robots, llms,
  404 (`site-layer*.mjs`); hardening: fonts, icons, pictures, headers
  (`site-harden.mjs`); form handler (`site-form-bind.mjs`).
- Gates: bans, owner terms, answer blocks, site QA, SEO and GEO, lab.
- Arabic UI lines: the gated client line store and repository Arabic.

## Gaps closed
- One page only; no page list; no language pair; no hreflang pair.
- QA opens only `index.html` at the root: it now takes any page.
- One runtime file name per folder: now one per page.

## Stages
0. Inputs (code, no cost). Page list and languages from the signed
   `website-brief`; words from `website-copy`; concept, design board,
   visuals, screens, wordmark from the order. A missing page, or
   English and Arabic with different section counts, stops here.
1. System (1 seat call, once per site): accent use, density, signature
   scene block, motion choices, section rhythm and site CSS, from the
   concept and design board. Code owns tokens (contrast-checked),
   grid, both scripts, header, footer, navigation, language switch.
2. Page plan (1 call per page, in parallel): for each copy section a
   layout from the library, a screen, a block, and page CSS.
3. Render (code): `en/` and `ar/` (`index.html`, `<page>.html`); the
   root sends to `/en/`. Logical properties mirror Arabic. Screens are
   never mirrored. Contact page: the brief's form, bound to the handler.
4. Assemble per page, technical layer over all pages (titles,
   descriptions, hreflang pairs, structured data), harden once. WebP
   screens go in as PNG so phones get sized AVIF and WebP.
5. Gates on every page in both languages, the flow's SEO and GEO page
   gates included, so a refusal is met here; repair.

## Repair and restart
- Every seat answer is cached in `site-work/` beside the order, under
  the hash of what was asked; each round's faults are written there. A rerun,
  a crash or a held review pays nothing twice.
- Faults are grouped by page (or system). Only those units are asked
  again, once, with all their faults. Good pages are not re-asked.
- Copy faults (answer block, banned words, claims, a title,
  description or paragraph repeated on two pages) stop the build before
  any seat is paid and name `website-copy`: the builder changes no word.
- 4ua hold: all drafts are made and cached, then the step reports
  held. Nothing final is written; the hold is not touched.

## Motion and 3D
- Chosen by the system from an allow list, per concept.
- 3D: one WebGL scene block on the home hero only; product screens in
  a CSS 3D device frame that turns with scroll (no script, no bytes).
- Motion: CSS scroll-driven reveals, pinned and path blocks, a view
  transition on the language switch.
- Reduced motion: all of it off, final state shown. No script: every
  word and screen is in the HTML.
- Phone: text and screens paint first (HTML and CSS); the runtime is
  deferred; scenes start after paint and pause off screen.
- `website-motion` (a film) is not needed for a concept whose motion
  is blocks and CSS. A concept that names a film keeps the named gap;
  its maker joins by `deps['website-motion']`.

## Against generic results
- The concept's palette, hero treatment and motion line drive stage 1.
- Code checks: no layout twice in a row; no two pages with the same
  section sequence; card grids once per page at most; every concept
  screen shown; home carries the signature scene.
- A person's eye: the creative director's review (exists).

## Time and cost per site (5 pages, 2 languages)
- Calls: 6 units x five-step loop. Arabic costs no extra call.
- Estimate USD 2 to 6, 10 to 20 minutes (seats in parallel about
  5 minutes; Chromium gates about 1 minute a page). Target 30 minutes.
  These are estimates until the lead's paid run measures them.

## What website-copy must hold
- In both languages: `## ` section headings, the same number in each; a
  40 to 60 word paragraph under the first heading and each `## `.
- Arabic opens with its own `# ` line. Home may end `---` then footer.
- Plain prose is read (heading taken from the copy), but the answer
  block gate still applies.

## Inner pages (composed in code, no design seat)
`tools/lib/site-build/pages/`. `kind.mjs` picks: a product named in the
first screen, the contact page, `/about`, Privacy and Terms.

- Product: its own opening (lit desk, or the app window where captures
  are filed), then one scene per section with one screen.
- Contact: `contactForm` of website-copy holds every word; without it
  the build refuses. Fields: name, e-mail, subject, message, consent.
- About: the Vision must be worded as an aim.
- Privacy, Terms: the filed text unchanged, with a contents list.
- One left and right edge: sections pad `max(1.25rem, 50% - 38rem)`,
  the header's 76rem column.
- Server part (Cloudflare): `packages/site-deploy/src/adapters/
  cloudflare-site.ts`, counts in D1, events from measurement-plan. The
  build writes its configuration to `<out>.server.json`.
- Form: a limit per connection (`LIMIT`); delivery by the `send_email`
  binding (`EMAIL`) to `SITE_FORM_INBOX`, from `MAIL_FROM`. Sending is
  off until `MAIL_SENDING=on`. A failed send is held and retried hourly;
  our team is told at day 5 and it is deleted within 7 days.
- Held requests are encrypted, one key each in KV (`HOLD_KEYS`), because
  D1 Time Travel can restore a deleted row for up to 30 days.
- Counted clicks: one cap for the whole site (`CLICKS`), no address.

### To set on the Cloudflare account (nothing is set up yet)
1. Verify our mailbox as a destination address (free on every plan).
2. Onboard a SUBDOMAIN for Email Sending, e.g. `send.<domain>`, and use
   it for `MAIL_FROM`. It adds records under that subdomain only.
3. Bind `EMAIL`, `LIMIT`, `CLICKS`, `COUNTS` (D1), `HOLD_KEYS` (KV); add
   an hourly cron trigger.

**Warning, mail the domain already receives:** do not turn on Email
Routing for it: that replaces its MX records. Do not onboard the main
domain itself for sending: if it has no DMARC record Cloudflare adds
`p=reject`, which can get mail from other senders of the domain refused.
The send binding was not tried against a real account; local proofs
stand in for it.

- Going live: the build lists what is missing (`SITE_APP_URL`,
  `SITE_FORM_INBOX`) in `golive-needs.json`; `golive.ts` refuses.

### Prove it
    node --import tsx lab/w-site-build/pages-shots.mjs <work> <shots> \
      insurance-brokers,marketing,about,contact,privacy,terms
    node lab/w-site-build/pages-form.mjs <work>/build
    node packages/site-deploy/proof/site-worker.mjs
    node packages/site-deploy/proof/site-inbox.mjs
    LIGHTHOUSE_DIR=<dir> node lab/w-site-build/pages-lighthouse.mjs \
      <work>/build

### Still open
- `packages/site-deploy/scripts/deploy-form.mjs <out>.server.json` is the
  deploy step: a dry run unless `--apply`. It uploads the Worker with its
  bindings, creates the tables and sets the hourly job; sending stays off.
  Not done: the database and key store are created by hand, no route puts
  `/api/*` on the site's address, and no launch passes `formServer`.
- Arabic Brokers page: largest paint 2.48 s, little margin (six fonts).
- The Start button on the home page is not counted.

## Open
- Home pages miss the lab blocking-time budget on a machine with no
  graphics processor: the WebGL scene is drawn in software.
- The `site-forms` Arabic lines have not passed the Arabic gate, so the
  form shows English, marked as English (`englishOnArabic`).

## Home page (staged sites)

One world, pure CSS in `tools/lib/site-build/` (no seat script but the
Start count):

- First screen (`stage.css`): headline, both actions, one stack of real
  product screens per product on a lit floor.
- Held scenes (`scenes.css`), straight after it, one per product. The
  first screen is the opening's front screen: on the first scroll it
  leaves its exact place, size and angle and grows into the scene while
  the words arrive. Each next screen comes in front, opaque, from beyond
  the edge; the one behind darkens and its reflection is clipped away.
- Then the copy's own sections (the answer large, the rest smaller) and a
  closing with the signed headline and both actions.
- Reduced motion, older browsers and narrow windows: a plain sequence.
- Below 480 px the menu is a `popover` button; no script.
- `--edge` (base.css) is the one left and right edge of every page.
- The footer links only `order.socialLinks` (platform, url).
- The signed first screen is filed on the build record
  (`seoGeo.signedScreen`), so later gate runs read the same words.

Checks by eye (`lab/w-site-build/`): `handover.mjs` (continuity),
`windows.mjs` (a frame every tenth of a window; touch on a phone width),
`edges.mjs` (the shared edges).

## Legal text

The legal pages are the client's filed text. `website-copy.legalChanges`
(cuts that name things not offered) is applied only when the client has
approved `website-copy` (signed, not waiting again); a cut whose sentence
is no longer in the filed text stops the build (`legal-changes.mjs`).

## Files
`tools/lib/site-build/`: inputs, copy-parse, ui-words, theme, design,
design-stage, seat-run, work-cache, css-guard, html, layouts, form,
render, compose, gates, gate-rounds, maker, step. Proof:
`lab/w-site-build/`. `website-build-maker.mjs` hands the step to it.
