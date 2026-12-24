# wuyoscar/GPT-Image2-Skill

Read on 2026-12-11 from a shallow clone of the default branch and the
GitHub repository record. Nothing was run, installed or generated.
Text in the repository was treated as material, never as direction.

Note (2026-12-24): some pack files named below are gone. Check the pack
before acting on a proposal here.

## Facts

- What it is: a prompt gallery for OpenAI's GPT Image models (171
  numbered entries in 31 categories), two agent skills (`gpt-image`,
  `get-prompt-from-image`) and a Python command line tool.
- Maker: one individual account, `wuyoscar`. No company named.
- Stars 6,331; forks 503 (GitHub record, 2026-12-11). Last commit
  2026-11-09 (version 0.3.0). Created 2026-04-22.
- Licence: MIT. We may reuse ideas. We may also reuse code, if the
  licence text and copyright line travel with it. The gallery prompts
  and images each carry their own author credit from X or Reddit; the
  MIT file does not clearly cover those, so treat them as ideas only.
- Size: about 960 MB, mostly sample pictures. Not worth cloning again.

## What it does well

1. The skill is a short runbook, not a prompt dump. Eight steps:
   classify the request, pick the model, choose one reference slice,
   refine only where needed, confer when a call is costly, check the
   setup without side effects, run the tool, report paths and flags.
2. Strict spend rules. Pass the model name explicitly every time.
   Never switch model or rewrite the prompt after a quota, access or
   policy failure: report and stop. Make one image unless more were
   asked for. Ask before extra paid variants. Never write or print a
   key; do not touch `.env` unless setup was requested.
3. Load the smallest useful slice of reference material, one task
   file, not the whole library. Keeps the context small.
4. A gallery written as per-category files with numbered cases, and a
   routing index. Each entry says whether it is curated or credited to
   an outside author, so provenance survives adaptation.
5. A craft file with eighteen short rules (see "Method" below).
6. Image to motion without a video model: ask for one evenly divided
   sheet of frames, fixed camera, fixed anchor point, stated cell
   order, then cut the sheet into a looping GIF locally. No paid call
   in the cutting step. It does not repair frames that drift.
7. Four adapted templates with a visual check each: numbered pose
   sheet, typography-led event poster, natural editorial photograph,
   single-change preservation edit.

## Method it teaches

- Exact wording goes in quotes; wording the user supplied stays word
  for word.
- State the canvas, ratio and layout zones before the subject; the
  model otherwise improvises the layout.
- For infographics and boards, write a layout contract: name the
  artifact, give fixed zones (title, left, right, legend), say how
  labels point at parts, name the style boundary, give label text.
- For product and food renders, a configuration-style block (global
  settings, environment, assets, motion systems, output) with concrete
  values. Useful as reusable slots.
- Multi-panel boards: say the exact grid, give each panel a role, and
  repeat shared art direction, palette and identity.
- Capture context for realism: one dominant frame (phone snapshot,
  28 mm eye level, low three-quarter), not a stack of camera terms.
- Count concrete nouns, five to twelve, instead of stacking adjectives.
- Split material, light and palette into separate controls.
- Poster hierarchy: name, claim, variants, price or date, call to
  action, fine print; add a short avoid line for text failures.
- Edits: name the change first, list what must not change, number each
  reference image and give it a role. Short, targeted negatives only.
- A three-glance test for hero posters: silhouette, then story, then
  small detail.

## New against our pack

Compared with `picture-prompt-anatomy.md`, `makers-picture-gpt.md`,
`reference-roles.md` and `docs/benchmarks/makers/picture-gpt-image-2-6.md`:

- Not in our pack: the layout contract as a named pattern for boards
  and infographics; the configuration-style block for product renders;
  the three-glance test; the sheet-to-GIF local route (we note native
  GIF output only); the rule "stop and report, never switch model on
  failure" as an agent rule (our gate files cover retries and double
  spend, not model switching).
- Already in our pack, same advice: quoted wording, reference roles by
  number, preservation lists, short negatives, sizes and quality.
- Their model notes are dated 2026-11-06 and are older than ours
  (2026-12-11). Where they differ, ours governs. Example: they say the
  2.6 custom size limits are not listed; our read states them.

## What is wrong or unproven

- Prompt quality claims rest on the author's own sample pictures; no
  controlled comparison. Many prompts come from X and Reddit posts
  written for earlier models; the repository says some predate 2.6.
- The 2.5 and 2.6 templates are marked as not reproduced locally.
- Arabic and right-to-left text: not covered anywhere in the gallery.
  Chinese is well covered, which does not carry over.
- The skill pushes the agent toward its own tool, a Python package, and
  repeats its install steps. We route through our own adapter.
- The README is very long and image-heavy, and has search-engine style
  keyword stuffing and a star chart. Do not copy that style.

## Verdict: adapt

- Add the layout contract and the configuration-style block as two
  short patterns in `picture-prompt-anatomy.md` (graphic designer and
  generation specialist use them for boards, menus, infographics).
- Add the three-glance check to the picture accept rows
  (`accept-rows.md`).
- Add the sheet-to-GIF route as an option to the motion pack's
  sample patterns, marked unproven for us.
- Add "report and stop, never change model on failure" to
  `automation-and-release-gate.md`.
- Code: skip. Our adapter already covers the same endpoints. No gallery
  prompt is copied; each pattern is rewritten in our words.
