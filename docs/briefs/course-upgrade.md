ROLE: WORKER

# Brief: the course upgrade (CU1 to CU8)

Owner (`LEDGER.md` 4dd): the owner collected courses and guides and
expects a massive upgrade. Fold in every gap they show, then go
further in the same way: find and fill every other gap a senior
practitioner would see.

## Input

The lead's digests of the owner's material are on branch
`claude/course-digest`, folder `digests/` (read them with
`git fetch origin claude/course-digest` and
`git show origin/claude/course-digest:digests/<file>`). They are
paraphrased notes, input only: never copy that branch or merge it.

- a: Meta ads checklist and a Facebook ads course (old)
- b: a Meta ads course and a 21-format ad library
- c: a 2019 book on AI for marketing and product innovation
- d: an ad-operations study guide and a production handbook
- e: an Instagram engagement report and an Instagram workbook
- f: a 2010-12 digital marketing primer

Each digest ends with a numbered "Gaps" list naming pack and file,
and a list of outdated or rule-breaking claims.

## What every unit does

1. Fold in every gap from the digests named for your unit, in the
   files named. Where a digest names a file outside your set, leave it
   and list it in your report.
2. Go beyond the material. Read at least 12 current primary sources
   for your area (platform help centres and policy pages, official
   API and product docs, regulator pages for the UAE, standards
   bodies), each with its date. Find the gaps a senior practitioner
   would see in your packs, beyond the digests, and fill them.
3. Turn every outdated or rule-breaking claim from the digests that
   touches your area into a named rejection where the pack would
   otherwise be silent (for example: engagement pods, follow/unfollow,
   bought engagement, fake scarcity, fake screenshots).
4. One eval per new rule: `evals/<pack>/scenarios-cu.md` and
   `rubric-cu.md` in each pack you change.
5. Update each pack's `sources.md` with every new source and date.

Rules: paraphrase; never quote more than 15 words from any source.
No claim of compliance, certification or regulator acceptance. No
client names. British spelling. Lines at most 80 characters, files
about 300 lines (split into `-2.md` files as other packs do). UAE
first: Saturday-Sunday weekend, Arabic and English, UAE rules. No
paid calls; web reading only.

Checks before pushing: `node tools/check-lines.mjs`,
`node tools/check-org.mjs`, `node tools/validate-pack.mjs --all`,
`npm run -s gen:check` (run `npm run gen` if routing changes; install
with `pnpm install` if tsx is missing, and commit no lockfile change).

## Units and file sets

- **CU1 Meta paid.** Digests a, b. `skills/ppc-specialist/`:
  `SKILL.md`, `playbooks/meta*.md`, `testing.md`, `tracking-check.md`,
  `launch-72h.md`, `optimisation.md`, `frameworks/meta-*.md`,
  `structure.md`, `bidding.md`, `auction.md`, `audiences.md`,
  `conversion-signals.md`, `guardrails.md`, `api-automation.md`,
  `checklists/`, `templates/`, `uae.md`, `sources.md`. You own the
  pack's `SKILL.md`: after CU2 and CU8 merge, the lead adds their
  router lines.
- **CU2 Ad operations and direct buys.** Digest d. New files in
  `skills/ppc-specialist/` (direct publisher buys, insertion orders
  and trafficking, tag QA, discrepancies, make-goods, a media-maths
  card), plus `frameworks/billing.md`, `playbooks/programmatic.md`,
  and in `skills/measurement/`: `data-quality-checklist.md`,
  `kpi-cost-revenue-retention.md`. Do not edit `SKILL.md` or
  `sources.md` of ppc-specialist: put your router lines and sources
  in `skills/ppc-specialist/sources-cu2.md` and in your report.
- **CU3 Performance lead.** Digests a, b, d. All of
  `skills/performance-lead/`.
- **CU4 Ad creative and copy.** Digests b, c. All of
  `skills/creative-director/` and `skills/copywriter/`;
  `skills/compliance/` (ad-policy files only); new
  `skills/trend-analyst/playbooks/read-ad-library.md` (report its
  router line; CU6 owns that `SKILL.md`).
- **CU5 Instagram and community.** Digests e, f. All of
  `skills/social-media-manager/` and `skills/community-manager/`;
  `skills/platform-specs/organic/instagram*`;
  `skills/measurement/kpi-reach-engagement.md` and `benchmarks.md`
  (report router lines for measurement).
- **CU6 Strategy and innovation.** Digests c, f. All of
  `skills/marketing-strategist/` and `skills/trend-analyst/` (except
  the CU4 file); `skills/client-onboarding/playbooks/project-setup.md`.
- **CU7 Analyst, CRM, CRO, web.** Digests c, f. All of
  `skills/marketing-analyst/`, `skills/crm-email-specialist/`,
  `skills/cro-specialist/`, `skills/web-developer/`, and
  `skills/seo-specialist/playbooks/migration-protection.md`.
- **CU8 The channels the courses did not cover.** No digest: this is
  the "go further" unit. In `skills/ppc-specialist/`: every playbook
  not named for CU1 or CU2 (Google search, Performance Max, Demand
  Gen and YouTube, AI Max, LinkedIn, TikTok and Snapchat, WhatsApp
  lead forms, creator and Spark ads, marketplace and outdoor) and
  `skills/platform-specs/ads/` except Meta. Read each platform's
  current help centre and bring every playbook to a senior buyer's
  standard for 2026. Router lines and sources go in
  `skills/ppc-specialist/sources-cu8.md` and your report.

## Report

Push only to `claude/cu<N>-<short-name>`; open no pull request.
Time: 120 minutes. Send the lead a report with `send_message`: what
you added (files), the gaps from the digests you left for others,
the gaps you found beyond the digests, sources count, and the check
results.
