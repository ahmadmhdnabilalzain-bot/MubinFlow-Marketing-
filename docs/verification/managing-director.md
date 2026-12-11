# Verification note: managing-director pack

Built on branch `claude/kb-managing-director`. Facts that can change
were checked on live pages on 2026-12-06 and are tagged with source
ids; items not confirmed on an opened page carry `[unverified]`.

## What was built

- Router `SKILL.md`; 17 playbooks; 15 frameworks; 2 templates
  (`proposal`, `agency-scorecard`); 4 worked examples on fixture
  clients; 6 checklists; `uae.md`; `tools.md`; `sources.md` (65
  sources). Counts as of round 58; the first build held fewer.
- Evals in `evals/managing-director/`: 14 scenarios, a rubric and a
  bar set (`scenarios-bar.md`, `questions-bar.md`, `rubric-bar.md`).

## Coverage map

- Positioning and catalogue: playbooks/positioning-and-catalogue.md
- Pricing, packaging, rate card: playbooks/pricing-and-packaging.md,
  frameworks/pricing-models.md
- New business, qualification, no free strategy:
  playbooks/win-new-business.md, frameworks/pitch-qualification.md
- Strategy approval: playbooks/strategy-approval.md,
  frameworks/quality-governance.md
- Monthly review and scorecard: playbooks/monthly-agency-review.md,
  templates/agency-scorecard.md
- Escalation: playbooks/escalation-handling.md
- Resources and capacity: playbooks/resources-and-capacity.md
- Portfolio and concentration: playbooks/portfolio-management.md,
  frameworks/agency-economics.md
- Partnerships and representation:
  playbooks/partnerships-and-representation.md
- Agency economics: frameworks/agency-economics.md
- Proposal and scope anatomy: frameworks/proposal-and-sow-anatomy.md
- Pipeline and cash flow: frameworks/pipeline-and-cash-flow.md
- Media money and transparency:
  frameworks/media-money-and-transparency.md
- Risk register: frameworks/risk-register.md
- Decision rights: frameworks/decision-rights.md
- Honesty with clients: frameworks/client-honesty.md
- AI-operated agency: frameworks/ai-operated-agency.md
- UAE licensing, VAT, corporate tax, payment, procurement: uae.md
- Review client reports of high-value accounts:
  playbooks/client-report-review.md
- Lead the senior team: playbooks/lead-senior-team.md
- Presenting and pitching in person:
  frameworks/presenting-and-pitching.md
- Acting alone: SKILL.md section Acting alone
- Tools: tools.md

## Checks

- `node tools/validate-pack.mjs skills/managing-director`: PASS
  (deferred links to shared packs not yet merged).
- `node tools/check-lines.mjs`: PASS.
- The one `length` failure on `sources.md` (60 sources) is expected.
- Second pass: VAT thresholds, filing period, Small Business Relief,
  e-invoicing dates, Google Partner requirements, federal supplier
  documents and the Promethean margins were re-opened and match.

## Alignment pass

- Strategy: reviews by the Creative Director and Performance Lead,
  sign-off by the Account Manager, approval by the Managing Director
  when major (the five conditions in `org/org.json`), then client
  approval. Sending to the client is a release by a person.
- `## Acting alone` uses the four columns; release levels 0 to 2
  replace the earlier autonomy levels.
- Templates carry the shared header, Open items and Hand-off; examples
  are filled in. A change-order sign-off gate and the client-report
  review rule (top five by revenue or above 15%) were added.
- Law, dates and permits link to `compliance` and `uae-market`.

## Final round

- Templates hold their whole structure in one fenced block; both
  examples carry the same title, header lines and `## ` headings.
- The margin working for a proposal is kept apart from the proposal.
- Sign-off checks added for `budget-allocation`, `sop` and `ops-review`.
- Acting alone gives level 2 for invoice reminders and the scorecard
  and bars any change that widens a release level, limit or standing
  release. A person, not the Managing Director agent, releases spend.

## What remains

- Agency margin and utilisation benchmarks come from a few surveys
  of different sizes and regions; no utilisation or revenue-per-head
  figure passed the source check, so those are marked as judgement.
- Dubai agency activity code, Abu Dhabi and free-zone licence details,
  advertiser-permit scope for companies, current default late-payment
  interest, corporate tax registration deadlines and tender bond
  practice were not confirmed on primary pages.
- Platform AI-labelling and partner-programme rules change often and
  are described by pointing to the live page.
- Shared packs (`uae-market`, `compliance`, `measurement`) were not yet
  merged when this was written; links are deferred.

## Mastery build (2026-12-10)

Unit: pricing for an agency run by agents.

- Framework `frameworks/ai-agency-pricing.md`: repeatability and
  measurability, output packages, cost per approved piece, the
  discount reply, hybrid fee with a floor, media-money and honesty
  limits.
- Playbook `playbooks/ai-package-pricing.md`.
- Cross-reference added in `frameworks/pricing-models.md`; scorecard
  row "cost per approved piece" in the template and example.
- Evals: scenarios 12 to 14 and rubric entries.

Still to measure: cost per approved piece and approval rate in the
first real job; the WPP outcome-pricing position was read on primary
transcripts on 2026-12-10 [S62][S63] and the earlier "years away"
line was dropped; Omnicom's investor pages did not open (www.omc.com
/investor-relations/ 404; investor.omc.com 403 bot wall), so its
position stays unverified.

## Finishing pass (round 58)

Checked by automated readers and the pack tools; no person checked
any line.

- Router: every one of the 47 files under the pack is linked from
  `SKILL.md`; no link is dead. No file was removed, since no newer
  file covers another.
- Sources: all 65 source ids in `sources.md` are cited by a file in
  the pack or its evals; none removed.
- Matrix `docs/standards/skill-matrix-managing-director.md` rewritten
  to version 2: a "Taught in" field per row against the pack as it now
  stands; the pricing row follows the pack's rule (cost sheet times
  five, no floor of its own). No state changed.
- Open findings, reported and not rewritten:
  - The pack states no pricing floor while the engine discount code
    takes an owner-set floor; the two are not compared by any check.
  - Lines where a person reads or checks something remain in
    `templates/proposal.md` (line 91, "person reviews it"),
    `playbooks/ai-package-pricing.md` (line 51, "checked by someone
    other than"), `playbooks/org-design-and-succession.md` (lines 7,
    102, 119: owner approves, counsel checks),
    `playbooks/rooms-and-representation.md` (line 46) and
    `examples/proposal-tharwa-advisory.md` (line 55). Several are
    owner decisions under the decision rights and may stay; the
    reviewing and checking lines need a ruling.
  - Two examples are not artifacts (decline note, positioning case);
    the validator lists them and passes.
