ROLE: WORKER

# Round 51: close the breaks found in rounds 48 and 49

Base `claude/r51-base` for every unit. Branch `claude/r51-<unit>` in
lower case. Push only there; no pull request. 90 minutes. Report to
session `session_013JoX2f6CmJZ8tHqNeYqcwr` with send_message: what
changed, checks run with counts, anything left open.

Owner direction (LEDGER 4eu): built right first; a test confirms, it
does not discover. Fix the cause, then prove it with a test that
would have caught the break. No person in any loop (4er): where a
rule needs "a person" or "a named person", a machine check takes
its place.

Every unit: lines at most 80 characters; files about 300 lines;
functions about 30; British spelling; no claim of compliance or
certification; never say a person checked anything. Run the
package's typecheck and vitest, `node tools/check-lines.mjs`, and
`npm run gen` (it must leave no diff beyond your files). New
dependencies only under MIT, ISC, BSD or Apache-2.0.

## The e2e stand-ins

`packages/e2e-agency/src/later.ts` lists `STANDINS` E2E-01 to E2E-10.
The e2e test fails when a listed stand-in is no longer needed. A unit
that fixes a break removes its own ids from `STANDINS` (and the
stand-in code) and runs `pnpm --filter
@payroll/marketing-e2e-agency test`. Touch no other id.

## Units

### PIX1: the designer and generation specialist make and export

E2E-01: no agent makes or exports a picture. `film_finish` and
`media_make` are refused inside the only tasks the graphic designer
and generation specialist have, and the pilot passes no finishing
engine. Allow those tools in those tasks, before sign-off, under the
existing gates; give the pilot and `host-prod` the finishing engine
the draft path already uses (FFmpeg draft engine, recorded answers
in tests). Done when the e2e run exports the post pictures with no
stand-in and E2E-01 is gone. Files: the task and tool policy for
those two agents, the pilot wiring, the finishing hook-up, later.ts
(E2E-01 only).

### RPT1: reports start, limits known, Arabic published

E2E-02: social-report waits on a publishing-log that nothing starts;
make publishing emit the log so the weekly, performance and monthly
reports start. E2E-03: demo capabilities carry no daily limit; give
every demo capability a stated limit. E2E-04: a bilingual slot
publishes English only and every post action has `carriesArabic`
false; publish both blocks and set the flag from the content so the
Arabic rules apply. Remove E2E-02, 03 and 04 from later.ts.

### HUM1: no named person left in the rules

Replace each rule that needs a person with a machine check, using
`packages/reader-panel`, `packages/stranger-test`,
`packages/arabic-check` or a blind model reader through the
`ModelSession` port with recorded answers in tests. Known places:
`packages/media-gen/src/lock-stress.ts` (product or place lock
passes only with "one named person"), `storyboard-bible.ts`,
`packages/engine/src/marketing/trend-screen.ts` and
`trend-screen-data.ts`, `spike-alarm.ts`, `preflight-policy.ts`,
`packages/marketing/src/marketing/services/worker-tell.ts`, and the
contract fields in `packages/contract/src/marketing-fields.ts` and
`marketing-product.ts`. Search for more ("named person", "a person",
"human"). Where a decision is the client's (approval, legal lines),
it stays the client's: that is not a person check. Report each place
and what replaced it.

### AC2: Arabic check reads every page right

Defects found running `packages/arabic-check` on the proof sites:
1. `page-scan.ts` crashes on Arabic inside inline SVG (`innerText`
   does not exist on SVG elements); use `textContent` there.
2. Display text is read before it is painted (entry animations,
   pinned scroll stories): wait for fonts, settle animations (reduced
   motion first, then a timed settle), and scroll each block into
   view before the crop.
3. A skip link off screen until focused is reported unread; read
   focus-only elements after focusing them, or mark them not shown.
4. At most 40 blocks a page: make the cap an option with a stated
   default and report when it cut blocks.
5. Form blocks time out in the screenshot and `<option>` text is not
   read: read option and form text from the DOM and check it by
   shaping, not OCR.
6. OCR counts vary between runs: fix the order and seed so the same
   page gives the same findings.
Each defect gets a test on a fixture page that fails before the fix.

### PF1: proof sites' Arabic faults

`packages/proof-gpu` home mixes Western digits (2, 24, 000) among
Arabic-Indic digits in Arabic runs: one digit set per run, by the
site's own rule. `packages/proof-clinic` doctors page draws 4 letters
in DejaVu Sans because no loaded face has them: load a face that
covers every letter on the page (OFL font, as an asset fetched by
the existing asset step, never committed). Re-run
`packages/arabic-check` on both pages and add the results to each
PROOF.md under "Round 51 (PF1)". Touch only those two packages.

### RTL1: the app in Arabic

`apps/web`: `?lang=ar` does not switch the app; `/sign-in` and
`/sign-up` stay left to right. Make the language choice set `lang`
and `dir` on the document and load the Arabic strings, on every page
with a language switch. Add a browser test at desktop and 390 px
that checks `dir="rtl"`, Arabic text present and no sideways scroll.

### GATE2: the release gate is wired in production

`packages/marketing` gates release (round 48 GATE1) but `host-prod`
passes no gate config, so Arabic actions are held. Pass the model
ports and the `pieceOf` finder from `host-prod`, with the default
still failing closed. Test that host-prod's built config releases a
passing piece and holds a failing one, on recorded answers.
