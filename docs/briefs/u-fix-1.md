# Fix wave one: duplicates, stale facts, UAE-only sweep

ROLE: WORKER briefs. Three units, K1 to K3. Each worker does one.
Their file sets do not overlap. Base branch:
`claude/adoring-franklin-htqrwx`. Push only to the branch named in the
session prompt. Open no pull request.

## Rules for every unit

1. Read `CLAUDE.md`, `docs/standards/` and the pack's `SKILL.md`.
2. UAE only (LEDGER 4fq): no other country's law, calendar,
   regulator, market, prices or dialect. A technical standard (a codec,
   a colour space, a web standard) is not a market and may stay.
3. British spelling. No claim of compliance, certification or
   regulator acceptance. Lines at most 80 characters; files under
   about 300 lines; SKILL.md at most 250 lines.
4. Every changed fact cites a source opened today as `[Sn]` in the
   pack's `sources.md`, with url, retrieved date and what it supports.
   Use new numbers in the range given for your unit.
5. Never drop knowledge: when you remove or merge text, the facts,
   rules, traps and examples it held must live on somewhere.
6. Checks before you report: `node tools/check-lines.mjs`,
   `node tools/validate-pack.mjs --all`, `node tools/check-org.mjs`,
   `node --test tools/*.test.mjs` and
   `node --test skills/*/scripts/*.test.mjs`. Failures that also fail
   on the untouched base may stay; say which.
7. Do not commit `package-lock.json` or anything outside your files.
8. Time limit 150 minutes. Report to the lead with send_message:
   branch and tip, files changed, checks with their last lines, what
   you could not read, and anything this brief got wrong.

## K1: one set of Gulf-reader culture files (sources S8700+)

Two units wrote the same three topics in `skills/gulf-reader`:
`library/g4/` and `library/g11/` each hold `islamic-calendar-tone.md`,
`values-and-imagery.md` and `heritage-and-identity.md`.

- Merge each pair into the `library/g4/` file. Keep every distinct
  fact, rule, trap, example and `[S..]` tag from both. Where they
  disagree, check the source and keep the right one; the Friday
  prayer moved to 12.45 from 2 January 2026 (G11 cites it).
- Delete the three `library/g11/` copies. Repoint every link to them:
  `library/g11/index.md`, the g11 playbook and example,
  `evals/gulf-reader/g11-questions.md` (`File:` lines),
  `tools/landed-g11.test.mjs`, `tools/landed-g4*.test.mjs` if needed,
  and `docs/assessment/craft-map/gulf-reader.md`.
- `skills/gulf-reader/frameworks/sector-readings.md` still carries
  `[unverified]` prompts that `library/g4/` now answers. Replace each
  with the answer and a link, or delete it where g4 covers it.
- Files: `skills/gulf-reader/**`, `evals/gulf-reader/**`,
  `tools/landed-g4*.test.mjs`, `tools/landed-g11.test.mjs`,
  `docs/assessment/craft-map/gulf-reader.md`. Nothing else.

## K2: stale facts across packs (sources S8800+)

Fix each item below where it appears, re-reading the source today.

- Friday prayer time: 12.45 from 2 January 2026, not 1.15. Seen in
  `account-manager/frameworks/bad-news-recovery.md`,
  `trend-analyst/frameworks/ramadan-hours.md`,
  `project-manager/frameworks/run-sheet-and-venue-file.md`,
  `community-manager/examples/engagement-log-rimal.md`; grep for more
  outside `gulf-reader`.
- New UAE Civil Code (2026) replaced the Civil Transactions Law and
  renumbered articles (G8 found old 249 is now 224; old 383 moved).
  Fix `managing-director/frameworks/contract-terms.md` and its
  sources, and grep every pack for old article numbers. Where the new
  number cannot be read today, say so and send the reader to counsel.
- GSAP licence: `motion-design/tool-hyperframes.md` says it is not
  safe for a paid product. Re-read gsap.com's terms and correct it.
  Check `gsap-to-open-map` (wherever it lives) for the same.
- `open-motion-stack` (web-developer or motion-design): Lenis and
  reduced motion; CSS scroll-driven animations' Baseline status.
- Meta's "Standard Access" for app permissions is now "Limited
  Access"; grep and fix.
- Mixed Arabic and English subtitle lines (SRT) need the right-to-left
  embedding marks U+202B and U+202C (see `skills/ffmpeg`). Make sure
  `arabic-editor` and any bilingual subtitle playbook say so, linking
  the ffmpeg file if the pack already links ffmpeg.
- `film-producer` names `costing-analyst` in plain text and lacks
  links to `industry-playbooks` and `motion-design`. Add the links in
  the files that need them if `node tools/check-org.mjs` and
  validate-pack allow; if a rule forbids it, report which.
- Files: only the files these items touch. Not `gulf-reader`, not the
  K3 files below.

## K3: UAE-only sweep of older files (sources S8900+)

These files mention other countries' markets, prices, law or
regulators. Remove or replace each such passage with UAE material
from a source read today, or a method stated without the foreign
figure. A designer's or studio's home city as plain attribution in
`taste` is not a market reference and may stay.

- `ai-search/shopping-and-local.md`, `ai-search/paid-in-answers.md`,
  `ai-search/questions*` files
- `compliance/ads-in-ai-answers.md`
- `crm-email-specialist/frameworks/crm-platforms-uae.md`
- `seo-specialist/uae.md`, `seo-specialist/frameworks/
  locale-redirect-testing.md`
- `trend-analyst/uae.md`
- `taste/library/cards/*.md`, `taste/library/websites/gulf-bateel.md`,
  `taste/library/logos/mizna.md`
- the matching entries in each pack's `sources.md`, and
  `graphic-designer/sources.md`, `costing-analyst/sources.md`,
  `video-production/sources.md`: drop sources no longer cited.
- Grep the whole of `skills/` for `United States|\bUSA\b|\bUK\b|
  Britain|Europe|EU\b|India|Saudi|KSA` and list in your report any hit
  outside these files that you judge to break 4fq. Do not edit those.
