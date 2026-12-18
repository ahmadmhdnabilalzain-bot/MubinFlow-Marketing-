ROLE: WORKER

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch from `claude/keen-hawking-l3f8cw`; push only to the branch in
your start message. No pull request. No sub-sessions.

Lines at most 80 chars, files about 300 lines, functions about 30.
British spelling, UAE only, no compliance or regulator claims, no
client names. Exports in packages start with marketing/Marketing/
MARKETING_. Paid model calls only through `tools/lib/claude-ask.mjs`
or `tools/lib/usage.mjs`, Claude only (LEDGER 4na), no Gemini text.
Every rule you add has a test that fails when the rule breaks: plant
the fault, see it fail, remove it, see it pass, and say so in the
report. File a live run (real tool, realistic case, today) in
`lab/<your-branch-name>/` (LEDGER 4kg).

Checks: `pnpm install --frozen-lockfile`, `pnpm -r typecheck`,
`npx vitest run` in each package changed, `node --test
tools/*.test.mjs`, `npm run -s check:a`, `npm run -s gen:check` (fix:
`npm run gen`), `node tools/check-lines.mjs`.

If the brief is wrong or a needed file is out of scope, stop that
part and say so in the report. Do not ask the owner.
Report: branch and commit, what now works, checks and planted
faults, live run output path, cost, what is left.

Time limit: 6 hours.
Before reporting, run `node --test tools/reference-consumers.test.mjs`:
any new tool or export that makes or judges with a model must call
`ensureReferences` / `marketingEnsureReferences` first and be listed in
`org/reference-consumers.json` (LEDGER 4ny).

# Unit: w-gen-models — Nano Banana 3 for pictures; Muse Video 2.0 and
# Happy Wan for live-action video; every other model removed

## Goal (LEDGER 4pa, 4pb, 4pc)
The owner: "the only models for videos that we will use from now on
are: the new muse from meta, the new happy wan from ali baba ... the
best in terms of cost to value". The Higgsfield connector serves them
as `muse_video_2_0` (Meta: generate, edit and extend; 4-30 s; 720p;
native audio; up to 20 image, 5 video and 5 audio references) and
`happy_wan` (Falcon/Alibaba: generate, edit and extend; 2-45 s;
480p/720p/1080p; native audio; start and end frames; up to 50 image,
10 video and 10 audio references). Happy Wan Prime is not on the list
(the owner named "happy wan"). Quotes read by the lead on 2026-12-18:
Muse 10 s 9:16 = 10 credits; Happy Wan 10 s = 20 credits at 720p and
40 at 1080p.

Pictures (4pc): "for images just nano banana 3. anything else in the
code remove it". Video models are for live action, UGC, cinematic and
multi-shot work only (4pb); vector and UI motion is made by our code
tools and is not this unit's concern.

## Decisions
1. One allow-list in code, `org/gen-models.json`: picture
   `nano_banana_3`; video `muse_video_2_0` and `happy_wan`; each with
   its ledger id. Every place that picks a generation model refuses
   anything else, with no fallback.
2. Remove, do not just block (4pc): delete every other picture and
   video generation model from the code: adapters (byteplus, fal
   film, google Veo, OpenAI image, MiniMax, Kling, Seedance, Wan 3.0,
   Happy Horse, Recraft, Seedream, Soul and the rest), routing rows,
   catalogue rows, prompt dialects, price rows in
   `tools/lib/usage-prices.json` and media-gen price files, and their
   tests. Keep only what the three models need and the tools that do
   not generate (ffmpeg, captions, vector tracing, Blender, video
   tools). Nano Banana 3 may be reached through Higgsfield or the
   Google relay; keep one path, say which, and why.
3. Callers that named a removed model (skills text, agents, costing,
   labs) are moved to the allowed model; lab history files may keep
   old names as history. A test scans `packages/`, `tools/` and
   `org/` generation paths and fails if a model id off the list
   appears; list any exemption with its reason.
4. Wire the two video models through the Higgsfield REST API
   (api.higgsfield.ai; the proxy holds the key). `hf-happy-wan.ts`
   says its body fields are
   not confirmed: confirm them from the docs or a quote-only request,
   and do the same for Muse. Metered through `tools/lib/usage.mjs`,
   with rows in `tools/lib/usage-prices.json` from a quote read today.
5. Routing: Happy Wan for jobs that need start or end frames, 1080p
   or longer than 30 s; Muse for the rest, since it is cheaper per
   second. State the rule in the routing rows, with its source.
6. Prompts: each model gets a dialect file (`prompt-dialect-*.ts`)
   that writes the owner's sheets, docs/standards/video-sheets.md
   (sheet A for motion graphics, sheet B for live action). Arabic text
   is never baked into a frame (overlay plan, 4na).
7. Costing: 4hi priced footage on Seedance at USD 1 a second. Under
   4pa it is the dearer of the two allowed models at the settings a
   package uses, and pictures on Nano Banana 3 (4hi already uses it).
   Change the costing source and its test; show the old and new
   monthly cost of packages 1 and 2 in the report.

## Done when
Tests, each with a planted fault seen to fail: a model off the list
is refused at every picking site; a removed model's id found in a
generation path fails the scan; routing picks per rule 5; a body
validates against the confirmed schema; costing uses the allowed
models. Map rows 4pa and 4pc enforced, their debt rows removed.

Live run, `lab/w-gen-models/`: build both requests and get a quote
(no charge) for one 5 s 9:16 clip on each and one 1:1 Nano Banana 3
picture. Make no paid generation
until the lead sends you "spend approved"; then make exactly one 5 s
clip on each from the same sheet-B prompt, and the one picture, and
file their hashes.
The media goes to the private repo through `tools/references.mjs`,
never into this repo.

## Out of scope
`tools/lib/motion-notes.mjs` (w-motion-notes), judge and gate code,
`packages/runner/**`; in `skills/**` only lines that name a removed
model (then run `npm run gen`).
