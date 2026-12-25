# Review sector copy

Verified: 2026-12-13

## Trigger

A piece of Arabic belongs to finance, Islamic finance or takaful,
health or pharmacy, property, retail, hospitality, food, education,
technology, telecom or a notice or terms text. It may be a caption,
an advert, a page, an email, a push line, a script or a notice. The
review comes after the register and sheet checks of
[review written copy](../../playbooks/review-written-copy.md), or replaces
step 3 of
it for a sector piece.

## Inputs

- The piece and its English or brief.
- The signed-off Arabic brand sheet, and the client's own product
  names, licensed names and approved claim wording.
- The sector files: [finance](terms-finance.md),
  [health](terms-health.md),
  [property, retail and more](terms-property-retail.md),
  [technology](terms-technology.md),
  [formal and notice Arabic](legal-notice-arabic.md).
- Which kind of piece it is, because the choice of wording depends on
  it (each file has a "Choosing" part).

## Steps

1. **Name the sector and the kind of piece.** Done when both are
   written at the top of the review.
2. **The scan.** The check runs on your text
   (`scripts/sector-claims-scan.mjs`, with its sharia and takaful
   lists); you run nothing. Where no output is in front of you, read
   for the sector words yourself and write "scan not seen". Done when
   each hit is a finding or a reason it stands. The scan finds words;
   it does not know the product.
3. **Source every sector word.** For each term of the trade, the
   source rank in the finance file applies: sheet, product document,
   regulator's Arabic, glossary, dictionary. Done when each term has
   its source or is marked "proposed".
4. **Place every claim on its ladder.** Health lines on the five
   rungs of the health file; finance lines on the claims list;
   property and retail lines on the price, period and permit rules.
   Done when each claim is a fact, a qualified line or a finding.
5. **Check the figures that must carry a date**: a rate, a threshold,
   a tax percentage, a holiday date, a discount period. Done when
   each has a date or a finding.
6. **Check the legal joins** in a notice or terms: the act word, the
   verbs of obligation, the defined terms, agreement with the English.
   Done when the Arabic and English match clause by clause.
7. **Choose and record.** Where a term has more than one acceptable
   form, record the form chosen in the sheet's Names and terms, and each
   rejected form under Words not used with its Reason and Use instead.
   Done when no term stands with a bare "preferred".
8. **Send claims on.** A finding that is a claim question goes to the
   client's compliance reader, medical director or adviser through the
   account manager, with the English and the concern. Done when each
   is sent and the piece is marked "held" or "passed with claims
   removed".
9. **Quality gate** (below). Done when every line of the gate is
   true.

## Quality gate

The piece does not leave the editor until all are true:

- Every sector word has a source or is marked "proposed".
- No outcome, safety or guarantee claim stands without the client's
  approved wording on file.
- Every contract word matches the product document (murabaha stays
  murabaha; sukuk is not a bond; takaful keeps its contribution).
- Every price, rate, threshold and period has its unit, currency,
  VAT status or date.
- No urgency or superlative line stands in a health piece.
- A licensed name, a platform name and an official title are as
  written by the source.
- The scan output is attached; no hit is unexplained.
- The agency claims no compliance, certification or regulator
  acceptance anywhere in the piece.

## Output

The review in the pack's severity levels, with the scan output, a
source line for each sector term, the rejected forms and why, and the list of
claims sent on. Example: [sector copy reviews](sector-copy-reviews.md).

## Failure modes

- Passing a piece because the scan found nothing; the scan has a
  short list.
- Writing a smoother word than the product document's.
- Dropping a date from a rate or a threshold in the rewrite.
- Sending a claim to the author instead of the client's approver.

## Method of a senior, in more detail

Verified: 2026-12-14.
- **Scan, then read.** The scan finds words; read the piece for the
  claims it cannot see (title status, safety, outcome).
- **Sector word in the sheet's form first**, then the product
  document, then the regulator's Arabic page.
- **Date everything that changes**: rates, thresholds, tax
  percentages, offer periods.
- **Send claims with the English**, so the client's approver reads
  both.

## More traps

- A scan hit passed because the word is "common".
- A scan with no hit passed as clean: the scan misses word forms.
- A regulator's name written from memory, or its approval implied.
- A claim made safer in Arabic and stronger in English.
- A product name "corrected" against its licence.
- Two sector files giving different choices for one term: use the
  one the sheet or product document names.

## Choosing: pass, fix, remove or route

- Fact on file: pass with the source. Why not rewrite: the client's
  wording is the text.
- Qualified line available: fix to it. Why not delete: the claim
  may be true and permitted.
- Claim with no basis: remove. Why not soften: a softened false
  claim is still false.
- Approval needed: route to the client's approver through the
  account manager, hold the piece. Why: the editor approves language,
  not claims.
