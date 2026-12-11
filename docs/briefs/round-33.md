ROLE: WORKER

# Brief: round 33 (web developer pack, 3D checks, film gaps)

Owner direction: `LEDGER.md` 4dv, 4dw, 4dx, 4dy, 4ea and 4eb. The web
developer builds award-level sites from a short brief, on open tools
only (no GSAP), with the site working fully at first launch; every
paid step is right first time and weak work never reaches a client.

## Rules for every unit

- Touch only the files your unit names. Lines at most 80 characters,
  files about 300 lines, functions about 30. British spelling. Arabic
  marked for the attested-usage check (4cx). No client names; all
  examples fictional. No claim of compliance, certification or
  regulator acceptance. Never copy a named site's design, code,
  assets or brand: technique only.
- Dependencies only under MIT, ISC, BSD or Apache-2.0, pinned, read
  from the package's own licence file.
- Checks: `node tools/check-lines.mjs`; `node tools/validate-pack.mjs
  --all`; `npm run -s gen:check` (run `npm run gen` and commit its
  output if a pack change feeds generated files); root
  `npm run typecheck`; `node --test tools/*.test.mjs`; and
  `npm run -s typecheck` with `npx vitest run` in any package you
  change. Read and report the results.
- Time limit 150 minutes. Branch `claude/r33-<unit id, lower case>`.
  Push only there; no pull request. Report to session
  `session_013JoX2f6CmJZ8tHqNeYqcwr` with `send_message`: what you
  changed, the checks and results, and what is not done.

## WP1. Web developer pack: award-level creative web

Upgrade `skills/web-developer/` from the studies in
`docs/benchmarks/web-creative/`, `docs/benchmarks/site-teardown/`
(also read `ts1*.md` on branch `claude/r30-ts1` with `git fetch
origin claude/r30-ts1` if it is there; do not merge it),
`docs/benchmarks/web-hosting/`, `docs/benchmarks/web-integrations/`
and `docs/benchmarks/service-routes/`.

- `frameworks/frontend-feasibility.md`: replace any rule that refuses
  scroll animation, 3D or WebGL with "go further, within budgets":
  still-first hero, weight budgets (hero under 1 MB, page under
  3 MB, 3D deferred), fallbacks for no WebGL, slow phones and
  reduced motion, right-to-left and Arabic text in motion.
- New frameworks: the open motion stack and when to use each tool
  (CSS scroll-driven animations and View Transitions first; Motion;
  anime.js 4; Lenis only for camera-led 3D pages; Three.js with
  React Three Fiber and drei; Theatre.js core; Rive and Lottie
  players), a GSAP-to-open map by technique (4dx: a client's
  existing GSAP stays under the client's licence), 3D asset rules
  (baked lighting, glTF with Draco or meshopt, KTX2, one model
  reused), and colour tokens from the client's colours (OKLCH,
  light and dark themes).
- New playbooks: brief to build (the client picks colours and writes
  a short brief; the agent asks only what is missing, once), host
  and domain set-up per 4dy (copy every record first, client owner
  approves each change, never touch ownership, contacts, transfer
  or the authorisation code), integrations (Shopify first, then
  Telr, Tabby, Tamara, WhatsApp, booking, CRM, pixels, CMS), and
  "no dead ends" (4ea: a second route for each failure, escalation
  to the operator the same day).
- `checklists/pre-handoff.md` (add lines): the launch gate (4dy) and
  the right-first-time checks (4eb) before any paid media request.
- Route every new file from `SKILL.md`; change the old "never ...
  domain or account settings" line to match 4dy. Update
  `sources.md`. Add eval cases in `evals/web-developer/` that the
  pack standard requires.

## SC1. 3D quality checks in the scene kit

Add free checks to `packages/scene-kit` that run before any paid or
long render, so a 3D job is right first time (4eb):

- a model check on a glTF or a Blender scene: non-manifold edges,
  flipped normals, unapplied scale, missing or oversized textures,
  polygon count and file size against a budget, each with a named
  fix;
- a reference check: compare a low-cost local still against the
  client's reference picture (colour distance on brand colours,
  framing, subject present) and refuse with the differences when
  it misses.

Ideas only from public descriptions of such tools; write the code
yourself. Tests for every check, with small fixtures made in the
test. Add lines to `skills/blender/judging-a-finish.md` and
`skills/blender/SKILL.md` naming the checks. Files: new files under
`packages/scene-kit/src/` and `packages/scene-kit/tests/`, the two
pack files.

## SI5. Close the film-answer gaps

Read `docs/assessment/higgsfield/scores-iq-film.md`. For every line
scored below 3, make the pack file it names carry the missing
knowledge, from sources you read and date (no paid run, 4cy):
mainly `skills/generation-specialist/frameworks/sound-method*.md`,
`makers-video-kling-minimax.md`, `film-prompt-anatomy.md` and
`skills/higgsfield/kling.md`. Add a table to the end of the scores
file: line, gap, file changed, what now covers it. Edit only those
files and the scores file.

## SI6. The film-answer gaps left open by SI5

Read `docs/assessment/higgsfield/scores-iq-film.md` on branch
`claude/r33-si5` (`git fetch origin claude/r33-si5`; read it, do not
merge it) and close its open lines, from sources you read and date
(no paid run, 4cy), in these files only:
`skills/generation-specialist/frameworks/makers-finish-voice-sync.md`,
`skills/generation-specialist/playbooks/talking-head-lip-sync.md`,
`skills/generation-specialist/frameworks/higgsfield-recipe-happy-wan.md`,
`skills/higgsfield/recipes-video.md`,
`skills/generation-specialist/frameworks/higgsfield-recipe-tools-edit.md`,
`skills/higgsfield/pricing-and-estimates.md`,
`skills/higgsfield/prompting-video.md` and
`skills/generation-specialist/frameworks/makers-video-google-grok.md`
Report a list: line, gap, file changed, what now covers it.
Do not edit the scores file; the lead joins the lists.

## QF2. Packs say "right first time"

Owner rule 4eb (with 4db and 4dc): the first paid call is the right
one. Sweep every pack under `skills/` except `web-developer`,
`quality-reviewer`, `project-manager`, `blender`, `logo-designer`
and `business-kit-designer` (other units own those now). Find every
line that tells an agent to make a paid test, draft, proof, preview,
side-by-side comparison, cheaper-tier pass (Flash, Lite, Mini, Turbo,
480p or 720p first) or "try and see" before the real call. Rewrite
each so the choice is settled free first (dated sources, the route
table, storyboards and stills from our own tools, the free checks)
and the paid call is made once; a second paid attempt needs a named
cause and fix and becomes a lesson (4dt). Keep facts about cheaper
tiers as facts; only the advice changes. Do not weaken any quality
step: a free check replaces a paid one, never nothing. Report a list:
file, line before, line after. Files: the pack files you change.
