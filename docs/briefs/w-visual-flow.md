ROLE: WORKER

# Brief: put the owner's visual workflow into the code

Report to the lead: session_013JoX2eddMELLGbc2YcgGe7 (send_message).
Branch: `claude/w-visual-flow`, from `claude/keen-hawking-l3f8cw`.
Push there only; no pull request. Time limit: 3 hours.

## Goal

The owner set how every website and visual order makes its pictures
and motion (LEDGER 4kp, 4kq, 4kt, 4ku, 4ko, 4ks, 4kn; read them
first). The owner: "make sure these instructions and workflow is in
the code not just agreeing with me here". Today the website flow
(`org/step-record.json`, `org/artifacts.json`, the playbook
`skills/industry-playbooks/website-order.md`) still says images are
made "with Blender" and has no concept-picture or motion step. Make
the code, the data and the agents' knowledge enforce the new way.

## The workflow to encode (decided; do not change it)

1. **Concepts**: five distinct concepts for the landing page, each a
   different central idea, device and world (not variations). The
   creative director checks they are distinct.
2. **Concept pictures**: each concept becomes a picture prompt; one
   picture per concept, made directly by the picture model. Blender
   only when a real object must keep its exact shape. The
   generation specialist reviews every prompt before a paid call.
3. **Choice**: the creative director (Gemini 4 Carbon, 4kc) ranks the
   five against the owner's or client's references (a premium bar:
   "premium" or "not premium"; "not premium" returns) and approves
   one. The owner or client is NOT an approver in this flow.
4. **Picture plan and set**: from the winner, the list of pictures
   follows where each is used on the page and how many elements
   move; each moving element is its own layer, made by edit prompts
   on the same base so the layers line up. Approved pictures are
   changed by edits, never redrawn from zero. Every word in a picture
   is checked for spelling. Creative director approves the set.
5. **Design**: the page is designed around the approved pictures.
   Words a visitor reads or clicks (headline, buttons, prices, legal
   lines) are live text in code, never pixels.
6. **Motion concepts**: after the pictures, animation concepts (how
   the layers move, scroll, enter), each shown as a short preview;
   reviewers check, the creative director approves one; then it is
   applied in a build round.
7. Then build rounds, QA and launch as today. Spend and what the
   public sees at launch still go to the owner (CLAUDE.md).
   A rejected look is retired, not polished (4ks): words, logic and
   legal text carry over.

## Done when

- `org/artifacts.json`: new artifacts `website-concept-pictures`
  (five concepts, five pictures, the ranking and the choice) and
  `website-motion` (motion concepts, previews, the choice), with
  maker, reviewers and sign-off as above; `website-visuals` changed
  to the plan-and-set step (no "with Blender" default). Follow how the
  six existing website artifacts are made: templates, examples, the
  contract types `packages/contract/src/marketing-art-website-*.ts`,
  fixtures, tests, and `npm run gen` for generated files.
- `org/step-record.json` `steps` in the new order; the loop rules
  unchanged.
- The playbook `website-order.md` rewritten for the new steps, with
  common mistakes added: copying a grey clay layout into the picture
  model; text a visitor reads drawn into a picture; redrawing an
  approved picture instead of editing; showing the owner or client
  for approval what the creative director approves; polishing a
  rejected look.
- The creative-director pack and the generation-specialist pack
  carry the method (picture model first, five concepts, premium bar
  against references, edits not redraws, layers per moving element).
  Run `node tools/validate-pack.mjs` on each changed pack.
- `tools/website-flow.test.mjs` (and `tools/lib/step-loop.mjs` if
  needed) refuse an order out of sequence: no set before a chosen
  concept picture, no motion before an approved set, no approval by
  anyone but the creative director on those steps, fewer than five
  concepts refused.
- Live run (LEDGER 4kg): `lab/visual-flow/` runs the new steps on a
  realistic case with real agents: subagents write five concepts for
  this site's landing page; use the five pictures already made as the
  concept pictures (`docs/references/owner-heroes/owner-r1.jpg` and
  four from `origin/claude/site-v3-heroes` when they exist, else the
  owner's four references), so no picture calls; the creative
  director ranks them with `tools/gemini-review.mjs` (Gemini, about
  0.2 USD, the only spend allowed); the flow tool records it, and an
  out-of-order step is refused live. File the output and costs.

## Remove what conflicts (owner: "make sure there are no conflicts,
so old stuff get removed since the workflow changed")

Sweep the whole repository (packs under `skills/`, `agents/`
sources, `org/`, `docs/standards/`, `tools/`, evals) for every rule
that contradicts the new workflow and remove or rewrite it, so only
one way remains. Search at least for: "Blender" as the default
route for website or hero pictures, "clay", "scene passes" as a
picture layout, "the owner picks" or "client picks" a concept or a
picture, concept counts other than five for a landing page, "no
lettering" as a blanket rule, motion decided before pictures, and
the old site-v3 live-scene route. Keep Blender where a real object
must keep its exact shape (a client's product packshot), and say so.
Update evals that test the old rule. List every removal and rewrite
in the report with file and line, and add a check
(`tools/visual-flow-conflicts.test.mjs`) that fails if the old rules
come back (a short list of banned phrases in the packs and org
files, with the allowed Blender exception).

## Out of scope

`site-v3/`, `tools/gemini-review.mjs` (another worker is adding the
premium bar there), `LEDGER.md`, `HANDOVER.md`.

## Checks

`pnpm install --frozen-lockfile`, `pnpm -r typecheck`, vitest in
`packages/contract` and `packages/marketing` (one at a time),
`node --test tools/*.test.mjs`, `npm run -s check:a`,
`npm run -s gen:check`, `node tools/check-lines.mjs`, validate-pack
on each changed pack. Do not run the full parallel test run.

## Report

Files changed, checks with counts, the live run's path and result,
the refused out-of-order step, cost, anything left open.
