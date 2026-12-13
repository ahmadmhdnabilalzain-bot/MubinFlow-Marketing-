# Verification note: motion-design

What was built: the shared pack `skills/motion-design/` (router, 53
topic files, sources) and `evals/motion-design/` (questions, scenarios
and rubrics for the craft, the judgement files and the media
repositories). Round 56 checked the pack by automated readers only; no
person has checked it. It is the home of motion craft as
numbers for a code renderer or any animation tool; it points to
video-editing, video-production, platform-specs, media-generation and
the creative director for what they hold.

## Coverage map

- Principles, easing, springs: principles-as-numbers.md,
  easing-and-springs.md.
- Choreography and hierarchy: choreography.md.
- Kinetic type and type-led pieces: kinetic-type.md,
  type-led-pieces.md.
- Logo reveals and stings: logo-reveals.md.
- Animated data: animated-data.md.
- Callouts and feature highlights: callouts-and-highlights.md.
- Interface animation, device frames, screen replacement:
  interface-animation.md, device-frames.md.
- Transitions: transitions.md.
- Compositing: compositing-basics.md, keying-and-roto.md,
  tracking-and-repair.md.
- Character, objects, rigs: character-and-rigs.md.
- Three-dimensional literacy: three-d-literacy.md.
- Templates and systems: templates-and-systems.md.
- Transparency and delivery of motion elements:
  transparency-and-delivery.md.
- In code: in-code.md.
- The motion specification: motion-specification.md.
- Faults and diagnosis from frames and scores: measuring-a-render.md,
  faults-and-diagnosis.md.
- Code or generation: code-or-generation.md.
- Restraint: restraint.md.
- Scoring, worked decisions, feedback notes: scoring-sheet.md,
  worked-decisions.md, worked-decisions-2.md, feedback-notes.md.
- Judgement, studied pieces and templates: motion-judgement.md,
  studied-motion.md, ideas-then-builds.md, two-candidates.md,
  motion-html-templates.md, restraint.md, sample-patterns.md.
- Methods: method.md, method-type.md, method-routes-and-faults.md,
  method-arabic-and-gulf.md. The older worked-method file was removed
  in round 56: worked-decisions.md and worked-decisions-2.md carry
  the worked calls, and the router's definition of done carries the
  hand-back list.
- Code tools: toolbox.md and the tool-*.md files, repo-patterns.md.
- Lessons of the first applied piece: vertical-composition.md,
  depth-and-richness.md, type-led-pieces.md,
  holds-and-ambient-motion.md, product-and-hook-frame.md,
  end-cards.md.

## Checks

`node tools/validate-pack.mjs skills/motion-design`,
`node tools/check-org.mjs`, `node tools/check-lines.mjs`,
`npm run gen:check` and `npm run check` pass on this branch.

## What remains

Several numbers are the author's judgement and are tagged
`[judgment]`: size bands, thresholds, ratios and settle frames computed
from the damped-spring equation. Adobe's help pages could not be
opened, so Adobe behaviour is tagged `[unverified]`; so are browser
support for HEVC with alpha and the usual statement of the lie factor.
Smoothness, weight and feel need the viewer's report (blind model viewers); the
pack says where. Arabic lettering goes through the machine Arabic
check and the reader panel. The
worked layouts were checked by arithmetic, not by rendering.
