# Media repositories: what each one gives us

Unit HS2, read on 2026-12-10. Twelve public repositories the owner named
about Higgsfield, film, motion design and media generation. Each was
cloned at depth one and read in files, not in the README alone. Nothing
was installed, run or paid for; no generation of any kind was made.

Stars are not recorded: the GitHub API was not reachable for these
repositories from this session, so "maturity" gives the last commit, the
file count and the version where one is shown. Licence text is from each
repository's own LICENSE file; where there is none, the repository grants
no rights and we read it for ideas only and copy nothing.

Where the knowledge went:
- `skills/generation-specialist/frameworks/higgsfield-cookbook*.md` (four
  parts): per-model and per-tool cookbook for repositories 2, 3, 4, 5, 6,
  8 and 10.
- `skills/motion-design/repo-patterns.md`: motion, scroll and film-studio
  patterns for repositories 7, 8, 9, 11 and the Higgsfield skills.
- `docs/research/media-repos-build.md`: build items for our own code.

Verdicts use four words: learn (take as knowledge), build our own (write
our own code from the documented behaviour), adapter (call it through an
adapter), skip.

## 1. higgsfield-ai/higgsfield

- Purpose: a training framework for large language models over rented
  GPU nodes (queueing, sharded training, GitHub Actions deploys). Not the
  media product despite the name.
- Licence: Apache 2.0.
- Maturity: 88 files; last commit 2026-10-27; install pinned at version
  0.0.3 in its README; Python.
- Useful: nothing for media generation.
- Not useful: all of it; it concerns training, not creative output.
- Verdict: skip. Recorded so no one reads it again for an API.

## 2. higgsfield-ai/skills

- Purpose: the vendor's own agent skills for its command line: generate
  (all models), Soul identity training, product photoshoot, marketplace
  cards, faceless video, YouTube thumbnail, brand kit, websites and games,
  with a cookbook of five recipes and an evals file of 437 lines.
- Licence: MIT. Version 0.14.0.
- Maturity: 161 files; last commit 2026-11-05; the closest thing to the
  vendor's own guidance; kept current against the live catalogue.
- Useful: the model catalogue with the vendor's picking order; media roles
  per model; the Marketing Studio modes, hooks, settings, avatars,
  products, brand kits, ad references and DTC ads; the two workflows
  (`draw_to_video`, `reframe`); product photoshoot's ten modes;
  marketplace card scopes; Soul photo rules; the faceless-video modes
  with measured-audio gates; the thumbnail prompt contract; the website
  scroll-scrub footage contract and technique catalogue; troubleshooting.
- Not useful: install and login steps for the vendor's command line;
  shell scripts that assemble video with ffmpeg (we have our own `edit`
  and `finish` packages); the brand-kit Python (1,472 lines) beside our
  `brand-kit` package.
- Rule it teaches: for branded product pictures, use the vendor's tool, not
  a hand-written prompt; the tool's backend assembles it.
- Verdict: learn. Cookbook parts 1 to 3. Where the vendor's tools are
  command-only (photoshoot, marketplace, faceless), our adapter route is
  the REST model calls, so each is a recipe to rebuild, not to call.

## 3. higgsfield-ai/higgsfield-client

- Purpose: the vendor's Python client for its cloud API: submit, poll,
  cancel, webhook argument, uploads, and an Agent API for multi-step tasks
  in a session.
- Licence: Apache 2.0.
- Maturity: 26 files; last commit 2026-09-17; has tests; small and clear.
- Useful: the REST shape (base `api.higgsfield.ai`, `Authorization: Key`,
  status and cancel addresses under `/requests/<id>`); the status set
  (queued, in progress, completed, failed, nsfw, cancelled); retry set
  408, 429 and 5xx with exponential waits; mutating calls never retried;
  the Agent API's typed errors (403 no access, 402 no credit, 409 busy);
  uploads as slot, upload without credentials, confirm.
- Not useful: the Python itself; the Agent API as a plan route (an agent's
  choices are not a plan).
- Verdict: learn, then build our own (we are TypeScript and already have
  the adapter). Items B1 and B6 in the build list.

## 4. OSideMedia/higgsfield-ai-prompt-skill

- Purpose: a large community prompt library for Higgsfield: 35 sub-skills,
  model guide, failure-mode catalogue, retry ladder, audio rules, Soul
  sheet laws, 3D catalogue, edit-lane chooser, production benchmarks.
