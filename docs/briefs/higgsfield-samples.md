ROLE: WORKER

# Brief: learn from Higgsfield's public samples (HS1)

The owner: Higgsfield's website shows very good generated samples for
film, animation, motion graphics and pictures. Study them with our
own eyes (Gemini) and turn what makes them good into rules our agents
follow, so our first generation passes (4de: 90% first time).

## Goal

For each media type (film, animation, motion graphics, pictures),
find what the best public samples on higgsfield.ai do, which model or
preset made them, and the prompt where the page shows it; then write
the patterns and quality bars into the packs.

Done when:
- at least 60 samples are viewed and scored, at least 12 per media
  type, across the model, preset and community or explore pages;
- each sample has a row: link, media type, model or preset, prompt if
  shown, what Gemini saw (camera, motion, light, subject held, text,
  faults), and a score against our own bar;
- the patterns are written into the packs as below, with evals.

## The owner's reference

The owner named this sample as the standard we must reach:
https://higgsfield.ai/s/d1NjFzX9VVY

View it first and in full detail (Gemini at high media resolution for
this one). Write down exactly what makes it good: shots, camera moves,
pacing and cuts, light and colour, how the subject is held from shot
to shot, sound if any, finish. Make it the top anchor of the bar in
every file you write: each other sample is scored against it, and the
patterns must say how to reach it.

## How

- Read the pages with the pre-installed Chromium through Playwright
  (`require('playwright')`, `chromium.launch()`); the pages render with
  JavaScript. Public pages only: no sign-in, no account, no paid
  generation (4cn, 4cy).
- View each sample with Gemini through the relay as in other briefs:
  `POST <relay>/generativelanguage.googleapis.com/v1beta/models/
  <model>:generateContent` with curl. Use the flash model; medium
  media resolution for films so motion faults show. Spending cap for
  the whole unit: USD 5; log each call's cost.
- Download a sample only to a scratch folder for viewing; never commit
  a picture, film or frame. The repository keeps links and our words.
- Prompts shown on a page: record them as found, with the link, in the
  benchmark file only; in the packs write the pattern in our words.
- Compare with our picks in `docs/benchmarks/best-tools-2.md` and the
  routes in `docs/benchmarks/routes/`. Where the samples suggest a
  different best model for a kind of piece, say so in your report with
  the evidence; do not change routing code.

## Tools and editing features (LEDGER 4dh)

Also list every Higgsfield tool, app and editing feature the public
site and its API documentation show (for example cut-out, enlarge,
reframe, outpaint, stems, voice change, motion control, editing room,
presets). For each: what it does, inputs and outputs, published
price, whether the API offers it, and which of our gaps in
`docs/assessment/code-coverage/CC1.md` it would close. Compare it to
what we are building ourselves (cut-out, captions, ElevenLabs work in
round 1) and say which is better for quality, with evidence from its
samples. Write this to `docs/benchmarks/higgsfield-tools.md`. Do not
call a paid tool; do not write adapter code (a later unit does).

## Files

In scope (new files unless named):
- `docs/benchmarks/higgsfield-samples.md` (summary and method) and
  `docs/benchmarks/higgsfield-samples-<type>.md`, one per media type.
- `skills/generation-specialist/frameworks/sample-patterns.md`: prompt
  and shot patterns by piece type, with the quality bar each sample
  set implies.
- `skills/motion-design/sample-patterns.md`: the same for animation
  and motion graphics.
- `docs/benchmarks/higgsfield-tools.md` (the tools list above).
- One router line in each of those two `SKILL.md` files pointing to
  the new file; add to their `sources.md`.
- `evals/generation-specialist/scenarios-hs.md` and `rubric-hs.md`,
  `evals/motion-design/scenarios-hs.md` and `rubric-hs.md`: at least 5
  scenarios each, testing that the agent applies the patterns.

Out of scope: every other file, all code, routing data.

## Rules

`CLAUDE.md` rules: lines at most 80 characters, British spelling, no
client names, no claim of compliance. Name real people only as the
page names them, and never imply one endorses us. Checks:
`node tools/check-lines.mjs`, `node tools/validate-pack.mjs
skills/generation-specialist`, the same for `skills/motion-design`,
`npm run -s gen:check`, `node --test tools/*.test.mjs`.

## Time, branch and report

120 minutes. Branch `claude/hs1-samples`; push only there; no pull
request. Report to the lead with `send_message` to the session named
in your first message: samples viewed by type, the strongest patterns,
any disagreement with our model picks, Gemini spend, checks run.
