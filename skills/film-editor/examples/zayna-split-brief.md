# Worked example: two briefs for one launch film

Client: Marsa Bay Hotel (invented), a beach hotel opening in Dubai.
Method:
[split a two-language brief](../playbooks/split-a-two-language-brief.md).

## 1. The two briefs side by side

| Point | Marketing manager (voice note, Arabic) | Chief executive (English) |
|---|---|---|
| Length | 18 s | 25 s, YouTube too |
| Voice | Arabic | English |
| Text on screen | English | Arabic subtitles |
| Price | in the last frames, large | never on screen |
| Sea suite | not shown | shown, the sea view sells |

They disagree on every row. Two films, two timings: V1 18 s (432 frames),
Arabic voice, English text, price end; V2 25 s (600 frames), English voice,
Arabic subtitles, no price.

## 2. Holds (24 fps)

V1 voice: three phrases of 96 frames each. The English text has its own
draft of 8, 7 and 9 words (the voice draft is in Arabic and is not the
count): 2.3 s (55 frames), 2.05 s (49), 2.55 s (61), each inside its 96.
V2 voice: three phrases of 96; the Arabic subtitle draft has 9, 8 and 7
words: 3.0 s (72), 2.7 s (65), 2.4 s (58), each inside its 96.
Method: count the words of the draft that is on screen, then hold =
round(24 x (0.3 + rate x words)).
Both languages on V1 at once: the Arabic draft of the same lines has 7, 8
and 6 words, 58, 65 and 50 frames. Stacked, the longer plus 12: 70, 77,
73 of 96, leaving 26, 19 and 23 clear, and 19 is under the 20-frame
floor. One after the other, the sum plus 12: 125, 126, 123, more than
the phrase. Refused both ways, and two scripts crowd a phone.

Price line "From AED 1,800 nightly", 4 words: 1.3 s (32 frames) plus 12 for the
number = 44 frames. In Arabic, "من ١٨٠٠ د.إ لليلة", 4 words: 1.5 s (36) plus
12 = 48. The brand sheet sets Arabic-Indic digits and "د.إ" in Arabic
lines, Western digits and "AED" in English lines. Each Arabic line is
looked at after render for order.

## 3. The end card

60 frames. The price line takes 44 or 48, leaving 12 or 16: no room for
logo, price and a licence line. The card is designed as two ends that
separate: with the price and without. The price differs only on the
card, so the decision costs one swap.

## 4. Missing and borrowed things

No licence number came with the brief. It is asked for from `compliance`
through the Director and never invented; the price version waits. The sea
view is generated, not the building's own view: `compliance` and the
hotel are asked whether it needs an impression label and a release;
it is not shown as a room's own.

## 5. What goes to whom

One note to the Director: the table, a recommendation (a price-free V1
and V2 now, the price end ready as a swap), the missing licence number and the
view question. Nothing goes to either stakeholder from the editor. Every
Arabic line is `automated check`, then the `arabic-editor` and the
`gulf-reader` routes. The client's authorised user releases.

## Choosing: why two versions

- **Two named versions** over a merge: the briefs disagree on length,
  voice, text and price at once, so each version has its own timing.
- **A price-free master with a price version ready**: the end card has
  two separable ends, so the decision costs one swap.
- **One note to the Director with a recommendation**; nothing goes to
  either stakeholder from the editor.
