# Brief: stage 3, unit S1: the studio, pilot

ROLE: WORKER

Branch: `claude/s3-s1`. Lead: the session that started you. Time
limit: 240 minutes. Open no pull request. Do the work yourself.

## Goal

Build the first working slice of the product's own motion studio:
a package in which a video is described as data, rendered to the
same frames every time, and built from tested components. This unit
proves the whole path with one family of components, so that seven
more workers can each add a family afterwards without inventing the
structure.

Done when: the checks pass; the test piece below renders in this
container from a composition file alone; you have extracted frames
and looked at them; every component has rendered-frame tests; the
catalogue is generated into the pack; and a second, different
composition written only from the generated catalogue (by you, as
if you were an agent holding nothing else) renders correctly.

## Read first

`CLAUDE.md`; `docs/superpowers/specs/2026-12-06-studio-design.md`
(all: it decides this unit); `docs/history/chat-owner-*` 28 to 30 and
`LEDGER.md` 4ab to 4ad; `skills/motion-design/` (all: what the
agents are told good motion is; the studio must make it easy to
obey: safe zones, type sizes, reading time, holds, easing, Arabic);
`skills/platform-specs/` (delivery ceilings and safe zones);
`skills/video-editing/arabic-titles.md` and
`skills/creative-director/frameworks/typography-arabic-latin.md`;
how `packages/engine` is laid out and tested, and how `npm run gen`
generates files into `skills/` (`tools/build-agents.mjs` and
`tools/lib/`). Start with `pnpm install --frozen-lockfile`.

## Decisions made (do not revisit)

- Package `packages/studio`, name `@payroll/marketing-studio`,
  TypeScript, the same compiler settings, test runner and layout as
  `packages/engine`. Exports start `marketingStudio`,
  `MarketingStudio` or `MARKETING_STUDIO_`.
- **A composition is data.** A zod schema in the package: canvas
  (width, height, frames a second, length in frames), the
  destination's safe zone, fonts by id, sources (footage,
  photograph, sound) by path, tracks of clips (component id, typed
  properties, first and last frame, layer), sound cues. Every piece
  of text carries its language (`en`, `ar`) and is data. Validation
  refuses with reasons a writer can act on (which clip, which
  property, what is allowed).
- **A component is a pure function of its properties and the frame
  number.** No clocks, no randomness that is not seeded from the
  properties, no network. It declares its metadata beside its code:
  id, family, what it is for, what it must not be used for, its
  properties with their limits, and one worked example.
- **The renderer is behind one interface** (composition in; frames
  or a file out). First try HyperFrames (`hyperframes` on the
  package registry, Apache-2.0): spend at most 40 minutes proving
  it can render headless in this container with a seekable timeline
  and an alpha channel if it offers one. If it does, implement the
  interface on it. If it does not, implement the interface as a
  page with a `seek(frame)` function captured frame by frame with
  the pre-installed Playwright Chromium (do not install a browser;
  the binary is at `/opt/pw-browsers/chromium` if a tool asks) and
  encoded with FFmpeg; say which you chose and why. Either way the
  page runs offline: fonts, scripts and sources are local files.
- **Licences.** Dependencies are MIT, Apache-2.0, BSD or ISC,
  pinned. Anything else (GSAP and Remotion have terms of their own)
  is NOT added: report what you would have wanted it for. Fonts: an
  open-licence family with Arabic and Latin (for example IBM Plex
  Sans Arabic or Noto, under the SIL Open Font Licence), fetched by
  a script and not committed if large; record source and licence in
  `packages/studio/THIRD-PARTY.md`. Copy no one's code, templates
  or footage beyond what a licence allows; where you rebuild an
  effect a commercial tool offers, work from its publicly visible
  behaviour only.
