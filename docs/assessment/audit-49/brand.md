# Audit 49, group brand

Round 49, 2026-12-11. Agents: logo designer, business kit designer,
graphic designer, creative director. Matrices re-marked in
`docs/standards/skill-matrix-<agent>.md`. No live model call, key or
live account was used. Nothing here says a person checked anything;
where a pass line needs a second reader, it needs an automated reader
and waits for the key (`LEDGER.md` 4eg, 4er).

## Counts

Agent: before (built / partly / not) -> after:

- logo: 1 / 8 / 2 (11 rows) -> 1 / 12 / 3 (16)
- business kit: 3 / 7 / 2 (12) -> 3 / 10 / 4 (17)
- graphic: 2 / 10 / 0 (12) -> 1 / 14 / 2 (17)
- creative director: 2 / 9 / 1 (12) -> 2 / 15 / 1 (18)
- group: 8 / 34 / 5 (47) -> 7 / 51 / 10 (68)

Moves on existing rows: logo L03 not built to partly built (vector-kit
landed); graphic G07 built to partly built (its pass line names fonts
embedded and a PDF/X profile; text is outlined, so no font check can
run); creative director CD12 not built to partly built (the test
statistics exist). Every other existing row kept its mark, with a
fresh gap. 21 rows were added.

## What was run

- `pnpm install --frozen-lockfile`: done.
- Ghostscript was added to the audit host with apt (not the repo);
  OCR data fetched with `pnpm --filter ./packages/arabic-check data`.
- vector-kit 49 pass; brand-kit 78 pass, 11 skipped before Ghostscript,
  then `print.test.ts` 18 pass; business-kit 96 pass; stranger-test
  35 pass; arabic-check 48 pass, 4 skipped; reader-panel 15 pass;
  studio layout-check and contrast 13 pass; finish picture 8 pass;
  engine taste, preflight, gulf-calendar, brief, rights, lexicon 254
  pass; engine admath 60 pass.
- `validate-pack` on the four packs: PASS. `check-lines`: ok.
- One end-to-end run, scratch only, not committed: the fixture kit
  was built and written (21 files, 30 checks ok); the Arabic profile
  page and the Arabic card back were rendered at 300 dpi with
  Ghostscript and read back with arabic-check. Profile page: passed,
  4 of 4 words. Card back: unsure, 1 of 2 words read; cause not
  examined.
- One planted test read: baseline 2 percent and a 25 percent lift need
  13,807 a group (2 weeks at 20,000 a week); 100 of 5,000 against 112
  of 5,000 gives p 0.40, "no clear winner yet"; 8 of 400 against 12
  of 400 is refused.
- Not run, and why: opening files in PowerPoint, Slides, InDesign,
  Affinity or a mail client (none on the host); any printer or
  validator step; any live reader (key, 4eg).

## Cross-cutting findings

1. Wiring: vector-kit, stranger-test and arabic-check exist and pass,
   but brand-kit and business-kit call none of them. The tools sit
   beside the kit, not inside it. Size M.
2. The logo designer's `skills/logo-designer/tools.md` does not name
   vector-kit, stranger-test, arabic-check or reader-panel. Pack file,
   outside this audit's files. Size S.
3. Four matrices named "a second reader" or "a panel of three". Under
   4er these are automated readers on recorded answers until the key.
   A note in each matrix now says so.

## Logo designer

Can do today: builds a mark, lockups and a named file set from a
signed decision and checks them (contrast, size legibility, clear
space, joined right-to-left Arabic, print path with Ghostscript);
vector-kit gives grids, optical correction, outlines, weight match and
a small-size read; stranger-test reads the mark small, blurred and
against five generic marks and measures a guide task, on recorded
answers for the model steps.

1. vector-kit not used by brand-kit; marks come from shape lists, not
   construction tools (packages/brand-kit, vector-kit; size M)
2. No monogram derivation (L07) (new in vector-kit; size L)
3. Originality screen compares with five generic marks only; no register or
   public-mark search (L12) (stranger-test, a connection; size L)
