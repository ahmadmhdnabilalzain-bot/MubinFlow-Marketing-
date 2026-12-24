# Skill matrix: the graphic designer

Version 2, 2026-12-11. Owner directions: `LEDGER.md` 4en (mastery, a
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
- **The Arabic gate (4me)** (`packages/reader-panel`): three blind model
  readers that did not make the piece. The proof names it where used.

The agent counts as built only when every row has passed and the owner
has seen the proof work (4en). Today no row has had that step.

## Round 49 audit (2026-12-11)

Every row was re-marked against code run in this audit: `pnpm
install`, Ghostscript added to the host, OCR data fetched for
arabic-check, then the named package tests. Where a row names
a second reader, reviewer or panel of people, read automated model
readers (`LEDGER.md` 4er): they run on recorded answers until the key
(4eg), so a pass line that needs them is at most `partly built`. A
row with only pack text and no code is `not built`. Nothing here says
a person checked anything.

## Round 56 rewrite

The pack was rebuilt around studied work (idea sentence, make then
filter, studied social, cards and profiles) and the choice note now
sits in the template under Summary. Rows G18 to G20 are new and
teach those skills; G05 and G12 now name the judgement files they
lean on. Where a row needs readers, they are automated readers on
recorded answers (`LEDGER.md` 4er), so no row claims more than
`partly built`. Nothing here says a person checked anything.

## Summary of state

Built: 1 row. Partly built: 17. Not built: 2. Rows: 20.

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
- Gap: The layout check finds cut or colliding words, small text and a weak
  ground (13 tests pass). Which element is seen first needs automated viewers
  (key, 4eg), none wired. Size M.

### G02. Type and scales

- Mastery: a small set of sizes from one scale, line lengths that
  read, and a hierarchy of weight, not of colour.
- Proof task: set a post, a banner and a one-page flyer from one scale.
- Measured by: layout check minimum size and a scale test.
- Pass line: every size is a step of the scale; no text under 24 px on
  a 1080 px canvas (running text in a Story 40 px); zero off-scale
  values. Reference: Bringhurst
  and Tim Brown's modular scale, technique only.
- State: partly built
- Backed by: skills/graphic-designer/frameworks/type.md,
  skills/graphic-designer/frameworks/tokens.md,
  packages/studio/src/layout-check.ts
- Gap: The 24 px floor is checked. No scale generator and no off-scale test
  found in studio, brand-kit or engine. Size S.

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
  packages/studio/src/layout-check.ts, packages/arabic-check/src/shape.ts
- Gap: arabic-check now shapes each Arabic run glyph by glyph and reads the
  render back by OCR (48 tests pass); it takes a page, text with a font, or a
  PNG with the words typed in. Not joined to the layout check or to studio
  stills. Size M.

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
- Gap: None for contrast (safe-check tests pass). Colour for colour-blind
  readers is not simulated.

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
  skills/graphic-designer/frameworks/studied-social.md,
  skills/graphic-designer/playbooks/paid-ads.md,
  packages/brand-kit/src/safe-zone.ts,
  packages/brand-kit/src/safe-check.ts,
  skills/platform-specs/SKILL.md
- Gap: Safe zones and avatars are checked as listed; the lists are kept by
  hand and dated; no first-frame test. Size M.

### G06. Data charts and infographics

- Mastery: a chart that tells one fact truthfully: axis from zero
  where needed, labelled, no decoration that misleads.
- Proof task: build the tharwa data post from a table of figures.
- Measured by: a figure-to-source check and the Arabic gate (4me).
- Pass line: every plotted value equals its source value (zero
  differences); 3 of 3 readers state the one fact correctly.
  Reference: Tufte and the Financial Times Visual Vocabulary.
- State: partly built
- Backed by: skills/graphic-designer/frameworks/data-charts.md,
  skills/graphic-designer/examples/tharwa-data-post.md,
  packages/studio/src/families/graphics/chart.ts
- Gap: The chart family draws bars, lines and donuts. Nothing compares each
  plotted value with its source. Size M.

### G07. Print files

- Mastery: files a printer accepts: bleed, marks, colour profile,
  overprint and fonts embedded, with a proof the client can sign.
- Proof task: make a print-ready flyer and a business card set and run
  the preflight.
- Measured by: brand-kit print preflight and the business-kit checks.
- Pass line: preflight reports zero blocking faults; bleed 3 mm;
  PDF/X profile recorded; every font embedded. Reference: ISO 15930
  (PDF/X) and the Fogra print standards.
- State: partly built
- Backed by: packages/brand-kit/src/print-preflight.ts,
  packages/brand-kit/src/print-pdfx.ts,
  packages/brand-kit/tests/print.test.ts,
  packages/business-kit/src/file-checks.ts,
  skills/graphic-designer/playbooks/prepare-print-files.md
- Gap: Was built. With Ghostscript the preflight reads resolution, ink
  coverage, structure, bleed and marks (18 print tests pass). Its pass line
  also names fonts embedded and a PDF/X profile: text is outlined, so no font
  check exists; there is no overprint check and no PDF/X validator. Size M.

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
- Gap: Picture checks pass (8 tests); asset-pipe keeps licences. No garble
  detector and no cross-image look check. Size M.

### G09. Brand systems and templates

- Mastery: a kit others can use without breaking it: tokens, a
  template system, rules for variations and for what must not change.
- Proof task: build the modular kit for the sahaab client and have a
  second, blind model maker make two new pieces.
- Measured by: brand-kit file matrix and a second model maker's result.
- Pass line: every matrix row has its file or a stated reason; both
  new pieces keep the rules; zero token breaks.
  Reference: the public design systems of Atlassian and GOV.UK.
- State: partly built
- Backed by: skills/graphic-designer/playbooks/build-a-modular-kit.md,
  skills/graphic-designer/playbooks/template-system.md,
  packages/brand-kit/src/file-matrix.ts,
  packages/brand-kit/tests/files.test.ts,
  skills/graphic-designer/examples/sahaab-variations.md
- Gap: The file matrix is tested; no token-break test and no second-maker run
  (needs an automated maker, key 4eg). Size M.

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
- Gap: Contrast and size are measured for designs. site-judge reads alt text
  and motion on web pages only; for designs they stay by hand. Size M.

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
- Gap: Hand-off rules are in packs; no run of the hand-off to the logo
  designer, and nothing checks the returned set against L11. Size S.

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
- Gap: Hand-off rules are in packs; no automated developer or printer trial
  exists. Size M.

### G13. Big format and out of home

- Mastery: Sets artwork for roll-ups, hoardings, vehicles and exhibition
  stands: scale, bleed at size, viewing distance, low-resolution limits.
- Proof task: Make a roll-up banner and a hoarding at stated viewing
  distances.
- Measured by: A size and distance check over the artwork (none exists).
- Pass line: Type height meets the viewing distance for every size; bleed
  and effective ppi are stated; files open as made.
- State: not built
- Backed by: skills/graphic-designer/frameworks/screens-at-distance.md,
  skills/graphic-designer/frameworks/print.md
- Gap: Pack text only; print preflight is built for card and A4 sizes. Size M.
  Outdoor adverts are not a service we sell (4vi): advice only, or a size shown
  inside an identity order.

### G14. Packaging and labels

- Mastery: Lays out a pack, label or sticker with dielines, bilingual
  mandatory text and finishing marks.
- Proof task: Make a label for a food fixture with a dieline and Arabic and
  English mandatory text.
- Measured by: A dieline and label-text check (none exists).
- Pass line: Dieline kept; both languages present; every mandatory line
  is listed as the client's to confirm.
- State: not built
- Backed by: skills/graphic-designer/frameworks/packaging-and-finishing.md,
  skills/graphic-designer/frameworks/sector-fmcg.md
- Gap: Pack text only; no dieline or label writer. Size L. Packaging is not a
  service we sell (settled): advice only.

### G15. Editable layered sources

- Mastery: A client's own designer can open and edit the social and ad
  artwork, with live type named by font and swatches by name.
- Proof task: Export the rimal carousel as layered sources and edit one slide.
- Measured by: An open-and-edit trial in a design application.
- Pass line: All layers, styles and swatches survive; every font is named,
  not embedded.
- State: partly built
- Backed by: packages/studio/src/scene.ts, packages/brand-kit/src/svg.ts,
  packages/business-kit/src/idml/writer.ts
- Gap: SVG masters and IDML (print only) exist; studio scenes are our own
  format. No layered social file; no design application here to open one. Size
  L.

### G16. Mandatory marks and disclosures on artwork

- Mastery: Places the permit number, licence line, advertiser mark or paid
  label the audience and channel need, large enough to read.
- Proof task: Run a real estate ad and an influencer post with and without
  their marks.
- Measured by: engine preflight consent and endorsement gates.
- Pass line: The missing mark is held with its place; present marks are at the
  stated size; no claim of legal compliance.
- State: partly built
- Backed by: packages/engine/src/marketing/preflight-consent.ts,
  packages/engine/src/marketing/preflight-endorsement.ts,
  skills/graphic-designer/frameworks/consent-and-disclosure-design.md
- Gap: The gates read copy; nothing measures a mark's size or place on the
  artwork. Size M.

### G17. Batch production with automated checks

- Mastery: Turns one approved master into the whole weekly set for many
  clients, each checked before preview.
- Proof task: Render a set of ten pieces and write one report of every fault.
- Measured by: studio render and layout check, safe-zone and contrast checks.
- Pass line: Every piece is rendered and checked; one report lists faults by
  piece; none leaves with a fault.
- State: partly built
- Backed by: packages/studio/src/measure.ts,
  packages/brand-kit/src/safe-check.ts, packages/studio/src/cli.ts
- Gap: Each check runs on one piece; no runner found that applies layout,
  safe-zone and contrast over a set and writes one report. Size M.

### G18. One idea, routes and a reasoned pick

- Mastery: every piece starts from an idea sentence a rival's name
  does not fit; the default is named and struck or kept with the
  client's reason; several routes are explored in words, few are
  built, and the pick and runner-up are separated by one question.
- Proof task: make the rimal carousel brief again from the
  pack alone and write its choice note.
- Measured by: the choice-note checklist items; automated readers on
  the judgement scenarios, run on recorded answers.
- Pass line: all five choice-note items present; the readers name the
  same stronger candidate as the key in the judgement scenarios and
  give the reason. Reference: the studied library under
  `skills/taste/library/`, technique only.
- State: partly built
- Backed by: skills/graphic-designer/frameworks/make-then-filter.md,
  skills/graphic-designer/checklists/pre-handoff.md,
  skills/graphic-designer/templates/design-deliverable.md,
  evals/graphic-designer/scenarios-judgement.md
- Gap: No run on live readers yet; the key is written by hand and the
  readers see recorded answers only. Size S.

### G19. Cards and small printed pieces

- Mastery: a card, voucher, tag or invitation that works in a hand:
  one finish, one device, the stock and size chosen with the idea.
- Proof task: design a voucher and an invitation for one client and
  run the print preflight on both.
- Measured by: brand-kit print preflight and layout check; automated
  readers against the nearest studied card.
- Pass line: zero preflight faults; the readers do not call either
  piece the weak version in the nearest study. Reference: studied
  cards in the shared taste pack, technique only.
- State: partly built
- Backed by: skills/graphic-designer/frameworks/studied-cards.md,
  skills/graphic-designer/playbooks/small-printed-piece.md,
  packages/brand-kit/src/print-preflight.ts
- Gap: Preflight reads files, not the feel in the hand; no stock
  proof. Size M.

### G20. Pieces with pages

- Mastery: a brochure, report or deck that holds pace across
  spreads: one system, a rhythm of loud and quiet pages, read as a
  pair.
- Proof task: lay out a six-page piece in both languages and check
  each spread at print size.
- Measured by: studio layout check on every page; automated readers
  on the spreads against the nearest studied profile.
- Pass line: zero cut or colliding words on any page; readers name
  the same page order and the same loudest page. Reference: studied
  profiles in the shared taste pack, technique only.
- State: partly built
- Backed by: skills/graphic-designer/frameworks/studied-profiles.md,
  skills/graphic-designer/playbooks/piece-with-pages.md,
  packages/studio/src/layout-check.ts
- Gap: Layout check runs per page, not across a spread or a set. Size M.
