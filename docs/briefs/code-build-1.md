ROLE: WORKER

# Brief: code build, round 1 (CB1 to CB3)

Owner (`LEDGER.md` 4dg): every capability the agents rely on must
exist in our own code, not only as a skill text. A licence is never
the reason a capability is missing: where a public tool does the job
and its licence does not allow use, we write our own version from its
documented behaviour, never copying its code. The audit in
`docs/assessment/code-coverage/CC1.md` ranks what is missing; this
round builds items 1, 2, 3, 4 and 6 of its list.

## Rules for every unit

- Read the package you work in first: `packages/media-gen/src/*.ts`
  shows how an adapter is built (`types.ts`, `answer.ts`, `http.ts`,
  `keys.ts`, `prices-*.ts`, `provenance.ts`), and its tests show how
  we test with stand-in HTTP answers. Follow that style exactly.
- Every paid call is written from the provider's current API pages,
  cited in a comment at the top of the file with the date read.
- Prices: from the provider's published price page (4de), a row in
  the right `prices-*.ts`-style table in a file you own, with the
  source and date. No guessing.
- Tests use stand-ins only. No paid call, no key in any file. A key is
  read only through the existing `keys.ts` path.
- Owner rules: no 4K unless the client asks in writing (4dc); best
  model per media type, no cheap fall-backs (4db); one piece of
  content resized per platform, not separate pieces (4df).
- `packages/media-gen/src/index.ts` and `types.ts`: you may add export
  lines and new type members only; never change existing ones. The
  lead joins the additions at merge.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance or certification.
- Checks: `pnpm install --frozen-lockfile`, then `npm run check` in
  full must pass. If you add a dependency, commit the lockfile change
  and say so in the report.
- Files outside your unit's set are out of scope. Other units are
  working at the same time in `packages/edit`, `packages/studio`,
  `packages/scene-kit`, and in media-gen `lipsync-*`, `storyboard-*`
  and `prompt-*` files: do not touch those.

## Units

- **CB1 Speech to text and caption files.** New files
  `packages/media-gen/src/stt-*.ts` with tests, and new files
  `packages/delivery-profiles/src/captions-*.ts` with tests.
  - Speech to text with word start and end times, English and Arabic
    (Gulf speech included), with speaker labels where the service
    gives them. Main service: ElevenLabs Scribe (our ElevenLabs key
    already exists; reuse `eleven-common.ts` read-only, or write a
    multipart helper in your own file). Second service for a
    cross-check: Gemini through the existing `relay.ts` path, asked
    for word times as JSON. Output one shared type: words with times,
    language, confidence where given.
  - Caption files from the words: SRT and WebVTT writers, line breaks
    by reading speed and line length per platform (take the limits
    from `delivery-profiles` data where they exist; otherwise cite the
    platform's page), right-to-left text kept correct for Arabic, and
    a burnt-in caption plan (lines and times) the edit package can
    draw later. A check that refuses captions running faster than the
    reading speed set.
  - Done when: a stand-in Scribe answer becomes a correct SRT and VTT
    in both languages, with tests for timing, breaks and Arabic.
- **CB2 Cut-out and reference pictures.** New files
  `packages/media-gen/src/matte-*.ts` with tests; and
  `packages/media-gen/src/openai-image.ts` plus its tests
  (`tests/openai.test.ts`), which you own in this round.
  - Cut-out (matte) of a subject from a still and from a film,
    giving an alpha mask and the cut-out with clean edges (hair and
    glass included). Use an open model whose licence allows
    commercial use (for example BiRefNet, MIT), run by our own Python
    script beside the TypeScript, on CPU for stills and on our RunPod
    account for film where CPU is too slow; follow how
    `packages/studio/three-d/src/blender.ts` runs an outside program.
    Check the licence of the model weights as well as the code and
    write both in the file header. If no open model meets the quality
    bar on the stand-in tests, stop and report.
  - GPT Image reference pictures: the edits endpoint, so a real
    product photograph (and a mask, when given) is kept true in the
    new still. Written from OpenAI's current image API pages. Keep
    FR1's 4K refusal working.
  - Done when: a small real cut-out of a stand-in photograph we make
    (no client material) is produced on CPU and checked by eye in a
    frame dump, and the edits call is covered by stand-in tests.
- **CB3 ElevenLabs gaps.** `packages/media-gen/src/eleven-*.ts` and
  their tests (`tests/eleven*.test.ts`), which you own in this round.
  - Voice settings (stability, similarity, style, speaker boost,
    speed) passed through and checked against the documented ranges.
  - Long text: split at sentence ends within the model's limit, keep
    the voice steady across parts with the documented previous and
    next text or request ids, and join the parts without clicks.
  - Pronunciation dictionaries (create, apply by id and version), for
    brand names and Arabic names.
  - Voice isolation (clean dialogue), voice changer (speech to
    speech), and dubbing (create, poll, fetch), each a separate call.
  - Output formats beyond mp3 (wav or pcm where the plan allows),
    chosen by the deliverable.
  - Done when: each call is covered by stand-in tests, including the
    refusals in `eleven-common.ts`.

## Time, branch and report

- Time limit: 120 minutes.
- Branches: CB1 `claude/cb1-speech`, CB2 `claude/cb2-matte`, CB3
  `claude/cb3-eleven`. Push only there; no pull request.
- Report to the lead with `send_message` to the session named in your
  first message: what you built, every file, test counts, the full
  check result, the sources read, prices added, and anything you could
  not do and why.
