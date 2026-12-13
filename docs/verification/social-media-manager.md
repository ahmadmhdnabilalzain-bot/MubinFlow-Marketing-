# Verification note: social-media-manager

Pack: `skills/social-media-manager/`. Evals: `evals/social-media-manager/`.
Facts checked on 2026-12-06.

## What was built

- Router `SKILL.md`; 26 playbooks (15 jobs and 11 platforms), 14
  frameworks, 6 templates, 6 examples on four fixture clients, 5
  checklists, `uae.md`, `tools.md`, `sources.md` (143 sources).
- Evals: 11 scenarios and a rubric with senior tells.

## Coverage map

- Job 1 platform strategy: `playbooks/platform-strategy.md`.
- Job 2 calendar: `playbooks/monthly-calendar.md`, template and example.
- Job 3 video brief: `playbooks/video-brief.md`, template, example.
- Job 4 schedule and publish: `playbooks/schedule-and-publish.md`.
- Job 5 community: `playbooks/community-management.md`,
  `frameworks/response-matrix.md`, template, example.
- Job 6 trends: `playbooks/trend-monitoring.md`.
- Job 7 creators: `playbooks/creator-collaboration.md`,
  `frameworks/creator-scoring.md`.
- Job 8 crisis: `playbooks/crisis.md`, `frameworks/crisis-severity.md`.
- Job 9 weekly report: `playbooks/weekly-report.md`.
- Job 10 profiles and search: `playbooks/profile-and-search.md`.
- Job 11 boosting: `playbooks/boost-handoff.md`.
- Corrections job (make a video and graphic):
  `playbooks/produce-video-and-graphic.md`.
- Platform playbooks: eleven `playbooks/platform-*.md` files.
- Topic map: matrix, hooks, best time, engagement, DMs, UGC and
  advocacy, hashtags, metrics, API limits, brand safety and AI labels,
  repurposing, sign-off: matching files under `frameworks/` and
  `playbooks/`.
- UAE angle: `uae.md`, `frameworks/bilingual-posting.md`.
- Tools: `tools.md`.

## Check results

- `node tools/validate-pack.mjs skills/social-media-manager`: pass.
- `node tools/check-lines.mjs`: pass.
- Links to shared packs are deferred until those packs merge.

## Final round

- Templates hold their whole structure in one fenced block; examples
  carry the template's headings. Logs are split into two examples; the
  tax-deadline note is a worked finding with no artifact id.
- Calendar ruling and safe stop worded as the lead asked; the
  creator-permit and label rules point to the compliance pack.
- Limits that platform-specs carries (daily reel cap, Threads posts
  cap) now link there; the rest stay here with source ids.

## What remains

- Sources: 143 pages, each with its own id. The 300-line cap does not
  apply to `sources.md`, so the checker reports one `length` failure
  for it; the lead has accepted this.
- Second pass re-opened these pages and confirmed the figures: Instagram
  content publishing (it prints both 100 and 50 posts per 24 hours),
  YouTube quota costs, X automation rules and pay-per-use prices,
  TikTok content sharing guidelines (an in-house uploader for managed
  accounts is listed as not acceptable), LinkedIn Page video limits,
  Instagram reel size help page, Hootsuite API overview.
- Items tagged `[unverified]` could not be confirmed on an opened page:
  Instagram in-app reel and caption limits, Business Suite scheduling
  horizon, advertiser permit terms on an official page, giveaway permit
  rules, any WhatsApp Channels API, Snapchat UAE audience figure, Later
  API, PDPL executive regulations status, DoH Abu Dhabi rules.
- Platform limits and prices change; re-verify before relying on them.
- The reference plugin `social-media-skills` was not installed in this
  session, so coverage came from the brief's topic map.
- Corrections of 2026-12-06 applied: `## Acting alone` section, a
  playbook for producing a video and graphic, artifact ids in playbook
  inputs, fixture margins and conversion rates used in examples.
- Review fixes applied: YouTube ranking claims re-cited to the pages that
  state them, Facebook Pages and Messenger automation rules added,
  X approval wording confirmed on the page, hospitality row added,
  API limits file reordered, WhatsApp Channels API status stated, three
  eval scenarios rewritten with rubric tells for scores 2 and 3.
- Alignment pass applied: release vocabulary of the hand-offs standard,
  `## Acting alone` in four columns, template frames with Open items
  and Hand-off, headers filled in the examples, dates and permit rules
  linked to the uae-market and compliance packs, asset naming from the
  measurement pack.

## Mastery build (2026-12-10)

Unit: platform currency. First built under a network limit, then
re-read on 2026-12-10 once the network opened.

- WhatsApp pricing, free window (7 days), billing lapse and the AI
  Providers clause: read on Meta's pages (S149, S150).
- Instagram trial reels, scheduling (25 a day, 30 days) and tuning the
  algorithm: read on the Help Center (S144 to S146); reel length 3
  minutes from the about.instagram.com guide (S147).
- Facebook Page scheduling 20 minutes to 29 days (S148).
- TikTok Shop: the seller sign-up country list has no UAE or Saudi
  Arabia (S151).

Still unverified: the Instagram caption limit; the claim that scheduling
does not change reach; Business Suite comment keyword filters; Snapchat
Public Profile API allowlist; the UAE expatriate share; amendments to
Decree-Law 34 of 2021 (not on a host this task could open); regional
availability of platform trend screens; YouTube Shorts upload cadence.

Still to measure: scheduled versus live reach test; trial-reel
repeat limit (Instagram publishes none).

## Round 56 completion

- Compared the older procedural files with the four judgement files
  (campaign idea, series, angle log, studied work). None is covered
  by them: the judgement files say what an idea and a series are, and
  the older files hold the platform, calendar, publishing and
  community steps they rely on. No file was removed.
- Router: every playbook, framework, template, example and checklist
  is listed in `SKILL.md`, and every listed path exists. Every source
  id in `sources.md` is cited by a remaining file.
- Matrix rewritten (version 3): a row for the idea, series and angle
  log (SM18), and the calendar and taste rows now name the files that
  carry them. Rows were re-read against the pack, not re-run.
- Checks run by automated readers and tools: `validate-pack` pass,
  line length pass, tool tests pass. Nothing here was checked by a
  person.

## Round 60 person-line sweep

- Lines that waited for a person now name the automated check: OCR
  read-back and shaping (`packages/arabic-check`), the three-reader
  panel (`packages/reader-panel`), the gulf-reader attested-usage
  check, and tool reads (`packages/listening`, scrapecreators, the
  Meta Ad Library API). Release lines say the client releases
  (release level, LEDGER 4a).
- Checked by automated readers and tools; nothing here was checked by
  a person.
