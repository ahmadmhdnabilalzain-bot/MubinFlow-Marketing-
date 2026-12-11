# UzenUPoZiTiV4ik/gpt-image-2-skill

Read on 2026-12-11 from a shallow clone of the default branch and the
GitHub repository record. Nothing was run, installed or generated.

## Facts

- What it is: one short skill file (66 lines) that turns a rough image
  idea into a structured prompt for GPT Image 2, plus a README with
  before and after pictures.
- Maker: one individual account. No company named.
- Stars 435; forks 42 (2026-12-11). Last commit 2026-05-01. Nine files.
- Licence: MIT. Ideas and code may be reused; the file is too thin to
  be worth reusing as code.

## What it does well

- Small enough to read in a minute.
- The rewrite rule is restrained: structure the user's prompt into
  labelled fields (subject, scene, mood, photo quality, ratio) without
  changing what the user asked for. Extra advice is added only when it
  does not contradict the request.
- Always picks an aspect ratio between 3:1 and 1:3, the range the model
  accepts.
- Different add-ons by type: everyday photo (non-studio light, phone
  look, mild flaws), cinematic still (natural light, rim light, light
  grain), infographic (ask for a technical flow), advert (no extra
  text, no watermark, no stray logos).
- A closing avoid line against yellow cast, over-sharpening and face
  glare.

## Method it teaches

Field-labelled prompt plus a type-specific "photo quality and vibe"
line plus an avoid line. That is the whole method.

## New against our pack

Nothing we lack. Our `picture-prompt-anatomy.md` already gives the
spec layout, ratio, exclusions and capture context, with evidence rows.
The type-specific add-on lines are a thin version of the capture
context rule already in `prompt-method.md` (layer 3).

## What is wrong or unproven

- The comparison pictures show the author's own runs; no method, no
  count, no blind test.
- Examples use named real people (actors, company heads). We must not
  copy that: our compliance pack treats real likeness as a consent
  question (`skills/compliance/ip-and-likeness.md`).
- The README tells users to save a standing instruction in the chat
  tool's memory that makes the assistant fetch the skill from the web
  before every picture. A standing order to pull outside instructions
  is a poor pattern for a client-facing agency; we would never ship it.
- Pushes "prettier characters" and phone-photo imperfection as
  defaults: a taste choice, not a tested rule, and unfit for brand work.
- Written for GPT Image 2; says nothing of 2.5 or 2.6 fields.

## Verdict: skip

Nothing to adopt. If a reader wants a one-minute example of
"structure, do not rewrite", our own prompt method already says it
with more care.
