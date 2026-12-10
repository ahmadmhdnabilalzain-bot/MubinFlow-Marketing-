# CC2 code coverage: social and publishing (part 2 of 3)

Packs here: copywriter, arabic-editor, creative-director,
document-shapes. Status words and method: see `cc2.md`. Paths are
under `packages/` unless they start with `tools/` or `skills/`.
Most of what these packs do is human judgment by nature (choosing an
idea, writing a line, judging taste): that is not counted. The rows
are the things a machine must do or check.

## 4. copywriter

| # | Capability | Status |
|--:|---|---|
| 1 | Fit ad copy to field limits (RSA, Meta, TikTok) | text only |
| 2 | Check Arabic copy for naturalness (attested usage) | text only |
| 3 | Keep Arabic text free of bidi controls | in code |
| 4 | Hidden zero-width marks, pasted order of Arabic | text only |
| 5 | Protected names and prices kept exact in Arabic | part |
| 6 | Claims and policy check (no unsupported claim) | part |
| 7 | Claims log kept per asset | text only |
| 8 | Submit `copy-deliverable` in the right shape | in code |
| 9 | WhatsApp template: create and read approval | in code |
| 10 | Template category choice (utility vs marketing) | part |
| 11 | Email send with unsubscribe and consent | in code |
| 12 | Subject line, preheader, plain-text part, mobile width | text only |
| 13 | SERP preview and title truncation | text only |
| 14 | Readability scoring | text only |
| 15 | British spelling, house style check | text only |
| 16 | Sample size and test design | text only |
| 17 | Time a video or radio script to seconds | text only |
| 18 | Subtitle text and breaks | part |
| 19 | Keyword map consumed from SEO | in code |
| 20 | Look at the client's page | in code |
| 21 | Term list applied by hand | text only |

Notes (number = row):

1. no code counts characters or checks a limit; pack points to
   platform-specs, which is text
2. `arabic-compare.ts` compares a voice transcript to a script, not written
   copy; the attested-usage check is a person's
3. `contract/src/primitives.ts:17` refuses U+202A to U+202E and U+2066 to
   U+2069 in stored text; `contract/tests/marketing-product-ids-walk.test.ts`
4. only the embedding controls above are refused
5. `engine/src/marketing/arabic-terms.ts`, `arabic-compare.ts`; run on speech
   transcripts only, not on written copy; `arabic-compare.test.ts`
6. `regulated.ts` reads a licence against a sector table;
   `engine/tests/marketing/regulated.test.ts`; no claim extractor over copy
7. document habit; no store
8. `contract/src/marketing-art-copy-deliverable.ts`; shape file
   `skills/document-shapes/copy-deliverable.json`;
   `tools/build-agents.test.mjs`
9. `connect-whatsapp/src/templates.ts`;
   `connect-whatsapp/tests/proof.test.ts`, `edges.test.ts`
10. only marketing and utility offered; no check that a promotion in a
   utility template is caught
11. `connect-email/src/send.ts`, `unsub.ts`, `consent.ts`;
   `connect-email/tests` (3 files)
12. no email template renderer or checker
13. `site_look` reads a live page; no preview of an unwritten title
14. pack itself says do not set targets; skip
15. no spell or style checker; slop lint: see taste
16. `targets_project` projects targets, not tests; overlaps cro-specialist,
   measurement (CC3)
17. no read-time estimate; voice itself is elevenlabs (CC1)
18. `finish` and `media-studio` place words on film; the pack says a person
   times the SRT; subtitle file output not found
19. `contract/src/marketing-art-keyword-map.ts` shape; reading it:
   `artifact_read`; no keyword tool, see CC3
20. `site-look/src`; `site-look/tests/look.test.ts`, `read.test.ts`
21. no term base; see arabic-editor

Overlaps: character limits and spelling: copywriter, platform-specs,
social-media-manager (build once, section 8 of part 3). Arabic
checks: arabic-editor.

## 5. arabic-editor

| # | Capability | Status |
|--:|---|---|
| 1 | Detect that a piece carries Arabic | in code |
| 2 | Make Arabic review required when Arabic is present | in code |
| 3 | Readiness gate: independent reviewer, viewer report | in code |
| 4 | Client confirms a file by hash | in code |
| 5 | Compare generated speech transcript with script | in code |
| 6 | Names and prices said (protected terms) | in code |
| 7 | Words that reverse a meaning (never differ) | in code |
| 8 | Spelling, agreement, register, equivalence | text only |
| 9 | Written Arabic checks: numerals, digits mixed in a line | text only |
| 10 | Mixed-direction line hazard (first and last strong) | text only |
| 11 | Brand sheet term list enforced on pieces | part |
| 12 | Arabic in a logo lockup | in code |
| 13 | Hijri and Gulf dates checked against a calendar | text only |
| 14 | Place names, gender, number agreement | text only |
| 15 | Record a verdict with findings and severity level | in code |
| 16 | See how letters shape on the platform | text only |
| 17 | Review lettering and subtitles in motion | part |
| 18 | Draft the `arabic-brand-sheet` | in code |

Notes (number = row):

1. `engine/src/marketing/arabic-normalise.ts` `marketingCarriesArabic`;
   `engine/tests/marketing/arabic-detect.test.ts`
2. `services/arabic.ts`, `engine/src/marketing/reviewers-when.ts`;
   `marketing/tests/marketing/services/arabic-first-walk.test.ts`
3. `engine/src/marketing/arabic-ready.ts`; `arabic-ready.test.ts`,
   `arabic-attacks.test.ts`
