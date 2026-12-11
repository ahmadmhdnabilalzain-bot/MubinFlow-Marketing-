# Skill matrix: the graphic designer

Version 1, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
measured proof per skill) and 4eo (websites only for web work). Shape
and meaning of `built`: `skill-matrix-web.md`.

## How to read it

The seven fields and the meaning of `built` are the same as in
`skill-matrix-web.md`: a row is `built` only if its proof could be
run today, with the tool named, and its pass line read from the
output. Knowledge in a pack alone is at most `partly built`. Each pass
line names its reference standard (technique only, `LEDGER.md` 4eh).

Tools named here:

- **layout check** (`packages/studio/src/layout-check.ts`): cut or
  colliding words, text too small, a weak ground. Pure functions.
- **brand-kit checks** (`packages/brand-kit/src/`): contrast, safe
  zones, print preflight, lockups, file matrix.
- **business-kit** (`packages/business-kit/`): typeset, print and
  office files for a client.
- **picture checks** (`packages/finish/src/picture-check.ts`).
- **A reader panel**: three people who did not make the piece. No
  tool; the proof names it where used.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Summary of state

Built: 2 rows. Partly built: 10. Not built: 0. Rows: 12.

## Rows

### G01. Hierarchy and layout

- Mastery: one thing is seen first, then the next; the eye is led by
  size, weight, space and position, not by decoration.
- Proof task: lay out the daleel banner set and run the layout check.
- Measured by: studio layout check; a first-glance panel of three.
- Pass line: zero cut or colliding words; 3 of 3 panel members name the
  same first element in two seconds. Reference: Müller-Brockmann grid
  method and the Swiss tradition, technique only.
- State: partly built
- Backed by: skills/graphic-designer/frameworks/hierarchy.md,
  skills/graphic-designer/playbooks/banners.md,
  packages/studio/src/layout-check.ts,
  skills/graphic-designer/examples/daleel-banners.md
- Gap: layout faults are measured; hierarchy is judged by people only.

### G02. Type and scales

- Mastery: a small set of sizes from one scale, line lengths that
  read, and a hierarchy of weight, not of colour.
- Proof task: set a post, a banner and a one-page flyer from one scale.
- Measured by: layout check minimum size and a scale test.
- Pass line: every size is a step of the scale; no text under 24 px on
  a 1080 px canvas; zero off-scale values. Reference: Bringhurst
  and Tim Brown's modular scale, technique only.
- State: partly built
- Backed by: skills/graphic-designer/frameworks/type.md,
  skills/graphic-designer/frameworks/tokens.md,
  packages/studio/src/layout-check.ts
- Gap: minimum size is checked; no scale generator or off-scale test.

### G03. Arabic and Latin layout

- Mastery: right-to-left pages that are mirrored by design, not flipped:
  reading order, numerals, mixed lines and joined letters right.
- Proof task: lay out one bilingual post and one flyer, then run the
  Arabic copy check on every text line.
- Measured by: arabic copy check (direction, digits) and layout check.
- Pass line: zero direction or digit faults; zero words cut in either
  script; Arabic never set as separate letters. Reference: the
  Unicode bidirectional algorithm (UAX 9) and W3C Arabic layout
  requirements.
- State: partly built
- Backed by: skills/graphic-designer/frameworks/arabic-type.md,
  skills/graphic-designer/playbooks/bilingual.md,
  packages/engine/src/marketing/arabic-copy-direction.ts,
  packages/studio/src/layout-check.ts
- Gap: both checks run on text and boxes; no joined-letter render test.

### G04. Colour and contrast

- Mastery: palettes with roles and pairs that pass, in light and dark,
  and for people who see colour differently.
- Proof task: build the roles for the parent brand and check every
  text and graphic pair.
- Measured by: brand-kit colour and contrast checks.
- Pass line: every text pair 4.5 to 1; every graphic pair 3 to 1;
  zero pairs judged by the mean of the pixels behind. Reference:
  WCAG 2.2 success criteria 1.4.3 and 1.4.11.
- State: built
- Backed by: packages/brand-kit/src/colour.ts,
  packages/brand-kit/src/safe-contrast.ts,
  packages/brand-kit/tests/safe-check.test.ts,
  skills/graphic-designer/frameworks/colour.md
- Gap: none for contrast. Colour for colour-blind readers is not
  simulated.

### G05. Social and ad sets

- Mastery: a set that works in the feed: safe zones kept, first frame
  strong, text short, every size from one master.
- Proof task: build the rimal carousel and a paid set in the platform
  sizes and run the safe-zone check.
- Measured by: brand-kit safe-zone check and layout check.
- Pass line: zero elements in a platform's unsafe band; every size from
  the one master; zero text under the minimum. Reference: the platforms'
  published creative specifications, read on a stated date.
- State: partly built
- Backed by: skills/graphic-designer/playbooks/social-carousel.md,
  skills/graphic-designer/playbooks/paid-ads.md,
  packages/brand-kit/src/safe-zone.ts,
  packages/brand-kit/src/safe-check.ts,
  skills/platform-specs/SKILL.md
- Gap: zones are checked as listed; the lists are read by hand, and
  no first-frame test exists.

### G06. Data charts and infographics

- Mastery: a chart that tells one fact truthfully: axis from zero
  where needed, labelled, no decoration that misleads.