- Licence: MIT for its own work; its notices record that third-party
  material was withdrawn in November 2026.
- Maturity: 227 files, about 47,000 lines; version 3.42.0; last commit
  2026-11-18; archived and no longer maintained; model specs are a
  snapshot of 2026-09-26.
- Useful: the head-to-head model tables; Seedance 2.5 modes and limits;
  15 named Seedance failures with symptom, cause and counter; stop rules;
  the long-take and edit-lane choosers; lip-sync and audio rules; Seed
  Audio script format; 3D catalogue and rules; the sheet laws; production
  acceptance anchors from the vendor's own feature.
- Not useful: its Cinema Studio UI notes (plan-limited screens); star
  ratings marked "not yet rated"; anything its notices mark withdrawn.
- Care: it is a snapshot; where it disagrees with a live page, the page
  wins. Its confidence labels (official, field, empirical) were kept as
  tags in the cookbook.
- Verdict: learn. Cookbook parts 2 to 4.

## 5. Orkas-AI/Orkas-VideoStudio

- Purpose: an open-source studio that gives a coding agent video skills
  plus a command line and an MCP server: edit footage, build HTML scene
  timelines, narrate, caption, generate shots with your own provider keys,
  check and deliver; a browser canvas edits the same files.
- Licence: MIT.
- Maturity: 299 files; last commit 2026-12-10; a changelog with monthly
  releases; tests and an eval folder for video.
- Useful: the production-folder model (timeline manifest, asset ledger,
  sourced product facts, designed page); text in named slots; script
  timing estimated before voicing; presenter and ad craft rules; one look
  line per subject; key images reused on every clip; the list of
  bring-your-own providers for video, image and speech.
- Not useful: its provider keys layout; its render engine dependency
  (HyperFrames, pinned by it); cloud sign-in pieces.
- Verdict: learn. Items B7 and B9. Not adopted: it would duplicate our
  `edit`, `studio` and `scene-kit` packages.

## 6. rediumvex/ai-video-generator-claude

- Purpose: ten prompt skills for Seedance 2.0 on Higgsfield by format
  (viral hook, SaaS launch, personal brand, course promo, faceless
  channel, luxury, before and after, testimonial, avatar, podcast visual).
- Licence: MIT.
- Maturity: 13 files, about 4,200 lines; last commit 2026-08-11; one
  author; written for Seedance 2.0, not 2.5.
- Useful: hook patterns per format; platform timing notes; the luxury and
  software rules; podcast-to-visual idea (replace the audiogram).
- Not useful: its `@material[name]` reference syntax and its material
  counts (nine images, three videos, three audio) are the older model's;
  a testimonial skill that builds social proof from generated people is a
  consent and truth problem for us.
- Verdict: learn the patterns only (cookbook part 2, motion patterns 8).
  Skip the testimonial skill.

## 7. cth9191/motion-design

- Purpose: a skill that adapts ten Higgsfield motion-film prompts to a new
  product, or closely recreates a supplied video, and reviews the result
  against the brief.
- Licence: none; its attribution file says no licence applies to the
  combined package and the prompts come from a vendor article.
- Maturity: 64 files; last commit 2026-09-06; shows no paid trials run.
- Useful: the method (one whole-film request, bind fields, shot map with
  evidence, meaning test, source-to-replacement map, observed-result review
  with pass, fail, not inspected, one corrective generation).
- Not useful: the archived prompts themselves (we copy none).
- Verdict: learn. Motion patterns 1 to 3.

## 8. machina-exm/film-studio-skills

- Purpose: seven gated skills for AI film: setup, studio folders, shot
  cards, reference board, asset passport, stress test, fifteen-block shot
  prompt.
- Licence: none stated; read for ideas only.
- Maturity: 16 files; last commit 2026-08-14; short and focused.
- Useful: the lock gate (no scene while an asset is draft); a character
  needs ten of ten static passes; the passport descriptor is never
  shortened; every state is its own asset; a fixed fifteen-block prompt;
  one-line changes per version; only accepted takes reach the edit.
- Not useful: its folder names; its interview style (one question at a
  time) which does not suit a worker that cannot ask.
- Verdict: learn, then build our own gate (item B3). Cookbook part 4;
  motion patterns 7.

## 9. Barty-Bart/gpt-6-astra-10k-websites

- Purpose: two prompts for a cinematic scroll-story site built with a
  coding model and Higgsfield: desktop build, then mobile refinement.