4. Blind viewers and guide task not read live (L01, L10) (key, 4eg; size S)
5. No calligraphic or custom-stroke drawing (L13) (vector-kit; size L)
6. No smaller version made when the full mark fails at 16 px (L06) (vector-kit
   small.ts; size M)
7. No anchor-on-grid test, no equal-looking test (L02, L03) (vector-kit; size
   M)
8. No palette built from a brief (L08) (brand-kit colour.ts; size M)
9. No baseline or x-height pairing check (L05) (vector-kit weight.ts; size M)
10. No revision counter (L15) (new job record; size S)

## Business kit designer

Can do today: from a signed data sheet and identity, writes the
profile PDF and DOCX, card faces and letterhead (3 mm bleed, marks,
PDF/X-3 attempt), deck, email signature, vCard, a QR read back before
it is handed on, ten IDML templates and a hashed manifest; refuses an
unsigned sheet and prints no unconfirmed licence, TRN or bank detail
(fixture held both and wrote neither).

1. No invoice, quotation, stamp, signage or social kit writer (K10)
   (packages/business-kit; size L)
2. Profile PDF has no text layer, tags or language (K16) (profile-pdf.ts; size
   L)
3. Arabic read-back and readers not called by the kit; card back read 1 of 2
   words (K13, K05) (business-kit, arabic-check; size M)
4. No craft scoring or reference set (K12, K03, K04) (key, 4eg; size L)
5. Deck, signature and IDML not opened in a real app (K06, K08, K09)
   (connections; size M)
6. No printer rate sheet or costed quote (K14) (new; size M)
7. No PDF/X validator, no printer acceptance (K11) (brand-kit print; size M)
8. Brochure library has no writer beyond the profile (K04) (business-kit; size
   L)
9. Regulated sector rules not joined to the gate (K17) (gate.ts, engine; size
   M)
10. No manifest diff or fresh sign-off on a change (K15) (kit.ts; size S)

## Graphic designer

Can do today: checks layout (cut or colliding words, small text, weak
ground), contrast pairs, safe zones for platform sizes and print
bleed, ink and resolution; draws charts and stills in studio; checks
one picture; arabic-check reads rendered Arabic back and shapes it.

1. No runner that checks a whole set and writes one report (G17) (studio,
   brand-kit; size M)
2. No layered, editable sources for social and ads (G15) (studio, brand-kit;
   size L)
3. No big-format or out-of-home check (G13) (new; size M)
4. No packaging or label writer (G14) (new; size L)
5. Disclosure marks not measured on artwork (G16) (engine preflight; size M)
6. Chart values not compared with their source (G06) (studio chart family;
   size M)
7. Arabic render check not joined to layout or stills (G03) (arabic-check,
   studio; size M)
8. Print preflight lacks font, overprint and PDF/X validator (G07) (brand-kit;
   size M)
9. No garble detector or cross-image look check (G08) (finish; size M)
10. No scale generator or off-scale test (G02) (studio; size S)

## Creative director

Can do today: reviews a brief for gaps, routes it, scores work on the
taste sheet and refuses a maker-scored sheet, lints stock phrasing in
English, Arabic and Gulf entries, checks Ramadan and Eid dates, holds
unevidenced claims and unlicensed rights, sizes a two-cell test and
reads its result honestly.

1. No scorer or reader runs on a batch until the key (CD17, CD02, CD03, CD08,
   CD09) (key, 4eg; size M)
2. No cross-frame look check for generated images (CD05) (finish; size M)
3. Creative test design (cells, lift study) is not code (CD12) (engine admath;
   size M)
4. No ad library reader for rival audits (CD13) (connection; size M)
5. No costing for production plans (CD15) (new; size M)
6. No hook or sound-off check (CD16) (brand-kit, studio; size M)
7. No check of a creator's permit (CD14) (connection; size M)
8. Per-market GCC rules are pack text only (CD18) (engine; size M)
9. Tone and image fit of Gulf work not checked (CD06) (key, 4eg; size M)
10. Matrix lines in CD07 not yet called from the role (vector-kit; size S)
