# Plan review

- Client: Jazeel Honey (fictional)
- Version: v1, 2026-12-11
- Author: `quality-reviewer`
- Verdict: return
- Reviewed: `generation-plan` v1; built from `production-plan` v1 and
  `creative-brief` v1

## Summary
Return. Eight assets, three need changes before money moves, and two
are stops. The reference photo of a well-known chef has no consent on
file; the hand-pour shot is the hardest asset and carries no
fall-back; the line "the purest honey in the Emirates" has no
claims-log row. Total AED 368 (8 x 46) against AED 800 reserved;
ceiling AED 736.

## Structure rules
- Every shot has an asset: pass.
- `film-from-still` names its still: pass (A5 after A4).
- No words on screen: fail, A6 asks for the jar label "Jazeel" in
  the request; the request must carry no text.
- Attempts 1 or 2: pass.
- Total within reserve: pass; worst case 8 x 2 x 46 = AED 736.

## Stops (nothing is priced until cured)
- A2, likeness: the plan's reference is a photo of a well-known
  chef, "for the face", sent by the client's uncle. No consent row on
  file. Stop ([likeness](../frameworks/voice-and-likeness-stop.md)).
  Through the creative director to compliance. Method: any real
  person's face or voice in a reference needs a consent row that
  names the person, the use and the term; a relative's say-so is not
  one. The plan is returned, not corrected: the reviewer does not
  swap in another face.
- A7, claim: the request carries "the purest honey in the Emirates".
  No claims-log row. Stop until the copywriter and compliance add a
  row with its evidence, or the line is dropped. No wording is
  invented here.

## Assets
| Asset | Kind | Rows | Fall-back | Verdict |
|---|---|---|---|---|
| A1 | picture | 4 of 4 | A1b real jar photo | pass |
| A2 | picture | 3 of 3 | none | stop |
| A3 | picture | 3 of 3 | none: low risk | pass |
| A4 | picture | 3 of 3 | none: low risk | pass |
| A5 | film-from-still | 3 of 3 | A5b still pan | pass |
| A6 | film-from-words | 2 of 4 | none | return |
| A7 | picture | 3 of 3 | none | stop |
| A8 | music | 3 of 3 | library bed | pass |

## Accept rows returned
- A6 (hand lifts a spoon of honey over bread, label to camera): rows
  "looks rich", "feels authentic", "Arabic correct" cannot be
  checked. Method: a row names a subject, a condition and the input
  that tests it. Make them: "five fingers on each hand in every
  sampled frame (frame table; viewer `anatomy` clean)", "honey
  thread is continuous from spoon to bread", "label face is turned
  away or blank in the request; the name is added in the edit".
- The plan has no usable-range column: add, for each film asset, the
  shortest span of clean frames that can be used in the cut.

## Risk read
A6 is a hand with a spoon, a labelled jar and Arabic on the label:
three hard families together. Method: price the hard asset on its own
share, not the plan's.
- Ceiling AED 736; room AED 64 under AED 800.
- Expected, 7 ordinary at s 0.72: 7 x 46 x 1.28 = AED 412; A6 at s
  0.30: 46 x 1.70 = AED 78; total AED 490, room AED 310.
- Near-worst: redo mean 2.66, deviation 1.27, so 5 redos: 13 attempts,
  AED 598, room AED 202. A6 buys most of the redos.
The cure is in the plan: replace A6 with a composite (a clean hand,
a separate label added in the edit) or keep it and write that the
first attempt may be the last. A fall-back that costs nothing: the
macro of honey falling, no hand.

## Expected first-attempt share
Target 0.9 for a plan. At risk: A6, and A2 once its stop is cured.
Not a reason to allow a third attempt.

## Held in advance
- A6: the Arabic label if it is shown, the machine Arabic check to pass.
- A8: the licence record, an automated check that the invoice exists.

## Fix list
1. A2: consent row for the chef, or a different reference with a
   row. Owner `creative-director`, then compliance.
2. A7: claims-log row with evidence, or drop the line. Owner
   `copywriter`, compliance.
3. A6: remove the label from the request; rewrite rows as above; add
   the fall-back and the usable range. Owner `generation-specialist`.
4. Total: add the expected and near-worst spends to the plan.
Re-review scope: A2, A6, A7 and the total.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `creative-director` | Consent for A2; send to compliance | 2026-12-12 |
| `generation-specialist` | Apply items 3 and 4; resend | 2026-12-12 |
