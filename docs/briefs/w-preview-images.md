ROLE: WORKER

# Brief: concept previews as Nano Banana 3 images (4qf, 4qg)

Branch: claude/keen-hawking-l3f8cw (in-session worker: do not commit,
stash or push). Report to the lead in this session. Coded flow:
`visual-flow make <order> concept-preview --job-number <n>`, the
existing 4qe step, which this unit converts. Time limit: 3 hours.

## Goal

The owner replaced the coded preview page (LEDGER 4qe) with an image
(LEDGER 4qf, 4qg; read both entries first). Each concept becomes one
image prompt that exactly represents it, and Nano Banana 3 makes one PNG
per concept, so five concepts give five PNGs. The images carry no
Arabic.

Done when:

- the step makes, gates and judges images;
- the coded-page path is gone;
- every check below passes;
- a fake-model run, from the real `make` command, files five previews.

## Decisions (made; do not reopen)

1. **Prompt writer.** The creative director's seat writes the prompt.
   That is the model org/runtime.json gives the creative director, the
   same seat tools/floor-gate.mjs uses. Call it through `claudeAsk`
   under `withUsage` (job from `--job-number`, step `concept-preview`,
   role `creative-director`), as the floor gate does.
   - The writer gets: the whole concept JSON; the signed facts the
     concept gates use (reuse the existing functions); the fixed palette
     and logo facts of the order; and the list of reference files it
     will be given.
   - It must describe the landing page as a single desktop screen
     design. Describe, in order: the header, the hero and the next two
     sections, with the concept's layout, colours (hex values), type
     (family names as a description of the letterforms), mood and how
     the app screens are shown.
   - Text in the image is English only, limited to the concept's
     English headline, short labels and the "MubinFlow" wordmark.
   - The answer is the prompt alone.
2. **Prompt gates (code, before any image call).** A prompt is refused
   when any of the following holds:
   - it holds any Arabic-script character (U+0600 to U+06FF, U+0750 to
     U+077F, U+08A0 to U+08FF, U+FB50 to U+FDFF, U+FE70 to U+FEFF;
     4qg);
   - it holds the word "AI" as a word (4kl);
   - it does not name every palette hex of the concept;
   - it states a figure or claim outside the signed facts (reuse the
     existing signed-facts check of the concept gates or the 4qe
     gates);
   - it is longer than the prompt limit for Nano Banana in
     packages/media-gen/src/prompt-limits.ts.

   A refused prompt is rewritten once, with the faults given to the
   writer. A second refusal holds the concept, with the reasons in
   plain words.
3. **Image call.** Make the call the way tools/app-art.mjs does:
   - `nb3Body` from packages/media-gen/src/google-current-image.ts;
   - `geminiFetch` to `${GEMINI_V1BETA}/interactions` from
     tools/lib/gemini-door.mjs, under `withUsage` (role
     `media-generation`);
   - `nb3Images` from google-current-out.ts.

   The settings:
   - References (`refs`): the order's real wordmark file (the order's
     logo record, or the uploads named `mubinflow-wordmark-ink.svg`; if
     the ref format wants raster, convert it with the existing tools,
     never redraw it) and the concept's app screens found by the
     existing screens code (`--screens-dir` stays).
   - Ratio: the tallest ratio nb3Body accepts that is a portrait page
     view, 2:3 if offered, else 3:4. Read the accepted values in the
     code and state the one you chose.
   - Tier: 2K. Thinking: the default. Write the bytes as PNG
     (`preview.png`); convert with ffmpeg if the bytes are not PNG.
   - If refs are refused by the API shape, stop and report; do not
     drop them silently.
4. **Judge.** `floorVerdict` (already extracted from tools/floor-gate.mjs)
   judges each PNG against the reference list. Use the kind that fits a
   designed page image (`page`, unless the code shows `pictures` is the
   one for a still image of a page; state which and why). Pass the
   concept so the judge also checks the image matches it.
   - A fail gives one remake: the writer gets the whole verdict and
     writes a new prompt, and the image is made and judged again.
   - A second fail holds the concept with the verdict's reasons.
5. **Files.** Under `docs/concept-preview/<concept>/`: `prompt.txt` (each
   round's prompt), `preview.png` (the last image), `verdict.json` (each
   round). The step's artifact record keeps, per concept: the outcome
   (passed or held), the reasons, the rounds and the cost. The
   `concept-preview` contract, document shape, template
   (skills/web-developer/templates/concept-preview.md) and example
   change to say "image": the author becomes the `creative-director`,
   with Nano Banana 3 as the tool.
   - Moving the template to the creative director's pack is your call.
     Keep validate-pack and gen checks green.
6. **Show and go.** `show` lists the passed previews. For each it
   gives:
   - the PNG path;
   - the concept's English headline;
   - its Arabic headlines as text, from the concept JSON (4qg).

   Held concepts are listed after, with their reasons and no image.
   `go --concept <id>` refuses a concept with no passed preview, as now.
