# Evolink-AI/GPT-Image-2-Seedance-2.5-Workflow

Read on 2026-12-11 from a shallow clone of the default branch and the
GitHub repository record. Nothing was run, installed or generated; no
account was opened.

Note (2026-12-24): we make film only with Muse Video 2 or Happy Wan, and
some pack files named below are gone. Check the pack before acting.

## Facts

- What it is: a workflow guide for making a still with GPT Image 2,
  approving it, then animating it with Seedance 2.5 through the
  API of a reseller, EvoLink. It holds one repository-
  written tutorial (`docs/api-workflow.md`), a shell helper, a
  documentation checker, and a very long README of 26 community cases
  from X posts, in eleven languages.
- Maker: EvoLink AI, a company that sells API access to models. The
  repository is also advertising for that service: tracked links carry
  campaign tags, and the quick start sells its CLI.
- Stars 628; forks 85 (2026-12-11). Last commit 2026-10-23.
- Licence: unclear. The `LICENSE` file is the Apache 2.0 text with a
  2024 EvoLink AI copyright line. The README badge says CC BY 4.0.
  GitHub's licence field reads "other" (no assertion). The community
  cases are other people's prompts with no licence at all.
  Say plainly: ideas only. Take no code and no prompt text.

## What it does well

1. A strict "approve the picture before paying for motion" order:
   one 16:9 still, review label spelling, shape, count, framing and
   size, only then submit the video. Regenerating is a new paid task.
2. Receipts. Every paid submission writes a receipt folder with the
   task id. The helper refuses to submit again if the folder exists.
   It never retries creation on its own, because a timeout may hide a
   task that was accepted. Waiting is resumed by polling the same task
   id; the job keeps running when the local wait stops.
3. Say that accepted is not finished: a task id means queued, not done.
   A finished clip still needs a visual check.
4. A draft then final route: a small, low-resolution draft with a flag,
   then a separate conversion to the final resolution that inherits the
   draft's settings and cannot take a new prompt, length or quality.
   Both are charged. Drafts expire (default 24 hours); an expired draft
   cannot be converted.
5. A route table: first frame (one or two images), reference to video
   (character sheets, product identity, storyboard, style or motion
   references, each asset's role named with an at-sign tag), edit an
   existing clip, extend a clip, text only. Warns that two images
   mean first and last frame, not two style references.
6. A recovery table by symptom (401, 402, 400, 429, timeout with no
   id, failed task, expired draft).
7. Evidence discipline: every claim is dated; "no controlled test" is
   written next to the grid storyboard idea and the cost-saving idea;
   historical Seedance 2.0 cases are not relabelled as 2.5.
   A maintenance file keeps the checklist. A checker script reads the
   docs without network calls.
8. Input limits that differ between steps: an image that is fine as a
   picture can be wrong as a video input (stated size per side, width to
   height ratio, file size). Check each step's own limits.

## Method it teaches

Image first, approve, animate; one paid action at a time, each
approved after reading its request; keep receipts; resume, never
re-submit; say what was proved (documented, schema-checked, mocked, or
a real paid run) and keep them apart.

## New against our pack

- Receipts and "never retry a paid creation after a timeout without
  looking at history": our `automation-and-release-gate.md` covers
  idempotent keys and double spend. The folder-exists refusal and the
  resume-by-task-id rule are a sharper operator-side form. Adapt.
- "Accepted is not finished" and "check each step's own input limits":
  partly in our pack; add as accept-row lines.
- Draft then final: our `higgsfield-recipe-seedance.md` already has it
  (480p draft, finish at 1080p), marked unproven. Their version adds
  that the conversion inherits settings, cannot be edited, and expires.
  Those facts come from the reseller's docs, not the maker's; read the
  Higgsfield page before relying on them.
- Route table of five routes: our `reference-roles.md` has the roles
  and limits (up to 30 images, 10 videos, 10 audio files); their
  "two images are first and last frame" warning is useful to add.
- Grid storyboard: they mark it an experiment; our
  `film-prompt-anatomy.md` already says separate images beat a collage
  (source S7) and a grid gives order and rough composition. Agreement,
  nothing new.

## What is wrong or unproven

- It is a vendor guide for one reseller. Prices, limits and model names
  are the reseller's, not OpenAI's or the video maker's.
- No generation result is claimed for the new tutorial; the repository
  says so itself. So nothing here shows the workflow beats others.
- The community cases show other people's prompts, many for Seedance
  2.0, with no licence, and some tied to real people's likeness.
- Several cost and speed claims in the cases are marked unsupported.
- Eleven translations mean the same content eleven times; most of the
  2,255-line README is cases.
- Licence is contradictory (see above).

## Verdict: adapt (ideas only)

- Add to `automation-and-release-gate.md`: refuse a second paid
  submission when a receipt for the same job exists; after a timeout
  with no task id, read the account history before retrying; resume by
  polling the same id.
- Add to `accept-rows.md`: "accepted is not finished" and "check the
  next step's own input limits".
- Add one line to `reference-roles.md`: two images in a first-frame
  route are first and last frame, not two references.
- Copy no code and no prompt. Do not link to the reseller.
