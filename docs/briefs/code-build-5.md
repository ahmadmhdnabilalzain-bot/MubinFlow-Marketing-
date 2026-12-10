ROLE: WORKER

# Brief: code build, round 5 (CB25 to CB37)

Owner (`LEDGER.md` 4dg): every capability the agents rely on must
exist in our own code, not only as a skill text. Where a public tool
does the job and its licence does not allow use, we write our own
version from its documented behaviour, never copying its code. The
audits in `docs/assessment/code-coverage/` rank what is missing; read
the rows for your unit first (`CC1*.md`, `cc2*.md`, `cc3*.md`, `cc4*.md`).

## Rules for every unit

- Read the package you work in first and follow its style exactly:
  module split, zod checks, refusal wording, test style.
- Facts (limits, rules, API fields) come from current primary pages,
  cited in a comment at the top of the file with the date read.
- Tests only with stand-ins: no paid call, no live campaign, no post,
  no message to a real person, no key in any file. Where a key is
  needed, read it only through the package's existing keys path.
- A shared index file: add export lines only; the lead joins them.
- The agent's written figures are not trusted: code computes them
  from records, and a document check compares the two and names each
  figure that differs.
- Lines at most 80 characters, files about 300 lines, functions about
  30. British spelling. No claim of compliance, certification or
  regulator acceptance: a gate says "within the rules we hold".
- Checks: `pnpm install --frozen-lockfile`, then `npm run check` in
  full must pass. If you add a dependency, commit the lockfile change
  and say so.
- Out of scope for everyone: `packages/studio`, `packages/scene-kit`,
  `packages/media-gen`, `packages/edit` and `packages/connect-google`
  (other units work there), every file already present (you add new
  files only, and export lines in index files), the files of round 4
  units (`docs/briefs/code-build-4.md`) and of another unit below.
  Use existing code by importing it.
- Code already merged that you build on: Gulf calendar
  (`gulf-calendar-*`), pre-flight gates (`preflight-*`, may still be
  arriving), ad maths (`admath-*`), UTM (`utm-*`), Google read
  connectors (`packages/connect-google`), site audit
  (`packages/site-look`). Read them before you design.

## Units

Read the rows for your unit in `docs/assessment/code-coverage/` first
(`cc2-c.md` ranked list, `CC1.md`, `cc4-build.md`).

- **CB25 Social listening core.** New package `packages/listening`
  (follow an existing package's layout, add it to the workspace) with
  tests: query tester (precision on a labelled sample of 100 posts),
  sentiment test (200 posts, agreement as kappa, confusion table, a
  pass line), share of voice, with the base shown on every figure.
- **CB26 Written Arabic term and numeral check.** New engine files
  `marketing/arabic-text-*.ts` with tests: carry the speech checks
  (`arabic-terms`, `arabic-compare`) over to written copy; numerals
  against the brand sheet (Arabic-Indic or Western); a mixed-direction
  hazard scan (bidi controls, numbers and Latin inside Arabic).
- **CB27 Taste lint and score record.** New engine files
  `marketing/taste-*.ts` and a contract shape `taste-*.ts` with tests:
  a detector for English and Arabic stock phrasing and Gulf cliches
  (each entry with its reason), a score sheet with a pass mark and a
  no-zero rule, scored by a different agent from the maker.
- **CB28 Threads publish connector.** New package
  `packages/connect-threads`, following `connect-x` or `connect-meta`
  in shape: platform id, capability record, publish text, picture,
  carousel and video posts through the Threads API (cite the current
  docs), held until `dueAt`. Stand-ins only.
- **CB29 Pinterest publish connector.** New package
  `packages/connect-pinterest`, same shape: boards, pins with picture
  or video, link and alt text, through Pinterest API v5. Stand-ins.
- **CB30 Instagram and Facebook direct messages.** New files
  `packages/connect-meta/src/dm-*.ts` with tests: read conversations,
  reply inside the 24-hour window, private reply to a comment, refuse
  outside the window with the reason. No message to a real person.
- **CB31 Pre-publish gate.** New files in
  `packages/marketing/src/marketing/services/prepublish-*.ts` and a
  contract shape: AI label set where the platform asks, alt text
  present, the slot inside the plan's sizing (test the refusal),
  and a final check mark recorded 30 minutes before release.
- **CB32 Weekly social report roll-up.** New files
  `packages/marketing/src/marketing/services/social-report-*.ts`: roll
  the week's figures per platform against the client's own baseline
  (not an industry average), with the base and the change shown, and a
  document check that the written report's figures match.
- **CB33 More delivery profiles.** New files
  `packages/delivery-profiles/src/` named `display-*`, `market-*`,
  `audio-*`, `broadcast-*`, `email-*` with tests: Google display
  sizes, Amazon and noon listing images, Microsoft and Apple search
  ads assets, audio ad specs, UAE broadcast delivery, email size and
  image rules. Cite each source; mark gaps "confirm with the
  platform". DOOH belongs to CB23; do not add it.
- **CB34 Contrast and safe-zone check.** New files
  `packages/brand-kit/src/safe-*.ts` with tests: on a delivered
  picture or video frame, check text contrast with `colour.ts` and
  that text and logo sit inside each platform's safe zone (read the
  zones from `delivery-profiles`).
- **CB35 Local grade, stabilise and denoise.** New files
  `packages/finish/src/` named `grade-*`, `stabilise-*`, `denoise-*`
  with tests: ffmpeg-based colour grade from a look file (LUT), two-pass
  stabilisation, temporal denoise, each with a measured before and
  after (sharpness, shake, noise) so the change is proved, not assumed.
- **CB36 Print output.** New files `packages/brand-kit/src/print-*.ts`
  with tests: CMYK conversion with a named profile, bleed and trim
  marks, PDF/X output, a pre-flight for resolution and total ink.
  Free tools only (Ghostscript or similar already present); say what
  you used.
- **CB37 Gemini viewer upgrade.** New files in `packages/viewer-av/src`
  (`schema-*.ts`, `retry-*.ts`) with tests: JSON-schema output, a
  system instruction, retry with back-off on 429 and 5xx, and a price
  record per call. Stand-in responses only; no relay address in any
  file.

## Time, branch and report

- Time limit: 120 minutes.
- Branch: `claude/cb<n>-<short name>`, for example
  `claude/cb25-listening`. Push only to yours; no pull request.
- Push as soon as your package tests pass, before the full check.
- Report to the lead with `send_message` to the session named in your
  first message: what you built, every file, test counts, the full
  check result, the sources read, and anything you could not do and
  why.
