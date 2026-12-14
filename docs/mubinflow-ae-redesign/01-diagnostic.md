# 01 Diagnostic: mubinflow.ae as it is live

Agent: web developer. Method: `redesign-diagnostic` (right and wrong
reasons, repair before rebuild), `assess-client-site` (what the page
weighs, how it fails) and the ten lines of `website-standard`.
Read on 14 December 2026: the live site, its source (the platform
repo's `site/`, read through `docs/spec.md` and
`docs/design-direction.md`), and the platform's brand files.

This file judges the site as it is live, against the intent of its
first designer. It does not use the new concept (see 02-intake).

## What the first designer intended (and what is kept)

From `docs/design-direction.md`: a business-suite home page; the
whole company on one platform in the first line; every module in a
grid under the headline; short; one action repeated; the product
shown. Character "exact, candid, unhurried". Signature: the
highlighter mark. Two product moments: the payslip with its working
and the WPS salary file with its checker. Rules: one filled button
style, at most two filled buttons in view, two authored transitions,
no animation library, no third-party request, strict CSP.

Kept in the upgrade: the exact, candid voice; the highlighter; the
two product moments; the engineering rules; the contact function and
Cloudflare headers. Challenged: the idea that the site is for a
single HR and finance product (the concept has since changed, see
02-intake), and "the module sections are deliberately quiet".

## Diagnosis in five lines

1. The site is honest and fast (phone lab LCP 1.4 s, 118 KB, no
   sideways scroll at any of eight widths) but visually timid: one
   idea ("one system"), told in plain type over a wall of 23 equal
   white tiles.
2. Nothing leads the eye after the headline. The hero screenshot is
   small, grey and unreadable at 1440, and it is removed on phones,
   so the phone first screen is a headline, a button and chips.
3. The yellow is spent twice: on a signature highlighter (good) and
   on 23 icons (diluting it). The ink bands are the only rhythm.
4. The page has no way to say "which product is mine": it presents
   one product with 23 modules, not a foundation with sector
   products on top, and Marketing has no place at all.
5. Arabic is structurally right (`dir`, logical CSS, Plex Sans
   Arabic) but is a mirror of the English composition, and the
   Arabic first load is heavier (207 KB, TBT 356 ms against 179 ms).

## Measured (lab, one machine, three runs, median)

Mobile profile: 390 x 844, 4x CPU slowdown, 1.6 Mbps down, 150 ms
round trip, cold cache. Script: `qa/speed.mjs`. Raw: `qa/data/`.
Lab figures, not field figures; the field figures were not seen.

| Page | LCP | CLS | Blocking time | Weight | Requests |
|---|---|---|---|---|---|
| `/` English | 1.36 s | 0 | 179 ms | 118 KB | 11 |
| `/ar/` Arabic | 1.56 s | 0 | 356 ms | 207 KB | 13 |

Budget in the repo (`budget.json`): 500 KB phone first load. Both
pass with room. Sideways scroll at 320, 375, 414, 768, 1024, 1280,
1440 and 1920 px, both languages: zero (`qa/data/before-overflow.json`).
Page height at 375 px: 12,426 px English, 12,096 px Arabic: about 14
phone screens.

## What works (keep)

- Speed and weight; one script; self-hosted fonts; no third-party
  request; strict CSP; contact function with every failure path
  designed (`/sent/`, `/not-sent/` and others).
- Truth discipline: the payslip is engine output with the rule cited;
  "Sample data" is written beside it; the WPS note says "Not
  confirmed by MOHRE or a bank test". The FAQ answers plainly,
  including "no price list".
- The ink and paper palette, Montserrat, and the highlighter.
- Real product screens (11 modules) with a fictional-data caption.
- Arabic is DOM text, in a shaped face, Western digits, Latin
  brand names isolated.

## What fails

- 1. finding: The idea is "a suite", the site cannot say "which one is mine".
  The first screen holds no sector door.; evidence:
  `screens/before-en-1440-fold.png`; standard line: 1 Concept
