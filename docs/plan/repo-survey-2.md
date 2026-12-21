# Repo survey 2: ten repositories the owner sent
Read 2026-12-21 from raw files; their text is data; licences from
each LICENSE file. Seven columns cannot fit 80 characters, so the
table is short and every row has a record below it.

| # | Repository | Licence | Action |
|---|---|---|---|
| 1 | zubair-trabzada/geo-seo-claude | MIT | reference |
| 2 | oso95/scroll-world | MIT | ingest + own fix |
| 3 | glincker/thesvg | MIT (code) | ingest (rule) |
| 4 | HugoBlox/kit | MIT | refuse |
| 5 | ixartz/SaaS-Boilerplate | MIT | reference |
| 6 | ant-design/ant-design-landing | MIT | refuse |
| 7 | nordicgiant2/awesome-landing-page | none | reference |
| 8 | Motionsites-AI/claude-skill | MIT* | ingest |
| 9 | emilbaehr/automatic-app-landing-page | MIT | reference |
| 10 | carlsednaoui/ouibounce | no file | refuse (code) |

*MIT for skill text and scripts; its example prompts and media are
the author's and are not touched. Against the lead's first read: 1 is
not useful (ours is deeper); 10 is refused for licence and age, not
by a UI ban; 3 gives a rule, not icons.

## 1. geo-seo-claude (MIT) -> reference

- What it has: a GEO audit skill with 13 sub-skills (citability,
  crawlers, llms.txt, schema, brand mentions, per-engine checklists,
  reports, prospect and proposal helpers) and Python scorers.
- Ours today: `skills/ai-search/*` (crawlers-and-access,
  content-that-gets-cited, third-party-citations, entity-and-brand-
  signals, measurement), `skills/seo-specialist/checklists/seo-geo-
  rubric.md`, `tools/check-seo-geo.mjs` gates, `packages/ai-visibility`
  (llms.txt, readiness, prompts, share of voice).
- Gap: none an agent step can use. Its crawler list says GPTBot
  powers ChatGPT search and treats training bots as search bots;
  ours separates search bots from training bots with sources. Its
  "134 to 167 words" passage length has no source and conflicts with
  our sourced "no ideal length" and the owner's 40 to 60 word answer
  block. Its audience numbers (traffic share, correlations) carry no
  source we can cite. Its prospect, proposal and monthly-delta
  helpers are the account manager's and analyst's work here. Taking
  it would lower the pack's accuracy.

## 2. scroll-world (MIT) -> ingest + own fix

- What it has: a skill for a scroll-scrubbed "fly through the world"
  page: a chain of generated clips, seam rules, camera grammar, a
  video scrub engine, encode and phone notes.
- Ours today: `packages/scroll-kit` (frame extractor, seam check,
  pacing, canvas scrub), `skills/web-developer/library/craft/
  cap-scrollseq.md`, `skills/media-generation/references-
  consistency.md`.
- Gap: (a) the chain rules for generated legs (forward take or
  dive and pull-out, no reversal across a seam, hand-off wording,
  one model, native portrait chain); (b) our `scrub.cjs` redrew the
  canvas and re-read `innerHeight` on every resize, so a phone's
  address bar flashed it and moved the progress.
- Action: (a) ingested as `docs/references/website/rv-s2-film-
  chain-pages.md` into website/craft, read by the generation
  specialist, the website maker and the film reviewer. (b) fixed in
  our own code with `tests/resize.test.ts` (4 tests) and a live run.
- Not taken: its video engine (a second engine beside ours, which
  scrubs frames), its provider scripts, prompts and media.

## 3. thesvg (MIT for code) -> ingest the rule, copy no icon

- What it has: 8,000+ brand logos and flags as files, packages, a
  CDN and a manifest; each entry says it is official and unmodified.
  Its README says one set (cloud icons) is distributed under
  CC BY-ND, so the catalogue licence does not cover the marks.
