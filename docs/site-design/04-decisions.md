# 04 Decisions: MubinFlow - Marketing site

Format: the agent's "present design decisions" playbook. One idea,
then each decision with its reason and what it cost. Approvals are the
owner's; nothing here is deployed.

## The idea

You only press approve. The agents do the work; the page lets you
approve. It holds with motion off: the settled card says "Approved".

## References used

Studied pieces: `cat-labs` (a room you can see into), `content-software`
(the page behaves like the product), `xql-group` (price printed on the
row), `kohen-avocats` (the cost of the first step before any claim),
`rasa-mantle` (one accent for the active part), `gulf-mashreq-neo` (both
languages mirrored with care), `wf-flipcards` (limits stated openly).
Left out of each: the glow, the globe, the results figures, the black
hole. Method: brief-to-build, hero-first, eight-widths, bilingual-rtl,
website-standard, pre-launch-qa.

## Platform tokens reused (LEDGER 4if: palette and logo fixed)

Ink `#10151c`, paper `#f4f6f8`, viridian `#0b6b57` (dark theme
`#4fbfa3`, hover `#6dceb4`), the grey ramp, surface, divider and muted
values, IBM Plex Sans and Plex Sans Arabic (self-hosted), the 120, 200,
320 and 480 ms motion scale, and the outlined wordmark SVGs unaltered.
No colour was added.

## Decisions

1. **Stack: static HTML from a small Node script.** Build-choice rule 2
   (few pages, changed by us only, on a CDN host). No framework and no
   client script: the page cannot be slow because of code, and it fits
   the product's strict content-security rules (no inline script or
   style). Cost: edits go through the script, not an editor.
2. **A URL per language** (`/en/`, `/ar/`), `lang` and `dir` in the
   HTML, hreflang in the sitemap, logical CSS, `bdi`-style isolation for prices.
   Arabic is its own composition: tilt mirrors, wordmark does not.
3. **Depth is CSS perspective, not WebGL.** The scene ladder says take
   the lightest route that carries the idea. The owner's wish for 3D was
   weighed; a canvas would add weight and say nothing the stack does not.
