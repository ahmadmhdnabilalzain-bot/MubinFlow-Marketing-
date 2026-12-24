# Plan review

- Client: Rimal Roastery (fictional)
- Version: v1, 2027-03-02
- Author: `quality-reviewer`
- Verdict: return
- Reviewed: `generation-plan` v1; built from `production-plan` v2 and
  `creative-brief` v1

## Summary
Return. Five assets, three need changes before money moves; the rest
stand. The film's middle shot has no still to start from, and the
hand-pour shot sits in two hard families with no fall-back. Total
AED 612 against AED 600 reserved: AED 12 over.

## Structure rules
- Every shot has an asset: pass (S1 to S3, voice, music).
- `film-from-still` names its still: fail, A3 has `after` empty; its
  still is A2.
- No words on screen: fail, A4's request quotes the bag's name inside
  quotation marks; the request must carry no text.
- Attempts 1 or 2: pass.
- Total within reserve: fail, AED 612 against AED 600.

## Assets
| Asset | Kind | Rows | Fall-back | Verdict |
|---|---|---|---|---|
| A1 | picture | 4 of 4 | A1b real bag photo | pass |
| A2 | picture | 3 of 3 | none: low risk | pass |
| A3 | film-from-still | 3 of 3 | A3b still pan | return |
| A4 | film-from-words | 2 of 4 | none | return |
| A5 | voice | 3 of 4 | none: one step | return |
| A6 | music | 3 of 3 | library bed | pass |

## Accept rows returned
- A4, row 2 "shows the pour convincingly": no condition, no input.
  Make it: "milk or coffee stream is continuous from spout to cup and
  settles with a rising level (difference scores flat of jumps; viewer
  `motion` clean)".
- A4, row 3 "no artefacts": too wide. Name hands, steam and cup rim.
- A5, row 3 "sounds warm": no input. Tie it to `voice-tone` and name
  the machine Arabic check of the read.

## Risk read
A4 is a barista's hands pouring with steam: two hard families (hands,
fast action) and the plan's own `risks` calls it likely to fail. It
has no fall-back. Of six assets, one is in the hard families: inside
a third, but it carries the product moment. A3b names a fall-back for
A3 only.

## Expected first-attempt share
Target 0.9. At risk: A4 (hands and steam) and A5 (Arabic names are
said by a model; the plan has one attempt reserved for a rewrite).

## Held in advance
- A5: pronunciation of the Arabic brand name and the dialect, the
  automated speech check and the three model readers to pass.
- A6: the licence record, an automated check that the invoice exists.

## Fix list
1. A3: set `after` to A2. Owner `generation-specialist`.
2. A4: remove the quoted text from the request; ask for the bag
   unlabelled and add the name in the edit. Owner
   `generation-specialist`.
3. A4: add a fall-back that needs no new money: the macro of the cup
   filling with no hands (shot already in the production plan, S3b).
4. A4 and A5: rewrite rows as above.
5. Total: remove A1b from the reserve (it is a client photo, no paid
   request) to bring the total to AED 560, or state why not. Owner
   `generation-specialist`.
Re-review scope: changed assets only (A3, A4, A5, total).

## Hand-off
| To | What they do next | By |
|---|---|---|
| `generation-specialist` | Apply items 1 to 5; resend | 2027-03-03 |
| `creative-director` | Sign after a pass | 2027-03-04 |
