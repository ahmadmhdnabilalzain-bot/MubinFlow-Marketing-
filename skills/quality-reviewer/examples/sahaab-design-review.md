# Design review

- Client: Sahaab Skin Clinic (fictional)
- Version: v1, 2027-05-09
- Author: `quality-reviewer`
- Verdict: return
- Reviewed: `design-deliverable` v1; `production-plan` v1;
  `generation-plan` v1 (one generated picture)

## Summary
Return two of five exports; hold the Arabic lettering until the machine check
passes.
The carousel's third card makes an outcome claim with no claims-log
row and no medical approval on file. The other exports stand.

## Set and sizes
| Placement | File | Size | Within ceiling | Result |
|---|---|---|---|---|
| Feed card 1 | sah-f1 | 1080 x 1350 | yes | pass |
| Feed card 2 | sah-f2 | 1080 x 1350 | yes | pass |
| Feed card 3 | sah-f3 | 1080 x 1350 | yes | fail: claim |
| Story | sah-s1 | 1080 x 1920 | yes | pass |
| Story Arabic | sah-s1-ar | 1080 x 1920 | yes | held |

## Generated pictures
| Picture | Accepted attempt | Export uses it | Result |
|---|---|---|---|
| P1 consultation room | 1 of 2 | sah-f1 | pass |
| P2 smiling client | 2 of 2 | sah-f3 | fail: the export uses attempt 1 |

The accepted file is attempt 2. Card 3 carries attempt 1, which was
refused for a six-finger hand at the cheek.

## Product and claims
- sah-f1: "Consultation from AED 650": claims-log row C4, equal. Pass.
- sah-f2: "Doctor-led, Jumeirah": row C2, equal. Pass.
- sah-f3: "Clearer skin in 3 sessions": no claims-log row, no approval
  by the medical director on file. Critical: outcome claim in a
  regulated sector. Fail.

## Type and lettering
Contrast measured: headline on card 1 is 9.8 to 1; body on card 2 is
5.1 to 1; the price on card 3 is 3.4 to 1 in 14 px text (below 4.5 to
1; not large text). Fail on card 3. All type set in the tool; none
drawn. Arabic story: `automated check: joins and direction in
sah-s1-ar, role Arabic editor`.

## System and rights
Brand assets as the guidelines say. English and Arabic stories carry
the same offer. Source log complete: no, the font file of the Arabic
story has no licence line. The generated woman is a generated person:
no likeness; sah-f3's picture would be taken for a patient, so a label
is required: "illustration" is absent.

## Against the references
Card 1 beside the leading clinics' hero layout: at the level (one
subject, one line, clear price). Cards 2 and 3 not judged: no
reference sheet for the clinic's treatments yet.

## Findings
1. sah-f3, claim "Clearer skin in 3 sessions": no claims-log row.
   One change: remove it, or provide the row with the medical
   director's approval and the regulator's approval number where the
   sector needs it. Owner `copywriter` for the line.
2. sah-f3 picture is attempt 1, not the accepted attempt 2. One
   change: place sah-p2-a2. Owner `graphic-designer`.
3. sah-f3 price contrast 3.4 to 1: raise to at least 4.5 to 1.
4. Arabic font: add the licence line to the source log.
5. Label the generated woman as illustration on card 3.
Stands: cards 1 and 2, the English story. Do not reopen them.
Re-review scope: sah-f3 and the Arabic story only.

## Held items
- sah-s1-ar lettering: the machine read-back and the reader panel;
  blocks sign-off of the Arabic story until both pass.
- Regulator approval number: the client supplies the reference (their
  own approval) to confirm one is on file; blocks any paid use.

## Hand-off
| To | What they do next | By |
|---|---|---|
| `graphic-designer` | Findings 2 to 5; resend | 2027-05-10 |
| `copywriter` | Finding 1 | 2027-05-10 |
| `creative-director` | Sign after a pass | 2027-05-12 |
