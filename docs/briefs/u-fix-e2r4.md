# Fix wave 4 after exam 2: five units

ROLE: WORKER briefs. Units W1 to W5. A worker does one unit. File
sets do not overlap. Base branch: `claude/adoring-franklin-htqrwx`.
Push only to the branch named in the session prompt. Open no pull
request.

## Rules for every unit

The rules in `docs/briefs/u-fix-e2r3.md` ("Rules for every unit",
1 to 6) bind every unit here, with these changes:

1. Source numbers: only the range your unit names.
2. Eval files for this wave: `scenarios-w4.md` and `rubric-w4.md`.
3. Time limit 120 minutes. Report to the lead session
   `session_01CnH9wt6XhAcUhHV3HNiWX3` with send_message: files
   changed, each fact with its source and verbatim line, anything
   unverified, and every other pack line (file and line) that states
   the same fact differently.
4. Where this brief states a fact, the lead has read the primary
   source today; still put the verbatim line in `sources.md`.
5. Checks before every push: `node tools/check-lines.mjs`,
   `node tools/validate-pack.mjs skills/<pack>` for each pack you
   touch, `npm run -s gen:agents` with any regenerated files
   committed.

## W1: performance-lead and ppc-specialist (S40500+)

Files: `skills/performance-lead/**`, `skills/ppc-specialist/**`,
their `evals/` folders.

- Meta account spending limit. It is set to the agreed cap itself.
  The "cap plus 10%" idea belongs to lowering a lifetime budget, not
  to the account spending limit (Meta Business Help, answer
  203183363050448). Correct every line that says cap plus 10%:
  at least `ppc-specialist/checklists/pre-launch.md` line 29 and
  `ppc-specialist/playbooks/meta-campaign-build.md` line 179; grep
  both packs for any other.
- Google Ads seasonality adjustments. Google's help (answer
  10369906): for an expected +50% conversion rate "you can create a
  seasonality adjustment that increases the conversion rate by up
  to 50%". Enter the expected change itself; remove the advice to
  enter less than the index (`performance-lead`
  `seasonality-auction.md`, about lines 66 to 71).
- Launch review: rank blocking problems by what they break. Money
  and measurement first (who pays, the bid or cost control, the
  server-side conversion feed), then budget split and audience
  exclusions. Flag as blocking only what stops a safe launch; the
  rest are notes. Put the order in the review checklist and the
  router.
- Budget allocation notes: compare the options in numbers (the
  contribution each option is expected to return), not only in
  words; add the step to the allocation playbook.
- Projections such as results per week per ad set: state which cost
  the figure is based on (the cost goal, an estimate, last month's
  actual) and give the figure on that basis.

## W2: business-kit-designer (S40600+)

Files: `skills/business-kit-designer/**`, its `evals/` folder.

- vCard `N`. IANA's vCard properties registry now points `N` to RFC
  9554 section 2.2, whose ABNF is
  `N-value = list-component 6(";" list-component)`: exactly seven
  components (family; given; additional; prefixes; suffixes;
  secondary surname; generation), empty ones still separated.
  Rewrite rule 1 of `library/m7/vcard-property-registry.md`, its
  worked case and the make-the-vcard-and-qr playbook to write seven,
  keeping rule 2 (also fill the old component). Recount any QR byte
  or version figure that depends on the card's length.
- Email client CSS support. Rebuild the support cells of
  `library/m7/email-client-feature-data.md` from caniemail's own
  data (the site's per-feature pages or its public data file), with
  the value letters exactly as caniemail spells them and the date
  read. Cover at least the common layout and styling features
  (display flex and grid, media queries, background images, border
  radius, web fonts, dark mode media query, position, gap). Mark
  any cell you cannot read today as unverified.
- Print condition for laminated coated stock. FOGRA49 and FOGRA50
  are the 2012 matt and glossy laminate sets built on FOGRA39
  (eci.org downloads, news of 2012). On 30 October 2020 ECI
  released profiles for PSO Coated v3 with matt and glossy
  lamination: find the data set names (FOGRA56 and FOGRA57 are
  expected) and profile file names on eci.org and state them in
  `library/f2/print-condition-data-sets.md`, the SKILL.md line 249
  router and any playbook step that picks a profile.
- Proof control strip: the name and current version of the control
  strip used to verify a contract proof (the Fogra Media Wedge, its
  version) and when to print it.

## W3: marketing-analyst and measurement (S40700+)

Files: `skills/marketing-analyst/**`, `skills/measurement/**`, their
`evals/` folders.

- GA4 dashboard limits. Google Analytics Help "About Google Analytics
  dashboard" (answer 17217303), section Limitations: "Standard
  properties are limited to a maximum of 15 cards per dashboard,
  while premium properties support up to 30 cards"; "API support,
  segments, and card-level comparisons are currently not
  supported". Correct `marketing-analyst/frameworks/`
  `reporting-tool-limits.md` (about line 26) and
  `measurement/event-limits.md` (about lines 148 to 153), which say
  no cap is published.
- GA4 event data import: the metric GA4 shows to validate an import
  after upload, as spelled in the interface; route it from the
  import file and the analyst's playbook.
- Google Business Profile metrics in reporting: the metrics shown
  (names and count) as Google publishes them; route from the
  reporting playbook.

## W4: cro-specialist and design-foundations (S40800+)

Files: `skills/cro-specialist/**`, `skills/design-foundations/**`,
their `evals/` folders.

- UAE Design System (the federal government design system):
  component colour and tint rules (the fill colours and pattern
  tints its components use) and the Roboto weights it loads. State
  them in `design-foundations/interface/uae-design-system.md` from
  the system's own pages; today some sit only in
  `creative-director/frameworks/sector-government.md` (do not edit
  that file; list any conflict).
- GrowthBook experiment defaults: the default thresholds for the
  pre-exposure imbalance check and the other health checks, from
  GrowthBook's docs, in the cro-specialist experiment-plan playbook.
- Test decision fields: when a form's decision field asks whether
  the variant ships now and the answer is that it does not (even
  with a rerun planned), the value is the one meaning "keep the
  control", never "other". Add to the readout checklist.

## W5: quality-reviewer and social-media-manager (S40900+)

Files: `skills/quality-reviewer/**`, `skills/social-media-manager/**`,
their `evals/` folders.

- C2PA signing algorithms: the COSE algorithm identifiers C2PA
  allows, from the C2PA specification and the IANA COSE registry
  (including the Ed25519 and ML-DSA entries if listed), and the
  `c2pa.types.model.*` values for AI model ingredients. Add to
  `library/review-method/c2pa-validation.md`.
- Instagram Reel cover. A Reel shows in the profile grid and feed
  crops: when the cover must suit those crops, set a cover image
  (`cover_url`) designed for the crop, not only a frame offset
  (`thumb_offset`); list it as an issue when a plan leaves it out.
  Add to the vertical cut-downs framework and the shot-plan step
  that plans cut-downs for each placement.
