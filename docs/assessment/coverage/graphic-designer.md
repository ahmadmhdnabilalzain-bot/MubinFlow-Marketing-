# Coverage: graphic-designer against the senior bar

Bar: `docs/assessment/bars/graphic-designer.md` (25 bullets, in order).
Pack read on branch `claude/bar-graphic-designer`, 2026-12-10. Statuses:
Matches, Partial, Missing, Route (a person does it; the agent directs,
briefs and judges).

Counts before: Matches 11, Partial 9, Missing 5, Route 0.
Counts after: Matches 22, Partial 0, Missing 0, Route 3.

## 1. Design systems and scalability

- Before: Partial
- Pack files before: frameworks/tokens.md; playbooks/build-a-modular-kit.md;
  playbooks/template-system.md (tokens, kit, templates; no governance,
  versions, adoption checks)
- After: Matches
- Files after: frameworks/design-system-governance.md (new); tokens.md
  unchanged
- Eval items: Scenario B15; questions Q25 to Q27

## 2. UX/UI architecture: sitemaps, flows, wireframes, prototypes

- Before: Missing
- Pack files before: None (no flow or wireframe method; site architecture is
  the web-developer's)
- After: Matches
- Files after: playbooks/flows-and-wireframes.md (flow, grey wireframes,
  states, prototype path); site map named as web-developer's
- Eval items: Scenarios B1, B2; Q9, Q10

## 3. Responsive and adaptive layout

- Before: Partial
- Pack files before: frameworks/dev-handoff.md (default breakpoints); small-
  screen.md and accessibility.md (touch target)
- After: Matches
- Files after: frameworks/responsive-layout.md (fluid vs adaptive, breakpoints
  by content, grid, clamp, container queries, targets, RTL)
- Eval items: Scenario B3; Q5 to Q8

## 4. Accessibility (WCAG 2.2)

- Before: Partial
- Pack files before: frameworks/accessibility.md (contrast, alt, pause,
  flashes, spacing); no 2.2 additions, reading order in RTL, reduced motion
  build
- After: Matches
- Files after: frameworks/wcag-22-design.md (2.4.11, 2.5.7, 2.5.8, 3.2.6,
  3.3.7, 3.3.8, reduced motion, language, status)
- Eval items: Scenario B4; Q1 to Q4

## 5. Brand stewardship, storytelling, logo execution

- Before: Matches
- Pack files before: playbooks/logo-identity.md; frameworks/brand-presence.md,
  visual-language.md, type.md; playbooks/assess-new-client.md
- After: Matches
- Files after: No change
- Eval items: scenarios-brand-kit.md 19, 20; scenarios.md 4

## 6. Motion and micro-interaction

- Before: Partial
- Pack files before: frameworks/arabic-in-motion.md (shaping, Lottie caveat);
  playbooks/banners.md
- After: Matches
- Files after: frameworks/micro-interaction.md (jobs, durations, easing,
  formats, spec, hand-off, reduced motion)
- Eval items: Scenario B5; Q22 to Q24

## 7. Graphic design and carousel architecture

- Before: Matches
- Pack files before: playbooks/social-carousel.md; frameworks/hierarchy.md,
  data-charts.md, covers-thumbnails.md
- After: Matches
- Files after: No change
- Eval items: scenarios.md 1, 11, 12

## 8. Latin typography and licensing

- Before: Matches
- Pack files before: frameworks/type.md, font-governance.md, licensing.md
- After: Matches
- Files after: No change
- Eval items: scenarios.md 7; questions.md

## 9. Arabic typography and lettering

- Before: Matches
- Pack files before: frameworks/arabic-type.md, arabic-lettering-systems.md;
  playbooks/bilingual.md
- After: Matches
- Files after: No change
- Eval items: scenarios.md 6, 15

## 10. Colour and contrast

- Before: Matches
- Pack files before: frameworks/colour.md
- After: Matches
- Files after: No change
- Eval items: scenarios.md 7

## 11. Photography, cut-outs, retouch ethics

- Before: Matches
- Pack files before: frameworks/photo.md, cutouts-and-masters.md
- After: Matches
- Files after: No change
- Eval items: scenarios.md 14

## 12. AI image generation and direction

- Before: Matches
- Pack files before: playbooks/ai-images.md; frameworks/licensing.md
- After: Matches
- Files after: No change
- Eval items: scenarios.md 5

## 13. Print production and packaging

- Before: Matches
- Pack files before: playbooks/prepare-print-files.md; frameworks/print.md,
  packaging-and-finishing.md
- After: Matches
- Files after: No change
- Eval items: scenarios.md 8

## 14. Export, formats and hand-off

- Before: Matches
- Pack files before: playbooks/export-handoff.md; frameworks/formats.md,
  naming.md
- After: Matches
- Files after: No change
- Eval items: scenarios.md 3

## 15. Print and screen on site

- Before: Partial
- Pack files before: frameworks/packaging-and-finishing.md (one press check
  line); frameworks/screens-at-distance.md (design only)
- After: Route
- Files after: playbooks/press-and-screen-on-site.md: a person attends; the
  agent briefs, writes the check sheet and judges photographs and measured
  numbers; cannot attend
- Eval items: Scenarios B14, B16; Q36 to Q38

## 16. Paid creative and test variations

- Before: Matches
- Pack files before: playbooks/paid-ads.md; frameworks/variations.md
- After: Matches
- Files after: No change
- Eval items: scenarios.md 2

## 17. CRO-aware design and data-driven iteration

- Before: Partial
- Pack files before: frameworks/variations.md (one variable); playbooks/web-
  visuals.md; no evidence method
- After: Matches
- Files after: frameworks/cro-aware-layout.md (layout principles, evidence
  order, heatmap threshold, one variable, symptom fixes); test analysis stays
  with the cro-specialist
- Eval items: Scenario B6; Q14 to Q16

## 18. User research and usability testing

- Before: Missing
- Pack files before: None
- After: Route
- Files after: playbooks/usability-check.md: the agent does the heuristic
  review and writes the test brief; a person recruits and runs sessions
- Eval items: Scenario B7; Q11 to Q13

## 19. Content strategy and UX writing with copy

- Before: Missing
- Pack files before: None (hierarchy only in frameworks/hierarchy.md)
- After: Matches
- Files after: frameworks/ux-writing-and-hierarchy.md (inventory, limits,
  microcopy, Arabic length, strings table, working with the copywriter)
- Eval items: Scenario B8; Q20, Q21

## 20. Legal and privacy in design

- Before: Partial
- Pack files before: frameworks/licensing.md; playbooks/ai-images.md (labels);
  no banner or consent design
- After: Matches
- Files after: frameworks/consent-and-disclosure-design.md (banner, form
  consent, labels, placement); rules stay in the compliance pack
- Eval items: Scenario B9; Q17 to Q19

## 21. Stakeholder communication

- Before: Missing
- Pack files before: None
- After: Route
- Files after: playbooks/present-and-defend-design.md: the agent writes the
  rationale and replies to written feedback; a person presents in the room
- Eval items: Scenario B10; Q30, Q31

## 22. Developer hand-off and front-end literacy

- Before: Partial
- Pack files before: frameworks/dev-handoff.md (spec format, states); no HTML,
  CSS, CMS or email limits
- After: Matches
- Files after: frameworks/front-end-literacy.md (browser behaviour, CSS
  strengths, hard parts, no-code limits, build review); build stays with the
  web-developer pack
- Eval items: Scenario B11; Q28, Q29

## 23. Mentorship and art direction

- Before: Missing
- Pack files before: checklists/review-check.md (a review checklist for the
  Director, not for juniors)
- After: Matches
- Files after: playbooks/art-direction-and-junior-review.md (direction,
  layered review, feedback, faults, development); coaching and hiring named as
  the creative-director's and managing-director's
- Eval items: Scenario B12; Q32, Q33

## 24. Scoping and estimation

- Before: Partial
- Pack files before: playbooks/plan-a-media-piece.md and templates/production-
  plan.md (media cost and steps, not design hours)
- After: Matches
- Files after: playbooks/scope-and-estimate-design.md (tasks, three-point,
  unit hours, multipliers, critical path, phases)
- Eval items: Scenario B13; Q34, Q35

## 25. Sector design craft

- Before: Matches
- Pack files before: frameworks/sector-real-estate.md, sector-government.md,
  sector-hospitality.md, sector-luxury.md, sector-fmcg.md
- After: Matches
- Files after: No change
- Eval items: scenarios-sectors.md S1 to S5

## Open items and blockers

- No bullet stays open for a missing pack file. Routes depend on
  people: a press check, a usability session and a client meeting are
  done by a person the pack tells the agent to name.
- Tools the agent does not have: Figma, Canva editing, After Effects,
  Rive, heatmap and session-recording tools, a consent platform, a
  real-device lab. Each file says what the agent writes instead.
- Sources not read: Apple Human Interface Guidelines layout page (needs a
  script), the Material 3 window-size and motion pages (needs a script
  or returned 404), Rive runtime docs (404), Canva help (403), ISO 3664
  and the UAE rules on accessibility for private sites. Statements that
  rest on them are tagged [unverified].

## Shared-pack gaps

- `compliance`: no UAE rule found that fixes a WCAG level for private
  sites; the compliance pack could record that finding.
- `out-of-home` and `platform-specs`: no LED-wall test-card spec; the
  pack names the method here, a shared file could hold it.
- `motion-design`: a written reduced-motion and Lottie weight rule would
  let this pack point instead of state [judgment].