- 2. finding: Hero image too small to read at 1440 and removed on phones; the
  phone hero is a shrink of the centred desktop text, with 6 chips and a grid
  below.; evidence: `before-en-375-fold.png`, `before-en-768-fold.png`; standard
  line: 2, 10
- 3. finding: 23 identical white tiles form the longest uninterrupted block; no
  scale change, no pause. Page rhythm is paper, paper, ink, paper-2, ink, paper,
  paper.; evidence: `before-en-1440-full.png`; standard line: 2 Craft
- 4. finding: Yellow in 23 icons weakens the highlighter signature.; evidence:
  same; standard line: 2
- 5. finding: Phone page is 12,400 px: the FAQ alone is 20 questions in four
  groups.; evidence: `before-en-375-full.png`; standard line: 10
- 6. finding: Motion is two transitions and nothing else; sections arrive as
  flat blocks. Purposeful but sparse.; evidence: design-direction.md "Motion";
  standard line: 3
- 7. finding: Arabic hero composition equals the English one mirrored; Arabic
  weight is 74% above English.; evidence: speed table; standard line: 9
- 8. finding: No place for a second product line (Marketing) or for a list of
  sectors that grows. Nav is four in-page links.; evidence: `Header.astro`;
  standard line: 1
- 9. finding: The 1920 view is a 1160 px column on a wide grey field; the grid
  and bands do not grow.; evidence: `before-en-1920-fold.png`; standard line: 2

## Redesign, repair or leave (redesign-diagnostic steps 1 to 6)

- Five questions: tracking (none, by design; no analytics, no
  cookies: a privacy choice, not a gap), editable without a developer
  (a developer site, but the owner has one), makes leads (a working
  form), why people arrive (unknown, no analytics), found (noindex
  until launch by design).
- Reasons: right: the concept changed (a sector door and a second
  product line cannot be added by a repair), the phone hero does not
  show the product. Wrong: "looks plain". The owner asked for better
  visuals; that is a stated wish, tagged as such.
- Decision: **upgrade in place, not rebuild.** Same stack, same URLs
  (`/`, `/ar/`, privacy, terms), same functions and headers, one new
  page pair (`/marketing/`, `/ar/marketing/`). One thing at a time
  rule: platform, domain and URLs do not move; only design and
  content do. The metric to move: the share of visitors who reach a
  sector's page or the form from the first screen, which cannot be
  measured here (no analytics), so the proxy is: the first screen
  names every sector and each is one tap away.

## Website standard, live site (before)

Scored by the maker, so provisional: the standard says a reviewer
who did not make the page must score. These are the baseline.

- 1 Concept. score: 2; evidence: Clear, "one system", but generic; and now out
  of date
- 2 Craft. score: 2; evidence: Clean, tokens, no template look; no scale
  contrast
- 3 Motion. score: 2; evidence: Two transitions, no rhythm
- 4 3D. score: n/a; evidence: The idea needs none
- 5 Type. score: 3; evidence: Montserrat and Plex Arabic; clear scale
- 6 Detail. score: 3; evidence: States, 404, result pages
- 7 Performance. score: 4; evidence: LCP 1.4 s, 118 KB, CLS 0 (lab)
- 8 Accessibility. score: not checked by me here; the site's own axe test is in
  `pnpm check`
- 9 Arabic. score: 2; evidence: Correct and shaped; no native review (stated by
  the site); one composition mirrored
- 10 Mobile. score: 2; evidence: Hero image dropped; the first screen is text
  and chips

Pass line needs lines 1 to 3 at 3 or more: the live site is below it
on 1, 2 and 3 (hence "better visuals" is a fair ask).

## Screens

`screens/before-{en,ar}-{320,375,414,768,1024,1280,1440,1920}-fold.png`
(first screen at each width) and `-full.png` at 375, 768 and 1440.