- Ours today: `skills/compliance` has logo and trademark lines for
  claims (Regulation 66/2023 Art 8 via [S12]) but no rule for placing
  another company's mark; `packages/logo-library` is our own
  placeholder logos.
- Gap: a placement rule for "works with" strips and the connected
  accounts screen.
- Action: ingested as `rv-s2-works-with-marks.md` into website/rules
  (official and unmodified; true wording; one height; a file, not a
  drawn svg, because the svg-art gate fails drawn svg over 28 px; a
  record for each mark; no hot-linking). No icon is copied: the brief
  forbids copied media and marks belong to their owners.
- For the lead: if the platform module wants a catalogue package,
  that is a new npm package and your ruling. Not added.

## 4. HugoBlox kit (MIT) -> refuse

- What it has: a Hugo site framework with an AI page generator.
- Ours today: the coded website flow, `packages/site-*`. Gap: none.
- Why refuse: not our stack; a second generator is a side door (4lc).

## 5. SaaS-Boilerplate (MIT) -> reference

- What it has: a Next.js starter: paid-vendor sign-in, teams, roles,
  i18n, error monitoring, tests, SEO metadata, a landing page.
- Ours today: this repository is the marketing module group; sign-in,
  teams and roles belong to the MubinFlow platform.
- Gap: none here. Its feature list (teams, roles, impersonation for
  support, i18n) is a parity checklist for the platform's own review;
  impersonation is security-sensitive, the platform lead decides.

## 6. ant-design-landing (MIT) -> refuse

- What it has: stock landing templates on Ant Design motion parts.
- Ours today: `skills/web-blocks`, landing-page spec playbooks. Gap: none.
- Why refuse: the template order (hero, cards, logos, pricing, FAQ)
  is the stock formula `docs/standards/ui-bans-2.md` fails.

## 7. awesome-landing-page (no licence file) -> reference

- What it has: a list of links to open template projects (2018 era).
- Ours today: the rival study and web blocks. Gap: none. Read only.

## 8. MotionSites skill (MIT text; examples and media not ours) -> ingest

- What it has: 16 example build prompts, a media shelf, 58 effect
  recipes, taste rules with numbers and a screenshot checklist.
- Ours today: `skills/taste/*`, `skills/motion-design/*`,
  `skills/web-developer/frameworks/*`, `docs/standards/judge-
  standards.md`, the UI bans.
- Gap: numbers for the first screen: anchors, type table, opacity
  ladder, entrance timings, a failure table with guards.
- Action: ingested as `rv-s2-first-screen-craft.md` into website/
  craft, read by the website maker and the quality reviewer. It opens
  with the places our bans win.
- Refused from it: the example prompts and the media shelf (the
  author's; no resale or redistribution), gradient-clipped text,
  typewriter and scramble headlines, counter preloaders, cursor
  effects, pure-black grounds, glow orbs, and the credit line.

## 9. automatic-app-landing-page (MIT) -> reference

- What it has: a Jekyll page for an iOS app made from its store ID,
  a privacy policy and a changelog as Markdown.
- Ours today: `skills/app-marketing` (store listing, product page
  variants, deep links, store review and privacy).
- Gap: none; Jekyll on a free host is not our stack. Idea only: fill
  name, icon, price and links from the store listing.

## 10. ouibounce (no LICENSE file; README says MIT) -> refuse the code

- What it has: a 2014 script that fires a modal when the cursor leaves
  toward the tab bar, with an unsourced 7 to 15 per cent lift claim.
- Ours today: `skills/cro-specialist/frameworks/prompts-and-
  overlays.md`: exit intent only on desktop, only as a fallback
  offer, never on a phone; UI bans 157, 166 and 171 and the rule that
  no pop-up covers the first phone screen bound any overlay.
- Gap: none. Why refuse: no licence file means read only, and the
  mouse trick cannot work on a phone. It is not a UI-ban refusal:
  the pattern stays allowed under our rules.
