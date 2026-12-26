# @payroll/marketing-package-plan

The month's plan for a social package (LEDGER 4ez, steps 7 and 8).

- `planMix(pkg, findings)`: starts from the sold mixes of org/packages.json (12,
  24 posts) and moves up to a fifth of the month towards kinds where
  rivals are weak or the client has a gap. At least one motion piece.
- `planPackage(pkg, writer, findings, topics)`: one `PieceSpec` per
  post. A `Writer` (an agent in production, recorded in tests) writes
  hook, cover and beats; `checkBeats` refuses beats that overrun, miss
  the t=0 hook beat, carry more than 2.5 voice words a second, or give
  a carousel a beat count other than its slides.

The live writer (`liveWriter`, key `MARKETING_CLAUDE_API_KEY` only) is off
without the key; a reply that breaks the beat checks is asked again at
most twice, then the piece stops with the faults.
