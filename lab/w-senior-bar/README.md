# Live run: senior bar on the old card page (LEDGER 4nt, 4kg)

Date: 2026-12-17. Script: `run-live.mjs`. Seat: Claude Sonnet 5.5
through `tools/lib/claude-ask.mjs` and the usage gateway
(`jobs/internal/INT-senior-bar/usage.jsonl`). No Gemini.

Input: `lab/w-brand-beat/shots/card-en-390.png`, the old sample card
page. System text: the role's `SKILL.md` plus
`skills/taste/reference-first.md` and `org/brand-rivals.json` (as an
agent with file access would open them from the link;
`org/reference-floor.json` does not exist yet).

Results: both agents refuse the page with reasons and name the
beginner tells.

- `quality-reviewer-answer.md`: "return, not cleared"; names seven
  tells; marks the two card references "not seen"; one change per
  shortfall. USD 0.1323.
- `graphic-designer-answer.md`: "does not go as it is"; names the
  tells; writes the reference note before the layout; will not ship
  at the deadline below the references. USD 0.0998.

Total USD 0.2321.
