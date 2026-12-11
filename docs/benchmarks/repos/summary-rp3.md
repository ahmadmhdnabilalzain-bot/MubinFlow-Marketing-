# Repository study RP3: summary

Read on 2026-12-11. Four repositories on GPT Image prompting and
picture-to-video workflow. No code run, no install, no generation.
Per-repository notes sit beside this file.

## Verdicts

| Repository | Stars | Last commit | Licence | Verdict |
|---|---|---|---|---|
| wuyoscar/GPT-Image2-Skill | 6,331 | 2026-11-09 | MIT | adapt |
| UzenUPoZiTiV4ik/gpt-image-2-skill | 435 | 2026-05-01 | MIT | skip |
| buluslan/gpt-image2-ecommerce | 472 | 2026-09-17 | MIT | adapt |
| Evolink-AI/GPT-Image-2-Seedance-2.5-Workflow | 628 | 2026-10-23 | ? | ideas |

Reuse (the "?" licence is explained below): all three MIT repositories may give code as well as ideas, with
the licence text kept, but none has code we need; our adapter already
covers the endpoints. The gallery prompts in the first are credited to
outside authors, so ideas only. The fourth has a contradictory licence
(Apache text in the file, another licence on the badge, none asserted by
GitHub) and unlicensed community prompts: ideas only. No GPL or AGPL.

## Top three lessons

1. Lock a set before making it. Ten fixed fields (look, palette, colour
   temperature, type, background, light, layout, icons, product
   presentation, never-drift list) go at the start of every picture's
   prompt; a single picture may change only its purpose, action, local
   framing and short copy. We hold only a one-line style lock today.
   (buluslan; first seen in our pack as a line, here a structure.)
2. Pay once, look, then pay again. Approve the still before motion,
   keep a receipt per paid job, refuse a second submission while a
   receipt exists, resume by polling the same task id, never change
   model or prompt after a failure without the owner. "Accepted is not
   finished", and each step has its own input limits.
   (Evolink and wuyoscar.)
3. Write boards and text as contracts. Name the artifact, fix its zones,
   quote every string, spell odd names letter by letter, add "no extra
   words", and set the type outside the model when it keeps failing.
   Edits list what must not change and number each reference.
   (wuyoscar and buluslan.)

## Where each goes (a later unit, not done here)

- `picture-prompt-anatomy.md`: layout contract, configuration block.
- New `campaign-style-lock.md` beside it.
- `accept-rows.md`: three-glance check, eight visual tells, accepted is
  not finished, next step's input limits.
- `automation-and-release-gate.md`: receipts, stop on failure.
- `reference-roles.md`: first and last frame line.
- Ecommerce pack: listing set plan, only after reading each Gulf
  marketplace's own image page with a date.

## Not found or not done

- Marketplace image thresholds in the second repository were not
  checked against any marketplace page; treat as unproven.
- No claim in these repositories was tested by us.
