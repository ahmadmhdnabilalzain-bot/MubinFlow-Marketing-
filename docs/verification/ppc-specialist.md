# Verification: ppc-specialist

Built 2026-12-06 on branch `claude/kb-ppc-specialist`.

## What was built

- 15 playbooks, 16 frameworks, 3 templates, 4 examples, 2 checklists,
  `uae.md`, `tools.md`, `sources.md`; evals with 10 scenarios and a
  rubric.

## Coverage map

- Plan, structure, budgets, forecast: playbooks/paid-media-plan.md,
  frameworks/structure.md, frameworks/break-even.md.
- Google Search, Performance Max and Shopping, Demand Gen and YouTube:
  playbooks/google-search.md, pmax-shopping.md, demand-gen-youtube.md.
- Meta, click-to-WhatsApp and lead forms: playbooks/meta.md,
  whatsapp-lead-forms.md.
- LinkedIn, TikTok and Snapchat, programmatic: playbooks/linkedin.md,
  tiktok-snapchat.md, programmatic.md.
- Tracking, launch, optimisation, testing, audit, disapproval:
  playbooks of the same names.
- Auction, bidding and learning: frameworks/auction.md, bidding.md.
- Match types and negatives: frameworks/match-negatives.md.
- Audiences, frequency, placements: frameworks/audiences.md,
  frequency-placements.md.
- Conversion signals, attribution: frameworks/conversion-signals.md,
  attribution.md.
- Incrementality, brand bidding, invalid traffic, message match:
  frameworks of the same names.
- Billing, API and scripts, guardrails: frameworks/billing.md,
  api-automation.md, guardrails.md.
- UAE angle and tools: uae.md, tools.md.

## Checks

- validate-pack: PASS. check-lines: PASS.

## Alignment pass 2026-12-06

- Break-even, target cost and payback are on contribution, using the
  fixture figures; examples, scenario 1 and its rubric recomputed.
- `frameworks/bidding.md` holds the learning volumes; other files link.
- Acting alone and guardrails use the standing-release wording.
- Templates carry the standard header and closing sections.

## Final round 2026-12-06

- Templates hold their whole structure in one fenced block; the four
  examples carry the same headings in the same order.
- Plan template gained named places for sizes, placements and offer
  (Creative and offer) and for sector rules (Policy and approvals).
- Telemarketing window stated as the law for calls and as the agency's
  working rule for SMS and WhatsApp; reconciliation tolerances link
  the measurement pack.

## What remains

- All 110 sources read are now in `sources.md`; that file exceeds the
  300-line limit and the single `length` failure is accepted.
- Re-opened on 2026-12-06 and found consistent with the pack: Google
  responsive search ad limits, Target CPA guidance, Meta event
  de-duplication rule.
- Confirmed in the review fixes: Meta Marketing API limits, TikTok API
  limits, Meta UAE VAT rule, click-to-WhatsApp requirements, Google
  monthly invoicing eligibility.
- Not confirmed on any opened page: UAE VAT entity that invoices
  Google advertisers, Snapchat help-page minimums, UAE eligibility for
  Google monthly invoicing, Meta lift-study minimums, official
  Ramadan 2027 dates.

## Mastery build 2026-12-10

Built on branch `claude/mb-ppc-specialist`. Two units plus the summary
row on paid placements in AI answers.

Coverage map:

- Google in the AI Max era: playbooks/ai-max-and-search-automation.md
  (steps, experiment, pass line, budget-limited targets),
  frameworks/automation-controls.md (each control, default, Gulf risk,
  AI Brief, language setting, PMax controls, paid placements in AI
  answers), frameworks/account-health-scorecard.md (one-page score),
  examples/daleel-ai-max-test.md. Edits: playbooks/google-search.md (DSA
  advice retired), playbooks/pmax-shopping.md, frameworks/bidding.md,
  frameworks/guardrails.md (rule 10), uae.md.
- Meta in the Andromeda era: playbooks/meta-andromeda.md (concepts, not
  ads; fatigue by concept), frameworks/meta-automation-controls.md
  (Advantage+ structure, API cut-off, enhancements and how to turn each
  off, AI disclosure, incremental attribution),
  frameworks/meta-lead-routes.md (instant form against click-to-WhatsApp),
  examples/rimal-meta-concepts.md. Edit: playbooks/meta.md (the "3 to 6
  concepts" rule retired).
- Paid placements in AI answers: one section in
  frameworks/automation-controls.md that points to the `ai-search` pack.
- Evals: scenarios 14 to 19 and their rubric entries (three per unit).
- Sources S115 to S135, retrieved 2026-12-10.

Checks: validate-pack, check-lines and check-org pass on this branch.

Still to measure in the first real job: whether AI Max beats the
baseline on booked outcomes in a UAE account; the share of relevant
terms in Arabic; whether generated Arabic text keeps a client's approved
wording; the fatigue thresholds and the concept counts per budget band
(set by judgement); the incremental attribution setting against a lift
result; the reply-time threshold that decides form against chat.
Not confirmed on a Meta page: the creative-diversity score and entity
grouping reported by trade sources; whether text disclaimers and AI Brief
exist in a given account.

## Finishing pass round 58 (2026-12-11)

Router, matrix and note brought up to date; checked by automated
readers and the repository checkers, not by a person.

- Router: every one of the 89 files under `skills/ppc-specialist` is
  linked from `SKILL.md`; 0 dead links. No file was removed: no
  judgement file is covered by a newer one.
- Sources: every one of the 217 entries in `sources.md` is cited by a
  remaining file; none removed.
- Matrix `docs/standards/skill-matrix-ppc-specialist.md` is version 2:
  each of the 17 rows has a "Taught in" field naming the pack files
  that teach it, and wording that leaned on a second reader or a human
  panel now says "automated readers" or names the gap.
- Coverage added since the map above: search-term waste review, build
  from plan, Meta account setup, formats, retargeting ladder, rules,
  bids and budgets, lead routes, WhatsApp message costs, Google lead
  signals and scaling rules, channel rejections, direct publisher
  buys, trafficking and tag QA, post-campaign review, and the ad-ops
  frameworks (insertion order, make-goods, pacing, discrepancies,
  fraud ladder, media maths). All are in the matrix rows PP01 to PP17.
- Findings (not rewritten): `frameworks/arabic-ad-copy.md` line 151
  has the client's reader confirm a dialect phrase; the line
  `frameworks/meta-retargeting-ladder.md` 61 asks for a person's
  review in a sensitive sector. Both are release steps by design.

## Round 60 (PP13)

- Taught PP13 in playbooks/craft-comparison.md; source S831.
- Person lines reworded: arabic-ad-copy, meta-retargeting-ladder,
  meta-lead-routes. Two questions added (Q18, Q19).
