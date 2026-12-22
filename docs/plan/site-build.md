# website-build: the whole site (W-SITE-BUILD design)

## The one rule
The builder places words; it never writes them. A seat returns a design
(JSON and CSS), never HTML. Code renders every page from the design and
the signed words, so Arabic is the same design with the Arabic copy.

## Reused as it is
Blocks and assembler (`web-assemble.mjs`), technical layer
(`site-layer*.mjs`), hardening (`site-harden.mjs`), form handler
(`site-form-bind.mjs`), and the gates: bans, owner terms, answer blocks,
site QA, SEO and GEO, lab.

## Stages
0. Inputs (code, no cost): pages and languages from the signed
   `website-brief`, words from `website-copy`, concept and files from the
   order. A missing page or unequal sections stops here.
1. System (1 seat call): density, motion, section rhythm and site CSS.
   Code owns colour tokens, grid, header, footer, language switch.
2. Page plan (1 call per page a seat designs): a layout per section.
3. Render (code): `en/` and `ar/`; the root sends to `/en/`. Screens are
   never mirrored.
4. Assemble each page, technical layer over all, harden once.
5. Gates on every page in both languages; repair.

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

### The launch (coded, `packages/site-deploy/src/launch/`)
- Order steps: `site-staging` (before approval), `site-live` (the build
  approved, the host Cloudflare), `site-rollback`. On only where
  `MARKETING_SITE_STAGING_ACCOUNT_ID` is set.
- Staging: our account, a Pages project of the job, review login, noindex.
- Live: the client's account; `/api/*` reaches the form Worker by a
  service binding, so no zone route is needed.
- By hand: `node --import tsx tools/site-launch.mjs plan|rollback
  <order.json>`. Run record: `docs/verification/site-launch.txt`.
- The alert at day 5 goes by mail, and our host also reads each live
  form hourly and tells the team.

### Still open
- No call was made against a real account.
- No app screen takes the client's Cloudflare access (`hostAccess` on
  the order) or shows the launch's domain steps.
- Arabic Brokers page: largest paint 2.0 s with the Arabic faces cut to
  the letters in use (`docs/verification/site-fonts.txt`).
- The Start button on the home page is not counted.

## Open
- Home pages miss the lab blocking-time budget on a machine with no
  graphics processor: the WebGL scene is drawn in software.
- The `site-forms` Arabic lines have not passed the Arabic gate, so the
  form shows English, marked as English (`englishOnArabic`).

## Home page (staged sites)
Pure CSS in `tools/lib/site-build/`; no script but the Start count.
- First screen (`stage.css`): headline, both actions, one stack of real
  screens per product on a lit floor.
- Held scenes (`scenes.css`), one per product: the words in a band above,
  the screen under them at 72% of the stage. The opening's front screen
  leaves its place and grows into the first scene; the words ride the
  same travel above it, so they never cross. Each next screen comes in
  front, opaque; the one behind darkens and loses its reflection.
- Then the company block (answer paragraph, a line per product), the
  copy's other sections and a closing with both actions.
- Reduced motion, older browsers, narrow windows: a plain sequence.
- A product name breaks only after its dash (`names.mjs`).
- `--edge` (base.css) is the one left and right edge of every page.
- The footer links only `order.socialLinks`.

## Inner pages (composed in code, no design seat)
`pages/`, picked by `kind.mjs`.
- Product: its own opening, then one scene per section of the copy. With
  several screens the words span the width and the screens share it.
  Its questions follow, open on demand and marked up as FAQPage.
- Contact: every word from `contactForm`; without it the build refuses.
- About: the Vision is worded as an aim.
- Privacy, Terms: the filed text, with a contents list. A cut in
  `legalChanges` is applied only once the client has approved the copy.
- Server part and account setup: `site-form-server.md`.

## What website-copy must hold
In both languages: the same `## ` sections; a 40 to 60 word paragraph
under the first heading and each `## `; Arabic with its own `# ` line.

The concept's own words, each named when missing (`text-keys.mjs`):
`home.about`, `home.products[].line`, `home.closing.heading`, each product
page's `faq` (3 or 4), `languageSwitch`, `contactForm.product`.

## The paid step (one command)
`node --import tsx tools/site-build-run.mjs <order.json>` lists what
holds the run and spends nothing; `--go` builds through the flow's port.
- Inputs: order at `website-build`; website-brief, website-copy and
  arabic-brand-sheet approved by the client; picked concept; screens and
  wordmark filed; `SITE_APP_URL`, `SITE_FORM_INBOX`; Claude access.
  `origin` and `socialLinks` are noted if missing, not held.
- Holds: a missing input, the order's pay, read-back and question holds,
  and the review hold (4ua), under which no site can be filed.
- Calls on composed pages: system, home page, one design pass, plus one
  repair each.
- Cost: not measured. Earlier single-page drafts here logged USD 0.10 to
  0.95 a call, so about USD 0.5 to 4.
- Time: not measured; browser gates on 14 pages take most of it.
- One page fails: nothing is published. Run the same command again:
  passed answers replay free, only the refused unit is asked. A fault in
  a composed page is a copy or code fix.

## Open
- The `site-forms` Arabic lines have not passed the Arabic gate.

## Checks by eye (`lab/w-site-build/`)
`handover.mjs` (continuity), `windows.mjs` (frames), `edges.mjs`,
`clearance.mjs` (24 px between words and screens at every scroll step).
