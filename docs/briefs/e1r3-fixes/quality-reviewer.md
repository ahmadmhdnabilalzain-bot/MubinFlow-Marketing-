ROLE: WORKER

# E1R3 fix: quality-reviewer

Read docs/briefs/e1r3-fixes/COMMON.md first; it holds the setup,
scope, owner rules, landed test and report. Branch
claude/e1r3-fix-quality-reviewer.

Scripts go in `skills/quality-reviewer/scripts/` (new folder), each
with a test beside it. Every worked example is a new invented UAE
client. Shared packs (`platform-specs`, `video-editing`) are out of
scope: put the method in the file named below and list any other file
in your report. Tag any fact you cannot source `[unverified]`.

## Fixes

F1. Sacred audio in a film: a licensed recording or removal.
Method (`playbooks/accept-voice-effects-music.md`, new section
"Sacred audio"; Router words "call to prayer", "recitation"):
1. A generated call to prayer or recitation is never accepted: it can
   be garbled, and it is a respect fault. Hold it.
2. Two routes: a licensed recording, with licence record, rights
   holder and an automated match test on the export; or removal, the
   default when no licence is on file by the time of release.
3. Name the owner of each route by role and what the hold blocks.
Example: an invented Abu Dhabi dates brand film with a generated
call to prayer under a dawn shot. Phrase: `sacred audio route`.

F2. Convert a platform size cap to a target bitrate.
Method (`playbooks/audit-finished-film.md`, step 2): total bitrate =
cap in megabytes x 8 / seconds, in Mbps; take off the audio bitrate;
compare with the export's measured video bitrate; fail the file that
is over, with the figure and the unit convention stated. Script
`scripts/size-to-bitrate.mjs <cap_mb> <seconds> [audio_kbps]`. Phrase:
`size to bitrate`.
Example: an invented Dubai gym ad against a platform cap.

F3. Captions: two speed guides, and the order of fixes by limit.
Method (`frameworks/words-on-screen-and-captions.md`, "Counting
Arabic captions, and the order of fixes"):
1. When two guides disagree, apply the stricter until the client
   rules in writing; do not rule one away by destination.
2. Seconds needed = counted characters / rate. Compare with the time
   on screen. If the shot cannot be longer, shortening the copy
   (copywriter and Arabic editor, approved again) comes first; line
   breaks fix a per-line limit only.
3. Show the needed seconds against the shot seconds.
Script `scripts/caption-timing.mjs`. Phrase: `stricter guide`.

F4. End cards: holds by reader, bidi, music tail, share of the film.
Method (same file, "End cards: hold by language"): give the hold for
a single-language reader and a bilingual reader; check a Latin URL or
number inside Arabic text for direction; check the music tail ends
inside the card; state the card's share of the film and weigh it
against the story. Script: `caption-timing.mjs` prints the hold and
the share. Phrase: `end-card share`.

F5. Disputes, failed rows, reader conflicts, bleed.
Method (`playbooks/hold-or-release.md`, "Decision points"; Router
words "disagree", "known failure", "bleed"):
1. A dispute between reviewer and creative director that neither can
   overrule (contract, platform page) goes to the operations manager
   by role, with both positions written; nothing goes to the owner.
2. A row that has failed is fixed, refused, or changed first in
   writing with the spec owner (`frameworks/accept-rows.md`, "At
   attempt review"); never "accept with a note".
3. Two reader runs that disagree: `held`, with both answers and the
   file hash; re-run on the same file; settle on evidence at the
   timecode, never a vote of runs.
4. Print: if the brief names bleed and the sheet gives only a crop
   size, hold the bleed row and ask for the bleed; do not refuse.
Example: an invented Sharjah poster set. Phrase: `readers disagree`.

F6. Plan review: nine-in-ten budget and a ranked few questions.
Method (`playbooks/review-generation-plan.md`, new step before the
verdict; Router line names it with the hand-in list in
`frameworks/expected-spend.md`): for every plan write the nine-in-ten
budget beside the expected cost (cap two attempts, supplied rate
table); ask at most five questions, ranked, the first being the one
that changes the money, merged into one batch. Script
`scripts/nine-in-ten.mjs`: asset costs and first-attempt rates;
prints expected and nine-in-ten cost. Phrase: `nine-in-ten budget`.
Example: an invented plan with one risky film shot.

F7. Colour readings that disagree: conditions first.
Method (`playbooks/review-design-deliverable.md`, new section
"Measurement conditions first"; Router words "two instruments",
"colour reading"): before comparing numbers, compare conditions:
mode and illuminant, gloss included or not, aperture, backing,
calibration date, same patch. If they differ, ask for one reading
under one stated condition; never average two instruments; the
printed pack governs; judge by one colour-difference formula on the
same condition. Phrase: `measurement conditions first`.
Example: an invented Dubai packaging brand, two printers' readings.

F8. Flash on the platform's own re-encode.
Method (`frameworks/accessibility-rows.md`, Row 3, and
`playbooks/audit-finished-film.md`, step 7): test the platform's own
processed file (a private test upload), not a conversion you made;
run the general-flash and the red-flash tests; count flashes in any
one-second window; over three fails. If no test upload is possible:
`not checked: platform re-encode`, hold. Script
`scripts/flash-window.mjs <fps> <frames...>`. Phrase: `platform
re-encode flash test`.

F9. Creator clips: client price tiers and payout convention.
Method (`checklists/creator-piece.md`, new "Price" lines; Router
words "creator price", "payout"): client price = creator price plus
the agency margin by tier (4ga): under 500, margin equals the price;
500 to 2,500, margin 500; 2,500 to 5,000, 20 per cent; 5,000 to
10,000, margin 1,000; over 10,000, 10 per cent. Not x 5. A shoot is
the shooter's price lines + 20 per cent (4gc). State whether the
payout column shows due on success or as it stands. Script
`scripts/creator-price.mjs`. Phrase: `creator margin tiers`.

## Lines to correct

- `owner-terms.md:14` and `:18`: the free revision is on the agency,
  no revision line, and the agency works to avoid it (4gg).
- `frameworks/accept-rows.md:97`: same wording.
- `frameworks/accept-rows.md` any "accept with a note" -> fix, refuse
  or change the row first.
- `playbooks/write-a-refusal.md:37-38`: keep, add the reason in one
  sentence and the nearest workable route (4gi).

## Done when

- F1 to F9: steps in the named files, Router lines, worked examples,
  scripts with passing tests.
- Stale phrases from COMMON.md gone from the whole pack.
- Landed test fails first, then passes; pack checks pass.
