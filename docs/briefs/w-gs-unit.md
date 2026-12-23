ROLE: WORKER

# W-GS-UNIT: build one "needs build" unit of the rival gaps

Read `docs/briefs/attachments/lean-rules.md` first and follow it.
Standards: docs/standards/judge-standards.md.

Your unit's name is in your kickoff message. Its rows are listed
below; read each row in org/rival-gaps/<service>.json (fields gap,
theirBest, ours, needs, needsNote) before you plan.

## Units

- gs-web-enums (website): reactbits.parity-bg-glyphs,
  reactbits.parity-bg-metal, reactbits.parity-micro-squish,
  overrrides.parity-utils-exit
- gs-web-b (website): igloo.parity-ktx2-reach,
  igloo.parity-explode-hover, apple.parity-alpha-hevc
- gs-lib-ui (website): horizonx.cap47
- gs-lib-3d (website): horizonx.cap48
- gs-lib-charts (website): horizonx.cap54
- gs-social-doors (social-content): remotion.parity-t20-client-glb,
  lottie.parity-t31-client-lottie, rive.parity-t33-client-rive,
  fal.parity-t16-film-restyle, higgsfield.parity-t17-motion-transfer
- gs-film-finish (social-content): promise.parity-t23-assembly,
  asteria.dub-relip
- gs-static-people (social-content): 99dollarsocial.cap-t15
- gs-wallet-pass (logo): hihello.com.cap-wallet-pass

Decisions made for you:
- gs-web-enums: the lead rules yes. Add the already-built modules to
  the bg-retro, bg-liquid, micro-tactile and site-utils enums, keep the
  web segment under its 9k cap (never raise a cap or threshold).
- gs-web-b: where no Linux encoder exists for alpha HEVC, ship the
  WebM-alpha path plus a mov step that runs where the encoder exists,
  and say so in the row.
- gs-lib-*: breadth means real, usable pieces our makers can place,
  each with a test that it renders; aim at the row's figure, and file
  the count you reach. Pictures and 3D come only from Nano Banana 3,
  our block library, or permissive open assets with a source line.
- gs-wallet-pass: build unsigned pass bundles and an empty signing
  port; signing needs the client's certificate and stays off.
- gs-social-doors: client files enter on the order form and flow into
  the step that uses them; video restyle and motion transfer use only
  Muse Video 2.0 or Happy Wan (4pa).
- gs-film-finish: cuts land on the beat, captions burn in; mouth
  re-timing is wired and proved with a recorded stand-in if no paid
  run is allowed.

## Done when

1. Each row's capability exists in our code and is reached from the
   real order flow, with a test that fails without it.
2. A live proof run today on the real tool (recorded stand-ins only
   for paid model calls), filed at docs/verification/<unit>.txt.
3. Your rows only: status closed-with-proof with proof paths, or left
   open with a short needsNote saying exactly what is missing.
4. Tests of touched packages, tsc --noEmit for them, check-lines,
   `node tools/pool.mjs ingest-check`: all pass.

## Rules quoted for you

- No price anywhere (4ro). UAE only (4fq). British spelling. No claim
  of compliance. No rival's name, look or branding in the product.
- Workers never call a visual good (4tr).
- No Anthropic API key (4us). No 4K output (4wf).
- New knowledge enters the pool only through ingest (4uv).

## Scope

Only your unit's files and rows. Never LEDGER.md, HANDOVER.md,
docs/briefs. No sub-sessions; contact nobody. If impossible as
written, stop and report. Merge origin/claude/magical-wright-yhgtbn
before you start and before you push. Branch `claude/<unit>`; push
there only; no pull request. Time limit 150 minutes. Report to
session_01MHFn2qZfGw49HcEZ9PSRiG with send_message: files, tests,
proof path, rows closed or still open.