- **Proof.** Unit tests that need no browser (schema, frame
  mathematics, the generated page) always run in `npm run check`.
  Rendered-frame tests run when the browser is found and are
  REQUIRED to pass in your run; where no browser is found they skip
  with a printed reason. Rendered tests compare named frames to
  stored references by a similarity floor you choose and justify
  (small PNG or hash files, kept small), check invariants (every
  text box inside the safe zone, measured contrast, every element
  present in every frame of its clip) and determinism (the same
  frame twice is identical).

## What to build

1. The package, the composition schema and its validation, with
   tests for every refusal.
2. The renderer interface and one implementation; a command
   `pnpm --filter @payroll/marketing-studio render <composition>
   <out.mp4>`; sound mixed from the cues at -14 LUFS integrated,
   true peak at or under -1 dBTP, measured after the render.
3. **Family: type in motion**, at least eight components, each for
   Latin and Arabic: a headline that builds by line, by word and by
   letter (Arabic by word only, never by letter: joined letters
   must not be split; test it); a kinetic line that tracks and
   scales with eased overshoot; a highlighted word (bar, underline,
   colour wipe); a number that counts with fixed-width digits; a
   two-language pair laid out for one frame (right-to-left and
   left-to-right, sized by the ratio the creative director's
   framework gives); a caption line timed to word timings; a lower
   third; a text mask that reveals picture through letters. Easing
   from a small library of your own (cubic bezier presets, spring)
   with tests.
4. **A picture layer** under the type: a photograph or a footage
   clip, cover-fitted, with a slow push or drift, a scrim computed
   from the picture behind the text so that measured contrast holds,
   and a simple grade (lift, gamma, gain, saturation).
5. **An end card** component: mark, action line, address, terms,
   laid out by rule, at rest within the time the pack gives.
6. **The test piece**: 1080 by 1920, 30 frames a second, 8
   seconds: footage or a photograph of a real scene under a
   headline in English, then in Arabic, a counting number, a
   highlighted word, a lower third and the end card, with a sound
   bed and two cued effects. Use material whose licence allows it
   (record source and licence), or generate neutral stand-ins if no
   host is reachable, and say which. Render it; extract frames
   every 15 frames; LOOK at them (you can read image files) and
   write what you see, above all the Arabic shaping and order, the
   legibility over the picture, and whether anything looks like a
   template.
7. **The catalogue**, generated: extend `npm run gen` so that it
   writes `skills/motion-design/studio-catalogue.md` (split by
   family into further files when one passes about 300 lines) from
   the components' metadata, and `gen:check` fails when it is
   stale. Add the file to the pack's router within its line limit.
8. From the catalogue alone, write a second composition for a
   different job (a property listing announcement: an exterior
   photograph, a price that counts, three facts, bilingual end
   card), render it, look at it, and record every place the
   catalogue was not enough.

## Limits

Touch only `packages/studio/`, the generator files needed for item
7, `skills/motion-design/studio-catalogue*.md` and the router line,
the root workspace files a new package needs, and `.gitignore`.
Commit no rendered video, no `node_modules`, no large font or
footage file. Lines at most 80 characters; files under about 300
lines; functions under about 30. British spelling. No claim that a
piece meets any bar: you prove that the studio renders what it is
told, correctly.

## Checks

`pnpm install --frozen-lockfile` (then `pnpm install` once your
package adds dependencies; commit the lockfile), `pnpm -r typecheck`,
`pnpm -r test`, the rendered tests, `node tools/check-lines.mjs`,
`node tools/validate-pack.mjs skills/motion-design`, `npm run check`.

## Report

Send the lead a message, and repeat it as your final message:
`s3-s1: pushed <sha>`; each check's result and counts; the renderer
you chose and the evidence; render time and file size of the test
piece; what you saw in the frames, by frame number; each component
with its tests; the dependencies and fonts with their licences; what
you wanted and did not add, and why; where the catalogue was not
enough in item 8; what a worker adding a new family must know
(a short guide, also committed as `packages/studio/ADDING-A-FAMILY.md`);
skipped; deviated and why; risks. End commit messages with the
trailer your session's own attribution reminder gives.
