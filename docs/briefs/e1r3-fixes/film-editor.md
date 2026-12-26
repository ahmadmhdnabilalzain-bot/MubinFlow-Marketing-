ROLE: WORKER

# E1R3 fix: film-editor

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-film-editor.

Scripts go in `skills/film-editor/scripts/` (new folder), each with a
test next to it. The compositing pack and `video-editing` are out of
scope: where a fix touches them, put the method in the film-editor
file named below and list the other file in your report.

## Fixes

F1. One digit system and clean separators in a caption file.
Method (add to `checklists/caption-check.md`, "Do these first", and
as a step in `playbooks/words-and-captions.md` before step 10):
1. Read the brand sheet's digit family for each language.
2. Run `scripts/caption-digits.mjs <file>`: it lists every digit, every
   separator (comma, semicolon, question sign, decimal, thousands,
   percent) and every cue, per file, and exits non-zero when one file
   mixes Arabic-Indic and Western digits or Latin and Arabic signs.
3. Convert the file, not the note: change digits and signs to the one
   family. A digit-form change is not a wording change; log it as
   "form only", string unchanged otherwise.
4. Look for a cue that states something the approved copy and the
   claims log do not support. Take it out of the file, list it in
   the note, send the claim to `compliance`; do not leave it in "for
   review".
5. Re-run the script until it exits zero; keep its output with the
   file. Done when the output is clean and the removed cues are listed.
Example: an invented Arabic and English caption file for a Sharjah
cafe, with a price in one family and a percent in the other; show
the script output before and after. Phrase for the test: `digit pass`.

F2. Delivered file names that survive every file system, and a loop
at a frame rate the screen does not play.
Method (`playbooks/versions-and-cover.md`, new steps after step 8;
Router words: "file names", "frame rate", "loop", "screen"):
1. The client's pattern names the fields; the delivered name is the
   pattern rebuilt in the safe form of `video-editing`
   (`media-management.md`): lower case, no spaces, no colon or other
   reserved character, no Arabic letters, ASCII only, under the length
   limit. Never keep spaces or a colon in a delivered name.
2. Run `scripts/safe-names.mjs <list>`: it applies a regex, prints
   each fail, and proposes the repaired name. Keep a table of client
   name beside delivered name in the hand-over note.
3. A loop at another frame rate: choose by cost in this order and
   write the choice: (a) retime at the source's own rate with frame
   blending or optical flow, judder check on the pan; (b) cut a shorter
   seamless loop that needs no conversion; (c) a priced regeneration at
   the screen's rate and resolution. Dropping every nth frame is the
   last choice, never the first. State the choice; do not hand it
   to the Creative Director as an open question.
4. A shot too weak to loop is a priced regeneration line: say the
   resolution, the unit price and who pays, then list it.
Example: an invented mall-screen loop for a Dubai juice bar. Phrase:
`safe name rule`.

F3. Price a change call by call, with dates.
Method (`playbooks/change-after-lock.md`, replace "Pricing a change"
with numbered steps and a worked example):
1. List every call the change makes: one generation line per kept shot
   (unit cost / 0.9, then x 5), voice and music lines, still and
   animation lines for new cards, grade, sound and composite re-runs,
   edit time. Name any line a shortcut would drop (an end card).
2. No attempt-by-attempt billing; a re-run of a failed check is the
   agency's, inside the cost sheet (4de, 4gg). Check and render lines
   carry the 20 per cent allowance of `project-manager`
   (`cost-sheet-checks.md`), not a charge per extra run.
3. Pack or tier prices: price the quantity as singles and as the
   pack; take the lower; a bigger pack than needed is not a saving.
4. Run `scripts/change-order.mjs <lines.json>`: sum, x 5, pass-through
   lines at cost, and the latest day a first preview can go out
   (five days before due; 48 hours for the client; silence is approval,
   4ft). If the date cannot be met, say so and give the earliest.
