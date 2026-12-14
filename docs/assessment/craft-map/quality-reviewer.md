# Craft map: Quality reviewer

Unit M4, brief docs/briefs/u-craft-map.md. Role: the reviewer who did
not make the piece: critique of rendered work, review of generation
plans, accept or refuse each generated attempt, audit of finished
films, designs, marks, pages and posts, sampling in bulk, holds and
releases. Packs read: quality-reviewer plus the shared packs its
agent.md lists (blender, compliance, document-shapes, ecommerce,
gemini, higgsfield, measurement, media-generation, platform-specs,
taste, uae-market, video-editing, video-production). Held means a file
teaches it, not that it meets the bar of LEDGER 4gt.

## Counts

- Topics: 71. Held: 38. Thin: 24. Missing: 9.
- Held = a pack file teaches it to working depth. Thin = a file
  touches it but lacks the named depth. Missing = no file.

## Sources the map is built from

- ISO/IEC/IEEE 29119 software testing, ISO 2859 sampling by
-  attributes, ISTQB Foundation and Advanced syllabi: test design,
-  defect classes, sampling, reporting.
- ISO 9001 quality-management clauses on inspection and control of
-  non-conforming output.
- Netflix partner delivery, QC and timed-text specifications; EBU QC
-  and R128 documents; DCI digital cinema specification: film QC
-  topics.
- WCAG 2.2, ITU-R BT.1702 and the Harding flash method, EN 301 549:
-  accessibility checks.
- W3C and Google web performance and Lighthouse documentation; MDN
-  testing guides: web QA topics.
- FOGRA and PDF/X references and print preflight guides; Pantone and
-  ICC basics.
- C2PA specification, SynthID notes, UAE Media Council advertising
-  and AI-content rules: provenance and compliance review.
- Design critique practice (D&AD, Cannes Lions, Awwwards judging
-  criteria); senior QA lead, creative reviewer and art-director job
-  descriptions.

## Craft tree and status

### Method

**Process**

- T01 Fresh-context independence of the reviewer: HELD.
  quality-reviewer/frameworks/independence.md.
- T02 The bar: studied library against the piece: HELD.
  frameworks/the-bar-at-the-reviewers-desk.md, reference-sets.md, taste/library.
- T03 Critique rubric and named moves: HELD. frameworks/critique-rubric.md,
  the-critique.md, named-moves.md.
- T04 Severity classes and the quality budget: HELD.
  frameworks/severity-and-the-budget.md.
- T05 Evidence standards and sampling: HELD.
  frameworks/evidence-and-sampling.md, sampling-power.md,
  playbooks/sample-in-bulk.md.
- T06 Statistical acceptance sampling (AQL, ISO 2859): HELD.
  frameworks/sampling-power.md; no AQL plan tables or lot-acceptance rule.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/acceptance-sampling.md
- T07 Judge calibration and inter-rater agreement: HELD.
  frameworks/judge-calibration.md, blind-comparison.md.
- T08 Blind comparison and side-by-side: HELD.
  playbooks/run-a-blind-comparison.md, beat-the-field-side-by-side.md.
- T09 Expected spend and first-attempt share: HELD.
  frameworks/expected-spend.md, playbooks/first-attempt-share.md.
- T10 Hold, release and refusal writing: HELD. playbooks/hold-or-release.md,
  write-a-refusal.md.
- T11 Marks carried through the chain: HELD.
  frameworks/marks-through-the-chain.md.
- T12 Review under deadline: HELD. playbooks/review-under-deadline.md.
- T13 Test-case design for a deliverable (equivalence, boundary): HELD. No
  file; checklists exist but no test-design method.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/test-case-design.md
- T14 Regression and change review (what changed since last pass): HELD.
  marks-through-the-chain.md; no diff-based review method.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/regression-review.md
- T15 Defect reporting and root-cause grouping: HELD.
  frameworks/fault-catalogue.md; no root-cause method.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/defect-root-cause.md
- T16 Field data after launch and feedback loop: HELD.
  frameworks/field-data-after-launch.md.
### Plans

**Review**

- T17 Reviewing a generation plan before spend: HELD.
  playbooks/review-generation-plan.md, checklists/plan-review.md.
- T18 Reviewing a production plan against the brief: HELD.
  checklists/plan-review.md; no brief-traceability matrix.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/brief-traceability.md
- T19 Accepting a picture or a shot attempt: HELD.
  playbooks/accept-a-picture.md, accept-a-shot.md,
  checklists/attempt-acceptance.md.
- T20 Accepting voice, effects and music: HELD.
  playbooks/accept-voice-effects-music.md, checklists/final-listen.md.
- T21 Voice and likeness stop rules: HELD.
  frameworks/voice-and-likeness-stop.md.
### Film

**Picture**

- T22 Frame-level QC: blocking, banding, ringing, moire: HELD.
  video-editing/diagnosis-picture.md; no named artefact guide with test
  patterns.
  Filled in unit H1:
  skills/quality-reviewer/library/measured-qc/artefact-guide.md.