4. `services/arabic-confirm.ts`;
   `marketing/tests/marketing/services/arabic.test.ts`, `arabic-more.test.ts`
5. `engine/src/marketing/arabic-compare.ts`; `arabic-compare.test.ts`,
   `arabic-fuzz.test.ts`
6. `arabic-terms.ts`; `engine/tests/marketing/arabic-compare.test.ts`
7. `arabic-words.ts` (its comments mention Hijri);
   `engine/tests/marketing/arabic-round3.test.ts`, `arabic-attacks.test.ts`
8. model judgment; no code; not counted against the pack
9. normalise unifies digits for comparison only; no numeral-vs-brand-sheet
   check
10. only embedding controls refused; no hazard scan
11. shape: `contract/src/marketing-art-arabic-brand-sheet.ts`; enforced on
   speech only
12. `brand-kit/src/checks.ts` `arabicCheck`; `brand-kit/tests/kit.test.ts`
13. no calendar check; overlaps uae-market (CC4)
14. judgment plus a word list in the pack
15. `review_record` `services/toolhost-docs.ts`;
   `marketing/tests/marketing/services/m2a-toolhost-moves.test.ts`; the five
   severity levels are not typed
16. `viewer-frames` gives frames; pack says a person confirms
17. `viewer-frames`, `viewer-av` give frames and audio facts (CC1); no
   Arabic-specific check
18. shape and `artifact_submit`; per-shape test: not traced

Overlaps: transcript comparison and viewer reports: sound-designer,
generation-specialist (CC1). Gulf-reader attested usage: CC4.

## 6. creative-director

| # | Capability | Status |
|--:|---|---|
| 1 | Contrast ratio against WCAG thresholds | part |
| 2 | Brand kit: logos, palette, lockups, clear space | in code |
| 3 | Legibility at smallest size | in code |
| 4 | Review decision and sign-off | in code |
| 5 | Independence: maker never signs own work | part |
| 6 | Log AI prompt, seed, version and edits | part |
| 7 | AI label, C2PA reading, platform labelling | part |
| 8 | Rights and licence log (stock, fonts, music) | text only |
| 9 | Safe-zone preview on a placement | part |
| 10 | Colour-blindness simulation | text only |
| 11 | Reverse image and trademark search | text only |
| 12 | Create, resize, export designs | part |
| 13 | Comment pins by place or timecode | text only |
| 14 | Creative test read-out | text only |
| 15 | Brand guidelines, creative brief, direction shapes | in code |
| 16 | Consistency across assets (colour, type, naming) | part |
| 17 | Cultural review (clichés, calendar, taboo) | text only |
| 18 | Font packaging, RGB to CMYK proofs | part |

Notes (number = row):

1. `brand-kit/src/colour.ts` `contrast`, `checks.ts` `contrastCheck`; palette
   of a brand kit only; `brand-kit/tests/kit.test.ts`; not run on any piece
2. `brand-kit/src/*`; `kit.test.ts`; tool `brand_kit`
   `services/toolhost-brand-kit.ts`
3. `brand-kit/src/legible.ts`; `kit.test.ts`
4. `review_record`, `signoff_decide`;
   `marketing/tests/marketing/services/m2a-toolhost-moves.test.ts`
5. enforced for Arabic and release (`arabic-ready.ts`, `release.ts`); a
   general score-by-another rule is not typed
6. attempts store `services/make-attempts*.ts`;
   `marketing/tests/marketing/services/attempts.test.ts`; stock licence ids
   not stored
7. `generatedContentLabel` on posts; `media-gen` mentions c2pa; no check that
   a label is set before publish
8. no store; `rights-clearance` is a document habit
9. `delivery-profiles` has safe zones for Instagram and Meta ads only
10. no code
11. no code; WIPO and national lookups by hand
12. `studio` and `finish` render in code (CC1); no Canva or Figma link; brief
   says CC1 owns this
13. `viewer-frames` gives frames; no pin or thread store
14. `experiment-plan` shape only; no analysis; overlaps cro-specialist (CC3)
15. `contract/src/marketing-art-brand-guidelines.ts`, `-creative-brief.ts`,
   `-creative-direction.ts`
16. `brand-kit` checks the kit; nothing checks a delivered asset against it
17. `taste`, `uae-market` text; no lint
18. `finish/src/picture-icc.ts`, `picture-export.ts`; font embedding: not
   traced

Overlaps: contrast and legibility of delivered pieces: graphic-
designer, compositor (CC1). Look-alike and rights: compliance (CC4).

## 7. document-shapes

| # | Capability | Status |
|--:|---|---|
| 1 | One JSON shape per artifact, built from the contract | in code |
| 2 | Shape kept in step with the contract | in code |
| 3 | `artifact_submit` refuses a wrong body and names the path | in code |
| 4 | Cross-field rules (totals, one row per id) | in code |
| 5 | Every artifact the packs name has a shape | part |
| 6 | `notKnown` and `notApplicable` value forms | in code |

Notes (number = row):

1. `tools/build-agents.mjs`; `tools/build-agents.test.mjs`; 78 shape files in
   `skills/document-shapes`
2. `npm run gen:chka` (`gen:agents --check`) in `npm run check`;
   `tools/build-agents.test.mjs`
3. `services/toolhost-docs.ts`;
   `marketing/tests/marketing/services/m2a-toolhost.test.ts`
4. contract `superRefine` in each `marketing-art-*.ts`; e.g.
   `marketing-product-post.ts`; per-artifact tests: not traced
5. 78 shapes; pack-named artifacts without one (for example
   `creative-testing` outputs) were not listed
6. contract fields (`marketing-fields-*.ts`); not traced to a test
