# Live run: concept loop, choice and picture steps (LEDGER 4kg, 4kz)

Run on 16 Dec 2026. `concepts.json`: eight concepts for MubinFlow's
landing page (five written by a Sonnet subagent as concept writer, three
more and all eight reviews by a Sonnet subagent as creative-director).
`run.mjs` drives the real `tools/visual-flow.mjs`; `output.txt` is its
answer. Earlier in the day Gemini ranked five finished pictures
(`review.md`, USD 0.1451); that ranking is kept but belongs to the old
five-concept round: no new Gemini call was made in this run (no spend).

**Part A, the real case.** The creative director approved only three of
eight (sector-windows, owner-morning-brief, mirrored-pair) and rejected
five for failing the sector check, with reasons. The flow therefore
refused: a concept with the chain incomplete; a sign-off with three
approved, citing one of the three sources; a picture step before the
concepts are approved. The loop is not finished: two more concepts are to
be written and reviewed before any picture. The signed chain is being made
by another worker; the run seeds it as signed to show the checks.
Limits: the concept records were written by the subagents for this run;
the product-led flags describe the plan (screens placed in code), not
pictures already made.

Part A also shows the owner's go (LEDGER 4ld): MubinFlow's own site is an
agency-only job, so the owner sees the five and gives a go; none is recorded
on the real set, so the flow would refuse it even if five were approved.

**Part B, the mechanics on the contract's fictional valid fixtures.**
Accepted: eight written, five approved, sources cited, on a client job no
concept shown to the client. Refused: a client job that shows concepts; a
client pick before the five pictures exist. Part C (our own site): no owner
go is refused, the go on the five is recorded, the pictures follow, and a
client selection on our own site is refused. Refused: the maker
signing its own picture step; the web-developer signing; a decision by the
owner; an open point of the creative director blocking the next step;
motion before an approved set; a set before the chosen picture. Recorded:
the sign-off by the creative-director and then the set.

## Watermark run (LEDGER 4kv): `watermark-run.mjs`, `remover.py`

Real picture `owner-r1.jpg`; output in `watermark/output.txt`, with the
two previews, the removal attempt and its mask beside it. Tool:
`tools/watermark.mjs` (library `tools/lib/watermark.mjs`).

- Two jobs (`C-0042-J007`, `C-0042-J008`), two previews: 16.7 per cent
  of the pixels differ between them, so no single pattern repeats; each
  is 1600x900, JPEG about 70, about 125 to 130 KB.
- The reader named each job as made, after a re-save at quality 60 and
  after a 50 per cent resize.
- Removal attempt with OpenCV (a top-hat finds the bright strokes of the
  mark, `cv2.inpaint` fills them; installed with pip). Result, honestly:
  the mask took 28.7 per cent of the picture, the visible text is mostly
  gone, but the picture's own fine detail (the interface text and small
  panels) is smeared with it, and streaks of the texture remain. The
  invisible mark was still read from the cleaned copy
  (`C-0042-J007`). A person with more skill or a stronger tool may do
  better; no claim is made that the marks cannot be removed.
- The flow tool refused the clean original to a client (not paid, not
  approved), sent the preview, refused one job's preview offered as
  another's, and let our own site's picture through.
- Viewer: `apps/web` (lib `preview-link.ts`, `preview-tiles.ts`,
  `preview-files.ts`, component `preview-viewer.tsx`, route
  `/client/preview/[job]` and its `tile` route). It plugs in from the
  client's order page: link each shown picture to
  `/client/preview/<job number>`. Needs `MARKETING_PREVIEW_FOLDER`
  (`<client>/<job>/preview.jpg`) and `MARKETING_PREVIEW_KEY`.