- T23 Objective video metrics (VMAF, SSIM, PSNR): HELD. Not in a loaded pack;
  VMAF, SSIM and PSNR are named in
  generation-specialist/playbooks/match-reencoded-delivery.md only;
  scripts/size-to-bitrate.mjs does bitrate maths.
  Filled in unit H1:
  skills/quality-reviewer/library/measured-qc/video-metrics.md
  (SSIM and PSNR run; VMAF documented, not run: no libvmaf on the host).
- T24 ffprobe and MediaInfo inspection of files: HELD. No file; ffprobe named
  in other packs only.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/measured-qc.md.
- T25 Frame rate, field order, pulldown, dropped frames: HELD.
  video-editing/diagnosis-picture.md, conform-and-interchange.md.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/measured-qc.md.
- T26 Black, freeze and duplicate frame detection: HELD.
  video-editing/final-check.md; no detector-filter method.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/measured-qc.md.
- T27 Colour range, gamut, legal levels check: HELD.
  video-editing/colour-scopes-and-transforms.md; scopes not measured by a
  script.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/measured-qc.md.
- T28 AI-video fault review (morph, hands, text, drift): HELD.
  frameworks/fault-catalogue.md, playbooks/accept-a-shot.md.
- T29 Flash and photosensitivity measure: HELD. scripts/flash-window.mjs,
  frameworks/accessibility-rows.md.
- T30 Cinema frame review: HELD. playbooks/review-cinema-frames.md.
**Sound**

- T31 Loudness, true peak, clipping checks: HELD.
  video-editing/loudness-standards.md, checklists/final-listen.md.
- T32 Audio-video sync and lip-sync review: HELD.
  video-editing/sync-and-multicam.md; no tolerance table by delivery.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/measured-qc.md.
- T33 Noise, hum, sibilance, phase review: HELD.
  video-editing/diagnosis-sound.md; reviewer cannot measure them with a script.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/measured-qc.md.
**Text**

- T34 Caption timing and reading speed: HELD. scripts/caption-timing.mjs,
  frameworks/words-on-screen-and-captions.md.
- T35 Subtitle and timed-text spec (Netflix, EBU-TT): HELD.
  video-production/captions.md; no timed-text conformance checker.
  Filled in unit H1: skills/quality-reviewer/frameworks/
  timed-text-conformance.md (Netflix rules; EBU-TT-D not read).
**Process**

- T36 Audit of a finished film: HELD. playbooks/audit-finished-film.md,
  checklists/film-audit.md, templates/review-finished-film.md.
- T37 Hook and viewer journey review: HELD. playbooks/hook-and-journey.md,
  frameworks/reading-the-viewer.md.
- T38 File size, bitrate and platform ceilings: HELD.
  scripts/size-to-bitrate.mjs, platform-specs/delivery-ceilings.md.
### Design

**Craft**

- T39 Design critique of a deliverable: HELD.
  playbooks/review-design-deliverable.md, critique-rendered-work.md,
  checklists/design-review.md.
- T40 Brand conformance review: HELD. frameworks/brand-conformance.md.
- T41 Logo and mark review (size sheet, one-colour): HELD.
  checklists/logo-sheet.md, examples/rimal-logo-critique.md.
- T42 Set consistency across a series: HELD. checklists/set-consistency.md.
- T43 Typography review (kerning, hierarchy, widows): HELD.
  taste/great-words.md; no typographic QA checklist.
  Filled in unit H1:
  skills/quality-reviewer/library/measured-qc/design-print-qa.md.
- T44 Layout, grid and spacing review: HELD. checklists/design-review.md; no
  measurable spacing tests.
  Filled in unit H1:
  skills/quality-reviewer/library/measured-qc/design-print-qa.md.
- T45 Print preflight (bleed, PDF/X, colour): HELD.
  out-of-home/static-and-print-files.md; no preflight review list.
  Filled in unit H1:
  skills/quality-reviewer/library/measured-qc/design-print-qa.md.
- T46 Out-of-home legibility and glance test: HELD.
  out-of-home/glance-reading.md (shared); not wired into reviewer rows.
  Filled in unit H1:
  skills/quality-reviewer/library/measured-qc/design-print-qa.md.
### Arabic

**Language**

- T47 Arabic letterform and shaping review: HELD.
  frameworks/arabic-letterforms.md, arabic-edition-rows.md.
- T48 Arabic proofreading and diacritics: HELD. arabic-edition-rows.md; deep
  proof lives in the arabic-editor pack, not loaded.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/arabic-proof-rows.md
- T49 Back-translation and reader panel: HELD. checklists/blind-score-sheet.md;
  method not written out.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/back-translation-panel.md
- T50 Gulf register and tone review: HELD. taste/gulf-cliches.md,
  slop-arabic.md; no scored rubric.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/gulf-register-rubric.md
### Web

**Review**

- T51 Website review standard and sheet: HELD. playbooks/review-a-website.md,
  frameworks/website-standard.md, checklists/website-sheet.md.
- T52 Core Web Vitals and Lighthouse reading: HELD. platform-specs; no
  performance-budget review rows.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/web-qa.md.