- Licence: none stated; its README carries a referral link.
- Maturity: 5 files; last commit 2026-09-07; thin but the prompts are
  specific.
- Useful: the Visual Story table (scene, visual story, copy); transition
  beats; scroll distance separate from clip length; piecewise timeline
  with holds; frame loading, memory and reduced-motion rules; mobile as a
  composed experience with a portrait animation; no invented testimonials;
  real form destinations; editable content file.
- Not useful: the model it names; the "10K" promise (a design ambition,
  its README says, not a sale).
- Verdict: learn. Motion patterns 5.

## 10. Hikhakk/genmedia-mcp

- Purpose: a local MCP server over generation APIs: a typed registry of
  models with their fields, cost estimate, validation, batch, status and
  cancel, webhooks, character training, and two providers (Higgsfield,
  fliq), plus an opt-in backend that reverse-engineers the consumer app.
- Licence: MIT.
- Maturity: 67 files, Python; last commit 2026-12-06; alpha; its own README
  says it has not been run against the live APIs.
- Useful: the registry generated from each model page with endpoint ids
  and schemas; free validation before spend; idempotency key on every
  submit; typed errors (auth, no credit, running, model paused, rate
  limit, bot challenge, network, circuit open); jitter backoff and a
  breaker; webhook rules (signed, repeat, dedupe by id, two-hour retry);
  retention and delete-request; request expiry header.
- Not useful: the consumer-app backend (undocumented, breaks, probably
  against the terms); the fliq backend (not ours).
- Verdict: learn, then build our own (items B1, B2, B4, B5). Never use
  its web backend.

## 11. zubair-trabzada/scroll-cinematic-claude

- Purpose: one prompt builds a scroll-scrubbed product site: hero still,
  one or two six-second clips, frames sliced with ffmpeg, a canvas engine
  with smooth scroll.
- Licence: none stated.
- Maturity: 11 files; last commit 2026-06-10; small; claims a cost of one
  to two dollars a site without a source.
- Useful: the clear statement that the effect is an image sequence on a
  canvas, not a 3D library; frame counts and sizes; the sticky-stage
  progress formula; the continuous-motion rule; the colourway trick by
  hue shift.
- Not useful: its model ids (a year of model changes); its static server
  launcher.
- Verdict: learn; build our own frame extractor and manifest (item B8).

## 12. symfony/ai-platform

- Purpose: a PHP component that abstracts model providers: one `invoke`
  call, a model catalogue, capabilities, deferred and batch results, job
  handles with a runner that polls, a model router, failover and tracing.
  It lists a Higgsfield bridge among many.
- Licence: MIT (the Symfony licence). Marked experimental by its authors.
- Maturity: 430 files; last commit 2026-12-07; read-only split of a
  larger repository, so the Higgsfield bridge's own code was not in this
  clone and was not read.
- Useful: the shape: a model has capabilities (text to video, image to
  video, video to video, music); an asynchronous job has a handle, a state
  (queued, running, succeeded, failed, expired, canceled) and a runner with
  poll interval, maximum duration and maximum polls; the router resolves a
  model to a provider; decorators add failover, caching and tracing.
- Not useful: PHP; chat and tool-calling parts; vectors and reranking.
- Verdict: learn the shapes; skip the package. Items B1 (job states) and
  B10 (capability catalogue and failover).

## Cross-read

- Overlap: repositories 2, 3, 4 and 10 repeat the same vendor facts, so a
  fact in two of them is stronger than one in four community prompts.
- Where they disagree, the notes say so: Marketing Studio's length cap
  (4 to 15 seconds in a community skill; "4 seconds or more, no fixed cap"
  in the vendor's skills); Seedance 2.5 and 4K (the vendor's skills,
  dated 2026-11-05, say no 4K; our model facts record 4K in the app from
  2026-11-11). The live page decides.
- What we do not do and they do: command-line bootstrap, local file
  uploads from a chat client, automatic fallbacks that spend without a
  plan. Ours stay behind the signed generation plan and the estimate.
- Not read: the Higgsfield bridge inside the Symfony monorepo (not in the
  split clone); the vendor's own command-line repository
  (`higgsfield-ai/cli`, named by repositories 2 and 4, not in the list);
  the media files behind the preview links in repository 7 (hosted, not
  in the clone); binary assets in repository 8. Stars for all twelve.
