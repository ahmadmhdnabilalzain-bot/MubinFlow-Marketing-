# Scoring review quality: MQM, the ISO 17100 steps, TAUS

Verified: 2026-12-14

Read when a client asks for a quality score, when two reviews of one
piece must be compared, or when a supplier's Arabic is accepted or
returned on a number. The pack ranks findings in five levels; this
file turns those levels into the weighted penalty the translation
trade uses, with the limits of doing so. The agency claims no
certification to any standard; it borrows the vocabulary.

## Map

- What MQM is; the weights; mapping the five levels; running it;
  calibration; the ISO 17100 steps; TAUS; Choosing.

## What MQM is

Multidimensional Quality Metrics (MQM) is an error-annotation method:
a reviewer marks each error with a category and a severity, and the
sum of weights is the penalty. A large study used it with professional
translators who were native speakers of the target language, in the
pairs English to German and Chinese to English; no Arabic pair was
studied [S10006] [S10007]. So the method is borrowed, not validated
for Arabic. Say so in any report.

## The weights

The study fixed Minor at 1 and found Major at 5 worked best of the
weights it tried (1 to 10). Two exceptions: minor punctuation errors
weigh 0.1, because they are easy to correct; and a segment that is not
a translation at all weighs 25, equal to five Majors. The study dropped
a Critical level as too context-specific [S10006].

## Mapping the pack's five levels

| Pack level | MQM class | Weight |
| --- | --- | --- |
| 1 Offence | blocks, outside the sum | n/a |
| 2 Wrong meaning | Major | 5 |
| 3 Wrong name or number | Major | 5 |
| 4 Error a reader notices | Minor | 1 |
| 4 punctuation only | Minor | 0.1 |
| 5 Style | neutral | 0 |

The mapping is [judgment]. Level 1 does not enter the sum because a
single offence blocks release whatever the rest says; that is how the
pack already works ([severity](../../frameworks/severity-ranking.md)).

Category mapping for the review record [judgment]: wrong meaning or a
claim not in the brief is Accuracy; wrong name, number or date is
Accuracy or Locale convention; spelling, agreement, mood are
Linguistic conventions; a settled term broken is Terminology; register
mix and calques are Style or Linguistic conventions; digits and date
form are Locale convention.

## What the score gives

The check runs on your text: `scripts/mqm-score.mjs` returns the
total, the penalty per 1000 words, whether level 1 blocks, and pass.

From the pack's test: an 800-word piece with one level 2, one level 4,
one level 4 punctuation and one level 5 gives total 6.1 and 7.6 per 1000
words (the test file holds the same cases). The script does not decide a
pass mark; the caller passes `limit`.

Rule: normalise per 1000 words, never compare raw totals of unequal
pieces. Starting point: count words from the Arabic text, spaces as
separators. Depart when the piece is under 100 words: one error moves
the figure too far, so report the list and no per-1000 number. Trap:
quoting a penalty as a grade of the writer; it describes one text on
one review.

## Calibration

No pass mark is sourced for Arabic. Set one with the client:

1. Score ten pieces the client already calls good and ten it calls
   weak, with the same reviewer.
2. Put the limit between the highest good and the lowest weak.
3. Re-score after the first month; a limit that no piece ever fails is
   too loose.

Two reviewers on the same piece should land within a few points; if
not, the level definitions are being read differently, and the panel
method applies ([samples and panels](../../frameworks/samples-and-panels.md)).

## The ISO 17100 steps

The standard (read today only as a summary; iso.org refused the page)
names: translation with the translator's own check, revision by a
second person, an optional review of fitness for purpose, an optional
proofreading before publication, and final verification [S10005].
The pack's flow maps onto it: author, review (the pack's playbooks),
adviser check where law or health is involved. The summary says the
standard does not cover raw machine output with post-editing; AI-made
Arabic is therefore reviewed by the pack's machine-made framework, not
claimed to meet ISO 17100. No claim of certification is made.

## TAUS

TAUS publishes a Dynamic Quality Framework that builds on error
typology. Its pages could not be read today (the page asked for returned
not found), so nothing is stated about it beyond its name. Treat as
unread; a fresh agent checks the current page before relying on it.

## Choosing: how to score a review

- Client wants one number per delivery: MQM penalty per 1000 words with
  the limit agreed. Why not a 1 to 5 grade: it hides what failed.
- Compare two versions of one piece: the same reviewer, penalty before
  and after. Why not different reviewers: they set levels differently.
- Short piece or single line: the finding list. Why not a score: the
  figure swings on one error.
- Supplier acceptance: a threshold plus the level 1 block. Why not
  the sum alone: one offence outweighs everything else.
- A claim "meets ISO 17100": never made. Why not: the agency has no
  certificate.

Fits: deliveries of 300 words or more, vendor comparisons. Does not
fit: slogans, captions, anything judged on taste.
