# Playbook: QC time for mixed files, and a technical-check rejection

> Study only: the agency has no staff (4qp). Read the people and hours below
> as a human team's example, never as ours: our capacity is agent runs, model
> limits and spend.

We make no broadcast master; the broadcast steps are advice for the client.
Verified: 2026-12-14

## Trigger

A delivery week holds files of different classes (broadcast, cinema,
social) with one lock time and one delivery time; or a broadcaster,
cinema or platform check has bounced a file and approvals already given
are at risk.

## Inputs

The file list with runtimes; the studio's own measured QC minutes per
class (if none, use the starting figures below); the lock and delivery
times; the approval log (who approved what, when, on which version);
the delivery spec. Loudness and caption figures are not here: read
`video-editing` (`loudness-standards.md`, `export-and-delivery.md`).

## Short-form loudness numbers (EBU R 128 s1)

For broadcast or cinema with no buyer sheet. A social film is -14
LUFS, true peak -1 dBTP, within 2 LU.

Source [S38804] (August 2020), with R 128 [S38803] (November 2023
edition); both in [sources](../sources.md), read 2026-12-14. Short-form
is a programme up to about 2 minutes, typically under 30 s: adverts,
promos, trailers, interstitials. Longer pieces follow R 128 itself.

| Measure | Target or limit | QC tolerance |
|---|---|---|
| Programme loudness (integrated) | -23.0 LUFS | +-0.2 LU |
| Maximum short-term loudness | -18.0 LUFS (+5.0 LU) | +0.2 LU |
| Maximum true peak | -1 dBTP | +-0.3 dB |
| Loudness range | not specified | none |

Rules: 1. Normalise the whole mix, not the voice alone. 2. A target
lower than -23.0 is allowed on purpose and must be indicated, so no
one raises it. 3. Meter to ITU-R BS.1770 with EBU Tech 3341. 4. R 128
itself allows +-1.0 LU only where -23.0 is not practical, such as live
programmes [S38803]; a finished spot has no such case. 5. A
broadcaster's own spec can be lower: its figure governs.
Worked case, a 30 s spot read at -22.7 LUFS, short-term max -17.9,
true peak -0.8 dBTP: loudness off by 0.3 LU (over 0.2): fail; short-
term max is under -17.8 (-18.0 + 0.2): pass; peak under -0.7: pass.
Fix: gain -0.3 dB, then re-read all three. Done when all three pass.

## Part A: is the window enough?

1. QC minutes per file = runtime x passes + fixed checks. Starting
   figures [judgment]: one real-time pass for every file; fixed checks
   45 to 60 minutes for a broadcast or cinema file (loudness, true
   peak, caption safe area, slate, format), 10 minutes for a social
   file. Replace them with the studio's own record as soon as it
   exists. Done when every file has a figure.
   Group the files first. (a) Sort them into single versions and
   packages (a broadcast bundle; we build no DCP, 5ay). (b) A package's
   fixed check replaces the per-version fixed check for the files
   inside it: count singles x the single rate plus packages x the
   package rate, never both on the same file. (c) Fix one reading, say
   it in a line ("package replaces the version check"), and keep it
   through the sum. (d) Read `scripts/qc-minutes.mjs <spec.json>`: files
   with runtime and package, the single fixed check, each package's
   fixed check, and it returns the total. Done when the line is written
   and the total is the script's.
   Worked case, Sahm Furniture (fictional): ten 15 s social versions
   and three broadcast bundles of two 30 s files. Single fixed check 10
   minutes; bundle fixed check 60. Real time 10 x 0.25 + 6 x 0.5 = 5.5.
   Fixed 10 x 10 + 3 x 60 = 280, not 280 plus 6 x 60 again. Total 285.5
   minutes, 0.79 of a 6-hour day.
2. Total, then divide by productive hours, not clock hours: one QC
   person gives 6 productive hours a day [judgment]. Worked case, Wahaj
   Auto (fictional): 5 broadcast and cinema files x 60 min = 300; 6
   social x 10 = 60; real time (2 x 30 s, 3 x 60 s, 6 x 15 s) = 5.5
   min. Total 365.5 min = 6.1 hours: one working day.
3. Add the fix loop: assume one file in four bounces [judgment]. Each
   bounce costs its own fix plus its full QC again. Here: 1 bounce =
   say 3 hours fix + 1 hour QC. Total about 10 hours.
4. Lay it on the calendar in working hours. Tuesday 18:00 lock to
   Thursday 12:00 is the Tuesday evening, all Wednesday and Thursday
   morning: about 2 evening hours + 8 + 3 = 13 hours of staff time.
   10 needed of 13 leaves 3 hours, about 23 per cent. Done when
   needed hours, available hours and the margin are written.
5. Decide. Margin under 25 per cent [judgment] with a hard external check after
   delivery: add a second QC agent run, or move the lock earlier. Say which, in
   hours saved.

