# @payroll/marketing-viewer-av

Reads a film as frames and answers in typed JSON (LEDGER 4na, 4nb:
every seat that reads or judges is Claude; no Gemini route is here).

- `askDetail(file, seams)`: the structure, effects, sound and hook of
  a local film as typed JSON (`PieceDetail`). The film goes as frames
  cut by FFmpeg (`partsOf`, see `src/frames.ts`), each with its time. A
  film cannot be heard by the model: sound is said to be unknown.
- `askCompare(a, b, focus, seams)`: two pieces, blind, on one quality;
  the stills and frames of each go to the model; the answer is `A`, `B`
  or `tie` with a reason.
- `describeFilm(file, seams)`: a film that is not ours, described for
  the study of rivals, each item with its time.
- `structured(options, seams)`: the one call under the three: frames and
  the question in, the answer read against a JSON schema out.
- `Seams` is `{ ask: ClaudeAsk }`: the host's one door to Claude (the
  Claude command line through the usage gateway, as in
  `tools/lib/claude-ask.mjs`). This package sends nothing itself; with
  no seam, nothing is asked.
- The model is `VIEWER_MODEL`, the creative director's seat
  (`org/runtime.json`; a test holds the two equal).

Tests use a scripted model door. Nothing is sent by the checks.
