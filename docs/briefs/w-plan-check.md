ROLE: WORKER

# Brief: a picture plan is checked before the owner sees it

Branch `claude/w-plan-check`, from the integration branch
`claude/keen-hawking-l3f8cw`. Report to the lead session
`session_013JoX2eddMELLGbc2YcgGe7` with `send_message`, and repeat
the report as your final message. Timebox: 90 minutes.

## Goal and done-when

`LEDGER.md` 4jy: a site picture plan reached the owner with prompts full
of negatives (Nano Banana 3's page asks for positive wording) and a phone
size no listed ratio holds. No review ran on it. Done when:

1. `tools/check-picture-plan.mjs <file>` reads a picture plan in the
   form of `site-v3/PICTURES.md` on branch `claude/site-v3` (fetch it to
   see the form; do not change it) and fails, naming the line, when:
   a size is not one the named model's adapter accepts (for Nano Banana
   3, use the same ratio table as `pickNb3Size` in
   `packages/media-gen/src/google-current-image.ts`: import it if
   `node --import tsx` allows from tools, else read the table from that
   file, never a copied list); a prompt holds more than two negative
   phrases ("no ", "not ", "without", "-free"); a prompt asks for
   people, lettering or a logo inside the art; the counted calls exceed
   the cap the plan states. It prints each finding and exits 1, or
   "plan ok" and exits 0.
2. Tests `tools/check-picture-plan.test.mjs` with small inline plans:
   one clean, one of each fault.
3. `skills/generation-specialist/checklists/plan-review.md` gains two
   lines: every size is one the model's adapter accepts (run the tool);
   every prompt follows its maker page's wording rules (Nano Banana 3:
   positive wording, at most one short exclusion line).
4. `skills/web-developer/library/craft/art-ordering.md`: one step says
   the picture plan is run through `tools/check-picture-plan.mjs` and
   the generation specialist's `checklists/plan-review.md` before it goes
   to the lead or the owner; a failing plan is not sent.
5. `CLAUDE.md` "Commands" gains the one line for the new tool.

## Scope

In: the files named above. Out: every other file, `site-v3/`,
`packages/` (read only).

## Decisions made

- One correct path: a plan the tool cannot parse fails with the reason;
  it is never passed.
- Lines at most 80 characters, files under about 300 lines, functions
  under about 30. British spelling.
- `pnpm install --frozen-lockfile`, never `npm install`.

## Checks to run

`node --test tools/check-picture-plan.test.mjs`,
`node --test tools/*.test.mjs`,
`node tools/validate-pack.mjs skills/generation-specialist`,
`node tools/validate-pack.mjs skills/web-developer`,
`node tools/check-lines.mjs`, and the tool on the current
`site-v3/PICTURES.md` from `claude/site-v3` (report its findings).

## Report

Files changed, test output, the tool's findings on the current plan.
Push to your branch only; open no pull request.