4. **One primary button colour: the mint accent (`#4fbfa3`, the
   platform's dark-theme accent) on ink.** The header is now ink like the
   hero, so the header "Start" and the hero "Start now" are one colour
   and the hero button holds its own against the white headline. Deep
   viridian with white text is used only where a primary button sits on
   paper (inside the paper pages). Cost: the header is dark in light
   theme too; reason: one continuous dark top that reads as one object.
5. **One "Approved".** The card's badge says "Waiting for you" and then
   goes; the button becomes "Approved ✓", with a viridian outline and a
   small lift as the payoff. All CSS, one cycle, then rest.
6. **Text floor: 13 px and AA, measured.** `scripts/measure.mjs` reads
   every text node's apparent size (after the 3D scale) and its contrast
   against the real background, light and dark theme, both languages.
   Result in the QA record below. Back-card text was enlarged to survive
   the perspective shrink.
7. **Tagline choice.** From the copywriter's four: "31 specialists. Your
   final say." (Arabic: 31 متخصصاً، والكلمة الأخيرة لك) is used as the
   closing line. It is checkable (31) and true to the process. "Nothing
   goes out without your approval" was not used: silence after 48 hours
   counts as approval, so the sentence would overstate. "Marketing you
   see before it goes live" is true and is carried by the hero line
   instead. Digits are Western throughout.
8. **UAE visual cue: content, not ornament.** The example card is a
   neutral weekend offer (no seasonal hook); prices are plain AED; the
   Arabic is written for the Gulf reader. No skyline, falcon, dunes or
   pattern was added: the palette is fixed, ornament would add weight, and
   a motif without a reason is the cliche the pack warns about.
9. **Prices** follow the latest LEDGER entries (4hi, 4hj, 4hn to 4hz,
   4ii, 4io): plain AED with no VAT line, two weekly content packages
   named by what they are, ads at AED 3,000 with replies, hosting AED
   500 a year, the logo
   package with cards and stamp, outside talent at their price plus 20%.
   Email and WhatsApp are listed as not offered.
10. **Family bar.** "All MubinFlow products" opens a list: Insurance
    Broker live; Projects, Legal, Event Management and F&B coming soon
    (4ih); this product is the page you are on. Arabic sector names are
    my wording and have not been attested.
11. **Footer** carries the company and trade-licence line, copied by
    script from the mubinflow.ae source, English and Arabic (4ii).
12. **Terms and privacy are plain-language summaries** pointing to the
    full terms shown at sign-up. No compliance claim; the site sets no
    cookies and runs no tracking. Contact details are not invented: the
    contact page shows an address only when `CONTACT_EMAIL` is set at
    build time.
13. **"Marketing is our own agency, run on our product, not software for
    sale"** is on the About page.
14. **noindex** stays on every page until the owner decides.

## What I left out

Testimonials, client logos, results figures, a contact form, a chat
widget, analytics, a cookie banner (nothing to consent to), video, a
WebGL scene, stock photographs, a skyline or falcon, and the line
"the smartest agency in the UAE" (4ii).

## Front door (LEDGER 4il)

The home page is the entry from mubinflow.ae: services with prices on
the row, the three-step path, the team, and Start within one screen.
Every Start and Sign in goes through one setting each (`SIGN_UP_URL`,
`SIGN_IN_URL`; placeholders until the app's flow is wired). The header
family bar and the "All MubinFlow products" list sit on every page.

## QA (author-scored; reviewers judge separately)

Method: static build, Chrome 1280 and phone widths, Lighthouse 12
mobile preset (simulated throttling), axe-core 4.10.

Measured:
- Lighthouse, home, English, 3 runs: performance 0.99; LCP 1.65 to
  1.80 s; CLS 0.001 to 0.002; TBT 0 ms; FCP 1.5 s; 125 KB transferred.
- Lighthouse, home, Arabic, 1 run: performance 0.98; LCP 2.1 s;
  CLS 0.007; TBT 0 ms. Accessibility 100 on both.
- INP cannot be measured in a lab run. The page has no script, so
  there is no main-thread work to delay a tap.
- axe-core: 14 pages at 1280 and 375, 0 violations (28 runs).
- Text: every text node is 13 px or more after the 3D scale and
  meets WCAG AA, English and Arabic, 320 and 1280, light and dark.
- Overflow: 0 px horizontal at all eight widths, both languages,
  all seven pages.
- Static checks (`check.mjs`): 15 pages; one h1, title, description,
  hreflang pairs, internal links, no script, no inline style, no
  third-party reference. All pass.
- Lighthouse SEO is reported in the second round below.

website-standard, ten lines (score out of 5, my own):
- Concept 4: one idea, "you only press approve", carried by the hero.
- Craft 4: tokens only, one accent, consistent rhythm.
- Motion 4: one cycle, then rest; reduced-motion shows the end state.
- Depth 3: CSS 3D card stack; no WebGL by choice.
- Type 4: IBM Plex Sans and Arabic, two weights, balanced headings.
- Detail 4: status chip, ring, lift, ink header with mint action.
- Performance 5: numbers above.
- Accessibility 5: axe clean, AA measured, keyboard and focus styled.
- Arabic 4: own layout, Gulf register, hygiene checks clean; no
  native reader has read it.
- Mobile 4: first screen holds headline, both buttons and the card.

pre-launch-qa, row by row:
- 1 Devices: Chrome only at eight widths. No real iPhone, Safari or
  iPad was used: unverified.
- 2 Forms: none; not applicable.
- 3 Tracking: none installed; not applicable.
- 4 Speed: measured above.
- 5 Accessibility: axe, measure script, keyboard order by reading.
- 6 Language and direction: lang and dir set, logical properties,
  language switch on every page, hreflang pairs.
- 7 Search basics: titles, descriptions, one h1; noindex on purpose.
- 8 Security and privacy: no cookies, no script, no third party,
  fonts self-hosted, CSP-clean (no inline script or style).
- 9 Content against LEDGER: prices, family statuses, footer line
  match 4hi to 4il. Arabic checks: hygiene clean, no dialect marker
  to avoid, sector scan 0 hits.
- 10 Links: all internal links resolve; product links are placeholders.
- 11 Rollback: static files; redeploy the previous build.
- 12 Owner sign-off: not claimed; belongs to operations.
- 13 Open items: contact address (`CONTACT_EMAIL`), real sign-up URL,
  native Arabic read, real-device pass, noindex decision.

## Price sources

Prices follow the latest LEDGER entries (4hi, 4hj, 4hq, 4hs, 4ht to
4hz). The agent's own instruction file still carries older owner
rules for pricing and replies; the LEDGER was followed.

## Second round (content, conversion, Arabic, search plumbing)

The 3D hero and the below-hero composition were taken out of this
round and move to the winning 3D concept. Each section is now one
mount point, so a script can replace it; the build can include a
bundled script and the content-security policy allows `'self'` scripts.

Judgement per group:
- **Bugs.** Steps list reset (no indent, no marker), numbers only from
  the counter, Arabic sector label on its own line with room, Arabic
  Start 44 px and larger type than the Latin one. The hero scaling and
  the Arabic hero move with the 3D hero.
- **Conversion and trust.** Header is sticky so Start is reachable at
  any depth; on phones Start sits beside Menu and again in the menu.
  A sticky bottom bar was not added: it would cover content on small
  screens and the header already does the job. Rows put name and price
  first, unit under, then the description and its own Start. Packages
  are named by pieces; posting needs Scheduling; one worked total.
  The hero carries "From AED 800 a month" and the three steps after
  Start (email and code, business name and terms, first month, connect),
  which follow the app's sign-up page. "Your rights and ours" sits on
  home and how-it-works and states only what the terms say. The terms
  do not say how to stop, so the page says that the full terms shown at
  sign-up do, before paying; no cancellation promise is invented.
  Accountability is the company and licence line beside the final Start,
  from the same source as the footer, with no claim about people.
  Contact has three routes: the mubinflow.ae form (one `CONTACT_URL`
  setting), Start, and Sign in; `CONTACT_EMAIL` stays a slot.
- **Arabic.** All the editor's replacements applied; prose says
  "1,500 درهم" style figures; hygiene clean, dialect markers none.
  SEO and GEO keep their Latin letters with a short Arabic gloss.
- **VAT.** The owner confirmed no VAT: every VAT line is gone, in both
  languages, and prices read "AED 800 a month" and "800 درهم شهرياً".
- **Search plumbing.** One hreflang method: the sitemap alternates (no
  head tags). Self-referencing absolute canonical per language. One
  `INDEXABLE` flag and `PRODUCTION` mode: a production build needs
  `SITE_URL` and `check.mjs` fails on any noindex. Pre-launch pages are
  `noindex,follow`. Titles and 70 to 155 character descriptions are
  distinct per page. Organisation JSON-LD lists mubinflow.ae and the
  company's own accounts from the mubinflow.ae source (the Facebook
  share address is left out: it is not a profile). No Offer, Review or
  Rating markup. Share tags carry en_AE and ar_AE and a drawn image.
  A noindex 404 page exists.