- Proof task: build the tharwa data post from a table of figures.
- Measured by: a figure-to-source check and a reader panel.
- Pass line: every plotted value equals its source value (zero
  differences); 3 of 3 readers state the one fact correctly.
  Reference: Tufte and the Financial Times Visual Vocabulary.
- State: partly built
- Backed by: skills/graphic-designer/frameworks/data-charts.md,
  skills/graphic-designer/examples/tharwa-data-post.md,
  packages/studio/src/families/graphics/chart.ts
- Gap: no automatic figure-to-source comparison; the chart family
  draws, it does not verify.

### G07. Print files

- Mastery: files a printer accepts: bleed, marks, colour profile,
  overprint and fonts embedded, with a proof the client can sign.
- Proof task: make a print-ready flyer and a business card set and run
  the preflight.
- Measured by: brand-kit print preflight and the business-kit checks.
- Pass line: preflight reports zero blocking faults; bleed 3 mm;
  PDF/X profile recorded; every font embedded. Reference: ISO 15930
  (PDF/X) and the Fogra print standards.
- State: built
- Backed by: packages/brand-kit/src/print-preflight.ts,
  packages/brand-kit/src/print-pdfx.ts,
  packages/brand-kit/tests/print.test.ts,
  packages/business-kit/src/file-checks.ts,
  skills/graphic-designer/playbooks/prepare-print-files.md
- Gap: none for the file checks. A press proof is not made here.

### G08. Image craft and AI images

- Mastery: images with one light and one palette; AI images directed,
  retouched and rejected when they fail, with the licence on file.
- Proof task: make six images for one campaign, reject two, record
  the source and licence of each.
- Measured by: picture checks and the asset licence record.
- Pass line: picture checks pass on every kept image; each has a
  licence line; zero images with hands, text or logos garbled.
  Reference: the Magnum and Annie Leibovitz lighting method, and the
  generator terms as read on a stated date.
- State: partly built
- Backed by: skills/graphic-designer/playbooks/ai-images.md,
  skills/graphic-designer/frameworks/photo.md,
  skills/graphic-designer/frameworks/licensing.md,
  packages/finish/src/picture-check.ts,
  packages/asset-pipe/src/licences.ts
- Gap: no garble detector; no cross-image look check.

### G09. Brand systems and templates

- Mastery: a kit others can use without breaking it: tokens, a
  template system, rules for variations and for what must not change.
- Proof task: build the modular kit for the sahaab client and have a
  second person make two new pieces.
- Measured by: brand-kit file matrix and a second maker's result.
- Pass line: every matrix row has its file or a stated reason; both
  new pieces keep the rules; zero token breaks.
  Reference: the public design systems of Atlassian and GOV.UK.
- State: partly built
- Backed by: skills/graphic-designer/playbooks/build-a-modular-kit.md,
  skills/graphic-designer/playbooks/template-system.md,
  packages/brand-kit/src/file-matrix.ts,
  packages/brand-kit/tests/files.test.ts,
  skills/graphic-designer/examples/sahaab-variations.md
- Gap: files are checked; no second-maker trial and no token-break
  test.

### G10. Accessibility in design

- Mastery: designs everyone can use: contrast, size, order, motion,
  alt text and clear focus, built in from the start.
- Proof task: run the rimal carousel and a web banner through the
  accessibility checklist and the contrast check.
- Measured by: brand-kit contrast check and the usability checklist.
- Pass line: zero WCAG 2.2 AA failures in contrast and size; every
  image has alt text; motion has a reduced form. Reference: WCAG 2.2
  AA, and the GOV.UK accessibility guidance.
- State: partly built
- Backed by: skills/graphic-designer/frameworks/wcag-22-design.md,
  skills/graphic-designer/frameworks/accessibility.md,
  skills/graphic-designer/playbooks/usability-check.md,
  packages/brand-kit/src/safe-contrast.ts
- Gap: contrast and size are measured; order, alt text and motion are
  checked by hand only.

### G11. Logo and identity work

- Mastery: knows the line between a design job and the logo
  designer's, and hands over with the right brief and files.
- Proof task: take a brand job, route the logo part to the logo
  designer with a brief, and build the system around the result.
- Measured by: the logo designer's file matrix and the hand-off check.
- Pass line: the hand-off names every input the logo designer needs;
  the returned file set matches its matrix with zero missing rows.
  Reference: the skill matrix for the logo designer (L11).
- State: partly built
- Backed by: skills/graphic-designer/playbooks/logo-identity.md,
  skills/graphic-designer/frameworks/naming.md,
  skills/logo-designer/frameworks/file-matrix.md,
  packages/brand-kit/src/file-matrix.ts
- Gap: no end-to-end run of the hand-off.

### G12. Present, review and hand off

- Mastery: shows work with its reasoning, takes notes without folding,
  and delivers files a developer or printer can use as they are.
- Proof task: present the daleel banners, take five notes, hand off
  to a developer and test the hand-off.
- Measured by: the export hand-off checklist and a developer's result.
- Pass line: the developer builds the page from the hand-off alone with
  zero questions on sizes, colours or states; every note has a reply.
  Reference: the published practice of design-engineering hand-off
  (Figma Dev Mode, Atlassian), technique only.
- State: partly built
- Backed by: skills/graphic-designer/playbooks/present-and-defend-design.md,
  skills/graphic-designer/playbooks/export-handoff.md,
  skills/graphic-designer/frameworks/dev-handoff.md,
  skills/graphic-designer/checklists/pre-handoff.md
- Gap: no developer trial has been run.