- T53 Cross-browser and device matrix: HELD. No file.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/web-qa.md
  (only Chromium installed here; Firefox and WebKit cells held).
- T54 Visual regression and screenshot diff: HELD. No file.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/web-qa.md.
- T55 Link, redirect and schema checks: HELD. playbooks/review-a-website.md
  mentions; no checker method.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/web-qa.md.
- T56 Accessibility audit (WCAG 2.2, contrast, focus): HELD.
  frameworks/accessibility-rows.md.
### Social

**Review**

- T57 Social post sheet and contact points: HELD.
  checklists/social-post-sheet.md, playbooks/check-contact-points.md.
- T58 Creator piece and price review: HELD. checklists/creator-piece.md,
  scripts/creator-price.mjs.
- T59 Platform-specific policy review (Meta, TikTok, Google): HELD.
  compliance/platform-ad-policies-meta-google-more.md; not in reviewer rows.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/platform-policy-rows.md
### Compliance

**Review**

- T60 UAE advertising and regulator rows: HELD. checklists/regulator-rows.md,
  compliance/media-content-standards.md.
- T61 Claim substantiation and comparative claims: HELD.
  compliance/comparative-and-endorsements.md; no reviewer evidence-grade method.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/claim-substantiation.md
- T62 Disclosure and AI labelling: HELD. playbooks/label-the-piece.md,
  templates/disclosure-record.md.
- T63 Provenance, C2PA and SynthID checks: HELD. gemini/synthid.md; no
  verification procedure for files.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/provenance-check.md
- T64 Look-alike and infringement search: HELD.
  playbooks/search-for-look-alikes.md.
- T65 Award entry hold: HELD. frameworks/award-entry-hold.md.
### Tools

**Open**

- T66 Automated quality tools (ffmpeg, libvmaf, scenedetect): HELD. No file.
  Filled in unit H1:
  skills/quality-reviewer/library/measured-qc/qc-tools-register.md.
- T67 Lighthouse, axe-core, pa11y, Playwright: HELD. No file.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/web-qa.md.
- T68 Image and text diff tools (ImageMagick compare, pixelmatch): HELD. No
  file.
  Filled in unit H1: skills/quality-reviewer/library/measured-qc/web-qa.md.
- T69 Reviewer's measurement scripts (this repo): HELD.
  quality-reviewer/scripts/ (flash-window, caption-timing, nine-in-ten,
  size-to-bitrate, creator-price).
### Choosing the approach

**Fit to the brief**

- T70 Checking the approach fits the brief: HELD.
  playbooks/review-generation-plan.md and the-critique.md ask for the idea; no
  fit-or-misfit rubric for the choice.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/approach-fit.md
- T71 Checking that rejected alternatives were stated: HELD. No row in any
  checklist.
  Filled in unit H8:
  skills/quality-reviewer/library/review-method/approach-fit.md
## Tools of a top practitioner

Each: tool; agency can use it (open, free, in LEDGER, or needs
the owner); taught to vendor-documentation depth (yes, partly, no).

- The reviewer's scripts in the repository (flash-window,
-  caption-timing, size-to-bitrate, nine-in-ten, creator-price): open,
-  in the repo; taught yes (each has tests).
- ffprobe and MediaInfo (open): open; not taught.
- FFmpeg libvmaf, ssim, psnr, blackdetect, freezedetect, silencedetect,
-  ebur128: open, in LEDGER; not taught (blackdetect and loudness named
-  once).
- Lighthouse, axe-core, pa11y, Playwright (open, already in this
-  session's environment): open; taught only as names; Playwright is
-  used by tools/capture.mjs.
- ImageMagick compare, pixelmatch, odiff for visual diff: open; not
-  taught.
- PySceneDetect and OpenCV for cut and frame analysis: open; not
-  taught.
- Netflix Photon (IMF checker, open) and EBU-TT tools: open; not
-  taught.
- veraPDF for PDF/A and PDF/X checks (open): open; not taught.
- Colour-critical review hardware and Telestream Vidchecker or
-  Baton QC: paid; needs the owner; not needed while measures run in
-  code.

## Gaps ranked by UAE demand

1. Measured film QC: VMAF and SSIM, ffprobe, black and freeze detection,
   artefact guide, sync tolerance, loudness and noise scripts, timed-text
   conformance, colour range (T23, T24, T22, T26, T32, T33, T35, T27, T25):
   about 10 topics; skills/quality-reviewer/library/measured-qc/measured-qc.md
   and
   scripts/probe-report.mjs.
2. Web and design QA: cross-browser matrix, visual regression, Core Web Vitals
   rows, link and schema checks, typography, layout, print preflight, glance
   test (T53, T54, T52, T55, T43, T44, T45, T46).
3. Test-method craft: test-case design, AQL tables, regression review, defect
   root cause, brief traceability (T13, T06, T14, T15, T18).
4. Arabic and compliance depth: proofreading, back-translation, Gulf register
   rubric, claim substantiation, provenance verification, platform policy rows
   (T48, T49, T50, T61, T63, T59).
5. Open QA tool pack (T66, T67, T68).
