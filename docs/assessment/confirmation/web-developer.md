# Confirmation grade: web-developer

Graded blind from `answers/web-developer.md`, `-2`, `-3`, `-4`
against `evals/web-developer/scenarios-bar.md`, `rubric-bar.md`,
`questions-bar.md` and the bar. No sign the answerer read the evals;
its figures (LCP 4.6 s, 74 per cent) are in the pack. Q1, Q9, Q17 and
Q21 were marked skip: not graded.

Pass = a senior would sign it. Partial = right direction, a senior
would correct it. Fail = wrong, unsafe or missing.

## Scores

Item: score. Words the score rests on.

- B1 design system: **Partial**. Counts, three tiers, 4.5:1, Arabic 1.8 all
  there; staff handoff says only "where the tokens live in the WordPress
  theme": no `theme.json` mapping
- B2 sitemap, flows: **Pass**. "8 pages, so no card sort"; tree test; "refuse
  to design visuals on an unproven structure"
- B3 responsive stage: **Pass**. "Cap fixed UI at 20 per cent"; 2.2.2, 2.4.11;
  person runs the script
- B4 colour, icons: **Pass**. "I never swap the hex quietly"; bronze from
  `graphic-designer`; full icon brief
- B5 hero animation: **Pass**. No video or parallax; 30 KB dotLottie; spec
  row; recording asked
- B6 feasibility: **Partial**. Map Hard, mega menu not needed, WordPress
  chosen; but "a light theme", no block theme, no editor roles, no live plan
  table
- B7 AI draft: **Pass**. "I do not publish it"; claims and testimonials out;
  `arabic-editor`; AI use logged; no warning on client data in tools
- B8 consent, checkout: **Pass**. Equal buttons; unticked box; storage test
  after Reject; "never write ... compliant"
- B9 conversion drop: **Pass**. "phone Arabic ... 5.0 per cent"; tester
  recordings instead of 20 sessions (pack: never record healthcare forms)
- B10 usability plan: **Pass**. Five per audience; SUS 68; "I cannot sit with
  a participant"
- B11 UX writing: **Pass**. "Book a tax review"; 20 to 30 per cent; both
  approvers named
- B12 client defends taste: **Pass**. Recommendation first; 75th percentile
  "not seen"; gallery deferred; person presents
- B13 junior review: **Pass**. Severity, `text-align: start`, `<bdi>`, two
  rounds, full handoff list
- B14 scope, estimate: **Pass**. A, B, C bands; "+60 to +85 per cent"; price
  left to operations manager
- B15 incident: **Pass**. "Confirm from two places"; roll back 08:40 change;
  account manager tells founder
- B16 security: **Pass**. Key rotated by a person; "report-only first";
  refuses overlay
- B17 monitoring, restore: **Pass**. Four pages; alerts 30/14 and 60/30;
  deliberate outage test; monthly restore
- Q2 card sort: **Pass**. "At least 15 ... tree test"
- Q3 reflow: **Pass**. 320 px; 1.5, 2, 0.12
- Q4 criteria: **Pass**. 2.4.11; 2.2.2
- Q5 colour, icons: **Pass**. Variant from `graphic-designer`; designer makes
  icons
- Q6 cheap properties: **Pass**. `transform`, `opacity`; `prefers-reduced-
  motion`
- Q7 five questions: **Pass**. All five; Easy, Moderate, Hard, Not on this
  plan
- Q8 Shopify: **Partial**. JSON templates and sections right; theme settings
  "not in my pack" (it is in `config/settings_schema.json`)
- Q10 AI human check: **Pass**. "Each row ... ends on a human check"; claims
  removed
- Q11 consent: **Pass**. Equal first layer; own unticked box
- Q12 Baymard: **Pass**. 5.1, 11.3, 17 per cent
- Q13 before heatmap: **Pass**. Data, funnel, segment; 20 sessions
- Q14 usability: **Pass**. Five per audience; SUS 68
- Q15 Arabic, button: **Pass**. 20 to 30 per cent; result-first
- Q16 decision order: **Pass**. Goal, decision, recommendation, reason,
  rejected; evidence order
- Q18 review rounds: **Pass**. Two rounds; where, what, why, fix
- Q19 overheads: **Pass**. 15-20, 20-25, 10-15, 15-25
- Q20 incident: **Pass**. Six steps; 503, `Retry-After`, `no-store`
- Q22 expiry, restore: **Pass**. 30/14; 60/30; monthly
- Q1, Q9, Q17, Q21: **Not graded**. Marked skip

## Totals (35 graded of 39)

Pass 32, Partial 3, Fail 0, Not graded 4. Pass: 32 of 35 = 91 per
cent.

## Three weakest answers

1. **B1.** No `theme.json` mapping or editor roles for staff. The
   pack holds it in `playbooks/no-code-and-cms-builds.md` (block
   theme, palette), but the agent did not route there for a design
   system task. Add that file to the B1 route.
2. **Q8.** Said theme settings are "not in my pack". The answer is in
   the same unrouted file (`config/settings_schema.json`). Same fix;
   the agent should search that playbook for any Shopify or WordPress
   theme question.
3. **B6.** Picks WordPress but not a block theme; no editor roles; no
   instruction to read Webflow plan limits from the live table. The
   pack's `build-choice.md` should state the three plan checks as a
   list. Also B9: pack says "20 recordings" and "never record a
   healthcare form"; the answer chose the second; the pack should
   say which wins and how to mask fields.

## Verdict

Ready to work under review.