6. Send a draft package before the final is approved, when the calendar
   allows: a draft package check at the automated technical check, or
   the exhibitor's pre-check where offered. It absorbs one rejection
   while the picture is still open. Compute the days with and without
   one rejection: without = delivery + one turnaround; with = delivery
   + two turnarounds + the fix. Say who can stop the release (the
   automated check, then the log) and the hold rule: a package that
   fails the draft check does not ship until it passes. Done when both
   day counts and the hold rule are written. If the calendar does not
   allow a draft, say so and name the date the second bounce loses.

## Part B: after a technical rejection

7. Name what changed, in one line: "mix gain only", "re-encode only",
   "new music", "picture". Everything below depends on that line.
8. Apply the rule: an approval is an approval of specific content. It
   stands for what did not change and falls for what did.
   - Container, codec, loudness by gain or limiter, slate, captions
     file format: picture, words and sound content are unchanged. The
     picture approval, the script approval and the plan sign-off
     stand. The file is new: new version, new checksum, a changelog
     line. The approval log shows the approver; re-approval is
     requested by message: the client has 48 hours, and silence is
     approval (4ry; never for a regulated client). Done when the request and
     its time are logged.
   - A mix change that alters balance audibly (a voice lost under
     music), new music or a changed read: request re-approval of the
     sound from the approver in the log by message (never "listen
     again" to a person), and re-run the music clearance record.
   - Any picture or word change: client approval and, for a claim,
     legal again.
9. Inform every approver in one message, whether or not they re-sign:
   what was bounced, what changed, what did not. Done when the log
   shows each approver informed and each re-approval requested.
10. Pilot first (many versions, a late error). Stop uploads now and
   tell the client now, in one message. Confirm the error by an
   automated check. Fix one version end to end through the full chain
   (export, measure, upload check); only when the pilot passes does the
   fan-out start. Pipelined arithmetic (fictional, 12 versions, 20 min
   per version through the chain, 2 h to the deadline): serial is 240
   min and misses it; pipelined, the pilot takes 20 min, then export,
   measure and upload overlap across versions at about 8 min each:
   20 + 11 x 8 = 108 min, float 12 min (10 per cent): fragile, so name
   the first versions to drop. What cannot be re-checked in the window
   (a file already with the broadcaster) is recalled, not shipped. No step
   waits for a person: the check is automated and the log is the record.
11. Measure the fix before resubmitting: re-measure the export, then the
   delivered file after upload, because an export step can move
   loudness.
12. One shot changed after approval: segment render, once. (a) Render
   only the changed segment, one time, and insert it; do not re-render
   the film. (b) Run every check in parallel on the affected files
   (picture, loudness, captions, format). (c) Fix a stop time: if a
   check has not passed by then, stop and hold. (d) List the
   files that must be replaced and the withdrawal of the old ones. (e) The
   agency pays; the client sees no revision line. (f) Hold what cannot be
   re-checked in the window, never ship it. Done when the stop time, the
   replaced pieces and the held files are written.

## Decision points

- Slack after the fix = air date - (delivery + the broadcaster's check
  turnaround). If slack is less than one more turnaround, a second bounce loses
  the slot: have the client ask the traffic desk for the turnaround in writing
  today, and ask for a pre-check of the fixed file if offered.
- Other files from the same mix chain: check them before the same
  reject comes back.
- A re-approval inside the slack: the client has 48 hours and silence
  is approval (4ry; never for a regulated client); the log records the
  request and the lapse. If 48 hours is longer than the slack, tell the
  client the date risk the same day, with the choice (hold the old file if
  the spec allows, or move the slot).
- First preview of any new file: at least five days before the due
  date (4ft). A date that leaves fewer is a date risk, said at once.

## Quality gate

Hours needed, available and margin written; the one-line change named;
each approval marked stands, falls, or informed; the turnaround and
slack written.

## Failure modes

- Treating every approval as void after a loudness fix, so the week
  is lost for nothing.
- Treating no approval as void after a changed mix.
- Delivering the fixed file under the old file name and checksum.
- Never asking the traffic desk for turnaround.

## Effort

Part A twenty minutes; Part B ten minutes plus the fix.

## Traps

- Fixing one file and letting the same reject return on its siblings.
- Assuming the broadcaster's turnaround: the client asks the traffic desk in
  writing.
- Counting the 48-hour approval window with a weekend inside it
  without saying so.

## Choosing

- **Ask for a pre-check** fits a broadcaster that offers one; **a second
  delivery** fits one that does not and a slot with slack of more than
  one turnaround.
- **Hold the old file** fits a spec that allows it; **move the slot**
  fits one that does not.
- **48 hours, silence is approval (4ry; not regulated)** fits a
  re-approval inside the slack; a shorter slack means the client is
  told the same day.
- **Check the siblings first**: files from the same mix chain.
