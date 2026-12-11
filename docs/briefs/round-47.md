ROLE: WORKER

# Round 47

Report to session `session_013JoX2f6CmJZ8tHqNeYqcwr` with
send_message: what changed, checks run with their results, anything
left open. Each unit names its branch base; start from it.

Rules for every unit (`LEDGER.md` 4er, 4eg):
- No person is in the loop: every check is automated. Never write
  that a person or a native speaker checked anything.
- No live model call and no key: model calls go through the
  `ModelSession` port of `@payroll/marketing-runner` (see
  `packages/eval-run/src/judge.ts`); tests use recorded answers.
- Dependencies only under MIT, ISC, BSD or Apache-2.0. Downloaded
  data (models, fonts, language data) goes under the package's
  `.cache/`, never committed; a test needing it skips with a reason
  when it is absent.
- Lines at most 80 characters, files about 300 lines, functions
  about 30. British spelling. No claim of compliance, certification
  or regulator acceptance.
- Code units are done when typecheck, vitest and
  `node tools/check-lines.mjs` pass and `pnpm install
  --frozen-lockfile` is consistent (update the lock if you add a
  package). Pack units are done when `node tools/validate-pack.mjs
  --all` passes, `npm run gen` leaves no uncommitted diff and
  `node tools/check-lines.mjs` passes.

## A11Y1. Automated accessibility walk

Base `claude/gallant-ptolemy-ow2xx9`. Files: new
`packages/site-judge/src/a11y*.ts`, its tests, and only the lines
in `index.ts`, `cli.ts` and `README.md` that add it.
Replaces "a person using a screen reader". Given a built site and a
main task (a list of steps: go to, activate the control named X,
fill field Y, expect text Z), drive Chromium by keyboard only (Tab,
Shift+Tab, Enter, Space, arrows, Escape), reading the accessibility
tree (Playwright `accessibility.snapshot` or CDP) at each step:
every control on the path has an accessible name and role, is
reachable by keyboard in a sensible order, shows a visible focus
(measured: outline or contrast change on focus), traps no focus,
and the task completes. Also: images have text alternatives, form
fields have labels, headings in order, `lang` set, reduced motion
honoured. Output a pass or fail per check with the element. Tests
on fixture pages with planted faults. 120 minutes. Branch
`claude/r47-a11y1`.

## VIS1. Blind model visitors do the task

Base `claude/gallant-ptolemy-ow2xx9`. Files: new
`packages/task-visitor/**` only.
Replaces usability participants. A visitor is a model given only a
task in plain words ("book a consultation for Tuesday") and what a
visitor sees: a screenshot and the page's visible text and
controls, each step. It answers one action at a time in a fixed
JSON shape (click a control by its visible name, type into a named
field, scroll, give up with a reason). Playwright-core runs the
action. Record time, steps, wrong turns and where it stalled; a
task passes when the goal state (a URL, a text, a form sent to the
local fixture) is reached within the step limit. N visitors
(default 5), each blind to the others; pass line 4 of 5. Tests with
recorded answers on a local fixture site. CLI and README. 120
minutes. Branch `claude/r47-vis1`.

## STT1. Audio read-back for voice and spots

Base `claude/gallant-ptolemy-ow2xx9`. Files: new
`packages/audio-check/**` only.
Replaces a person listening. Given an audio file and its script
(English or Arabic): transcribe with an open speech-to-text model
run locally (for example Whisper weights through
`@huggingface/transformers`, Apache-2.0; weights in `.cache/`),
normalise both sides (Arabic marks and letter forms, numbers in
words or digits) and compare word by word; report missing, extra
and changed words with times. Measure integrated loudness and true
peak (EBU R128, through ffmpeg as the repository already calls it
elsewhere, or a library under the allowed licences) against a
target given in the input. Verdict `passed`, `failed` or `unsure`;
a failed line is avoided or left out by the caller. Tests: a short
generated tone file for loudness; read-back tests skip without the
weights. CLI and README. 120 minutes. Branch `claude/r47-stt1`.

## WP1. Website changes through the client's own WordPress

Base `claude/gallant-ptolemy-ow2xx9`. Files: new
`packages/connect-wordpress/**` only.
Phase 6: changes through the client's own access. An adapter for
the WordPress REST API with an application password the client
creates (read from a credential port, never from code or logs):
read pages, posts, menus, media and SEO fields (Yoast and Rank Math
fields where the site exposes them); propose a change set (title,
meta description, heading, alt text, internal link, redirect via
the plugin's endpoint if present) as a diff; apply only a change
set marked approved by the client, one change at a time, re-reading
each after writing; keep the old value so every change can be
rolled back. Look at `packages/connect-shopify` for the house
style. Tests against a local mock server; no live site. README.
120 minutes. Branch `claude/r47-wp1`.

## RL1. The reader panel's risk list, tuned

Base `claude/r45-ar2`. Files: `packages/reader-panel/**` only.
The risk word list refuses ordinary text: a business address on
"شارع الشيخ زايد", "إن شاء الله", "ما شاء الله", "الوطن" in
"الوطن العربي", Ramadan and Eid greetings. Keep risk classes
refused, but add an allow-list of fixed phrases (street and place
names, everyday greetings and seasonal wishes) matched before the
risk words, and make the health list stricter on claims ("يعالج",
"يشفي") than on plain nouns used in a shop ("دواء" in a pharmacy's
name is a fact). Every change has a test, both ways. 60 minutes.
Branch `claude/r47-rl1`.

## ST4. Unconfirmed means the safe default

Base `claude/r46-st3`. Files: `skills/compliance/**`,
`skills/crm-email-specialist/**`, `skills/uae-media-buying/**`,
`skills/video-production/**`, `skills/trend-analyst/**`,
`skills/motion-design/keying-and-roto.md`, and
`docs/standards/automated-review.md` (one new section).
Where these packs wait for a person to confirm a window, a rule, a
seller clause, continuity on a set or a source, write one rule and
apply it: what no automated check or the client's own written
material confirms is treated as not confirmed, and the safe default
applies (the stricter rule, the shorter window, no claim, the
source left out, no shoot; the system generates or uses the
client's own footage instead). Name the safe default in each place.
`keying-and-roto.md` line 6: say what the system does, not a
person. 60 minutes. Branch `claude/r47-st4`.

## LC2. Ideas that are not literal

Base `claude/r46-st3`. Files: `skills/logo-designer/**` and
`evals/logo-designer/**` only.
In test runs the logo designer's routes are sound but literal
(rope, basket, rocking for a basket maker): lines 1 (idea) and 2
(distinct) score 1 or 2 of 3. Strengthen the idea step: methods to
move past the product's literal picture (the feeling the buyer is
after, a verb not a noun, the name's sound and meaning, a story
moment, a single unexpected pairing, negative space), with a
worked example on an invented client; a test that strikes any
route whose idea is only the product drawn; a rule that at least
one of the routes shown comes from a non-literal family. Add an
eval scenario that checks it. Technique only: no real brand's mark
described as a model to copy. 90 minutes. Branch `claude/r47-lc2`.