7. **Remove the coded-page path.** Delete these and their tests:
   - the HTML maker (preview-html, preview-maker's page task);
   - the font fetch, probe and cache (preview-fonts, preview-google,
     preview-families, preview-browser);
   - the page capture.

   Keep the screens code. If a removed module is used outside the
   preview step, keep that use working and report it. Update
   org/mistakes-of-agents.json fix-file lists that name deleted files
   (am-26 to am-30) so its test still passes. Point each one at the
   test that now covers it, or mark it as removed with the step, in
   whatever form the register's test accepts (read
   tools/lib/mistakes-of-agents.mjs). Never delete an entry.
8. **Preflight (free).** `--preflight` checks, per concept and with no
   model or image call:
   - the screens (found and byte-identical);
   - the wordmark file found;
   - the writer and judge seats present in org/runtime.json.

   It prints `council-n: ready (screens: k, logo: yes)` or the reasons,
   then the summary line.
9. **Cost line.** Before the paid run starts, print an estimate of each
   call's cost from tools/lib/usage-prices.json (the writer, the image
   and the judge) and the total for five concepts at worst case (two
   rounds each).
10. **Ledger map.** In org/ledger-map/4lc-4mx.json, set 4qf and 4qg to
    `enforced`, with evidence (files and a `test: <title>` line).
    Remove their entries from org/ledger-debt.json. `node --test
    tools/ledger-map.test.mjs` must pass.

## Tests (no network, fake writer, fake image, fake judge; titles start
"4qf:" or "4qg:")

- 4qf: five concepts give five PNGs, five prompts and five verdicts
  through the real `make` command.
- 4qf: a judge fail remakes once with the verdict, then holds.
- 4qf: refs hold the wordmark and the concept's screens.
- 4qg: a prompt with an Arabic letter is refused before any image call,
  then rewritten once, then held.
- 4qf: a prompt with "AI", or one missing a palette hex, is refused.
- 4qf: show lists the PNGs with the Arabic headlines as text; go refuses
  a held concept.
- 4qf: `--preflight` makes no model, image or judge call.

## Checks (must pass)

- `node --test tools/*.test.mjs`
- `node tools/check-lines.mjs` (80 characters max; files about 300
  lines; functions about 30 lines)
- `npm run gen:chk`, `npm run gen:chkf`, `npm run gen:chka`
- `node tools/check-org.mjs`
- `node tools/validate-pack.mjs --all --strict`
- `cd packages/contract && npx vitest run`
- `cd packages/engine && npx vitest run`
- `npm run typecheck`

British spelling. UAE only. No model identifiers in comments.

## Report

- files added, changed and deleted;
- the ratio and floor kind chosen, and why;
- the cost estimate the step prints;
- the fake-run output;
- every check's counts.

## Revised decisions (lead, after the worker's stop)

These replace decisions 1, 3 and 4 where they differ.

- **Writer and roles.** The producer of `concept-preview` is the
  `generation-specialist`, whose seat in org/runtime.json writes the
  prompt. The reviewer is the `creative-director`, whose seat judges.
  The signer stays `operations-manager`. Move the template and example
  to skills/generation-specialist. Update org/artifacts.json, the
  contract org and lifecycle files, packs, services, production
  lifecycle, the agents' generated files (through the generators) and
  the flow map.
- **Starting draft.** The writer gets the concept's own `pagePicture`
  prompt as its starting draft and returns an English prompt for the
  full landing page, header to footer (4qg).
- **Image route: fal.** Use the typed path in packages/media-gen
  (4pa, 4pc):
  - Check and price the body with `planFalEndpoint` or `planFalOp`,
    then send it with `runFalOp`.
  - Build the `CallContext` like this: `http` is `gatedHttp` from
    tools/lib/usage.mjs, the gateway's seam for media-gen, so every
    call is metered; `key` is the dummy `x`, because the proxy injects
    the real one. Set the other fields as the media-gen tests build a
    context.
  - Run the call under `withUsage` (job from `--job-number`, step
    `concept-preview`, role `generation-specialist`). Price rows are
    `fal/google/nano-banana-3:*`.
  - If `runFalOp` cannot run from a tool through `tsx` with that
    context, stop and report.
- **References.** Use `google/nano-banana-3/edit`, with `image_urls` as
  data URIs, built the way packages/media-gen/src/fal-upload.ts does.
  The wordmark SVG is rasterised to PNG with an existing tool (never
  redrawn); the concept's screens are sent as they are.
- **Ratio.** 9:16, at the highest resolution fal offers up to 2K.
- **Judge.** Use `floorVerdict` with kind `pictures` and the PNG as a
  still file. Give the judge the concept's central idea, layout and
  palette so it also checks the image is that concept. If
  `marketingFloorJudge` has no place for that text, add it as part of
  the subject in the smallest change, and report what you did.
- `tools/app-art.mjs` is stale. Leave it alone and name it in your
  report.

## Addendum: 4qh (read LEDGER 4qh)

In this unit:
- the judge's verdict says whether the image matches its concept (its
  layout, section order, palette and hero), and a mismatch is a fail;
- `go --concept <id>` records, in `order.ownerGo`, the chosen concept's
  id, its `preview.png` path and its fingerprint, and the last prompt.

Binding the later build to that preview is a separate unit. Do not
build it here.