5. A labour gap goes to the managing director, not to the client or
   the owners (4gi). The change order is paid first (4ea, 4gg).
Example: an invented late change of end card and price line in two
languages for a Dubai bakery, with a pack-versus-singles decision.
Phrase: `call by call`.

F4. Fit an archive to a smaller budget.
Method (`playbooks/keep-generated-sources.md`, new "Fit a budget"
section; Router words: "storage", "GiB", "budget halved"):
1. Convert the budget to the unit the files use (GiB or GB; say which).
2. Take out what the records show was never used (stills, proxies);
   that is the base.
3. Price three plans: all kept whole; all trimmed to used frames
   plus handles; a mixed plan, one copy whole and the rest trimmed.
   Text records cost almost nothing: a spare after the trimmed set
   can fund one whole copy of the accepted clips.
4. Run `scripts/archive-fit.mjs`; pick the safest plan that fits and
   state the loss each plan accepts (a re-time from a trimmed clip).
5. Sign-off goes to the Creative Director; deletion is proposed with
   numbers to the managing director (4gi). Phrase: `mixed plan`.

F5. Licence of real lettering or design over a generated shot.
Method (`frameworks/generated-faults.md`, "Real or synthetic", and
`playbooks/review-claims-and-samples.md` Part A step 4): for every real
element in frame (lettering, logo, product design, a person's
artwork) write a rights row (owner, use, territory, dates, media) even
when the question is about a claim, a cost or a cover. Router: add
"lettering" and "logo over a shot" to the claims line. Example: an
invented real shop sign set over a generated street. Phrase:
`rights row for real lettering`.

F6. A hold limit from nested reliability data.
Method (`frameworks/generated-faults.md`, "Nested rates", new step
3b): bands are nested, so a clip clean at a longer length is clean at
every shorter one. Build the cumulative table from the longest band
down, split by venue; the limit is the longest band whose cumulative
clean share meets the aim, per model version; never add bands.
Worked case with new counts. Phrase: `nested, not additive`.

F7. Repair order and texture between real and generated footage.
Method: (a) in `frameworks/speed-and-time.md`, "Retiming to fit":
interpolate first, enlarge only accepted shots, grade last; a
reframe saves nothing across the delivery matrix when the wide frame
is still needed. (b) in `frameworks/generated-faults.md`: a generated
clip carries baked noise and sharpening; denoise lightly, then lay one
grain over the whole merge; do not add grain to both. Router: add
"enlarge", "interpolate", "grain" to those lines. Phrases:
`interpolate first`, `one grain over the merge`.

## Lines to correct

- change-after-lock.md:44-48, 56-57, 63-64: "expected attempts, x 5"
  must be one line per kept shot at 1 / 0.9, x 5; revision on the
  agency, no revision line (4de, 4gg).
- change-after-lock.md:42: "hand the numbers to the account-manager"
  stays; add the managing director for any labour gap (4gi).
- keep-generated-sources.md:47, 73 and close-out-and-archive.md:69:
  "the owner decides deletion" becomes the managing director settles
  it (4gi).
- take-in-from-generation.md:38 and 65: "let the owner decide", "ask the
  owner for more money" become the Creative Director decides and the
  managing director settles money (4gi).
- split-a-two-language-brief.md:51: "ask compliance and the owner"
  becomes compliance and the Creative Director (4gi).
- versions-and-cover.md:50: names follow the plan's pattern, but in the
  safe form (F2).
- review-and-brief-another-editor.md:68-70, 89-90: "one revision
  included" stays, add it is on the agency with no revision line (4gg).

## Done when

- F1 to F7 steps, Router words, examples and scripts exist; scripts
  pass two fresh cases each, one an edge case.
- Each stale line above is gone from every `.md` under the pack.
- The landed test, line check, pack check and tool tests pass.
- Report names the film editor and `video-editing` lines you could
  not edit (the enlarge-then-retime order, grain on both clips).
