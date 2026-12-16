# Live run: the picture steps (LEDGER 4kg, 4kp, 4kq, 4ku)

Run on 16 Dec 2026. Files: `concepts.json` (five concepts, written by a
Sonnet subagent acting as the creative-director, one per existing
picture), `task.md` and `business-read.md` (sent to Gemini),
`review.md` (Gemini 4 Carbon's ranking, verbatim), `run.mjs` and
`output.txt` (the flow tool's answers), `order.json` (the order as the
tool recorded it).

- Pictures: `owner-r1.jpg` and the owner's four references
  (`origin/claude/site-v3-heroes` does not exist). No picture calls.
- Ranking: Gemini, `tools/gemini-review.mjs`, kit `picture`. Cost
  USD 0.1451 (34148 in, 426 out), the only spend. Result: endless-loop
  1 premium, company-frame 2 premium, sector-windows, built-in-layers and
  connected-board `not premium`. Gemini also flagged garbled words in
  the pictures and the headline and buttons baked into four of them: in
  the real set those are live text and the pictures are redone by edits.
- Limit: the five pictures are the owner's own references, so the bar
  was the owner's stated one (dark, glass or metal object, rich light),
  not a separate reference set.
- Flow tool (`tools/visual-flow.mjs`): refused a set before a chosen
  concept picture; four concepts; approval by the web-developer; a
  decision by the owner; a `not premium` winner; motion before an
  approved set. It recorded the valid sign-off by the creative-director
  (five distinct concepts, premium rank 1) and then the set.
