# 02 Script, on-screen words, claims log, one file or two

No voice. The words are on screen only. Both files carry the same
message in one language each (the same cut, different cards).

## On-screen words

| Id | Frames | English | Arabic |
|---|---|---|---|
| T01 hook | 0-75 | Roasted / this week. | محمّصة / هذا الأسبوع |
| T02 day label | 78-225 | Day | اليوم |
| T03 numerals | 77-225 | 1 (f77), 2 (f126), 3 (f150), 4 (f171), 5 (f193) | same digits |
| T04 place | 93-150 | Roasted in Al Quoz. | محمّصة في القوز. |
| T05 promise | 231-315 | At your door / in five days. | على بابك / خلال خمسة أيام. |
| T06 lockup | 315-450 | RIMAL ROASTERY with the logotype رمال | the same lockup |
| T07 address | 321-450 | rimalroastery.example | rimalroastery.example |
| T09 action | 317-450 | Order this / week's roast | اطلب قهوة الأسبوع |
| T08 terms | 324-450 | Five days counted from roasting. UAE-wide. | خمسة أيام من التحميص. التوصيل لكل الإمارات. |

Round 2: T09 is new. English "Order this week's roast" (the lead's wording).
Arabic "اطلب قهوة الأسبوع" is written here as the copywriter to the brand
sheet's register: the masculine singular imperative the sheet gives for
buttons, the plain noun "قهوة" (never "كوفي"), no Latin letters, no slash
form. I avoided "محمّصة" here because it also means "a roastery" and an
imperative with it would be ambiguous. Checked in 11.

Notes: Western digits throughout (Arabic brand sheet, "Numbers and
formats"). The bag label shows the lockup in both files because it is the
same physical pack. English hook, place and terms are the brand's own
words ("roasted", "delivered" family); Arabic follows the sheet's
sample register for the web and the Reel: "محمّصة" as in the brand's own
sample line, "في القوز" with the article as the area's signs write it,
"تاريخ التحميص" not used on screen (no stamp text).

## The story in one line per beat

1. Frame 0: a bag, large, on a floor. "Roasted this week."
2. Day 1: the stamp lands (two-note crack). "Roasted in Al Quoz."
3. Days 2 to 5: the dial fills; a van crosses a strip of days.
4. The bag is on the doorstep, a cup beside it. "At your door in five days."
5. Lockup, address, terms.

## One file or two (`video-editing/arabic-titles.md`, bilingual rule)

All five conditions must hold for one file with both languages.

1. At most 7 words a line and 4 lines on screen: lines pass; the hook
   alone would be four lines (two Latin, two Arabic) at 134 px and 147 px.
2. Reading time: shared hold = longer of the two plus 0.5 s, and the
   total with the end card must fit. End card words: English 2 (lockup)
   + 1 (address) + 6 (terms) = 9 plus the story lines; the English card
   needs settle 0.8 s + R_en; the bilingual card needs
   `0.8 + max(R_en, R_ar) + 0.5`.
   - R_en (card) = 0.3 + 0.25 x 9 = 2.55 s; R_ar = 0.3 + 0.3 x 11 = 3.6 s
     (lockup 3 words, address 1, terms 7 in the Arabic reading).
   - Two languages stacked: words double: R_en = 0.3 + 0.25 x 9 = 2.55,
     but the pair is read together: 0.3 + 0.25 x 9 + 0.3 x 11 = 6.15 s;
     with settle 0.8 and shared hold 0.5: 7.45 s = 224 frames, which is
     49.7 per cent of 450 frames. The end-card rule allows 35 per cent
     (157 frames). Fails.
   - Story lines: 3 beats with text, each doubled, would need
     reading 2 x (1.05..1.8 s) in beats that last 2.5 s each and must
     also show the picture; the hook band alone fills 964 px of the 979 px
     safe zone with four lines (2 x 134 x 1.1 + 2 x 147 x 1.3), leaving
     no room for the product. Fails.
3. Sizes: 4 lines at the hook band do not fit with the product. Fails.
4. Box in the safe zone, stacked: the box is 964 px of 979 px. Marginal.
5. Silent piece: holds.

Result: conditions 2 and 3 fail, so the piece is **two files**, one per
language, same cut and different cards. Tokens `en` and `ar`. Files:
`rimal-reel-en-master.mp4`, `rimal-reel-ar-master.mp4`. Leading language
per file: its own. In a one-language file the Arabic logotype appears
only as part of the brand lockup (the brand's agreed term).

## Reading time of every line against its hold

English 0.3 + 0.25 x words; Arabic 0.3 + 0.3 x words (`rhythm-by-format.md`).
Hold = frames from rest (in-start + 9, plus stagger) to the next
cut or exit. Numbers in `out/measurements.json`; summary:

| Id | Words en/ar | Needed en/ar (s) | Hold (s) |
|---|---|---|---|
| T01 | 3 / 3 | 1.05 / 1.20 | 2.5 |
| T04 | 4 / 3 | 1.30 / 1.20 | 1.6 |
| T05 | 6 / 5 | 1.80 / 1.80 | 1.9 to 2.1 (rest f246-264 to f300) |
| T09 + T07 + T08 (card) | 4+1+6 = 11 / 3+1+7 = 11 | 0.8 + 3.05 = 3.85 / 0.8 + 3.6 = 4.4 | 4.5 (f315-450) |
| numerals | 1 glyph | 0.55 | 0.6 per digit |

End card (round 2): the action line adds words, so the card was
re-worked by `end-cards.md`. W counts the words a viewer reads: action,
address, terms. The lockup is a mark that is on screen from card frame 0
and was already seen on the pack in every scene, so it is counted as a
mark, not as words (if it were counted as words, the Arabic card would
hold 14 words, need 0.8 + 0.3 + 0.3 x 14 = 5.3 s = 159 frames, 35.3 per
cent: over the 35 per cent limit; this is flagged for the lead).

| | English | Arabic |
|---|---|---|
| Words (action + address + terms) | 4 + 1 + 6 = 11 | 3 + 1 + 7 = 11 |
| R = 0.3 + per-word x W | 0.3 + 0.25 x 11 = 3.05 s | 0.3 + 0.3 x 11 = 3.6 s |
| needed = 0.8 settle + R | 3.85 s = 116 frames | 4.4 s = 132 frames |

Both files share one cut, so the card takes the longer: 132 frames, plus
3 frames (0.1 s) so the last line is not cut by the file end: **135
frames, 30.0 per cent of the piece** (was 150, 33.3 per cent). The pack
gives no other margin for a single-language card (its 0.5 s belongs to the
bilingual hold). Every element is at rest by card frame 21 (limit 24).
The 15 frames saved go to the door scene: scene 4 is now 90 frames (3.0 s)
instead of 75. Its line "At your door in five days." is at rest from
frame 246 and holds 69 frames (2.3 s) against 1.8 s needed.

## Claims log (`copywriter/checklists/claims-and-policy.md`)

| Id | Claim as it appears | Source | Owner | Date | Status |
|---|---|---|---|---|---|
| C1 | Roasted this week. | Brand positioning line, brand guidelines v1 | Layla, founder | 2026-12-17 sign-off, client approval pending | held for the client |
| C2 | At your door in five days. | Same line; fixtures: roast-to-door within five days | Layla, founder | as above | held for the client |
| C3 | Five days counted from roasting. | Fixtures (roast-to-door); counting basis assumed for the sample | Layla | open | assumed; client to confirm |
| C4 | UAE-wide. | Fixtures: delivering across the UAE | Layla | as above | held for the client |
| C5 | Roasted in Al Quoz. | Fixtures: roaster in Al Quoz, Dubai | Layla | as above | held for the client |
| C7 | Order this week's roast. / اطلب قهوة الأسبوع | the call to action to the same roast as the hook (C1); no price or offer | Layla | open | held for the client |
| C6 | Day 1 to Day 5 counting | The same five-day rule shown as a dial; no figure beyond five | Layla | as above | held for the client |

No price, discount, "free", ranking, superlative, review, health claim or
date appears. The stamp shows a ring, five dots and an R, never a date:
a date in the picture would be a claim that goes stale
(`free-delivery-and-dated-claims.md`, 4). A live version would carry the
real roast date from the roast log.

Qualifiers the dated-claims file asks for with a delivery promise (from
when, working or calendar days, cut-off, area, holidays, 95 per cent
evidence): from when: "from roasting" (on screen); area: "UAE-wide" (on
screen); calendar days: assumed, not on screen; cut-off, holidays, the
90-day order-to-door log: not held, open list in 08. The card cannot
hold more at 44 px in the time, so the remainder goes to the caption and
the pinned comment, which this sample does not write.

## Both lines of the brand promise

The brand rule is that the promise line appears "unchanged" on every ad.
Here it appears in two beats in order: "Roasted this week." (frames 0 to
75) and "At your door in five days." (frames 231 to 300). Wording is
unchanged; the open list asks the creative director whether two beats
satisfy "unchanged".
